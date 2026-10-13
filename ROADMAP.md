# ROADMAP — Household Cooking AI Agent

Nguồn sự thật: `COOKING_AI_AGENT_MASTER_BRIEF.md`. Luật làm việc với coding agent: `CLAUDE.md`. Spec từng phase: `docs/specs/phase-N.md`.

Giả định: một người, ~20 giờ/tuần, chưa từng build/deploy app có auth + DB, mục tiêu học AI backend (Python, FastAPI, RAG, agent). Ước tính tuần là cho nhịp người mới; Phase 0–2 có thể nhanh hơn hoặc chậm hơn nhiều, các phase sau nhanh dần.

## Mốc

| Mốc | Sau phase | Tuần tích lũy | Ý nghĩa |
|---|---|---|---|
| Dogfood đầu tiên | 2 | ~5,5 | Nhà bạn dùng pantry thật, chưa có AI |
| AI đầu tiên chạy | 3 | ~6,5 | Parse "2 ký gà 180k" thành draft |
| **Release 1** | 8 | ~14,5 | Vòng lặp khép kín: pantry → plan → shopping → cook → pantry |
| **Release 2** | 11 | ~19 | Agent chat, voice, cá nhân hóa |

## Phase

Trạng thái: ⬜ chưa làm · 🟨 đang làm · ✅ xong (cập nhật khi đóng phase).

| # | Phase | Nội dung chính | Bạn học được | Tuần | TT |
|---|---|---|---|---|---|
| 0 | Nền tảng | Học công cụ; repo; backend skeleton; Postgres Docker + Alembic; Supabase Auth + JWT; frontend skeleton + login; CI; deploy; PLAN.md | Git, Python/uv, FastAPI, SQL, Docker, auth flow, deploy | 2 | ⬜ |
| 1 | Household | users, households, household_users, members, preferences; dependency kiểm quyền; test 403; onboarding UI | multi-tenant, FastAPI dependency, quan hệ SQL | 1,5 | ⬜ |
| 2 | Pantry | Seed ingredients/aliases/units/giá; unit normalization; pantry_lots form; FEFO; purchases; expiry view; PWA cài lên màn hình chính trước khi cả nhà dùng (ADR-006) | pure function + test, transaction | 2 | ⬜ |
| 3 | AI #1: parse pantry | LLM client abstraction; prompt versioning; structured output; draft → confirm; alias matching; eval 20 câu; usage log | structured output, prompt eval, HITL | 1 | ⬜ |
| 4 | Recipes | recipes/versions/ingredients/steps; family recipe → version; cost + scaling; seed 200–300 recipe qua Batch API + duyệt; search SQL | versioning, Batch API, duyệt dữ liệu | 2 | ⬜ |
| 5 | Recipe RAG | EmbeddingClient + ADR; recipe_embeddings + HNSW; hybrid retrieval; retrieval eval recall@k | RAG thật | 1,5 | ⬜ |
| 6 | Meal plan | meal_plans/slots; retrieval (phase 5) → scorer → top-K; lock; greedy optimizer theo budget; LLM parse yêu cầu + giải thích; UI tuần | ranking, constraint, LLM-as-function | 2,5 | ⬜ |
| 7 | Shopping + budget | aggregation required − pantry; mark bought → purchase → lots; budget status; idempotency | transaction, idempotency | 1 | ⬜ |
| 8 | Cooking + feedback | cooking_sessions; step UI mobile-first; timer; complete → FEFO + cost trong 1 transaction; feedback | state machine | 1 | ⬜ |
| 9 | Agent | manual loop → SDK tool runner; 8–10 tool; proposal/confirm; agent eval; streaming chat UI | agent thật | 2 | ⬜ |
| 10 | Voice + adaptation | Web Speech API push-to-talk; TTS màn cooking; recipe adaptation → version mới | | 1 | ⬜ |
| 11 | Cá nhân hóa + hardening | feedback → preference facts → trọng số scorer; semantic memory (RAG #2); logging/cost; E2E Playwright; gia đình dùng R2 | observability, E2E | 1,5 | ⬜ |

Release 3 (sau khi gia đình dùng ổn): nutrition, web import, OCR, barcode, monthly plan, notifications, hardening public, mobile.

## Tuần đầu cho người mới (nằm trong Phase 0)

Học bằng cách làm trong chính repo, không học khóa riêng. Tuần này bạn gõ, Claude giải thích, Claude **không** làm thay.

| Buổi | Chủ đề | Đủ khi bạn làm được |
|---|---|---|
| 1 | Git | init, add, commit, branch, diff, log, push lên GitHub |
| 2 | Python + uv | tạo project, thêm dependency, chạy script, chạy pytest |
| 3–4 | FastAPI | tutorial chính thức đến phần Dependencies; viết 1 endpoint có Pydantic model |
| 5–6 | SQL + SQLAlchemy 2 | SELECT/JOIN/INDEX/transaction; định nghĩa 1 model, 1 migration Alembic |
| 7 | Docker | chạy Postgres bằng docker compose, kết nối từ Python |
| 8 | HTTP + JWT | bearer token là gì, verify ra sao, tại sao secret chỉ ở server |

## Nghi thức làm một task với Claude Code

1. Session mới (`/clear`). Nói: "Đọc CLAUDE.md và docs/specs/phase-N.md. Làm task N.x."
2. Claude vào plan mode (Shift+Tab hai lần). Đọc plan, sửa nếu cần, rồi duyệt. Không duyệt plan bạn chưa hiểu.
3. Với logic lõi (xem CLAUDE.md): Claude viết test → dừng → bạn viết code → chạy test → Claude review.
4. Claude làm phần còn lại, chạy test và lint.
5. Bạn đọc diff (`git diff`). Diff lớn thì chạy `/code-review` hoặc `/simplify` trước khi đọc.
6. Commit nhỏ, message rõ. Tick checkbox trong spec.
7. Một task không kéo dài quá một buổi (~3 giờ). Quá thì tách task.

## Luật kiểm soát (tóm tắt, chi tiết ở CLAUDE.md)

- Quyết định kiến trúc: Claude phải hỏi, bạn quyết, ghi ADR vào `docs/decisions/`.
- Không thêm dependency, không thêm bảng ngoài spec khi chưa đồng ý.
- Test là spec bạn đọc được. Test fail thì chưa xong.
- Cuối mỗi phase: bạn viết `docs/learning/phase-N.md`. Code bạn không giải thích lại được thì phase chưa đóng.
