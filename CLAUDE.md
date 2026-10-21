# CLAUDE.md — Household Cooking AI Agent

## Đọc trước khi làm gì

1. `COOKING_AI_AGENT_MASTER_BRIEF.md` — nguồn sự thật về sản phẩm (đặc biệt mục 0, 48, 63, 73, 74).
2. `ROADMAP.md` — thứ tự phase và trạng thái.
3. `docs/specs/phase-N.md` của phase hiện tại — chỉ làm task trong đó.
4. `PLAN.md` (từ Phase 0) — kiến trúc, schema, API contract.

## Luật làm việc với chủ dự án

Chủ dự án vừa học vừa làm. Mục tiêu học: AI backend bằng Python (FastAPI, RAG, agent).

- **Quyết định kiến trúc → dừng và hỏi.** Gồm: thêm bảng, thêm dependency, đổi schema ngoài spec, chọn provider/dịch vụ, thêm service boundary, đổi cấu trúc thư mục. Sau khi được duyệt, viết ADR ngắn vào `docs/decisions/ADR-NNN-<slug>.md`.
- **Chi tiết implementation → tự quyết**, chọn phương án đơn giản nhất, ghi assumption trong commit message. Không hỏi vặt.
- **Một task = một endpoint + UI liên quan + test.** Lớn hơn thì tách và hỏi trước. Không nhận "làm hết phase N".
- **Logic lõi chủ dự án tự viết.** Với các hàm sau, agent viết test thất bại trước rồi **dừng**, chờ chủ dự án implement, sau đó review:
  `unit conversion`, `FEFO consume`, `cost basis theo lot`, `budget status`, `shopping aggregation`, `meal scorer`, `greedy optimizer`, `manual tool loop` đầu tiên của agent.
  Bỏ qua bước này chỉ khi chủ dự án nói rõ "làm luôn".
- **Giải thích khi được hỏi, bằng tiếng Việt**, ngắn, có ví dụ. Nếu chủ dự án duyệt plan mà chưa hiểu, nhắc lại điểm cần hiểu.
- **Trước khi báo xong:** chạy test + lint (lệnh bên dưới). Báo kết quả nguyên văn, kể cả fail. Không nói "xong" khi test đỏ.
- **Giao diện:** đọc `PRODUCT.md` + `DESIGN.md` trước khi viết UI. Task có UI → skill `impeccable` (`shape`) cho chủ dự án duyệt hình mẫu trước khi code; dùng skill `shadcn` khi đụng component. Migration DB vẫn dùng Alembic, bỏ qua workflow migration của skill `supabase` (ADR-005). Skill `ui-ux-pro-max` chỉ để tra luật UX/accessibility; không dùng nó đổi màu, font, phong cách hay tạo design system (ADR-013).
- **Không sửa file ngoài scope task.** Không thêm dependency khi chưa đồng ý. Không tạo abstraction cho nhu cầu chưa có.
- **Cuối task:** tick checkbox trong spec của phase; cập nhật cột trạng thái trong `ROADMAP.md` khi đóng phase.

## Nguyên tắc sản phẩm không được vi phạm

- LLM không làm toán deterministic: tiền, inventory, unit conversion, timer, budget, scoring, permission. Backend làm.
- `household_id` và `user_id` lấy từ auth ở backend. Không bao giờ tin giá trị do LLM sinh ra.
- Mutation quan trọng đi qua proposal → user confirm → ghi. Read-only không cần confirm.
- Parse mơ hồ thì không ghi DB; trả draft cho user sửa.
- Recipe không overwrite; tạo version mới.
- Estimated cost ≠ actual cost. Tiền là `integer` VND. Timestamp UTC, hiển thị `Asia/Ho_Chi_Minh`.
- Mọi bảng thuộc household có `household_id` + index.

## Stack và quy ước

- Backend: Python 3.12, `uv`, FastAPI, SQLAlchemy 2, Alembic, Pydantic v2, pytest, ruff. Thư mục `backend/`.
- Frontend: Next.js App Router, TypeScript, Tailwind, shadcn/ui. Thư mục `frontend/`. Giữ mỏng: server components + fetch, không thêm state library.
- DB: Postgres (Docker local, image pgvector; Supabase production). Auth: Supabase Auth, backend verify JWT.
- LLM: SDK `anthropic` chính thức. Model ID đọc từ env (`LLM_MODEL_DEFAULT`, `LLM_MODEL_CHEAP`). Structured output qua `output_config.format` / `messages.parse()`. Không prefill assistant. Ghi `usage` mỗi call.
- Code, tên biến, commit message: tiếng Anh. Text hiển thị cho người dùng: tiếng Việt. Giải thích cho chủ dự án: tiếng Việt.
- Secrets chỉ trong `.env` (gitignored) và env của hosting. Không bao giờ commit key.

## Lệnh (cập nhật ở Phase 0 nếu khác)

```bash
cd backend && uv run pytest -q
cd backend && uv run ruff check . && uv run ruff format --check .
cd backend && uv run alembic upgrade head
cd frontend && npm run lint && npx next typegen && npx tsc --noEmit
docker compose up -d postgres
```
