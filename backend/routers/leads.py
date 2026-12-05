"""Admin API for the Indonesia Lead Engine (/home/oxientsoft/indonesia-lead-engine).

Every route needs the X-Leads-Key header to match LEADS_ADMIN_KEY in the lead engine's .env,
because these routes can send email from the company Gmail account.
"""
import hmac
import re
import sqlite3
import logging
import os
import sys
import threading
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import List, Optional

from fastapi import APIRouter, Depends, Header, HTTPException, Query, Request
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

LEAD_ENGINE_DIR = os.environ.get("LEAD_ENGINE_DIR", "/home/oxientsoft/indonesia-lead-engine")
if LEAD_ENGINE_DIR not in sys.path:
    sys.path.append(LEAD_ENGINE_DIR)

from lead_engine import config as le_config  # noqa: E402
from lead_engine import leads as le_leads  # noqa: E402
from lead_engine import mailer, meetings  # noqa: E402
from lead_engine import crawler  # noqa: E402
from lead_engine import services as le_services  # noqa: E402
from lead_engine import status as le_status  # noqa: E402
from lead_engine import whatsapp  # noqa: E402
from lead_engine.db import LEAD_SELECT, STATUSES, connect  # noqa: E402

logger = logging.getLogger(__name__)


def require_key(request: Request, x_leads_key: str = Header(default="")):
    # A logged-in admin (token checked by the admin guard middleware) needs no extra key
    if getattr(request.state, "is_admin", False):
        return
    if not le_config.ADMIN_KEY:
        raise HTTPException(status_code=503, detail="LEADS_ADMIN_KEY is not set in the lead engine .env")
    if not hmac.compare_digest(x_leads_key.encode(), le_config.ADMIN_KEY.encode()):
        raise HTTPException(status_code=401, detail="Invalid access key")


router = APIRouter(prefix="/api/v1/leads", tags=["leads"], dependencies=[Depends(require_key)])


# ---------- Pydantic Schemas ----------
class LeadData(BaseModel):
    company: str = ""
    contact_name: str = ""
    title: str = ""
    email: str = ""
    phone: str = ""
    city: str = ""
    industry: str = ""
    country: str = ""  # empty = Indonesia unless the phone or email says otherwise
    language: str = ""  # "id" / "en"; empty = detected from country, phone and email
    service_id: Optional[int] = None


class CsvImportRequest(BaseModel):
    csv_text: str
    service_id: Optional[int] = None


class CampaignRequest(BaseModel):
    name: str
    service_id: int
    city: str = ""
    include_untagged: bool = False


class SendRequest(BaseModel):
    ignore_hours: bool = False


class BookRequest(BaseModel):
    lead_id: int
    local_time: str  # "YYYY-MM-DD HH:MM" in the lead's time zone
    link: str


class ApolloSearchRequest(BaseModel):
    service_id: int
    industries: List[str] = []
    cities: List[str] = []
    titles: List[str] = []
    sizes: List[str] = []
    page: int = Field(1, ge=1, le=500)


class ApolloRevealRequest(BaseModel):
    service_id: int
    apollo_ids: List[str] = Field(min_length=1, max_length=100)


class ServiceData(BaseModel):
    name: str
    offer: str
    pain: str = ""
    benefit: str = ""
    # English pitch for leads outside Indonesia; None = leave unchanged
    offer_en: Optional[str] = None
    pain_en: Optional[str] = None
    benefit_en: Optional[str] = None
    industries: str = ""
    titles: str = ""
    sizes: str = ""
    active: bool = True


# ---------- background send job ----------
_job = {"running": False, "started_at": None, "finished_at": None, "sent": 0, "log": [], "error": None}
_job_lock = threading.Lock()


def _run_send_job(ignore_hours: bool):
    def log(line):
        _job["log"].append(f"{datetime.now():%H:%M:%S} {line.strip()}")
        del _job["log"][:-200]

    conn = connect()
    try:
        _job["sent"] = mailer.run_due(conn, log=log, ignore_hours=ignore_hours)
    except Exception as e:
        logger.error("Lead send job failed: %s", e, exc_info=True)
        _job["error"] = str(e)
        log(f"Error: {e}")
    finally:
        conn.close()
        _job["running"] = False
        _job["finished_at"] = datetime.now(timezone.utc).isoformat()


def _lead_or_404(conn, lead_id):
    lead = conn.execute(LEAD_SELECT + " WHERE l.id=?", (lead_id,)).fetchone()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    return lead


def _service_or_404(conn, service_id):
    service = le_services.get_service(conn, service_id)
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    return service


