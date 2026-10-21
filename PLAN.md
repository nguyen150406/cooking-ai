# PLAN — Mâm (Household Cooking AI Agent)

> Tài liệu kiến trúc theo brief mục 60. **Bản nháp 1, 2026-10-19**: Claude viết, chủ dự án đọc và sửa.
> Sản phẩm: `COOKING_AI_AGENT_MASTER_BRIEF.md` · Thứ tự phase: `ROADMAP.md` · Việc cụ thể: `docs/specs/phase-N.md`.
> Có ADR mới thì cập nhật file này.

Cách đọc:

- **[Đề xuất Dn]** là Claude đề xuất, chưa chốt; **[Dn · ADR-xxx]** là đã duyệt. Danh sách đầy đủ ở mục 16.
- Phase 0–1 viết chi tiết đủ để code. Phase 2 trở đi là phác thảo, chốt lại khi viết spec của phase đó. Từ lạ: xem Phụ lục cuối file.

## 1. Quyết định đã chốt

| Chủ đề | Quyết định | Nguồn |
|---|---|---|
| Stack | Python 3.12 + uv + FastAPI + SQLAlchemy 2 + Alembic + Pydantic v2; Next.js App Router + Tailwind + shadcn/ui | ADR-001 |
| Kiến trúc | Modular monolith. FastAPI là lớp đọc/ghi dữ liệu duy nhất | ADR-001, ADR-010 |
| Phạm vi | 3 release; RAG (Phase 5) và agent (Phase 9) là phase riêng, có eval | ADR-001, brief 48 |
| Test HTTP | `httpx2` cho `TestClient` | ADR-002 |
| Database | SQLAlchemy sync, psycopg 3, khóa chính UUID; Docker local cổng 5433 | ADR-003 |
| Xác thực | Supabase Auth; backend verify JWT bằng JWKS, chỉ nhận ES256; lần đầu thấy `sub` thì tạo dòng `users` | ADR-004 |
| Frontend auth | `@supabase/ssr` (session trong cookie); server component gọi FastAPI kèm Bearer | ADR-005 |
| Đăng nhập | Đăng ký tự do; mã 6 số qua email (mặc định) hoặc mật khẩu; Gmail SMTP; Google tạm hoãn (0.7b) | ADR-008, ADR-009 |
| Phân phối | Web app responsive + PWA trước mốc dogfood; chưa lên app store | ADR-006 |
| Thiết kế | `impeccable` + Claude Design/Figma; hình mẫu được duyệt trước khi code UI; `ui-ux-pro-max` chỉ để tra luật UX | ADR-005, 007, 011, 013 |
| Deploy | Vercel (sin1) + Render free (Singapore) + Postgres Supabase qua Session pooler; Data API tắt; migrate lúc khởi động; chỉ deploy khi CI xanh | ADR-010 |
| Household | API của nhà dưới `/households/{id}/…`; vào nhà bằng link mời; cài đặt nhà là cột; khẩu vị bằng chữ; RLS trên mọi bảng | ADR-012 |
| Dữ liệu | Tiền `integer` VND; timestamp UTC, hiển thị `Asia/Ho_Chi_Minh`; mọi bảng của nhà có `household_id` + index | brief 36 |
| Nghiệp vụ | LLM không làm toán; thay đổi quan trọng qua đề xuất → xác nhận; công thức có phiên bản; FEFO; ước tính ≠ thực tế | brief 63 |
| Chống ghi trùng | Header `Idempotency-Key` + bảng `idempotency_keys`; guard trạng thái ngay trong câu UPDATE | brief 42 |
| LLM | SDK `anthropic`; model đọc từ env (`claude-opus-5-5` mặc định, `claude-haiku-5-5` loại rẻ); structured output | brief 33.1, 67.1 |
| Embedding | Chưa chốt; ADR ở Phase 5 | brief 29.1 |

Chỗ khác với brief (đã chốt, brief giữ nguyên):

- Brief R1 có đăng nhập Google: tạm hoãn (spec 0.7b).
- `/dashboard` của brief là route `/` (màn "Hôm nay").
- `app/auth/` của brief là `app/core/auth.py`; `users` nằm ở `app/users/`.
- ADR-005 ghi trình duyệt không gọi backend trực tiếp. Từ 0.9 backend có CORS cho Vercel để sẵn cho chat streaming (Phase 9); Release 1 vẫn gọi từ server Next.js.

## 2. Phạm vi theo release

Chi tiết ở brief mục 48 và `ROADMAP.md`.

- **Release 1** (Phase 0–8, "Nhà mình dùng được"): đăng nhập → nhà + thành viên + khẩu vị → nhập kho bằng form hoặc câu tự nhiên (AI ra bản nháp) → xem hạn dùng → thực đơn tuần theo ngân sách (nhiều gợi ý mỗi bữa, chọn/khóa, máy điền phần còn lại) → danh sách đi chợ → ghi giá thật vào kho → nấu từng bước có hẹn giờ → xong thì trừ kho FEFO và ghi chi phí thật → phản hồi ảnh hưởng gợi ý sau.
- **Release 2** (Phase 9–11): agent chat 8–10 tool, giọng nói qua trình duyệt, điều chỉnh công thức thành phiên bản mới, cá nhân hóa từ phản hồi, bộ nhớ ngữ nghĩa.
- **Release 3**: dinh dưỡng, công thức từ web, OCR hóa đơn, mã vạch, thực đơn tháng, thông báo, mở cho hộ khác (rate limit, xuất/xóa dữ liệu), app di động. Không làm (brief 49): camera, nhận diện món, IoT, multi-agent, ML cần nhiều người dùng.

## 3. Household và vai trò

```text
users ──< household_users >── households ──< household_members ──< member_preferences
(tài khoản)      role            (nhà)         (người ăn; linked_user_id? → users)
```

- **User** là người đăng nhập. **Member** là người được tính khi lên thực đơn, có thể không có tài khoản (trẻ nhỏ). User vào nhà thì được liên kết với đúng một member của nhà đó.
- Một user có thể thuộc nhiều nhà (thường chỉ một).
- Người tạo nhà là `OWNER` và có sẵn một member liên kết với mình.
- **[D2 · ADR-012] Vào nhà bằng link mời.** OWNER/ADMIN tạo link `…/join/<mã>`, gửi qua Zalo. Người nhận đăng nhập, chọn "Bạn là ai" (một member chưa liên kết, hoặc thêm mới), vào nhà với vai trò `MEMBER`. Tạo mã mới thì link cũ hết hiệu lực. Phương án khác: OWNER nhập email của người đã đăng nhập Mâm ít nhất một lần.

Quyền (MVP):

