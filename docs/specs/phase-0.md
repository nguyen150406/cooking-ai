# Phase 0 — Nền tảng

Trạng thái: 🟨 đang làm · Ước tính: 2 tuần (~40 giờ), trong đó ~1 tuần học công cụ.

## Mục tiêu

Có một repo chạy được end-to-end ở mức tối thiểu: đăng nhập (mã email hoặc mật khẩu) trên URL thật → frontend gọi backend đã deploy với bearer token → backend verify JWT, tạo user trong Postgres, trả về email. CI xanh. Bạn giải thích được đường đi của một request.

## Bạn học được

Git, Python + uv, FastAPI, SQL + SQLAlchemy 2 + Alembic, Docker Postgres, JWT, CI, deploy ba dịch vụ (Vercel, Railway/Render, Supabase).

## Điều kiện trước

- Tài khoản: GitHub, Supabase, Vercel, Railway (hoặc Render), Anthropic Console (API key, chưa cần dùng ở phase này).
- Cài: `git`, `gh`, `uv`, Node LTS, Docker Desktop.
- Đổi tên thư mục dự án thành `cooking-ai` (bỏ khoảng trắng trong tên hiện tại). Mở lại VS Code ở thư mục mới.

## Cấu trúc repo đích

```text
cooking-ai/
├── CLAUDE.md
├── ROADMAP.md
├── PLAN.md                       (task 0.10)
├── COOKING_AI_AGENT_MASTER_BRIEF.md
├── docker-compose.yml            (postgres, image pgvector/pgvector:pg16)
├── .github/workflows/ci.yml
├── docs/
│   ├── specs/
│   ├── decisions/
│   └── learning/
├── backend/
│   ├── pyproject.toml
│   ├── app/
│   │   ├── main.py
│   │   ├── core/        (config.py, db.py, auth.py)
│   │   └── users/       (models.py, router.py)   # module đầu tiên, các module khác theo brief mục 35
│   ├── alembic/
│   ├── seed/
│   └── tests/
└── frontend/                     (create-next-app)
```

## Task (theo thứ tự dependency)

### 0.1 Máy và tài khoản
- [x] Tạo tài khoản, cài công cụ, đổi tên thư mục.
- DoD: `git --version`, `uv --version`, `node --version`, `docker ps` đều chạy; `gh auth status` đã đăng nhập.

### 0.2 Tuần học công cụ (song song 0.3–0.6)
- [ ] Làm theo bảng "Tuần đầu cho người mới" trong `ROADMAP.md`. Bạn tự gõ, Claude chỉ giải thích.
- DoD: viết `docs/learning/phase-0.md` phần đầu: mỗi công cụ 2 dòng "là gì, dùng để làm gì ở dự án này".

### 0.3 Repo
- [x] `git init`, `.gitignore` (Python + Node + `.env`), `README.md` 10 dòng, cấu trúc thư mục ở trên, commit đầu, push lên GitHub private.
- DoD: `git log` có commit; repo trên GitHub; `.env` không bao giờ được commit (kiểm tra bằng `git check-ignore .env`).

### 0.4 Backend skeleton
- [x] `uv init` trong `backend/`, thêm `fastapi`, `uvicorn`, `pydantic-settings`, dev: `pytest`, `httpx2` (ADR-002), `ruff`.
- [x] `GET /health` trả `{"status": "ok"}`. Config đọc từ env bằng `pydantic-settings`.
- [x] Một test gọi `/health` bằng `TestClient`.
- DoD: `uv run pytest -q` xanh, `uv run ruff check .` sạch, `uv run uvicorn app.main:app --reload` chạy.

### 0.5 Database local + migration
- [x] `docker-compose.yml` với Postgres image `pgvector/pgvector:pg16`, hai database: `cooking` (dev) và `cooking_test`.
- [x] SQLAlchemy 2 engine + session dependency; Alembic init; migration đầu tiên tạo bảng `users` (theo brief mục 7).
- [x] Test fixture dùng `cooking_test`, rollback sau mỗi test.
- DoD: `uv run alembic upgrade head` chạy trên cả hai DB; test tạo rồi đọc một user pass.

