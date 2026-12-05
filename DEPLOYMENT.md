# RR Express staging deployment

The GitHub Actions workflow in `.github/workflows/deploy.yml` connects to
`ukidev@103.179.254.3` on pushes to `main` using the GitHub `staging`
environment. It sends the commit SHA to
`/usr/local/bin/deploy-rr-express`, which builds the Vite frontend and FastAPI
backend in a new release under `/opt/rr-express`. Nginx serves the frontend and
proxies `/api` and `/uploads` to FastAPI on localhost port `8800`. The public
staging URL is `https://staging.rrexpress.com.sg`.

## One-time server setup

These instructions assume a Debian/Ubuntu server with systemd and Nginx.
Confirm port `8800` is free and identify the site's existing HTTPS vhost before
changing anything. Install Git, curl, GNU coreutils/tar, util-linux (`flock`),
Python 3.11 or newer with `venv`, and Node.js 22.13+ with npm available to a
non-interactive SSH session.

1. Create a dedicated `rr-express` system user and group for FastAPI. Keep
   `ukidev` as the SSH/build user. Provision the app directories only; do not
   change ownership or permissions on `/opt`.

   ```bash
   sudo install -d -o ukidev -m 0755 /opt/rr-express /opt/rr-express/releases
   sudo install -d -m 0755 /opt/rr-express/shared
   sudo install -d -o rr-express -g rr-express -m 0750 \
     /opt/rr-express/shared/{data,uploads,logs}
   ```

2. Create a bare checkout at `/opt/rr-express/repo.git` as `ukidev` with
   `origin` pointing to `oktavianusmatthew1010/rr_express`. For a private repo
   use a separate read-only GitHub deploy key. This is not the key GitHub
   Actions uses to sign into the server.
3. Create `/opt/rr-express/shared/backend.env` as a root-owned `0600` systemd
   environment file. Use `deploy/staging.env.example` as the starting point.
   Admin login stays disabled until staging-specific `ADMIN_USERNAME`,
   `ADMIN_PASSWORD_HASH`, and `ADMIN_TOKEN_SECRET` are configured. Keep
   `LOAD_MOCK_DATA_ON_STARTUP=false`. For SQLite, use
   `DATABASE_URL=sqlite+aiosqlite:////opt/rr-express/shared/data/app.db`.
   Back up any existing database and uploads, and migrate them into the shared
   directories before the first deploy. Apply ownership for the `rr-express`
   service user to the migrated data. Do not copy the development `.env`.
4. From a reviewed source checkout, install the deployment wrapper as root
   and install and enable the service without starting it yet:

   ```bash
   sudo install -o root -g root -m 0755 deploy/deploy-rr-express.sh /usr/local/bin/deploy-rr-express
   sudo install -o root -g root -m 0644 deploy/rr-express.service /etc/systemd/system/rr-express.service
   sudo systemctl daemon-reload
   sudo systemctl enable rr-express.service
   ```

   Using `visudo`, grant `ukidev` passwordless access only to these specific
   service operations (adjust the `systemctl` path in both places if needed):

   ```sudoers
   ukidev ALL=(root) NOPASSWD: /usr/bin/systemctl restart rr-express.service, /usr/bin/systemctl stop rr-express.service
   ```

5. Authorize a dedicated SSH automation key for `ukidev` with forwarding and
   interactive access disabled. Install the forced-command wrapper, which
   accepts only `/usr/local/bin/deploy-rr-express` followed by one lowercase
   40-digit hex SHA, and pin the automation key to it:

   ```bash
   sudo install -o root -g root -m 0755 \
     deploy/deploy-rr-express-github.sh /usr/local/bin/deploy-rr-express-github
   ```

   ```authorized_keys
   restrict,command="/usr/local/bin/deploy-rr-express-github" ssh-ed25519 AAAAC3Nza... github-actions-staging
   ```

   Keep a separate key for interactive administration and never reuse the
   automation key for it. If SSH is private, use an Actions runner with access
   to that network rather than opening SSH to the internet.
6. For HTTPS, enable `deploy/staging-http.nginx.conf` first and create the
   webroot at `/var/www/rr-express-acme`. Request the certificate using
   Certbot's webroot challenge. Install `deploy/rr-express.nginx.conf` as
   `/etc/nginx/snippets/rr-express.conf`, then enable
   `deploy/staging-https.nginx.conf`. Run `sudo nginx -t` before reloading
   Nginx. The HTTPS vhost asks search engines not to index staging; it is
   still publicly accessible.

## Activate the staging content editor

On the server, set a staging-only username and password and restart FastAPI:

```bash
sudo python3 /opt/rr-express/current/backend/set_admin_password.py \
  --env-file /opt/rr-express/shared/backend.env
sudo systemctl restart rr-express.service
```

Enter the password at the hidden prompt, then sign in at
`https://staging.rrexpress.com.sg/admin` and open **Website Content**.
Changes go live on staging when you select **Publish section**. Running the
credential command again invalidates existing admin sessions.

## GitHub configuration

In `oktavianusmatthew1010/rr_express`, open **Settings > Environments** and
create or select `staging`. Restrict deployments to `main`; add reviewer
approval if required for your release process.

| Type | Name | Value |
| --- | --- | --- |
| Variable | `DEPLOY_USER` | Optional override, defaults to `ukidev` |
| Variable | `DEPLOY_PORT` | Optional, defaults to `22` |
| Secret | `DEPLOY_SSH_KEY` | Private key for the dedicated automation account |
| Secret | `DEPLOY_KNOWN_HOSTS` | Verified `known_hosts` entry for `103.179.254.3` |

Verify the server's public SSH host key through its console or another trusted
channel before saving the `known_hosts` entry. For a nonstandard port, use
`[103.179.254.3]:PORT` in the entry. Keep private keys out of Git and chat.

Once the repo, server script, and GitHub environment are ready, merge the
workflow into `main`. Check the Actions log and run
`curl --fail http://127.0.0.1:8800/health` from the server. After enabling the
vhost, verify the home page, a deep link such as `/services`, the contact
form, and admin login over HTTPS.

## Rollback and storage

Build failures leave the active release unchanged. If FastAPI fails to start
or respond to its health check after the release switch, the script restores
the previous release symlink and restarts FastAPI. This rolls back application
files only, not database schema changes or writes. Back up production data
before upgrades that change the database.

Review disk usage periodically and prune inactive directories under
`/opt/rr-express/releases`, keeping at least the current and previous known-good
releases. Do not prune while a deployment is running or delete `shared`.