| Việc | OWNER | ADMIN | MEMBER |
|---|---|---|---|
| Dùng hằng ngày: kho, thực đơn, đi chợ, nấu, phản hồi | ✓ | ✓ | ✓ |
| Sửa member và khẩu vị | ✓ | ✓ | ✓ |
| Sửa thông tin nhà, ngân sách, tạo/tắt link mời | ✓ | ✓ | |
| Đổi vai trò, xóa người khỏi nhà | ✓ | | |
| Tự rời nhà | ✓\* | ✓ | ✓ |

\* Nhà luôn còn ít nhất một OWNER; OWNER cuối cùng không rời được (409).

Nhà hiện tại:

- **[D1 · ADR-012] Mọi API của nhà nằm dưới `/households/{household_id}/...`.** Dependency `require_member(min_role)` tìm dòng `household_users` của (household_id, user hiện tại): không có dòng → 403; vai trò thấp hơn yêu cầu → 403. Không phân biệt "nhà không tồn tại" với "không phải thành viên". Phương án khác: header `X-Household-Id`.
- Frontend nhớ nhà hiện tại trong cookie `household_id`. Không có cookie → nhà đầu tiên từ `GET /households`; chưa có nhà nào → `/onboarding`.
- Agent (Phase 9) nhận household_id và user_id từ request, không bao giờ từ LLM (brief 7).

## 4. Kiến trúc hệ thống

```text
Điện thoại / laptop (trình duyệt, PWA)
        │ HTTPS
        ▼
Next.js — Vercel (sin1) ────── đăng nhập, cookie ──────► Supabase Auth (phát JWT)
        │ server component / server action
        │ fetch + Authorization: Bearer <JWT>
        ▼
FastAPI — Render (Singapore) ── tải khóa công khai (JWKS) ──► Supabase Auth
   router → service → hàm thuần
        │        ├── llm/ ──► Claude API (Phase 3+)
        │        └── rag/ ──► Embedding API (Phase 5)
        │ SQL qua Session pooler
        ▼
Postgres — Supabase (+ pgvector)
```

Đường đi của một request (Release 1):

1. Trình duyệt mở trang → Next.js đọc cookie session Supabase.
2. Server component lấy access token, gọi FastAPI với `Authorization: Bearer <token>`.
3. FastAPI: `get_current_user` verify JWT → `require_member` kiểm nhà và vai trò → router gọi service.
4. Service đọc DB, gọi hàm thuần để tính, ghi trong một transaction nếu cần.
5. Trả JSON → Next.js dựng HTML → trình duyệt.

Ba lớp trong backend:

- **`router.py`**: nhận và trả HTTP, Pydantic validate, đổi lỗi nghiệp vụ thành mã HTTP. Không chứa logic.
- **`service.py`**: hàm nghiệp vụ nhận `db: Session` + tham số; đọc/ghi DB; mở transaction. Là hàm trong module, không dùng class.
- **Hàm thuần** (`units.py`, `fefo.py`, `costing.py`, `budget.py`, `aggregate.py`, `scoring.py`, `optimizer.py`): chỉ nhận dữ liệu và trả kết quả; không đụng DB, mạng, đồng hồ. Đây là logic lõi chủ dự án tự viết; test chạy trong mili giây.

Ví dụ "hoàn thành nấu": service tải các lot → gọi `fefo.consume(lots, cần)` → gọi `costing.cost_of(...)` cho từng phần lấy → ghi lot, consumption, session trong một transaction.

## 5. Module backend

```text
backend/app/
├── main.py          tạo app, CORS, gắn router
├── core/            config, db, auth (Phase 0) · permissions (Phase 1) · idempotency (Phase 2)
├── users/           bảng users, GET /me (Phase 0)
├── households/      nhà, người dùng của nhà, member, khẩu vị, link mời (Phase 1)
├── ingredients/     danh mục, alias, đơn vị, giá tham khảo · units.py (Phase 2)
├── pantry/          lot, mua, lấy kho · fefo.py, costing.py (Phase 2)
├── llm/             client, prompts/, llm_calls (Phase 3)
├── recipes/         công thức, phiên bản, scale, chi phí; điều chỉnh (Phase 4, 10)
├── rag/             embeddings, retrieval (Phase 5)
├── meal_plans/      thực đơn, bữa · scoring.py, optimizer.py (Phase 6)
├── shopping/        danh sách đi chợ · aggregate.py (Phase 7)
├── finance/         ngân sách · budget.py (Phase 7)
├── cooking/         phiên nấu (Phase 8)
├── feedback/        phản hồi (Phase 8)
├── agent/           tool, vòng lặp, hội thoại (Phase 9)
└── memory/          bộ nhớ ngữ nghĩa (Phase 11)
```

- Mỗi module: `models.py`, `router.py`, `service.py`, thêm `schemas.py` khi router có nhiều model Pydantic. Tương ứng các service ở brief 54; `NutritionService` để Release 3; giọng nói không có module backend.
- Tạo thư mục khi phase của nó bắt đầu, không tạo trước. Seed (`backend/seed/`) và eval (`backend/evals/`) là script chạy tay, nằm ngoài `app/`.

## 6. Database schema

Quy ước:

- `id uuid` khóa chính (sinh bằng `uuid4` phía Python). `created_at`, `updated_at`: `timestamptz default now()`.
- Tiền: cột `*_vnd integer`. Số lượng: `numeric(12,3)` theo base unit (`g`, `ml`, `piece`). Ngày không có giờ (hạn dùng, ngày mua): `date`.
- Enum lưu dạng text có CHECK (SQLAlchemy `Enum(native_enum=False)`); thêm giá trị không phải đổi kiểu Postgres.
- Bảng của nhà: `household_id NOT NULL` + index bắt đầu bằng `household_id`. Bảng danh mục (`ingredients`, `ingredient_aliases`, `recipes`): `household_id NULL` là dùng chung (seed), có giá trị là của riêng nhà đó.
- Khóa ngoại mặc định RESTRICT; CASCADE chỉ cho dòng chi tiết thuần của cha (ví dụ bước của một phiên bản công thức).
- **[D5 · ADR-012]** Migration tạo bảng nào thì bật RLS cho bảng đó, không kèm policy (`ALTER TABLE … ENABLE ROW LEVEL SECURITY`); `users` và `alembic_version` bật ở migration đầu của Phase 1. Backend kết nối bằng role sở hữu bảng nên không bị chặn; nếu Data API lỡ bị bật lại thì vẫn không ai đọc được qua REST.

Ký hiệu: `?` = được null · `=x` = mặc định · `→` = khóa ngoại.

### Phase 0–1 (chi tiết)