### 0.6 Auth (Supabase + JWT)
- [x] Tạo Supabase project; bật Email provider (Google dời sang 0.7, ADR-004).
- [x] Backend `get_current_user` dependency: verify JWT (JWKS của project, hoặc JWT secret nếu project dùng HS256), lần đầu thấy `sub` mới thì upsert vào `users`.
- [x] `GET /me` trả user hiện tại; không token hoặc token sai → 401.
- [x] Test: token giả ký bằng key test (fixture), token hết hạn → 401.
- DoD: `curl -H "Authorization: Bearer <token thật từ Supabase>" localhost:8000/me` trả email của bạn.

### 0.7a Frontend skeleton + đăng nhập email (ADR-005)
- [x] Hướng thiết kế: `impeccable init` → `PRODUCT.md`; chọn 1 trong các hướng xem trước → `DESIGN.md`.
- [x] `create-next-app` (TypeScript, Tailwind, App Router) trong `frontend/`; `shadcn/ui` init theo `DESIGN.md`.
- [x] Chủ dự án cấu hình SMTP Gmail + mẫu thư tiếng Việt có mã trên Supabase (ADR-008).
- [x] Supabase auth (`@supabase/ssr`); trang `/auth`: đăng nhập/đăng ký bằng mã email (mặc định) hoặc mật khẩu, theo hình mẫu đã duyệt; trang `/` gọi `GET /me` từ server component với bearer token và hiển thị email; chưa đăng nhập → chuyển về `/auth`.
- [x] Nút đăng xuất.
- DoD: chạy local, đăng nhập bằng mã email và bằng mật khẩu, thấy email do backend trả về; một email không phải của chủ dự án cũng nhận được mã; `npm run lint` và `npx tsc --noEmit` sạch.

### 0.7b Đăng nhập Google — tạm hoãn
Chủ dự án hoãn ngày 2026-10-13; Phase 0 đóng mà không cần task này. Làm lại khi gia đình cần.
- [ ] Bật Google provider trong Supabase (tạo OAuth client trên Google Cloud) — dời từ 0.6.
- [ ] Nút "Đăng nhập bằng Google" ở `/auth`.
- DoD: chạy local, đăng nhập Google, thấy email do backend trả về.

### 0.8 CI
- [x] GitHub Actions: job backend (service Postgres, `ruff`, `pytest`), job frontend (`npm run lint`, `tsc --noEmit`). Chạy mỗi push và PR.
- DoD: badge xanh trên commit mới nhất.

### 0.9a Deploy backend + database (ADR-010)
- [x] Supabase: tắt Data API; bật extension `vector`; lấy chuỗi Session pooler.
- [x] CORS theo `CORS_ORIGINS`; `DATABASE_URL` dạng `postgresql://` của Supabase tự đổi sang psycopg; test.
- [x] Render (free, Blueprint `render.yaml`): build `uv sync`, migrate lúc khởi động, health check `/health`, chỉ deploy khi CI xanh.
- DoD: URL Render `/health` trả `ok`; bảng `users` có trên Supabase; `/rest/v1/users` không đọc được.

### 0.9b Deploy frontend
- [x] Vercel: deploy `frontend/`, env public cho Supabase và `API_URL` trỏ tới Render.
- [x] Thêm origin Vercel vào `CORS_ORIGINS` trên Render.
- DoD: đăng nhập trên URL Vercel thật → `/me` của backend thật trả email. Ghi URL vào README.

### 0.10 Tài liệu
- [ ] `PLAN.md` bản đầu theo brief mục 60 (≤600 dòng). Claude draft, bạn đọc hết và sửa.
- [x] `docs/decisions/ADR-002-*.md` cho bất kỳ quyết định nào phát sinh ở phase này (ví dụ Railway hay Render, JWKS hay secret). Đã đủ ADR-002 → ADR-011.
- [x] Draft `docs/specs/phase-1.md` theo format file này.
- DoD: bạn đọc xong `PLAN.md` và không còn mục nào bạn không hiểu.

## Definition of Done của Phase 0

- Tất cả DoD trên đạt.
- `docs/learning/phase-0.md` hoàn thành, trong đó bạn tự vẽ (text) đường đi: trình duyệt → Vercel → Railway → verify JWT → Postgres → trả về.
- Cột trạng thái Phase 0 trong `ROADMAP.md` chuyển ✅.

## Không làm ở phase này

Household, pantry, bất kỳ endpoint nghiệp vụ nào, gọi LLM, pgvector index, Redis, Docker cho backend production.