# ---------- Routes ----------
@router.get("/summary")
def summary():
    conn = connect()
    try:
        counts = {r["status"]: r["n"] for r in le_status.pipeline(conn)}
        return {
            "statuses": {s: counts.get(s, 0) for s in STATUSES},
            "emails_sent": conn.execute("SELECT COUNT(*) FROM emails").fetchone()[0],
            "whatsapp_sent": conn.execute("SELECT COUNT(*) FROM wa_messages").fetchone()[0],
            "sent_today": mailer.sent_today(conn),
            "daily_limit": le_config.DAILY_LIMIT,
            "due_now": len(mailer.due_emails(conn)),
            "needs_action": len(le_status.needs_action(conn)),
            "upcoming_meetings": len(meetings.upcoming(conn)),
            "job": {k: v for k, v in _job.items() if k != "log"},
            "by_service": [dict(r) for r in le_services.list_services(conn)],
        }
    finally:
        conn.close()


@router.get("/list")
def list_leads(status: Optional[str] = Query(None), q: Optional[str] = Query(None),
               service_id: Optional[int] = Query(None)):
    conn = connect()
    try:
        sql = ("SELECT l.*, c.name campaign_name, s.name service_name, "
               "(SELECT COUNT(*) FROM emails e WHERE e.lead_id=l.id) emails_sent, "
               "(SELECT COUNT(*) FROM wa_messages w WHERE w.lead_id=l.id) whatsapp_sent, c.channel campaign_channel, "
               "(SELECT classification FROM replies r WHERE r.lead_id=l.id ORDER BY id DESC LIMIT 1) last_reply "
               "FROM leads l LEFT JOIN campaigns c ON c.id=l.campaign_id "
               "LEFT JOIN services s ON s.id=l.service_id WHERE 1=1")
        args = []
        if service_id:
            sql += " AND l.service_id=?"
            args.append(service_id)
        if status:
            sql += " AND l.status=?"
            args.append(status)
        if q:
            sql += (" AND (l.company LIKE ? OR l.contact_name LIKE ? OR l.email LIKE ? OR l.city LIKE ?"
                    " OR l.phone LIKE ?)")
            args += [f"%{q}%"] * 5
        rows = conn.execute(sql + " ORDER BY l.updated_at DESC", args).fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


@router.post("", status_code=201)
def add_lead(data: LeadData):
    conn = connect()
    try:
        if data.service_id:
            _service_or_404(conn, data.service_id)
        ok, reason = le_leads.add_lead(conn, data.model_dump(), "admin", data.service_id)
        conn.commit()
        if not ok:
            raise HTTPException(status_code=400, detail=f"Not added: {reason}")
        return {"message": "added"}
    finally:
        conn.close()


@router.post("/import")
def import_csv(request: CsvImportRequest):
    import csv
    import io

    conn = connect()
    try:
        if request.service_id:
            _service_or_404(conn, request.service_id)
        rows = csv.DictReader(io.StringIO(request.csv_text.lstrip("\ufeff")))
        added, skipped = le_leads.import_rows(conn, rows, "csv-upload", request.service_id)
        return {"added": added, "skipped": skipped}
    finally:
        conn.close()


@router.post("/apollo/search")
def apollo_search(request: ApolloSearchRequest):
    """Free search (no emails, no credits) for people matching a service's targeting"""
    try:
        result = le_leads.search_apollo(request.industries, request.cities, request.titles,
                                        request.sizes, page=request.page)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Apollo search failed: {e}")
    conn = connect()
    try:
        _service_or_404(conn, request.service_id)
    finally:
        conn.close()
    return result


@router.post("/apollo/reveal")
def apollo_reveal(request: ApolloRevealRequest):
    """Reveal work emails (about 1 Apollo credit per person) and add them as leads for the service"""
    conn = connect()
    try:
        service = _service_or_404(conn, request.service_id)
        try:
            found = le_leads.enrich_apollo(request.apollo_ids)
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Apollo email reveal failed: {e}")
        added, skipped = 0, {}
        for person in found:
            if not person["email"]:
                reason = "no email found"
            elif person["email_status"] not in ("verified", "likely to engage"):
                # Unverified/guessed emails bounce and hurt the Gmail sender reputation
                reason = f"email {person['email_status'] or 'unverified'}"
            else:
                ok, reason = le_leads.add_lead(conn, person, "apollo", service["id"])
                if ok:
                    added += 1
                    continue
            skipped[reason] = skipped.get(reason, 0) + 1
        missing = len(request.apollo_ids) - len(found)
        if missing > 0:
            skipped["not matched"] = missing
        conn.commit()
        logger.info("Apollo reveal for %s: %d requested, %d added", service["name"], len(request.apollo_ids), added)
        return {"added": added, "skipped": skipped}
    finally:
        conn.close()