```text
users              id · auth_provider_id unique · email · display_name? · avatar_url? · created_at · updated_at
                   (đã có từ task 0.5)

households         id · name · created_by→users · default_servings smallint? (null = bằng số member)
                   · avoid_repeat_days smallint =5 · invite_code text? unique · created_at · updated_at

household_users    household_id→households · user_id→users · role (OWNER|ADMIN|MEMBER) =MEMBER · joined_at
                   PK (household_id, user_id) · index (user_id)

household_members  id · household_id→households · linked_user_id?→users · name · age_group? (child|adult|senior)
                   · notes? · created_at · updated_at
                   index (household_id) · unique (household_id, linked_user_id)

member_preferences id · household_id · member_id→household_members CASCADE · kind (like|dislike|allergy)
                   · label text · source (manual|learned) =manual · created_at
                   unique (member_id, kind, label) · index (household_id, member_id)
```

- **[D3 · ADR-012]** Không có bảng `household_preferences`: hai cài đặt Release 1 (`default_servings`, `avoid_repeat_days`) là cột của `households`. Tách bảng khi cài đặt nhiều lên.
- **[D4 · ADR-012]** Khẩu vị ở Phase 1 là chữ (`label`: "cá", "cay", "nấm"). Phase 2 có danh mục nguyên liệu thì thêm cột `ingredient_id?` và nối `label` với nguyên liệu qua alias; label không phải nguyên liệu (như "cay") khớp với tag công thức ở Phase 6.
- `allergy` là điều kiện cứng: không bao giờ gợi ý món có nguyên liệu đó. `dislike` chỉ trừ điểm.
- `invite_code`: `secrets.token_urlsafe(9)` (12 ký tự); null nghĩa là link mời đang tắt.
- `unique (household_id, linked_user_id)` cho phép nhiều member không liên kết (Postgres coi các null là khác nhau).

### Phase 2 — kho (phác thảo)

```text
ingredients        id · household_id? · code? unique (CHICKEN_BREAST; null nếu nhà tự thêm) · name
                   · category (meat|seafood|vegetable|fruit|egg_dairy|dry|condiment|other)
                   · base_unit (g|ml|piece) · status (active|pending) · shelf_life_days smallint?
ingredient_aliases id · ingredient_id CASCADE · household_id? · alias · alias_norm (chữ thường, bỏ dấu)
                   index (alias_norm)
ingredient_units   ingredient_id CASCADE · unit ("quả", "bó", "muỗng canh") · base_per_unit numeric
                   PK (ingredient_id, unit)
reference_prices   ingredient_id PK · price_vnd · per_base_qty numeric (1000 = giá mỗi kg/lít) · source · updated_at
purchases          id · household_id · purchased_on · store? · total_vnd · source (form|text|shopping)
                   · created_by→users · created_at · index (household_id, purchased_on)
purchase_items     id · household_id · purchase_id CASCADE · ingredient_id · quantity · unit · quantity_base
                   · total_price_vnd? · expiry_date?
pantry_lots        id · household_id · ingredient_id · quantity_remaining (CHECK ≥ 0) · purchase_quantity
                   · purchase_price_vnd? · purchased_on · expiry_date? · storage? (fridge|freezer|shelf)
                   · source_purchase_item_id? · created_at · updated_at
                   index (household_id, ingredient_id, expiry_date)
lot_consumptions   id · household_id · lot_id · operation_id uuid · quantity · cost_vnd? · reason (cook|discard|adjust)
                   · cooking_session_id? (Phase 8) · created_by · created_at · index (household_id, operation_id)
idempotency_keys   household_id · key uuid · endpoint · status_code · response jsonb · created_at
                   PK (household_id, key)
```

- "Pantry item" không phải bảng: là truy vấn cộng `quantity_remaining` theo `ingredient_id` (brief 36).
- Lot không có giá (đồ có sẵn, được cho) thì `purchase_price_vnd` null; chi phí lấy theo giá ước tính và ghi rõ là ước tính.
- **[Đề xuất D7]** `lot_consumptions` ghi mỗi lần lấy khỏi lot. Dùng để hoàn tác (bấm "Bỏ đi" nhầm), tính chi phí thật của bữa, sau này thống kê đồ bỏ phí. `operation_id` gom các dòng của một thao tác.
- **[Đề xuất D8]** Đơn vị chung (kg, l, muỗng canh = 15 ml, muỗng cà phê = 5 ml…) là hằng số trong `units.py`, không phải bảng. Đơn vị phụ thuộc nguyên liệu (1 quả trứng, 1 bó rau muống ≈ 300 g, 1 muỗng canh đường ≈ 12 g) nằm ở `ingredient_units`.

### Phase 3 — LLM (phác thảo)

```text
llm_calls          id · household_id? · user_id? · feature (pantry_parse|plan_request|plan_explain|agent|adapt)
                   · prompt_version · model · input_tokens · output_tokens · cache_read_tokens · cache_write_tokens
                   · latency_ms · stop_reason · ok bool · error? · created_at · index (household_id, created_at)
```

- **[Đề xuất D10]** Ghi usage vào bảng thay vì chỉ ghi log: cộng chi phí theo tháng bằng một câu SQL, và đặt hạn mức mỗi nhà mỗi ngày (mục 13). Không lưu nội dung câu nói.

### Phase 4–5 — công thức (phác thảo)

```text
recipes            id · household_id? · name · description? · source (family|curated|external) · source_url?
                   · forked_from_recipe_id? · cuisine? · meal_types text[] · tags text[]
                   · preferred_version_id?→recipe_versions · created_by? · created_at · updated_at
                   index (household_id) · GIN (tags)
recipe_versions    id · recipe_id CASCADE · household_id? · version_no · parent_version_id? · change_note?
                   · servings · prep_minutes? · cook_minutes? · difficulty? · nutrition jsonb? (R3)
                   · created_by? · created_at · unique (recipe_id, version_no)
recipe_ingredients id · recipe_version_id CASCADE · ingredient_id · quantity_base · display_qty · display_unit
                   · step_position? · optional bool · note? · index (ingredient_id)
recipe_steps       id · recipe_version_id CASCADE · position · instruction · timer_seconds?
                   unique (recipe_version_id, position)
recipe_embeddings  recipe_id PK CASCADE · recipe_version_id · household_id? · model · content_hash
                   · embedding vector(N) · index HNSW (cosine)
```

- Phiên bản không bao giờ bị UPDATE. Sửa là tạo phiên bản mới (`version_no + 1`, `parent_version_id`).
- **[Đề xuất D9]** Nhà sửa một công thức dùng chung → tạo bản sao của nhà (`source = family`, `forked_from_recipe_id`), phiên bản 1 là bản đã sửa. `tags`, `meal_types` là mảng text, không có bảng `recipe_tags`.
- `step_position` cho biết nguyên liệu dùng ở bước nào (màn nấu hiện nguyên liệu theo bước, brief 4B). `N` (số chiều vector) theo provider chọn ở Phase 5.

### Phase 6–8 — thực đơn, đi chợ, ngân sách, nấu, phản hồi (phác thảo)

