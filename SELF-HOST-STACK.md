# Star Magic Healing — Self-hosted Stack (VPS) + Security + Backup

> Backend mới chạy **trọn gói trên VPS của bạn** bằng Docker Compose. Không SaaS DB tính phí.
> Chi phí phẳng = đúng tiền VPS. Đổi lại: **bạn tự lo backup + bảo mật** → phần đó được đặc tả kỹ ở dưới.

## Topology
```
                         Internet (HTTPS 443)
                               │
                    ┌──────────▼───────────┐
                    │  Caddy (reverse proxy │  ← TLS tự động (Let's Encrypt)
                    │   + auto HTTPS)       │     chỉ cổng 80/443 ra ngoài
                    └──────┬─────────┬──────┘
              /api, /ws    │         │   /admin (CMS)
                    ┌──────▼───┐  ┌──▼────────────┐
                    │ Fastify  │  │  Payload CMS  │   (Docker, mạng nội bộ)
                    │ gateway  │  │  (authoring)  │
                    │ +BetterAuth +WS            │
                    └──────┬───┘  └──┬────────────┘
                           │  đọc/ghi │
                       ┌───▼──────────▼───┐
                       │  PostgreSQL 16   │  ← KHÔNG expose ra internet
                       │  (Docker volume) │     chỉ mạng nội bộ Docker
                       └───────┬──────────┘
                               │ pg_dump (cron, mã hoá)
                       ┌───────▼──────────┐
                       │  Backup → OFFSITE │  (Bunny Storage / R2 / B2 / Hetzner box)
                       └──────────────────┘

   Fastify gọi ra ngoài: Anthropic (Seer) · Stripe · RevenueCat · Bunny/Vimeo (media) · FCM/Expo (push)
```

## Stack (mỗi dòng = 1 container, trừ SaaS ngoài)
| Lớp | Công nghệ | Vai trò |
|---|---|---|
| Edge | **Caddy** | reverse proxy + **HTTPS tự động** + cổng vào duy nhất |
| API | **Fastify + Zod** (Node 20, TS) | 62 REST endpoint + webhooks |
| Auth | **Better Auth** (trong Fastify) | email/pass + Google + Apple + OTP + **guest** + session rotation; user trong Postgres |
| Realtime | **@fastify/websocket** | The Seer stream từng token + community live |
| CMS | **Payload CMS** (cùng Postgres) | đội nội dung soạn meditation/blog/course/event |
| DB | **PostgreSQL 16** (Docker, nội bộ) | 1 store: app data + content + bảng auth |
| ORM | **Prisma** | schema + migration |
| Backup | **postgres-backup sidecar** (hoặc pgBackRest/WAL-G) | dump định kỳ → offsite |
| SaaS ngoài | Anthropic · Stripe · RevenueCat · Bunny · Vimeo · FCM/Expo | AI, payment, media, push |
| Migration | **script 1 lần** (vứt sau) | Laravel/WooCommerce → Postgres |

---

## 🔒 BẢO MẬT (checklist)

### Tầng hạ tầng (VPS)
- [ ] **Firewall (UFW)**: chỉ mở **80/443** + **SSH (đổi port, key-only)**. Chặn hết còn lại.
- [ ] **Postgres KHÔNG expose**: bind `127.0.0.1`/mạng Docker nội bộ, **không** mở 5432 ra internet.
- [ ] **SSH hardening**: chỉ login bằng **key**, tắt password auth, tắt root login.
- [ ] **fail2ban**: chặn brute-force SSH/đăng nhập.
- [ ] **unattended-upgrades**: tự vá lỗi bảo mật OS.
- [ ] **Caddy auto-TLS**: HTTPS bắt buộc, tự gia hạn cert; HTTP→HTTPS redirect.
- [ ] **Docker network isolation**: chỉ Caddy public; api/cms/db trong mạng nội bộ.
- [ ] **Non-root containers** + volume quyền tối thiểu.