# ---------- services ----------
@router.get("/services")
def list_services():
    conn = connect()
    try:
        return [dict(r) for r in le_services.list_services(conn)]
    finally:
        conn.close()


def _save_service(data: ServiceData, service_id=None):
    conn = connect()
    try:
        return dict(le_services.save_service(conn, data.model_dump(exclude_none=True), service_id))
    except LookupError:
        raise HTTPException(status_code=404, detail="Service not found")
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=400, detail="A service with this name already exists")
    finally:
        conn.close()


@router.post("/services", status_code=201)
def create_service(data: ServiceData):
    return _save_service(data)


@router.put("/services/{service_id}")
def update_service(service_id: int, data: ServiceData):
    return _save_service(data, service_id)


@router.delete("/services/{service_id}")
def delete_service(service_id: int):
    conn = connect()
    try:
        _service_or_404(conn, service_id)
        le_services.delete_service(conn, service_id)
        return {"message": "deleted"}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    finally:
        conn.close()


@router.delete("/{lead_id}")
def delete_lead(lead_id: int):
    conn = connect()
    try:
        _lead_or_404(conn, lead_id)
        conn.execute("DELETE FROM leads WHERE id=?", (lead_id,))
        conn.commit()
        return {"message": "deleted"}
    finally:
        conn.close()


@router.get("/campaigns")
def list_campaigns():
    conn = connect()
    try:
        rows = conn.execute(
            "SELECT c.*, COUNT(l.id) leads, s.name service_name, "
            "(SELECT COUNT(*) FROM emails e WHERE e.campaign_id=c.id) emails_sent, "
            "(SELECT COUNT(*) FROM wa_messages w WHERE w.campaign_id=c.id) whatsapp_sent "
            "FROM campaigns c LEFT JOIN leads l ON l.campaign_id=c.id "
            "LEFT JOIN services s ON s.id=c.service_id GROUP BY c.id ORDER BY c.id DESC").fetchall()
        return [dict(r) for r in rows]
    finally:
        conn.close()


@router.post("/campaigns", status_code=201)
def create_campaign(request: CampaignRequest):
    conn = connect()
    try:
        _service_or_404(conn, request.service_id)
        service_filter = "(service_id=? OR service_id IS NULL)" if request.include_untagged else "service_id=?"
        rows = conn.execute(
            f"SELECT id FROM leads WHERE status='new' AND campaign_id IS NULL AND email IS NOT NULL "
            f"AND city LIKE ? AND {service_filter}",
            (f"%{request.city}%", request.service_id)).fetchall()
        if not rows:
            raise HTTPException(status_code=400, detail="No new leads with an email for this service match these filters")
        cid = mailer.create_campaign(conn, request.name, [r["id"] for r in rows], service_id=request.service_id)
        return {"id": cid, "leads": len(rows)}
    finally:
        conn.close()


@router.get("/due")
def preview_due():
    """Emails that would be sent now, fully rendered (nothing is sent)."""
    conn = connect()
    try:
        out = []
        for lead, step, _reply_to, first_subject in mailer.due_emails(conn):
            subject, body = mailer.render(f"step{step}", lead, lead["language"] or "id")
            if first_subject and step > 1:
                subject = f"Re: {first_subject}"
            out.append({"lead_id": lead["id"], "email": lead["email"], "company": lead["company"],
                        "tz": lead["tz"], "step": step, "subject": subject,
                        "language": lead["language"] or "id",
                        "body": body + mailer.UNSUBSCRIBE_LINES[lead["language"] or "id"]})
        return out
    finally:
        conn.close()


@router.post("/send")
def start_send(request: SendRequest):
    with _job_lock:
        if _job["running"]:
            raise HTTPException(status_code=409, detail="A send job is already running")
        _job.update(running=True, started_at=datetime.now(timezone.utc).isoformat(),
                    finished_at=None, sent=0, log=[], error=None)
    threading.Thread(target=_run_send_job, args=(request.ignore_hours,), daemon=True).start()
    return {"message": "started"}


@router.get("/job")
def job_status():
    return _job


@router.post("/sync")
def sync_status():
    """Read Gmail for replies and bounces, then close finished sequences."""
    conn = connect()
    try:
        lines = []
        counts = le_status.sync(conn, log=lines.append)
        closed = mailer.close_finished_sequences(conn)
        return {**counts, "closed_no_reply": closed, "log": lines}
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Gmail check failed: {e}")
    finally:
        conn.close()