```text
meal_plans         id · household_id · start_date · end_date · status (draft|confirmed|archived) · budget_vnd?
                   · request_text? · constraints jsonb · created_by · created_at · updated_at
                   index (household_id, start_date)
meal_slots         id · household_id · meal_plan_id CASCADE · date · slot_name ("trưa") · position
                   · recipe_version_id? · servings · locked bool · status (empty|chosen|cooked|skipped)
                   · estimated_cost_vnd? · actual_cost_vnd? · unique (meal_plan_id, date, slot_name)
shopping_lists     id · household_id · meal_plan_id? · status (open|done) · created_at · updated_at
shopping_items     id · household_id · shopping_list_id CASCADE · ingredient_id? · name · quantity_base
                   · display_unit · category · estimated_price_vnd? · checked bool · bought_quantity_base?
                   · actual_price_vnd? · purchase_item_id? · position
budgets            id · household_id · period_type (week|month) · amount_vnd · effective_from date
                   · created_by · created_at · index (household_id, period_type, effective_from)
cooking_sessions   id · household_id · recipe_version_id · meal_slot_id? · servings · current_step =0
                   · status (in_progress|completed|abandoned) · started_by · started_at · completed_at?
                   · actual_cost_vnd? · index (household_id, status)
recipe_feedback    id · household_id · recipe_id · recipe_version_id · cooking_session_id? unique · rating (1–5)
                   · taste_flags text[] (too_salty|too_sweet|too_spicy|too_oily|portion_small|portion_large)
                   · comment? · created_by · created_at · index (household_id, recipe_id)
member_feedback    recipe_feedback_id CASCADE · member_id · household_id · rating (1–5)
                   PK (recipe_feedback_id, member_id)
```

- Tên bữa (`slot_name`) do nhà cấu hình, không cứng sáng/trưa/tối (brief 18); danh sách bữa mặc định thêm vào `households` ở Phase 6.
- Gợi ý món cho từng bữa không lưu, tính lại mỗi lần hỏi. Một dòng `budgets` là một mức ngân sách có hiệu lực từ `effective_from` (gộp `budget_periods` của brief).
- Không có `cooking_session_steps` (brief 36): bước hiện tại là `current_step`.

### Release 2 (phác thảo)

```text
conversation_sessions  id · household_id · user_id · messages jsonb · created_at · updated_at          (Phase 9)
semantic_memories      id · household_id · member_id? · content · embedding vector(N) · source · created_at   (Phase 11)
```

Khẩu vị học được từ phản hồi ghi vào `member_preferences` với `source = learned` (Phase 11).

## 7. API contract

Quy ước chung:

- JSON, tên trường snake_case. Mọi endpoint trừ `/health` cần `Authorization: Bearer <access token Supabase>`.
- Tài nguyên của nhà nằm dưới `/households/{hid}/...` (D1). Tài nguyên con (member, lot…) luôn tìm theo cả `household_id` lẫn `id`; không khớp → 404.
- Mã lỗi: 401 thiếu/sai token · 403 không phải thành viên hoặc thiếu quyền · 404 không có trong nhà này · 409 xung đột trạng thái · 422 dữ liệu sai (Pydantic). Lỗi nghiệp vụ mà UI cần xử lý riêng: `{"detail": {"code": "unit_not_convertible", "message": "…"}}`.
- Thao tác ghi quan trọng (đánh dấu `[Idem]`) gửi header `Idempotency-Key: <uuid>`; gửi lại cùng key thì nhận lại kết quả cũ, không ghi lần hai.
- Tiền: `*_vnd` số nguyên. Ngày: `YYYY-MM-DD`. Thời điểm: ISO 8601 UTC. Danh sách dài: `?limit=50&offset=0`.
- Kiểu TypeScript viết tay ở frontend; chuyển sang sinh từ OpenAPI khi lệch kiểu bắt đầu gây lỗi (ADR-001).

### Phase 0 (đã có)

```text
GET    /health                                    → {"status": "ok"}          không cần token
GET    /me                                        → {id, email}
```

### Phase 1 (chi tiết)

```text
GET    /households                                → [{id, name, role}]         các nhà của tôi
POST   /households           {name, member_name}  → 201 {id, name, role: "OWNER"}
                             tạo nhà + dòng OWNER + member liên kết với tôi, trong một transaction
GET    /households/{hid}                          → {id, name, default_servings, avoid_repeat_days, my_role,
                                                     invite_url?}   invite_url chỉ trả cho ADMIN+
PATCH  /households/{hid}     ADMIN+  {name?, default_servings?, avoid_repeat_days?} → như GET
GET    /households/{hid}/members                  → [{id, name, age_group, notes, linked_user_id,
                                                      preferences: [{id, kind, label}]}]
POST   /households/{hid}/members         {name, age_group?, notes?}  → 201 member
PATCH  /households/{hid}/members/{mid}   {name?, age_group?, notes?} → member
DELETE /households/{hid}/members/{mid}            → 204 · member đang liên kết tài khoản → 409
POST   /households/{hid}/members/{mid}/preferences       {kind, label} → 201 · trùng → 409
DELETE /households/{hid}/members/{mid}/preferences/{pid} → 204
GET    /households/{hid}/users                    → [{user_id, email, role, member_id}]
PATCH  /households/{hid}/users/{uid}     OWNER  {role} → 200 · hạ OWNER cuối cùng → 409
DELETE /households/{hid}/users/{uid}     OWNER, hoặc chính mình (rời nhà) → 204 · OWNER cuối cùng → 409
                                         member liên kết được giữ lại, chỉ bỏ liên kết
POST   /households/{hid}/invite          ADMIN+ → {invite_url}   tạo mã mới, mã cũ hết hiệu lực
DELETE /households/{hid}/invite          ADMIN+ → 204            tắt link mời
GET    /invites/{code}                            → {household_name, open_members: [{id, name}]} · mã sai → 404
POST   /invites/{code}/accept    {member_id? | member_name?} → {household_id}
                                 đã là thành viên → 200 như cũ · member đã liên kết người khác → 409
```

### Phase 2–10 (phác thảo, chốt ở spec từng phase)

Tất cả nằm dưới `/households/{hid}`.

