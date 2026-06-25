# Old API — real data (verified by live calls)

> Called production `https://api.starmagichealing.org/api/` with the test account
> (`androidtest@infozzle.com`, Infinity/active). 12 endpoints, all HTTP 200. This is the **real
> shape** of the data we migrate/reshape — different from the new app's clean mock DTOs.

## Endpoints verified (all 200)
`POST /login` · `GET /getuserinfo` · `GET /get-home` · `GET /get-blogs` · `GET /get-yoga-videos`
· `GET /get-exercise-videos` · `GET /free-healing` · `GET /membershipbonuses` ·
`GET /workshopResourcesList` · `POST /get-user-notifications` ·
`GET /woo-api/wp-json/wc/v1/subscriptions` · `GET /get-playlist-meditations` · `GET /get-vimeo-video`

## Real shapes (key)

**Auth** — `POST /login {username,password}` →
`{ token(JWT, ~6mo), user_id:29101(int), user_email, user_nicename, user_display_name:"vrushabh-test", token_expires:1797668196 }` — **no refresh_token, no avatar**.
`GET /getuserinfo` → `{ status, user_id(int), user_email, user_nicename, user_display_name, loggedin, subscription_status:"active", billing_address_1/2, billing_city, billing_postcode, billing_state, billing_phone, subscribed_days:"820"(str) }`.

**Home** — `GET /get-home` → `{ status, message, subscription_status(bool), data:{…} }` where data =
- `recommended_meditations[]` `{ id(int), title, description(HTML), likeCount(int), liked, duration:"26:26", poster_image, poster_image_medium, unlocked, audio_file }`
- `curated_playlists[]` `{ id, title, description(HTML), image, unlocked }`
- `latest_meditation` (single, same as meditation)
- `infinity_events[]` `{ id, title, event_month:"2026-06-28 15:00:00", image, event_date(HTML), product_url, zoom_url, is_book, product_id, start_date, end_date, become_member, hidden }`
- `light_languages[]`, `high_vibrational_recipes[]`, `blog_videos[]` `{ id, title, post_excerpt, description(HTML w/ iframe), post_date, image, audio_file, audios[] }`
- `yoga_videos[]` `{ title, url(vimeo progressive), thumbnail, vimeo_id }`
- `workshop_resource[]` `{ post_id, post_title[], image_url, role_id(bool), message_for_no_access, product_price, course_id, course_created_under, product_id, resource_role_permission }`

**Playlist meditations** — `GET /get-playlist-meditations?playlist_id=712` → `{ status, subscription_status, allowed, title, description(HTML), data:[7] }`, each `{ id(int), title, likeCount, liked, audio_file, dynamic_audio_url:"…/get-audio?id=106979", duration:"18:18", duration_seconds:"1098"(str), poster_image, poster_image_medium, unlocked }`.

**Blog** — `GET /get-blogs?blog_type=inspire&page=1` → `{ status, total:113, totalPages:6, allowed, message, data:[20] }` **← server-side pagination**. Item `{ id, title, post_excerpt, description(HTML), post_date, image, audio_file, audios[], categories[], video_platform }`.

**Wellness** — `GET /get-yoga-videos` → array of **104** `{ title, url, thumbnail, vimeo_id, bunny_embed:null, video_format:"vimeo" }`. `GET /get-exercise-videos` → array of **46**, adds `level:"beginner"`.

**Free healing** — `GET /free-healing` → `{ status, message, subscription_status, image, page_title, page_description(HTML), free_healing_videos:[37] }`, each `{ title, url, thumbnail, vimeo_id, vimeo_all:[6 renditions] }`. Rendition `{ id, free_healing_video_id, quality:"hd", rendition:"720p", type:"video/mp4", width, height, link, fps, size, size_short, created_at, updated_at }` ← Vimeo pre-resolved into a **DB table**.

**Video resolve** — `GET /get-vimeo-video?id=805267991` → `{ title, uri, link, player_embed_url, duration:1093(int sec), width:1920, height:1080, files:[6 renditions] }`.