@router.get("/needs-action")
def needs_action():
    conn = connect()
    try:
        return [dict(r) for r in le_status.needs_action(conn)]
    finally:
        conn.close()


@router.get("/{lead_id}/replies")
def lead_replies(lead_id: int):
    conn = connect()
    try:
        return [dict(r) for r in conn.execute(
            "SELECT received_at, subject, body, classification FROM replies WHERE lead_id=? ORDER BY id DESC",
            (lead_id,))]
    finally:
        conn.close()


@router.get("/meetings/proposal/{lead_id}")
def meeting_proposal(lead_id: int):
    conn = connect()
    try:
        lead = _lead_or_404(conn, lead_id)
        slots = meetings.propose_slots(lead["tz"] or "WIB")
        subject, body = meetings.proposal_email(lead, slots)
        return {"email": ("WhatsApp +" + lead["phone"]) if meetings.uses_whatsapp(lead) else lead["email"],
                "subject": subject, "body": body,
                "slots": [local.strftime("%Y-%m-%d %H:%M") for local, _ in slots]}
    finally:
        conn.close()


@router.post("/meetings/proposal/{lead_id}")
def send_meeting_proposal(lead_id: int):
    conn = connect()
    try:
        lead = _lead_or_404(conn, lead_id)
        try:
            via = meetings.send_proposal(conn, lead, meetings.propose_slots(lead["tz"] or "WIB"))
        except (ValueError, RuntimeError) as e:
            raise HTTPException(status_code=400, detail=str(e))
        return {"message": f"Proposal sent by {via} to {lead['email'] or '+' + lead['phone']}"}
    finally:
        conn.close()


@router.post("/meetings/book")
def book_meeting(request: BookRequest):
    conn = connect()
    try:
        lead = _lead_or_404(conn, request.lead_id)
        try:
            local = datetime.strptime(request.local_time, "%Y-%m-%d %H:%M")
        except ValueError:
            raise HTTPException(status_code=400, detail="Use the format YYYY-MM-DD HH:MM")
        if not request.link.strip():
            raise HTTPException(status_code=400, detail="A meeting link is required")
        tz = lead["tz"] or "WIB"
        start_utc = (local - timedelta(hours=le_leads.TZ_OFFSET[tz])).replace(tzinfo=timezone.utc)
        try:
            via = meetings.book(conn, lead, start_utc, request.link.strip())
        except (ValueError, RuntimeError) as e:
            raise HTTPException(status_code=400, detail=str(e))
        return {"message": f"Invite sent by {via} to {lead['email'] or '+' + lead['phone']} "
                           f"for {meetings.format_id(local)} {tz}"}
    finally:
        conn.close()


@router.get("/meetings")
def upcoming_meetings():
    conn = connect()
    try:
        out = []
        for m in meetings.upcoming(conn):
            local = datetime.fromisoformat(m["start_utc"]).replace(tzinfo=None) + \
                timedelta(hours=le_leads.TZ_OFFSET.get(m["tz"], 7))
            out.append({**dict(m), "local_label": f"{meetings.format_id(local)} {m['tz']}"})
        return out
    finally:
        conn.close()


@router.get("/settings")
def get_settings():
    c = le_config
    return {
        "gmail_address": c.GMAIL_ADDRESS, "password_set": bool(c.GMAIL_APP_PASSWORD),
        "sender_name": c.SENDER_NAME, "company_name": c.COMPANY_NAME, "offer": c.OFFER, "offer_en": c.OFFER_EN,
        "booking_link": c.BOOKING_LINK, "meeting_link": c.MEETING_LINK,
        "daily_limit": c.DAILY_LIMIT, "gap_seconds": [c.MIN_GAP_SECONDS, c.MAX_GAP_SECONDS],
        "send_hours": [c.SEND_START_HOUR, c.SEND_END_HOUR], "followup_days": c.FOLLOWUP_DAYS,
        "apollo_configured": bool(c.APOLLO_API_KEY), "google_maps_configured": bool(c.GOOGLE_MAPS_API_KEY),
        "wa_daily_limit": c.WA_DAILY_LIMIT, "wa_gap_seconds": [c.WA_MIN_GAP_SECONDS, c.WA_MAX_GAP_SECONDS],
        "env_file": str(c.BASE_DIR / ".env"),
    }