```text
2  GET    /ingredients/search?q=                      danh mục chung + của nhà, khớp alias không dấu
2  POST   /ingredients                                nguyên liệu nhà tự thêm (status pending)
2  GET    /pantry                                     tổng theo nguyên liệu + hạn gần nhất
2  GET    /pantry/lots?ingredient_id=
2  PATCH  /pantry/lots/{lid}                          sửa hạn, chỗ cất
2  POST   /purchases                         [Idem]   mua + item + lot; form và bản nháp AI dùng chung
2  POST   /pantry/consume                    [Idem]   lấy theo FEFO (dùng, bỏ đi, chỉnh) → operation_id
2  DELETE /pantry/operations/{operation_id}           hoàn tác một lần lấy
3  POST   /pantry/parse-entry        {text}           → bản nháp, KHÔNG ghi DB
4  GET    /recipes?q=&tag=&max_minutes=
4  GET    /recipes/{rid}?version=&servings=           kèm chi phí ước tính theo khẩu phần
4  POST   /recipes                                    công thức gia đình, phiên bản 1
4  POST   /recipes/{rid}/versions                     sửa = phiên bản mới (công thức chung → fork, D9)
4  PUT    /recipes/{rid}/preferred-version
5  GET    /recipes/search?q=                          hybrid retrieval (mục 10)
6  POST   /meal-plans/parse-request  {text}           → constraints nháp (LLM), KHÔNG ghi
6  POST   /meal-plans                {start_date, days, slot_names, servings, budget_vnd?, constraints}
6  GET    /meal-plans/{pid}
6  GET    /meal-plans/{pid}/slots/{sid}/candidates?limit=3&offset=
6  PATCH  /meal-plans/{pid}/slots/{sid}               chọn món, khẩu phần, khóa
6  POST   /meal-plans/{pid}/optimize                  điền các bữa trống chưa khóa
6  POST   /meal-plans/{pid}/confirm
7  POST   /shopping-lists            {meal_plan_id}   nguyên liệu cần − tồn kho
7  GET    /shopping-lists/{lid}
7  POST   /shopping-lists/{lid}/items                 thêm tay
7  PATCH  /shopping-lists/{lid}/items/{iid}           tick, sửa lượng, giá thật
7  POST   /shopping-lists/{lid}/record-purchase [Idem] → purchase + lot
7  PUT    /budgets                   ADMIN+ {period_type, amount_vnd}
7  GET    /budgets/status?period=week&date=           → {budget_vnd, spent_vnd, planned_vnd, remaining_vnd,
                                                         forecast_vnd, status}
8  POST   /cooking-sessions          {recipe_version_id | meal_slot_id, servings}
8  GET    /cooking-sessions/{sid}                     bước hiện tại + nguyên liệu của bước
8  PATCH  /cooking-sessions/{sid}    {current_step}   tới/lui bước; gửi lại cùng số không sao
8  POST   /cooking-sessions/{sid}/complete   [Idem]   FEFO + chi phí thật; không còn in_progress → 409
8  POST   /feedback                  {cooking_session_id, rating, taste_flags, members: [{member_id, rating}]}
9  POST   /agent/chat                {session_id?, message} → stream SSE
10 POST   /recipes/{rid}/versions/{vid}/adapt {instruction?} → đề xuất, KHÔNG ghi
```

- Hẹn giờ khi nấu chạy ở trình duyệt từ `timer_seconds`: tất định, không cần LLM hay backend. Giọng nói (Phase 10) không có endpoint riêng: trình duyệt chuyển giọng thành chữ, rồi chữ đi đúng endpoint như khi gõ.

## 8. LLM layer

Vị trí `app/llm/` (Phase 3).

- **`client.py`** là nơi duy nhất import `anthropic`. Hàm `parse(feature, prompt, content, output_model, tier, ctx)` trả về object Pydantic, dùng `client.messages.parse()` (structured output). Phase 9 thêm hàm cho chat có tool. Brief 65 gọi phần này là `LLMClient`: một module hàm là đủ; chỉ tách interface khi có provider thứ hai.
- **Config env**: `ANTHROPIC_API_KEY` (chỉ ở Render và `.env` local), `LLM_MODEL_DEFAULT=claude-opus-5-5`, `LLM_MODEL_CHEAP=claude-haiku-5-5`. Feature chọn `tier`, không ghi tên model trong code.
- **Prompt có phiên bản**: file `app/llm/prompts/<feature>/v<N>.md`, nạp một lần lúc khởi động. Đổi prompt = file phiên bản mới, chạy eval rồi mới chuyển. Phiên bản ghi vào `llm_calls`.
- **Đặc thù API** (đúng tại 2026-10; kiểm lại khi nâng SDK):
  - Opus 5.5 luôn bật thinking; chỉnh độ sâu bằng `output_config.effort` (mặc định `medium`, nên đặt tường minh: parse `low`, giải thích thực đơn `medium`).
  - Không prefill assistant. Không ép `tool_choice` `any`/`tool` (Opus 5.5 trả 400): dùng `auto` + `strict: true` + chỉ dẫn trong prompt, hoặc structured output.
  - Luôn kiểm tra `stop_reason` trước khi đọc nội dung. `refusal` hoặc `max_tokens` → coi như parse thất bại: trả bản nháp trống kèm lời nhắn để người dùng nhập tay.
  - Gọi Opus 5.5 kèm `fallbacks: "default"` (beta `server-side-fallback-2026-07-01`). Haiku 5.5 không có fallback phía server.
  - Prompt caching: system prompt và tool definitions cố định đặt trước, phần thay đổi đặt sau.
  - Sinh corpus công thức (Phase 4) qua Message Batches API (rẻ 50%).
- **Mỗi call ghi một dòng `llm_calls`** (D10), kể cả khi lỗi.
- **Ngữ cảnh tối thiểu**: parse kho chỉ gửi câu nói và danh sách đơn vị; không gửi lịch sử của nhà (brief 44).
- **Test**: pytest không gọi mạng; thay `app.llm.client` bằng bản giả trả object cố định. Eval chạy tay vì tốn tiền: `backend/evals/<feature>.jsonl` + script in kết quả. Phase 3: 20 câu parse kho.

| LLM làm | Backend làm |
|---|---|
| Hiểu "2 ký gà 180k" thành các trường có cấu trúc | Khớp alias, quy đổi đơn vị, kiểm tra, cộng tổng |
| Hiểu yêu cầu thực đơn thành constraints | Lọc, chấm điểm, tối ưu, tính chi phí |
| Viết lời giải thích ngắn | Mọi con số xuất hiện trong lời giải thích |
| Đề xuất điều chỉnh công thức | Tạo phiên bản, tính lại chi phí |

## 9. Agent và tool (Release 2)

- Một agent điều phối, không multi-agent. Phase 9: chủ dự án tự viết manual loop (`stop_reason == "tool_use"` → chạy tool → trả `tool_result` → gọi lại), sau đó chuyển sang tool runner của SDK (`client.beta.messages.tool_runner`).
- Tool chỉ bọc service đã có. Handler nhận `ctx` (db, household_id, user_id, role) do backend dựng từ request; input schema của tool không bao giờ có household_id hay user_id.
- Ba loại tool: **read** (chạy ngay) · **ghi nhẹ** (chạy ngay, đổi lại được, ví dụ chuyển bước nấu) · **propose** (trả đề xuất, không ghi).
- **[Đề xuất D6] Đề xuất không lưu DB.** Tool propose trả `{"kind": "proposal", "endpoint": "POST /households/{hid}/purchases", "payload": {...}, "summary": "Thêm 3 món · 275.000 ₫"}`. UI hiện thẻ có nút "Xác nhận"; bấm thì frontend gọi đúng endpoint REST mà form dùng, kèm `Idempotency-Key`. Endpoint validate và kiểm quyền như mọi request khác, nên payload do LLM sinh không vượt được luật.

