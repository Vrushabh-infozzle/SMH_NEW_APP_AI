#!/usr/bin/env bash
# Phase 0 — VPS hardening. REVIEW before running. Run as root on a fresh Ubuntu/Debian VPS.
set -euo pipefail
SSH_PORT="${SSH_PORT:-22}"

apt-get update -y && apt-get upgrade -y
apt-get install -y ufw fail2ban unattended-upgrades

# Firewall — only SSH + HTTP/HTTPS. Postgres stays internal (never published in compose).
ufw default deny incoming
ufw default allow outgoing
ufw allow "${SSH_PORT}"/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

systemctl enable --now fail2ban
dpkg-reconfigure -f noninteractive unattended-upgrades || true

# SSH key-only — ⚠️ enable ONLY after confirming your key login works:
# sed -i 's/^#\?PasswordAuthentication.*/PasswordAuthentication no/' /etc/ssh/sshd_config
# sed -i 's/^#\?PermitRootLogin.*/PermitRootLogin prohibit-password/' /etc/ssh/sshd_config
# systemctl restart ssh

echo "✅ Firewall: only ${SSH_PORT}, 80, 443 open. fail2ban + auto-updates on."
echo "⚠️ Enable the SSH key-only lines manually after verifying your key."