class SettingsUpdate(BaseModel):
    gmail_address: str
    gmail_app_password: str = ""  # empty = keep the current one
    sender_name: str
    company_name: str
    offer: str
    offer_en: Optional[str] = None  # None = leave unchanged
    booking_link: str = ""
    meeting_link: str = ""
    daily_limit: int = Field(ge=1, le=500)
    gap_seconds: List[int] = Field(min_length=2, max_length=2)
    send_hours: List[int] = Field(min_length=2, max_length=2)
    followup_days: List[int] = Field(min_length=2, max_length=2)
    apollo_api_key: str = ""  # empty = keep the current one
    clear_apollo_key: bool = False
    google_maps_api_key: str = ""  # empty = keep the current one
    clear_google_key: bool = False
    wa_daily_limit: Optional[int] = Field(None, ge=1, le=200)
    wa_gap_seconds: Optional[List[int]] = Field(None, min_length=2, max_length=2)


@router.put("/settings")
def update_settings(data: SettingsUpdate):
    """Save settings to the lead engine's .env; they apply immediately"""
    min_gap, max_gap = data.gap_seconds
    start, end = data.send_hours
    first, second = data.followup_days
    if "@" not in data.gmail_address:
        raise HTTPException(status_code=400, detail="Gmail address is not valid")
    if not 0 <= min_gap <= max_gap <= 3600:
        raise HTTPException(status_code=400, detail="Gap seconds: min must be ≤ max, both 0-3600")
    if not 0 <= start < end <= 24:
        raise HTTPException(status_code=400, detail="Send hours: start must be before end, within 0-24")
    if not 1 <= first < second <= 60:
        raise HTTPException(status_code=400, detail="Follow-up days: first must be before second, within 1-60")

    updates = {
        "GMAIL_ADDRESS": data.gmail_address, "SENDER_NAME": data.sender_name,
        "COMPANY_NAME": data.company_name, "OFFER": data.offer,
        "BOOKING_LINK": data.booking_link, "MEETING_LINK": data.meeting_link,
        "DAILY_LIMIT": data.daily_limit, "MIN_GAP_SECONDS": min_gap, "MAX_GAP_SECONDS": max_gap,
        "SEND_START_HOUR": start, "SEND_END_HOUR": end, "FOLLOWUP_DAYS": f"{first},{second}",
    }
    if data.gmail_app_password.strip():
        updates["GMAIL_APP_PASSWORD"] = data.gmail_app_password
    if data.offer_en is not None:
        updates["OFFER_EN"] = data.offer_en
    if data.clear_apollo_key:
        updates["APOLLO_API_KEY"] = ""
    elif data.apollo_api_key.strip():
        updates["APOLLO_API_KEY"] = data.apollo_api_key
    if data.wa_daily_limit:
        updates["WA_DAILY_LIMIT"] = data.wa_daily_limit
    if data.wa_gap_seconds:
        wa_min, wa_max = data.wa_gap_seconds
        if not 30 <= wa_min <= wa_max <= 3600:
            raise HTTPException(status_code=400, detail="WhatsApp gap: min must be ≤ max, both 30-3600 seconds")
        updates.update(WA_MIN_GAP_SECONDS=wa_min, WA_MAX_GAP_SECONDS=wa_max)
    if data.clear_google_key:
        updates["GOOGLE_MAPS_API_KEY"] = ""
    elif data.google_maps_api_key.strip():
        updates["GOOGLE_MAPS_API_KEY"] = data.google_maps_api_key
    try:
        le_config.save(updates)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    logger.info("Lead engine settings updated: %s", ", ".join(sorted(updates)))
    return get_settings()


@router.post("/settings/test-login")
def test_gmail_login():
    """Log in to Gmail SMTP and IMAP with the saved settings (sends nothing)"""
    import imaplib

    try:
        mailer.smtp_connection().quit()
        imap = imaplib.IMAP4_SSL(le_config.IMAP_HOST)
        imap.login(le_config.GMAIL_ADDRESS, le_config.GMAIL_APP_PASSWORD)
        imap.logout()
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Gmail login failed: {e}")
    return {"message": f"Gmail login OK for {le_config.GMAIL_ADDRESS}"}


@router.get("/templates")
def get_templates():
    """Every template in Bahasa Indonesia ("id") and English ("en", for leads outside Indonesia)"""
    out = []
    for language in mailer.LANGUAGES:
        for name, (label, extra) in mailer.TEMPLATES.items():
            subject, body = mailer.load_template(name, language)
            fields = mailer.lead_fields(mailer.sample_lead(), language, **extra)
            out.append({"name": name, "language": language, "label": label, "subject": subject, "body": body,
                        "placeholders": sorted(fields)})
        for name, (label, _extra) in whatsapp.TEMPLATES.items():
            out.append({"name": name, "language": language, "label": label, "subject": None,
                        "body": whatsapp.load_template(name, language),
                        "placeholders": sorted(mailer.lead_fields(mailer.sample_lead(), language))})
    return out