| Tool | Loại | Input | Gọi tới |
|---|---|---|---|
| `get_pantry` | read | `{query?}` | pantry service |
| `propose_pantry_items` | propose | `{text}` | parse-entry → `POST /purchases` |
| `search_recipes` | read | `{query, max_minutes?, tags?}` | retrieval (mục 10), top 5 |
| `get_recipe` | read | `{recipe_id, servings?}` | recipe service |
| `generate_meal_candidates` | read | `{meal_plan_id, slot_id}` | scorer, top 3 |
| `lock_meal_slot` | propose | `{meal_plan_id, slot_id, recipe_version_id}` | `PATCH /meal-plans/.../slots/...` |
| `get_budget_status` | read | `{period}` | budget service |
| `generate_shopping_list` | propose | `{meal_plan_id}` | `POST /shopping-lists` |
| `get_cooking_step` / `set_cooking_step` | read / ghi nhẹ | `{session_id, step?}` | cooking service |
| `record_feedback` | propose | `{cooking_session_id, rating, taste_flags, members}` | `POST /feedback` |

- Tool lỗi → `tool_result` có `is_error: true` và một câu ngắn; agent nói thiếu dữ liệu, không bịa (brief 68).
- Tối đa 8 vòng tool mỗi tin nhắn. Stream về trình duyệt bằng SSE. Lịch sử ở `conversation_sessions`, chỉ đưa các lượt gần vào ngữ cảnh.
- Agent eval: ~30 câu lệnh trong `backend/evals/agent.jsonl`, kiểm: đúng tool, đúng argument, giữ đúng nhà, câu mơ hồ thì không đề xuất ghi.

## 10. RAG

- **Corpus**: công thức chung (seed 200–300 món ở Phase 4) và công thức gia đình. Một công thức = một document (phiên bản ưu tiên). Text để embed = tên + mô tả + tên nguyên liệu + tags + cuisine + bữa. Không chunk vì công thức ngắn.
- **Embedding**: `app/rag/embeddings.py` với `embed_documents`, `embed_query` (EmbeddingClient của brief). Provider chọn bằng ADR ở Phase 5: hosted đa ngôn ngữ (ví dụ Voyage) hoặc chạy local (ví dụ bge-m3). Lưu `model` + `content_hash`; embed lại khi nội dung hoặc model đổi.
- **Truy xuất hybrid**, ba lớp:
  1. Lọc SQL: phạm vi (chung hoặc của nhà) và điều kiện cứng (dị ứng, thời gian tối đa, bữa).
  2. Vector: pgvector, index HNSW cosine, lấy top 50.
  3. Tên món: so khớp không dấu bằng `unaccent` + `pg_trgm` (Postgres không có từ điển tiếng Việt), lấy top 50.

  Gộp lớp 2 và 3 bằng Reciprocal Rank Fusion (k = 60) → top K. Rerank để sau, chỉ thêm khi eval cho thấy cần.
- **Retrieval eval**: `backend/evals/retrieval.jsonl`, ~30 câu kiểu người dùng ("canh chua ít cay nấu dưới 30 phút") kèm id công thức mong đợi. Script in recall@5 và recall@10. Chạy trước và sau mỗi thay đổi; ghi số vào commit.
- Phase 11 dùng cùng pipeline cho `semantic_memories`.

## 11. Thực đơn: truy xuất → chấm điểm → tối ưu

Luồng (brief 56): yêu cầu (form, hoặc câu nói → LLM → constraints nháp người dùng sửa) → tải ngữ cảnh nhà, kho, hạn dùng → với mỗi bữa: truy xuất ứng viên (mục 10) → chấm điểm → hiện 3 món → người dùng chọn/khóa → optimizer điền bữa còn trống → tính chi phí → xác nhận → danh sách đi chợ.

Lọc cứng trước khi chấm: dị ứng của người ăn bữa đó, vượt `max_minutes`, không hợp bữa.

Điểm (hàm thuần `scoring.py`, chủ dự án viết):

```text
score = w1·preference_match + w2·pantry_use + w3·expiry_use + w4·budget_fit + w5·variety
        − w6·missing_penalty − w7·repeat_penalty            (mỗi thành phần trong khoảng [0, 1])
```

- `preference_match`: thích cộng, không thích trừ, theo các member ăn bữa đó.
- `pantry_use`: phần nguyên liệu đã có trong kho. `expiry_use`: dùng lot còn ≤ 3 ngày.
- `budget_fit`: chi phí ước tính so với (ngân sách còn lại / số bữa còn trống).
- `variety`: khác món chính và nguồn đạm so với các bữa gần. `repeat_penalty`: đã ăn trong `avoid_repeat_days`.
- `nutrition_fit` bằng 0 cho tới Release 3.
- Trọng số là hằng số trong code. Hàm trả cả từng thành phần để UI viết lý do ngắn ("dùng ức gà sắp hết hạn") mà không cần LLM.

Optimizer (hàm thuần `optimizer.py`, chủ dự án viết), kiểu greedy:

1. Giữ nguyên bữa đã khóa/đã chọn; trừ chi phí và nguyên liệu của chúng khỏi ngân sách và "kho ảo".
2. Duyệt các bữa trống theo ngày: lấy ứng viên điểm cao nhất còn vừa ngân sách và không lặp trong N ngày.
3. Trừ nguyên liệu khỏi kho ảo (hai bữa không đếm chung một miếng gà), trừ ngân sách, sang bữa tiếp.
4. Không ứng viên nào hợp → để trống kèm lý do.

Giới hạn đã biết: greedy không tối ưu toàn cục. Nâng lên quy hoạch nguyên (ILP) nếu thực đơn thật bị tệ.

LLM chỉ parse yêu cầu thành constraints và viết một đoạn giải thích ngắn cho thực đơn đã chốt.

## 12. Kho, FEFO, chi phí, ngân sách

Hàm thuần chủ dự án tự viết sau khi agent viết test thất bại (CLAUDE.md):

| Hàm | Ra | Luật chính |
|---|---|---|
| `units.to_base(qty, unit, ingredient)` | lượng theo base unit | Đơn vị chung trong code, đơn vị riêng ở `ingredient_units`; không quy đổi được → `UnitNotConvertible` → bản nháp cho người sửa |
| `fefo.consume(lots, need)` | `[(lot_id, lấy)]` + phần thiếu | Hạn gần trước (`expiry_date` tăng dần, null xếp cuối), rồi ngày mua cũ trước; không bao giờ âm |
| `costing.cost_of(lot, qty)` | VND hoặc `None` | `round(qty / purchase_quantity × purchase_price_vnd)`, làm tròn từng lot, nửa lên; lot không giá → `None` |
| `budget.status(...)` | spent, planned, remaining, forecast, status | Xem dưới |
| `aggregate.shopping(slots, recipes, pantry)` | các món cần mua | Σ(lượng × khẩu phần / khẩu phần gốc) − tồn kho, không âm; đơn vị đếm làm tròn lên |
| `scoring`, `optimizer` | | Mục 11 |