**Workshops** — `GET /workshopResourcesList` → `{ success, subscription_status:"active", data:[32] }` each `{ post_id, post_title[], image_url, role_id, message_for_no_access, product_price:"£555.00", course_id, course_created_under:"Tutor", product_id, resource_role_permission:"lemurian_workshop_participant" }`.

**Subscription** — `GET /woo-api/.../subscriptions?customer=29101` → full **WooCommerce Subscription** object `{ id, status:"cancelled", currency:"GBP", total:"330.00", customer_id, line_items[]{ name:"Infinity Subscription", product_id:235433, variation_id:235512, meta[]{payment-frequency:"Yearly"} }, billing_period:"year", start_date, end_date, _links }`.

**Notifications** — `POST /get-user-notifications` → `{ success, notifications:{ today:[], yesterday:[], earlier:[105] } }`, each `{ id, subject, message, link(zoom/url), button_text, image, sent_at:"2026-03-30 15:10:01" }`.

**Membership bonuses** — `GET /membershipbonuses` → `[8]` `{ days:30, unlocked, content:[{ alt, text, button_text, below_text, info, no_btn, link }] }`.

---

## Old (real) → New (app DTO) mapping — the gateway reshape spec
| New app field | Old real field | Transform |
|---|---|---|
| `user.id` (string) | `user_id` (int 29101) | int→string |
| `user.name` | `user_display_name` | |
| `user.email` | `user_email` | |
| `user.avatar_url` | **(none)** | derive (gravatar) or default |
| `user.membership` `free`/`infinity` | `subscription_status` `active`/bool | active→`infinity` |
| `access_token` | `token` (JWT) | reuse internally |
| `refresh_token` | **(none)** | gateway mints |
| content `image` | `poster_image` / `image` | |
| content `audio_url` | `audio_file` / `dynamic_audio_url` (get-audio proxy) | gated → dynamic |
| `duration_sec` | `duration_seconds` ("1098") / parse `duration` "18:18" | str→int |
| `likes` | `likeCount` (camelCase!) | |
| price (number) | `"£330.00"` / `"£555.00"` (GBP str) | strip £, parse, currency=GBP |
| ids (string) | int **WP post IDs** | keep as `legacy_wp_id` |
| pagination | `total`/`totalPages`/`page` | real → keep |
| premium gate | `unlocked` / `role_id` / `subscription_status` / `resource_role_permission` | model access rules |

## Realities that change the plan
1. **IDs = integer WordPress post IDs** → store as `legacy_wp_id` during migration; new rows get own IDs.
2. **Money = GBP**, formatted strings with `£`. Decide keep-GBP vs convert-USD (you asked earlier).
3. **Content is HTML** (descriptions, page_description, embedded YouTube iframes) → sanitize + render; in CMS store as rich text/blocks.
4. **Pagination is REAL** (blogs 113/6 pages) → the new app's array DTOs **must** add pagination (confirms the ⚠️ pagination flow — not optional).
5. **Premium gating is real & layered**: `subscription_status` + per-item `unlocked` + role permission (`resource_role_permission`) + `message_for_no_access`. Must model membership + content access rules.
6. **Media**: audio = WP uploads `smh_audio/*.mp3` + `get-audio?id=` proxy (gated stream); video = **Vimeo** (progressive URLs + pre-resolved renditions stored in DB) + YouTube iframes in HTML; `bunny_embed` field exists but null → they appear to have moved Bunny→Vimeo.
7. **Courses = Tutor LMS** (`course_id`, `course_created_under:"Tutor"`, `product_id`, role permission).
8. **Subscriptions = WooCommerce Subscriptions** (full object, yearly Infinity £330).
9. **Content scale to migrate**: 113 blogs (inspire only) · 104 yoga · 46 exercises · 37 free-healing · 32 workshops · 105 notifications · N meditations/playlists.
10. **Inconsistent casing** (snake_case + `likeCount` camel) and string-typed numbers (`duration_seconds`, `subscribed_days`) → the gateway normalizes to the clean DTO.