class TemplateUpdate(BaseModel):
    subject: str = ""  # WhatsApp templates have none
    body: str
    language: str = "id"


@router.put("/templates/{name}")
def update_template(name: str, data: TemplateUpdate):
    language = data.language
    try:
        if name in whatsapp.TEMPLATES:
            whatsapp.save_template(name, data.body, language)
        else:
            mailer.save_template(name, data.subject, data.body, language)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    logger.info("Lead engine template %s (%s) updated", name, language)
    conn = connect()
    try:
        first = conn.execute("SELECT id FROM services WHERE active=1 ORDER BY id LIMIT 1").fetchone()
        sample = mailer.sample_lead(conn, first["id"] if first else None)
    finally:
        conn.close()
    if name in whatsapp.TEMPLATES:
        return {"message": "saved", "preview_subject": "", "preview_body": whatsapp.render(name, sample, language)}
    subject, body = mailer.render(name, sample, language, **mailer.TEMPLATES[name][1])
    return {"message": "saved", "preview_subject": subject, "preview_body": body}


@router.post("/settings/test-email")
def send_test_email():
    conn = connect()
    try:
        first = conn.execute("SELECT id FROM services WHERE active=1 ORDER BY id LIMIT 1").fetchone()
        sample = mailer.sample_lead(conn, first["id"] if first else None)
    finally:
        conn.close()
    try:
        subject, body = mailer.render("step1", sample)
        server = mailer.smtp_connection()
        try:
            mailer.send(server, mailer.build_message(le_config.GMAIL_ADDRESS, subject, body))
        finally:
            server.quit()
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Gmail send failed: {e}")
    return {"message": f"Test email sent to {le_config.GMAIL_ADDRESS}"}


@router.get("/export")
def export_csv():
    conn = connect()
    try:
        path = le_status.export_csv(conn)
    finally:
        conn.close()
    return FileResponse(Path(path), media_type="text/csv", filename=Path(path).name)


# ---------- crawl ----------
class CrawlStartRequest(BaseModel):
    service_id: int
    cities: List[str] = []
    categories: List[str] = []
    websites: str = ""  # one URL or domain per line
    max_companies: int = Field(50, ge=1, le=300)
    sources: List[str] = ["osm"]  # "osm" (OpenStreetMap, free) and/or "google" (Google Maps, paid API)


class CrawlResultsRequest(BaseModel):
    result_ids: List[int] = Field(min_length=1, max_length=1000)


@router.get("/crawl/options")
def crawl_options(service_id: Optional[int] = Query(None)):
    suggested = ["company"]
    if service_id:
        conn = connect()
        try:
            suggested = crawler.categories_for_service(_service_or_404(conn, service_id)["industries"])
        finally:
            conn.close()
    return {"categories": [{"key": k, "label": v[0]} for k, v in crawler.CATEGORIES.items()],
            "suggested": suggested, "google_configured": bool(le_config.GOOGLE_MAPS_API_KEY),
            "google_queries": crawler.GOOGLE_QUERIES}


@router.post("/crawl/start", status_code=201)
def crawl_start(request: CrawlStartRequest):
    conn = connect()
    try:
        _service_or_404(conn, request.service_id)
    finally:
        conn.close()
    websites = [w.strip() for w in re.split(r"[\s,]+", request.websites) if w.strip()][:300]
    cities = [c.strip() for c in request.cities if c.strip()]
    try:
        run_id = crawler.start(request.service_id, cities, request.categories, websites, request.max_companies,
                               request.sources)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=409, detail=str(e))
    logger.info("Crawl %s started: cities=%s categories=%s websites=%d", run_id, cities, request.categories, len(websites))
    return {"id": run_id}


@router.post("/crawl/stop")
def crawl_stop():
    crawler.stop()
    return {"message": "stopping"}


@router.get("/crawl/runs")
def crawl_runs():
    conn = connect()
    try:
        crawler.recover_interrupted(conn)
        rows = conn.execute(
            "SELECT r.id, r.service_id, s.name service_name, r.cities, r.categories, r.sources, r.max_companies, r.status, "
            "r.companies, r.emails, r.started_at, r.finished_at, "
            "(SELECT COUNT(*) FROM crawl_results x WHERE x.run_id=r.id AND x.status='new') to_review "
            "FROM crawl_runs r LEFT JOIN services s ON s.id=r.service_id ORDER BY r.id DESC LIMIT 20").fetchall()
        return {"running_id": crawler.running_id(), "runs": [dict(r) for r in rows]}
    finally:
        conn.close()