Ví dụ chi phí: lot 500 g bò giá 140.000 ₫, dùng 300 g → 300/500 × 140.000 = **84.000 ₫** (brief 23). Dùng 600 g gà: lot A còn 200 g (mua 700 g giá 63.000 ₫) hết trước nên lấy trước → 18.000 ₫; lot B lấy 400 g (mua 2.000 g giá 180.000 ₫) → 36.000 ₫; tổng **54.000 ₫**.

Ngân sách:

- Kỳ: tuần thứ Hai → Chủ nhật, tháng theo lịch, tính theo giờ Việt Nam.
- `budget` = dòng `budgets` mới nhất có `effective_from` ≤ ngày đầu kỳ.
- `spent` = Σ `purchases.total_vnd` có `purchased_on` trong kỳ (chi phí thật).
- `planned` = Σ giá ước tính của món chưa mua trong danh sách đi chợ đang mở của thực đơn thuộc kỳ.
- `remaining` = budget − spent · `forecast` = budget − spent − planned.
- `status`: `over` khi forecast < 0 · `warning` khi forecast < 10% budget · còn lại `ok`.

Giá ước tính một nguyên liệu (brief 73): giá mua gần nhất của nhà → `reference_prices` → "chưa rõ". LLM không đoán giá. Chi phí ước tính của bữa = Σ lượng × giá ước tính; khác chi phí thật (tính từ lot khi nấu xong). UI luôn ghi rõ con số nào là ước tính.

Hạn dùng: người dùng nhập, hoặc gợi ý từ `shelf_life_days` (sửa được). "Sắp hết hạn" = còn ≤ 2 ngày.

Transaction (brief 41), mỗi thao tác gói trong một `with db.begin():`

- Ghi mua (form, bản nháp AI, đi chợ): purchase + item + lot.
- Hoàn thành nấu: FEFO → consumption → cập nhật lot → session `completed` → slot `cooked` → chi phí thật.
- Hoàn tác: xóa consumption của `operation_id`, cộng lại vào lot.

Chống ghi trùng (brief 42): `Idempotency-Key` cho ghi mua, lấy kho, ghi mua từ danh sách đi chợ, hoàn thành nấu. Thêm guard trạng thái: `UPDATE cooking_sessions SET status = 'completed' … WHERE id = :id AND status = 'in_progress'`; 0 dòng → 409.

Kho không đủ khi hoàn thành nấu: vẫn cho hoàn thành (bữa đã nấu thật); lấy hết phần có, trả danh sách thiếu để người dùng xem; phần thiếu tính theo giá ước tính.

## 13. Bảo mật và quyền riêng tư

- Mật khẩu và mã email do Supabase lo. Backend verify JWT ở mọi request (ADR-004), không giữ secret nào để verify.
- Cách ly theo nhà: mọi route của nhà qua `require_member`; mọi truy vấn lọc `household_id`. Mỗi endpoint có test 403 (người ngoài nhà) và 404 (id của nhà khác).
- Vai trò kiểm ở backend theo bảng mục 3, không nằm trong prompt.
- LLM không bao giờ cung cấp household_id/user_id (mục 9).
- Validate bằng Pydantic: số lượng > 0, tiền ≥ 0 và có trần, câu nói ≤ 2.000 ký tự, tên ≤ 100 ký tự.
- Secret chỉ ở env của Render/Vercel và `.env` local. `ANTHROPIC_API_KEY` chỉ ở backend. Biến `NEXT_PUBLIC_*` công khai theo thiết kế.
- Supabase: Data API tắt (ADR-010); RLS bật trên mọi bảng (D5).
- CORS chỉ cho origin Vercel và `http://localhost:3000`.
- **Rủi ro chi phí từ đăng ký tự do** (ADR-008): người lạ tạo được tài khoản và nhà riêng, rồi gọi endpoint LLM tốn tiền. Phase 3 đặt hạn mức đơn giản: mỗi nhà tối đa N lần gọi LLM mỗi ngày (đếm trong `llm_calls`), vượt → 429. Rate limit đầy đủ để Release 3.
- Log không chứa token, mật khẩu, nội dung chat. `llm_calls` chỉ lưu số token.
- Riêng tư: dữ liệu thuộc về nhà; mọi thành viên của nhà thấy toàn bộ dữ liệu của nhà. Prompt chỉ nhận ngữ cảnh cần thiết. Xuất/xóa dữ liệu ở Release 3.

## 14. Chiến lược test

- **Backend**: pytest trên Postgres thật (`cooking_test`; Docker ở máy, service container ở CI); mỗi test trong một transaction rồi rollback (có từ 0.5). Token giả ký bằng khóa test (có từ 0.6).
- **Hàm thuần** (mục 12): unit test viết trước, nhiều ca biên (lot không có hạn, thiếu kho, làm tròn, đơn vị lạ). Không cần DB.
- **Mỗi endpoint**: happy path · 401 · 403 người ngoài nhà · 403 thiếu vai trò (nếu có) · 404 id của nhà khác · 422 dữ liệu sai · 409 khi xung đột trạng thái.
- **Integration theo luồng** (brief 47): mua → lot; thực đơn → danh sách đi chợ; hoàn thành nấu → trừ kho; sửa công thức → phiên bản mới; gửi lại `Idempotency-Key` → không ghi lần hai.
- **LLM**: không gọi mạng trong pytest (client giả). Eval riêng, chạy tay: parse kho 20 câu (Phase 3), retrieval 30 câu (Phase 5), agent 30 câu (Phase 9).
- **Frontend**: lint + `next typegen` + `tsc` trong CI. E2E Playwright cho luồng chính (brief 47) ở Phase 11.
- **Thói quen**: viết xong logic lõi thì cố ý làm sai một dòng để thấy test đỏ (đã làm ở 0.6).
- **CI**: GitHub Actions mỗi push và PR (ruff, format, pytest; lint, tsc). Render chỉ deploy khi CI xanh.

## 15. Deploy và quan sát

| Phần | Ở đâu | Ghi chú |
|---|---|---|
| Frontend | Vercel Hobby, functions ở `sin1` | https://cooking-ai-seven.vercel.app |
| Backend | Render free, Singapore, `render.yaml` | https://mam-api.onrender.com; `alembic upgrade head` rồi `uvicorn`; health check `/health` |
| DB + Auth | Supabase free | Session pooler (IPv4); extension `vector` bật; Data API tắt |
| CI | GitHub Actions | `.github/workflows/ci.yml` |

