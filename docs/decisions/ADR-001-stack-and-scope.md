# ADR-001 — Stack và scope cho Release 1

Ngày: 2026-10-10 · Trạng thái: chấp nhận

## Bối cảnh

Một người làm, ~20 giờ/tuần, chưa từng build/deploy app có auth + DB. Hai mục tiêu ngang nhau: sản phẩm gia đình dùng thật, và học AI backend (Python, FastAPI, RAG, agent). Brief gốc gom toàn bộ v1 vào "MVP".

## Quyết định

1. **Giữ Python FastAPI + Next.js** dù hai ngôn ngữ tốn công hơn, vì trục học là Python/AI backend. Frontend giữ mỏng, giao phần lớn cho coding agent.
2. **Supabase** làm Auth và Postgres production; Postgres Docker (image pgvector) cho dev/test. Frontend không gọi Supabase data trực tiếp; FastAPI là lớp duy nhất đọc ghi.
3. **Deploy:** Vercel (frontend), Railway hoặc Render (backend, chọn ở Phase 0), GitHub Actions cho CI.
4. **MVP tách ba release** (brief mục 48). Release 1 không có voice, agent chat, nutrition, web search.
5. **RAG và agent là phase riêng** (5 và 9), xây đúng cách với eval, không bị cắt dù sản phẩm chưa cần ngay.
6. **Người dùng đầu tiên là gia đình chủ dự án:** rate limiting, abuse protection lùi sang Release 3; household scoping và JWT verify giữ nguyên.
7. **Phân công:** chủ dự án tự viết logic deterministic lõi sau khi agent viết test; agent viết scaffolding, CRUD, UI, CI, seed.

## Hệ quả

- Tốc độ chậm hơn stack một ngôn ngữ khoảng vài tuần; đổi lại học đúng thứ cần học.
- Phải duy trì type ở hai nơi (Pydantic và TypeScript). Chấp nhận; cân nhắc sinh TS type từ OpenAPI ở Phase 1 nếu thấy phiền.
- Mỗi quyết định kiến trúc sau này thêm một ADR mới, không sửa ADR cũ.