@router.get("/crawl/runs/{run_id}")
def crawl_run(run_id: int):
    conn = connect()
    try:
        crawler.recover_interrupted(conn)
        run = conn.execute("SELECT r.*, s.name service_name FROM crawl_runs r "
                           "LEFT JOIN services s ON s.id=r.service_id WHERE r.id=?", (run_id,)).fetchone()
        if not run:
            raise HTTPException(status_code=404, detail="Crawl not found")
        results = conn.execute("SELECT * FROM crawl_results WHERE run_id=? ORDER BY status='no_email', id",
                               (run_id,)).fetchall()
        return {"run": dict(run), "results": [dict(r) for r in results]}
    finally:
        conn.close()


@router.post("/crawl/runs/{run_id}/add")
def crawl_add(run_id: int, request: CrawlResultsRequest):
    """Turn reviewed crawl results into leads for the crawl's service"""
    conn = connect()
    try:
        run = conn.execute("SELECT * FROM crawl_runs WHERE id=?", (run_id,)).fetchone()
        if not run:
            raise HTTPException(status_code=404, detail="Crawl not found")
        added, skipped = 0, {}
        marks = ",".join("?" * len(request.result_ids))
        rows = conn.execute(f"SELECT * FROM crawl_results WHERE run_id=? AND status='new' AND id IN ({marks})",
                            (run_id, *request.result_ids)).fetchall()
        for r in rows:
            ok, reason = le_leads.add_lead(
                conn, {"company": r["company"], "email": r["email"], "city": r["city"], "industry": r["industry"],
                       "contact_name": r["contact_name"] or "", "title": r["title"] or "", "domain": r["domain"],
                       "phone": r["phone"] or "", "phone_is_wa": r["phone_is_wa"]},
                f"crawl:{r['found_on'] or r['website']}", run["service_id"], allow_generic=True)
            conn.execute("UPDATE crawl_results SET status=? WHERE id=?", ("added" if ok else "skipped", r["id"]))
            if ok:
                added += 1
            else:
                skipped[reason] = skipped.get(reason, 0) + 1
        conn.commit()
        return {"added": added, "skipped": skipped}
    finally:
        conn.close()


@router.post("/crawl/runs/{run_id}/dismiss")
def crawl_dismiss(run_id: int, request: CrawlResultsRequest):
    conn = connect()
    try:
        marks = ",".join("?" * len(request.result_ids))
        conn.execute(f"UPDATE crawl_results SET status='dismissed' WHERE run_id=? AND status='new' AND id IN ({marks})",
                     (run_id, *request.result_ids))
        conn.commit()
        return {"message": "dismissed"}
    finally:
        conn.close()


# ---------- WhatsApp (WAHA) ----------
class WaCampaignRequest(BaseModel):
    name: str
    service_id: int
    city: str = ""
    include_untagged: bool = False


class WaPhoneRequest(BaseModel):
    phone: str
    text: str = ""


_wa_job = {"running": False, "started_at": None, "finished_at": None, "sent": 0, "log": [], "error": None}
_wa_stop = threading.Event()


def _run_wa_job(ignore_hours: bool):
    def log(line):
        _wa_job["log"].append(f"{datetime.now():%H:%M:%S} {line.strip()}")
        del _wa_job["log"][:-200]

    conn = connect()
    try:
        _wa_job["sent"] = whatsapp.run_due(conn, log=log, ignore_hours=ignore_hours, stop=_wa_stop)
    except Exception as e:
        logger.error("WhatsApp send job failed: %s", e, exc_info=True)
        _wa_job["error"] = str(e)
        log(f"Error: {e}")
    finally:
        conn.close()
        _wa_job["running"] = False
        _wa_job["finished_at"] = datetime.now(timezone.utc).isoformat()


def _waha(func, *args):
    try:
        return func(*args)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e))


@router.get("/wa/status")
def wa_status():
    conn = connect()
    try:
        try:
            session, error = whatsapp.session_status(), None
        except RuntimeError as e:
            session, error = {"status": "UNAVAILABLE", "me": None}, str(e)
        me = session.get("me") or {}
        return {
            "status": session["status"], "error": error,
            "number": (me.get("id") or "").split("@")[0], "name": me.get("pushName") or "",
            "sent_today": whatsapp.sent_today(conn), "daily_limit": le_config.WA_DAILY_LIMIT,
            "due_now": len(whatsapp.due_messages(conn)),
            "sent_total": conn.execute("SELECT COUNT(*) FROM wa_messages").fetchone()[0],
            "job": {k: v for k, v in _wa_job.items() if k != "log"},
        }
    finally:
        conn.close()


@router.post("/wa/connect")
def wa_connect():
    _waha(whatsapp.start_session)
    return {"message": "starting"}