```text
Backend (Render)   DATABASE_URL (bí mật) · SUPABASE_URL · CORS_ORIGINS · APP_ENV
                   Phase 3: ANTHROPIC_API_KEY (bí mật) · LLM_MODEL_DEFAULT · LLM_MODEL_CHEAP
                   Phase 5: khóa embedding nếu dùng provider hosted
Frontend (Vercel)  NEXT_PUBLIC_SUPABASE_URL · NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (công khai) · API_URL
```

- **Migration**: Alembic; mỗi migration có `downgrade`; không sửa migration đã chạy trên Supabase, sai thì tạo migration mới. Chạy tự động khi Render khởi động.
- **Seed**: script idempotent trong `backend/seed/` (Phase 2, 4), chạy tay với `DATABASE_URL` của môi trường đích.
- **Quan sát**, vừa đủ cho một gia đình: access log mặc định của uvicorn trên Render (không log body, token) · `llm_calls` cho token, chi phí, độ trễ, lỗi parse (Phase 3) · log tên tool, thời gian, ok/lỗi cho mỗi lần agent gọi tool (Phase 9) · Render gửi email khi deploy lỗi. Sentry/OpenTelemetry để Release 3.

## 16. Rủi ro và giả định

### Đề xuất

| # | Đề xuất | Trạng thái | Phương án khác |
|---|---|---|---|
| D1 | API của nhà dưới `/households/{id}/…` | ✅ ADR-012 | header `X-Household-Id` |
| D2 | Vào nhà bằng link mời (`invite_code`) | ✅ ADR-012 | OWNER thêm bằng email của người đã đăng nhập |
| D3 | Cài đặt nhà là cột của `households` | ✅ ADR-012 | bảng `household_preferences` 1–1 |
| D4 | Khẩu vị là chữ ở Phase 1, nối nguyên liệu ở Phase 2 | ✅ ADR-012 | dời khẩu vị sang Phase 2 |
| D5 | Bật RLS không policy trên mọi bảng | ✅ ADR-012 | không bật, chỉ dựa vào Data API tắt |
| D6 | Đề xuất của agent không lưu DB | chốt trước Phase 9 | bảng `proposals` |
| D7 | Bảng `lot_consumptions` (hoàn tác, chi phí thật) | chốt trước Phase 2 | chỉ trừ `quantity_remaining`, không hoàn tác |
| D8 | Đơn vị chung trong code + bảng `ingredient_units` | chốt trước Phase 2 | bảng `units` |
| D9 | Fork công thức chung khi nhà sửa; tags là mảng | chốt trước Phase 4 | phiên bản của nhà treo trên công thức chung; bảng `recipe_tags` |
| D10 | Bảng `llm_calls` + hạn mức gọi LLM mỗi nhà | chốt trước Phase 3 | chỉ ghi log |

### Rủi ro

- **Seed data** (brief 73) là khối việc ẩn lớn nhất: ~150 nguyên liệu, alias, ~100 giá chợ thật, duyệt 200–300 công thức. Nên bắt đầu ghi giá khi đi chợ ngay từ Phase 1.
- **Render free** ngủ sau 15 phút vắng, thức mất ~1 phút; nâng gói Starter khi thấy phiền.
- **Supabase free**: trước mốc dogfood (cuối Phase 2) cần kiểm tra chính sách tạm dừng project ít dùng và khả năng sao lưu, rồi chọn cách sao lưu dữ liệu gia đình.
- **Chi phí LLM** khi đăng ký tự do: hạn mức D10.
- **Tìm kiếm tiếng Việt** không có từ điển Postgres: dựa vào unaccent + trigram + vector; retrieval eval cho biết đủ hay chưa.
- **API Claude đổi nhanh** (beta fallbacks, effort): khóa phiên bản SDK, đọc changelog trước khi nâng.
- **Hai hệ kiểu** (Pydantic và TypeScript) lệch nhau: sinh type từ OpenAPI khi bắt đầu đau.
- **Nhịp học**: chủ dự án tự viết logic lõi nên phase chậm hơn; chấp nhận theo ADR-001.
- **Gmail SMTP** giới hạn ~500 thư/ngày (ADR-008).

### Giả định

- Một gia đình, vài tài khoản, dữ liệu cỡ nghìn dòng: không cache, không queue, không Redis, phân trang offset.
- Tiền mỗi giao dịch vừa kiểu `integer` (tối đa ~2,1 tỷ ₫).
- Tuần bắt đầu thứ Hai.
- Mọi thành viên của nhà thấy toàn bộ dữ liệu của nhà.
- Mỗi người thường chỉ thuộc một nhà; màn chọn nhà chỉ hiện khi có từ hai nhà.

## Phụ lục: thuật ngữ

- **Multi-tenant**: nhiều nhà dùng chung một database; mỗi dòng ghi nó thuộc nhà nào (`household_id`), backend luôn lọc theo đó. Như chung cư: chung tòa nhà, mỗi căn một chìa khóa.
- **Dependency (FastAPI)**: hàm chạy trước endpoint để chuẩn bị thứ endpoint cần (user hiện tại, quyền trong nhà); hỏng thì trả lỗi luôn, endpoint không chạy.
- **Lot**: một lần mua của một nguyên liệu, có lượng, giá, hạn riêng. Mua gà hai lần = hai lot.
- **FEFO** (First Expired, First Out): cái hết hạn trước thì dùng trước.
- **Cost basis**: chi phí thật của phần đã dùng, tính theo giá của đúng lot được lấy ra.
- **Transaction**: nhóm thao tác ghi cùng thành công hoặc cùng hủy; không có trạng thái làm dở.
- **Idempotency**: gửi lại cùng một yêu cầu (bấm hai lần, mạng chập chờn) không ghi hai lần.
- **RLS** (Row Level Security): luật của Postgres chặn đọc/ghi theo từng dòng. Bật mà không có luật nào = chặn mọi người trừ chủ bảng.
- **Structured output**: bắt LLM trả JSON đúng một schema cho trước, thay vì văn xuôi.
- **Embedding / vector**: dãy số biểu diễn nghĩa của một đoạn chữ; hai câu gần nghĩa có vector gần nhau.
- **HNSW**: loại index giúp tìm nhanh các vector gần nhất mà không phải so với từng dòng.
- **RRF** (Reciprocal Rank Fusion): cách gộp hai bảng xếp hạng; món đứng cao ở cả hai bảng được đẩy lên đầu.
- **recall@k**: trong các món đúng, bao nhiêu phần lọt vào k kết quả đầu tiên.
- **Greedy**: mỗi bước chọn cái tốt nhất lúc đó, không quay lại xét tổng thể.
- **Proposal**: đề xuất thay đổi chờ người dùng bấm xác nhận; chưa ghi gì.
- **Cold start**: máy chủ free đang ngủ, request đầu tiên phải chờ nó khởi động.