### Tầng ứng dụng
- [ ] **Better Auth** lo: hash mật khẩu (scrypt), refresh rotation + reuse-detection, verify Google/Apple ID token. (Không tự chế crypto.)
- [ ] **@fastify/rate-limit**: siết `/auth/*`, `/ai/*`, `/community/*/report`, checkout.
- [ ] **@fastify/helmet**: security headers.
- [ ] **CORS** khoá đúng origin app.
- [ ] **Zod validation** mọi input ở rìa (đã có `packages/contracts`).
- [ ] **Authz/ownership**: chỉ sửa của mình; **tier gating server-authoritative** (không tin client).
- [ ] **Signed URL ngắn hạn** cho media premium (Bunny token auth) → hack UI cũng không tải được.
- [ ] **Idempotency key**: payment, coins, webhook.
- [ ] **Webhook signature verify**: Stripe + RevenueCat.
- [ ] **Secrets trong `.env`/Docker secrets** (KHÔNG commit): DB pass, JWT/Better Auth secret, Stripe/RevenueCat/Anthropic/Bunny keys. **Rotate** mấy key WC/Tutor cũ đã lộ.
- [ ] App: token lưu **Expo SecureStore** (đã có), HTTPS-only.

### Giám sát
- [ ] **Sentry** (lỗi) + **pino** structured logs.
- [ ] **Uptime monitor** (UptimeRobot/Healthchecks.io free) → báo khi sập.
- [ ] **Docker healthcheck** + `restart: unless-stopped` cho mọi service.

---

## 💾 BACKUP (cực quan trọng — có user trả tiền)

> Nguyên tắc: **backup phải OFFSITE** (không để cùng VPS — VPS chết là mất cả hai) và **phải test restore** (backup chưa test = chưa có backup).

### Chiến lược 3 lớp
1. **Logical dump định kỳ → offsite (bắt buộc)**
   - `pg_dump` **hằng ngày**, nén (gzip/zstd) + **mã hoá** (chứa data user) → đẩy **offsite**.
   - Nơi offsite (chọn 1): **Bunny Storage** (bạn đã có Bunny) · Cloudflare **R2** · Backblaze **B2** · **Hetzner Storage Box** (~€3/tháng).
   - Tool gọn: container **`prodrigestivill/postgres-backup-local`** (cron + nén + retention sẵn) + bước sync offsite (`rclone`).
2. **PITR (point-in-time recovery) — khuyến nghị**
   - **WAL archiving** bằng **pgBackRest** hoặc **WAL-G** → khôi phục về **bất kỳ giây nào**, không chỉ bản dump đêm qua. Đáng làm cho app có giao dịch (coins/payment).
3. **Snapshot máy (lớp 2)**
   - Bật **snapshot tự động** của nhà cung cấp VPS (Hetzner/DO ~+20% phí) làm lưới an toàn thứ hai.

### Chính sách
- **Retention**: 7 daily · 4 weekly · 3 monthly.
- **Mã hoá**: `gpg`/`age` hoặc dùng mã hoá của tool trước khi rời máy.
- **Test restore**: **hàng tháng** dựng lại từ backup ra DB tạm để chắc chắn phục hồi được.
- **Tách credential**: key offsite riêng, quyền chỉ-ghi (append-only nếu được) để ransomware không xoá được backup.

### Lệnh mẫu (rút gọn ý tưởng)
```bash
# Daily dump → encrypt → offsite (cron 02:00)
pg_dump --format=custom "$DB_URL" | zstd | age -r "$AGE_PUBKEY" > smh_$(date +%F).dump.zst.age
rclone copy smh_*.dump.zst.age bunny:smh-backups/   # offsite, append-only
# Retention + test-restore chạy script riêng hàng tuần/tháng
```

---

## Chi phí (phẳng, không metered)
- VPS: bạn đã có.
- Offsite backup: Bunny/R2/B2 vài GB → ~$1–3/tháng (hoặc dùng quota Bunny sẵn có).
- SaaS: Anthropic (theo dùng), Stripe/RevenueCat (% giao dịch), còn lại $0.
- **DB = $0 phần mềm.**

## Next (sinh file chạy được)
1. `docker-compose.yml` (caddy + api + cms + postgres + backup) + `Caddyfile` + `.env.example`.
2. Script `migrate-once.ts` (Laravel/Woo → Postgres) + `backup.sh` + `restore.sh`.
3. **Lean ERD** (theo Better Auth) + **`schema.prisma`**.
4. Hardening script VPS (ufw + fail2ban + ssh + unattended-upgrades).