@router.get("/wa/qr")
def wa_qr():
    return {"qr": _waha(whatsapp.qr_code)}


@router.post("/wa/pairing-code")
def wa_pairing_code(request: WaPhoneRequest):
    phone = whatsapp.normalize_phone(request.phone)
    if not phone:
        raise HTTPException(status_code=400, detail="Enter your WhatsApp number, e.g. 0812xxxxxxx")
    return {"code": _waha(whatsapp.request_pairing_code, phone)}


@router.post("/wa/logout")
def wa_logout():
    _waha(whatsapp.logout_session)
    return {"message": "logged out"}


@router.post("/wa/test")
def wa_test(request: WaPhoneRequest):
    text = request.text.strip() or f"Tes WhatsApp dari {le_config.COMPANY_NAME} lead engine."
    phone = _waha(whatsapp.send_test, request.phone, text)
    return {"message": f"Test message sent to +{phone}"}


@router.get("/wa/eligible")
def wa_eligible(service_id: int, city: str = "", include_untagged: bool = False):
    conn = connect()
    try:
        return {"leads": len(whatsapp.eligible_leads(conn, service_id, city, include_untagged))}
    finally:
        conn.close()


@router.post("/wa/campaigns", status_code=201)
def wa_create_campaign(request: WaCampaignRequest):
    conn = connect()
    try:
        _service_or_404(conn, request.service_id)
        ids = whatsapp.eligible_leads(conn, request.service_id, request.city, request.include_untagged)
        if not ids:
            raise HTTPException(status_code=400, detail="No new leads with a WhatsApp number match these filters")
        cid = whatsapp.create_campaign(conn, request.name, ids, request.service_id)
        return {"id": cid, "leads": len(ids)}
    finally:
        conn.close()


@router.get("/wa/due")
def wa_due():
    """WhatsApp messages that would be sent now, fully rendered (nothing is sent)."""
    conn = connect()
    try:
        return [{"lead_id": lead["id"], "phone": lead["phone"], "company": lead["company"], "tz": lead["tz"],
                 "step": step, "language": lead["language"] or "id", "body": whatsapp.message_text(lead, step)}
                for lead, step in whatsapp.due_messages(conn)]
    finally:
        conn.close()


@router.post("/wa/send")
def wa_send(request: SendRequest):
    with _job_lock:
        if _wa_job["running"]:
            raise HTTPException(status_code=409, detail="WhatsApp messages are already being sent")
        _wa_stop.clear()
        _wa_job.update(running=True, started_at=datetime.now(timezone.utc).isoformat(),
                       finished_at=None, sent=0, log=[], error=None)
    threading.Thread(target=_run_wa_job, args=(request.ignore_hours,), daemon=True).start()
    return {"message": "started"}


@router.post("/wa/stop")
def wa_stop():
    _wa_stop.set()
    return {"message": "stopping"}


@router.get("/wa/job")
def wa_job():
    return _wa_job


@router.post("/wa/sync")
def wa_sync():
    """Read WhatsApp chats for replies, then close finished WhatsApp sequences."""
    conn = connect()
    try:
        lines = []
        counts = _waha(whatsapp.sync, conn, lines.append)
        closed = whatsapp.close_finished_sequences(conn)
        return {**counts, "closed_no_reply": closed, "log": lines}
    finally:
        conn.close()


class CrawlPhoneRequest(BaseModel):
    phone: str = ""  # empty clears it


@router.put("/crawl/results/{result_id}/whatsapp")
def crawl_set_whatsapp(result_id: int, request: CrawlPhoneRequest):
    """Set or fix the WhatsApp number of a crawl result before adding it as a lead"""
    conn = connect()
    try:
        crawler.ensure_schema(conn)
        row = conn.execute("SELECT * FROM crawl_results WHERE id=?", (result_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Result not found")
        if row["status"] not in ("new", "no_email"):
            raise HTTPException(status_code=400, detail="This result was already added or dismissed")
        phone = whatsapp.normalize_phone(request.phone)
        if request.phone.strip() and not whatsapp.is_mobile(phone):
            raise HTTPException(status_code=400, detail="Only mobile numbers (08xx, or +country code outside Indonesia) can receive WhatsApp, not office numbers")
        # A typed number makes a company without email reviewable as a WhatsApp lead
        status = "new" if row["email"] or phone else "no_email"
        conn.execute("UPDATE crawl_results SET phone=?, phone_is_wa=?, status=? WHERE id=?",
                     (phone, 1 if phone else 0, status, result_id))
        conn.commit()
        return dict(conn.execute("SELECT * FROM crawl_results WHERE id=?", (result_id,)).fetchone())
    finally:
        conn.close()
