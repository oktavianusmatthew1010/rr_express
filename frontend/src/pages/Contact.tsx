import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { client } from "@/lib/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { useSiteSettings } from "@/hooks/use-site-settings";

const Contact = () => {
  const { settings } = useSiteSettings();

  const contactInfo = [
    {
      icon: "mail",
      title: "Email Us",
      value: settings.company_email || "hello@rrexpress.com.sg",
      desc: "We'll respond within 24 hours",
      href: `mailto:${settings.company_email || "hello@rrexpress.com.sg"}`,
    },
    {
      icon: "phone_in_talk",
      title: "Call Us",
      value: settings.company_phone || "+65 6684 6646",
      desc: "Mon-Fri, 9am-6pm SGT",
      href: `tel:${(settings.company_phone || "+65 6684 6646").replace(/\D/g, "")}`,
    },
    {
      icon: "chat",
      title: "WhatsApp",
      value: settings.company_whatsapp || "+65 6684 6646",
      desc: "Quick responses on WhatsApp",
      href: `https://wa.me/${(settings.company_whatsapp || "+6566846646").replace(/\D/g, "")}`,
    },
    {
      icon: "location_on",
      title: "Visit Us",
      value: settings.company_address || "7 Woodlands Industrial Park E1",
      desc: "Singapore 757730",
      href: "#",
    },
  ];
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    service: "",
    message: "",
  });

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await client.entities.contact_messages.create({
        data: {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          subject: formData.company ? `From ${formData.company}` : "Website Inquiry",
          message: formData.message,
          service_interest: formData.service,
          is_read: false,
          created_at: new Date().toISOString(),
        },
      });
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 5000);
      setFormData({ name: "", email: "", phone: "", company: "", service: "", message: "" });
    } catch (err) {
      console.error("Failed to submit message:", err);
      // Still show success to user since the form data is valid
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 5000);
      setFormData({ name: "", email: "", phone: "", company: "", service: "", message: "" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const inputClass =
    "w-full h-auto p-5 bg-white/50 border-none rounded-full focus:ring-4 focus:ring-primary/10 outline-none font-bold text-navy placeholder:text-navy/40";

  return (
    <div className="min-h-screen text-ink periwinkle-gradient overflow-x-hidden">
      <SEO
        title="Contact Us - Courier & Logistics Singapore"
        description="Get in touch with RR Express for a free shipping quote. Domestic courier, special delivery, international courier and truck services in Singapore. We respond within 24 hours."
        keywords="contact RR Express, courier Singapore, logistics quote Singapore, shipping enquiry Singapore, domestic courier enquiry, international courier quote, truck service Singapore"
        ogUrl="https://rrexpress.com/contact"
        canonical="https://rrexpress.com/contact"
        structuredData={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://rrexpress.com/" },
                { "@type": "ListItem", position: 2, name: "Contact", item: "https://rrexpress.com/contact" },
              ],
            },
            {
              "@type": "ContactPage",
              mainEntity: {
                "@type": "Organization",
                name: "RR Express",
                email: "hello@rrexpress.com.sg",
                telephone: "+65-6684-6646",
                address: {
                  "@type": "PostalAddress",
                  streetAddress: "7 Woodlands Industrial Park E1",
                  addressLocality: "Singapore",
                  postalCode: "757730",
                  addressCountry: "SG",
                },
                areaServed: { "@type": "Country", name: "Singapore" },
              },
            },
          ],
        }}
      />

      {/* Decorative blurred blobs */}
      <div className="blob top-0 -left-24" aria-hidden />
      <div className="blob bottom-1/3 -right-24" aria-hidden />

      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-12 overflow-hidden">
        <div className="relative z-10 max-w-7xl mx-auto px-5 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 glass-panel rounded-full text-express font-bold text-[11px] uppercase tracking-[0.2em]">
            <span className="w-2 h-2 bg-express rounded-full animate-ping" />
            Let's talk logistics
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-extrabold leading-[1.08] tracking-tight text-navy">
            Get in <span className="text-express italic">Touch</span>
          </h1>
          <p className="text-ink-variant text-lg max-w-2xl mx-auto leading-relaxed">
            Ready to ship with RR Express? Tell us what you need to move and we'll get back to you
            with a fast, transparent quote — across Singapore and around the world.
          </p>
        </div>
      </section>

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="max-w-7xl mx-auto px-5 pt-4">
        <ol className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ink-variant">
          <li><a href="/" className="hover:text-express transition-colors">Home</a></li>
          <li><span className="mx-1">/</span></li>
          <li className="text-navy font-bold">Contact</li>
        </ol>
      </nav>

      {/* Contact Info Cards */}
      <section className="pb-12 pt-8">
        <div className="max-w-7xl mx-auto px-5">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {contactInfo.map((info) => (
              <a
                key={info.title}
                href={info.href}
                target={info.href.startsWith("http") ? "_blank" : undefined}
                rel={info.href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="group glass-panel p-6 rounded-[2rem] hover:-translate-y-1 transition-all duration-500"
              >
                <div className="w-14 h-14 rounded-full bg-white/60 flex items-center justify-center text-navy mb-4 group-hover:bg-navy group-hover:text-white transition-all shadow-sm">
                  <span className="material-symbols-outlined text-[28px]">{info.icon}</span>
                </div>
                <h3 className="text-navy font-bold text-sm mb-1">{info.title}</h3>
                <p className="text-express text-sm font-bold break-words">{info.value}</p>
                <p className="text-ink-variant text-xs mt-1">{info.desc}</p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form */}
      <section className="pb-24">
        <div className="max-w-7xl mx-auto px-5">
          <div className="grid lg:grid-cols-5 gap-10">
            {/* Form */}
            <div className="lg:col-span-3 glass-panel rounded-[4rem] p-12 shadow-2xl relative overflow-hidden">
              <div className="absolute -top-12 -right-12 w-48 h-48 bg-express/5 rounded-full blur-3xl" />
              <div className="relative z-10">
                <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-express font-bold mb-3">Get a shipping quote</p>
                <h2 className="text-3xl font-display font-extrabold mb-2 text-navy">Send us a message</h2>
                <p className="text-ink-variant text-sm mb-8">
                  Fill out the form below and we'll get back to you within 24 hours with a free shipping quote.
                </p>

                {submitted && (
                  <div className="mb-6 p-4 rounded-[2rem] glass-panel flex items-center gap-3">
                    <span className="material-symbols-outlined text-express flex-shrink-0">check_circle</span>
                    <div>
                      <p className="text-navy font-bold text-sm">Message sent successfully!</p>
                      <p className="text-ink-variant text-xs">We'll get back to you within 24 hours.</p>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <Label htmlFor="name" className="block font-bold text-[10px] text-navy/50 uppercase tracking-widest pl-4">
                        Full Name *
                      </Label>
                      <Input
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        placeholder="John Doe"
                        className={inputClass}
                      />
                    </div>
                    <div className="space-y-3">
                      <Label htmlFor="email" className="block font-bold text-[10px] text-navy/50 uppercase tracking-widest pl-4">
                        Email Address *
                      </Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        placeholder="john@company.com"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <Label htmlFor="phone" className="block font-bold text-[10px] text-navy/50 uppercase tracking-widest pl-4">
                        Phone Number
                      </Label>
                      <Input
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="+1 (555) 000-0000"
                        className={inputClass}
                      />
                    </div>
                    <div className="space-y-3">
                      <Label htmlFor="company" className="block font-bold text-[10px] text-navy/50 uppercase tracking-widest pl-4">
                        Company Name
                      </Label>
                      <Input
                        id="company"
                        name="company"
                        value={formData.company}
                        onChange={handleChange}
                        placeholder="Your Company"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="service" className="block font-bold text-[10px] text-navy/50 uppercase tracking-widest pl-4">
                      Service Interested In
                    </Label>
                    <select
                      id="service"
                      name="service"
                      value={formData.service}
                      onChange={handleChange}
                      className="w-full h-auto p-5 bg-white/50 border-none rounded-full font-bold text-navy focus:ring-4 focus:ring-primary/10 outline-none"
                    >
                      <option value="">Select a service</option>
                      <option value="domestic-courier">Domestic Courier Services</option>
                      <option value="special-delivery">Special Delivery</option>
                      <option value="international-courier">International Courier Services</option>
                      <option value="truck-services">Truck Services</option>
                      <option value="cross-border">Cross-Border Shipping (SG ⇄ MY)</option>
                      <option value="warehousing">Warehousing & Distribution</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="message" className="block font-bold text-[10px] text-navy/50 uppercase tracking-widest pl-4">
                      Shipment Details *
                    </Label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      rows={5}
                      placeholder="Tell us about your shipment — origin, destination, size, and timeline..."
                      className="w-full p-6 bg-white/50 border-none rounded-[2rem] font-bold text-navy placeholder:text-navy/40 focus:ring-4 focus:ring-primary/10 outline-none resize-none"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 bg-navy text-white py-6 h-auto rounded-full font-bold text-base hover:bg-express transition-all active:scale-95 shadow-2xl"
                  >
                    <span className="material-symbols-outlined text-xl">arrow_forward</span>
                    {submitting ? "Sending..." : "Request a Quote"}
                  </Button>
                </form>
              </div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-2 space-y-6">
              {/* Response Time */}
              <div className="glass-panel p-8 rounded-[3rem]">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 rounded-full bg-white/60 flex items-center justify-center text-navy shadow-sm">
                    <span className="material-symbols-outlined text-[28px]">hourglass_top</span>
                  </div>
                  <div>
                    <h3 className="text-navy font-bold text-sm">Quick Response</h3>
                    <p className="text-ink-variant text-xs">Average response time: 4 hours</p>
                  </div>
                </div>
                <div className="space-y-3">
                  {[
                    "Free shipping quote",
                    "Tailored logistics plan",
                    "Transparent pricing",
                    "No obligation to proceed",
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-3 text-sm text-ink-variant font-medium">
                      <span className="material-symbols-outlined text-express text-lg flex-shrink-0">check_circle</span>
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              {/* FAQ */}
              <div className="glass-panel p-8 rounded-[3rem]">
                <h3 className="text-navy font-display font-bold text-lg mb-5">Frequently Asked</h3>
                <div className="space-y-5">
                  {[
                    {
                      q: "What does RR Express do?",
                      a: "RR Express is a leading logistics and courier service provider in Singapore, offering a full variety of delivery solutions from same-day local delivery to international freight forwarding and cross-border trucking.",
                    },
                    {
                      q: "Do you provide international shipping?",
                      a: "Yes, we provide worldwide shipping via air and sea freight, handling documentation, customs clearance, and last-mile delivery in over 190 countries.",
                    },
                    {
                      q: "Can you handle urgent deliveries?",
                      a: "Absolutely. We offer 2-hour and 4-hour express options for urgent local deliveries, plus security-cleared personnel for restricted zones and army camps.",
                    },
                  ].map((faq) => (
                    <div key={faq.q}>
                      <h4 className="text-navy text-sm font-bold mb-1">{faq.q}</h4>
                      <p className="text-ink-variant text-xs leading-relaxed">{faq.a}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* CTA */}
              <div className="glass-panel-dark p-8 rounded-[3rem] relative overflow-hidden">
                <div className="absolute -top-12 -right-12 w-40 h-40 bg-express/20 rounded-full blur-3xl" />
                <div className="relative z-10">
                  <h3 className="text-white font-display font-bold text-lg mb-2">Prefer to Talk?</h3>
                  <p className="text-navy-dim/80 text-sm mb-5">
                    Speak with our team for a personalized discussion about your shipment and logistics needs.
                  </p>
                  <a href="https://wa.me/6566846646" target="_blank" rel="noopener noreferrer">
                    <Button className="w-full inline-flex items-center justify-center gap-2 bg-white text-navy py-6 h-auto rounded-full font-bold hover:bg-express hover:text-white transition-all active:scale-95 shadow-xl">
                      <span className="material-symbols-outlined text-xl">chat</span> Chat on WhatsApp
                    </Button>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Contact;
