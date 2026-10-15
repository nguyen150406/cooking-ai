# ADR-010 — Deploy: backend trên Render (free), frontend trên Vercel, database là Postgres của Supabase

Ngày: 2026-10-15 · Trạng thái: chấp nhận

## Bối cảnh

Task 0.9 đưa app lên mạng. ADR-001 để ngỏ Railway hay Render cho backend. Supabase mở sẵn Data API (REST) cho mọi bảng trong schema `public` với publishable key, mà key này công khai trong frontend. Kết nối thẳng tới Postgres của Supabase chỉ có IPv6.

## Quyết định

1. **Backend: Render, gói free**, region Singapore, cấu hình bằng `render.yaml` (Blueprint). Chủ dự án chấp nhận máy chủ ngủ sau 15 phút vắng và mất khoảng 1 phút để thức; nâng lên Starter ($7/tháng) hoặc chuyển Railway khi thấy phiền.
2. **Migration chạy lúc khởi động** (`alembic upgrade head && uvicorn ...`) vì tài liệu Render không nói rõ gói free có pre-deploy command. Một instance nên không có tranh chấp; chạy lại khi schema đã mới thì không làm gì.
3. **Chỉ deploy khi CI xanh** (`autoDeployTrigger: checksPass`).
4. **Database production: Postgres của Supabase**, nối qua **Session pooler** (IPv4, miễn phí). Bảng của Mâm nằm trong `public`, do Alembic quản lý.
5. **Tắt Data API của Supabase.** FastAPI là lớp dữ liệu duy nhất; không bảng nào được đọc qua `/rest/v1`.
6. **Frontend: Vercel (Hobby)**, task 0.9b.
7. **CORS** chỉ cho origin của Vercel và `http://localhost:3000` (`CORS_ORIGINS`).

## Hệ quả

- Lần mở app đầu tiên sau khi vắng có thể chờ khoảng 1 phút; trang chủ hiện khung chờ trong lúc đó.
- Render free có 750 giờ/tháng cho cả workspace; một service chạy liên tục vẫn nằm trong giới hạn.
- `DATABASE_URL` chỉ nhập trên dashboard Render. Chuỗi từ Supabase dạng `postgresql://` được backend tự đổi sang driver psycopg.
- Bật lại Data API sau này phải kèm RLS cho mọi bảng trong `public`.
