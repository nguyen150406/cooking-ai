# ADR-005 — Frontend: auth qua @supabase/ssr, gọi backend từ server, quy trình thiết kế

Ngày: 2026-10-13 · Trạng thái: chấp nhận · Mục 4 về `ui-ux-pro-max` được thay bởi ADR-013

## Bối cảnh

Task 0.7 dựng frontend Next.js có đăng nhập. Brief có nguyên tắc UX (mục 52) và danh sách trang (mục 37) nhưng không có định hướng hình ảnh. Task gốc gồm cả email, Google, `/me`, đăng xuất: quá lớn cho một task.

## Quyết định

1. **Tách 0.7 thành 0.7a** (Next.js + đăng nhập email + `/me` + đăng xuất) **và 0.7b** (Google OAuth).
2. **Thư viện `@supabase/supabase-js` + `@supabase/ssr`**: session lưu trong cookie, tự refresh token.
3. **Gọi FastAPI từ server component** (Next.js server lấy access token từ cookie, gửi `Authorization: Bearer`). Trình duyệt không gọi backend trực tiếp nên chưa cần CORS; CORS làm ở 0.9.
4. **Quy trình thiết kế bằng skill:** `impeccable` (đã cài, user scope) là skill thiết kế chính; `shadcn` và `supabase` (skill chính thức) cài ở `.claude/skills/` của repo, khóa phiên bản trong `skills-lock.json`. Không cài thêm skill thiết kế trùng vai trò (`frontend-design`, `taste-skill`, `ui-ux-pro-max`).
5. **`PRODUCT.md` và `DESIGN.md` ở thư mục gốc** (quy ước của impeccable, skill tự đọc). Mỗi task có UI: hình mẫu (`impeccable shape`) được duyệt trước khi code.

## Hệ quả

- Server Next.js phải gọi được backend (local: `localhost:8000`; production: URL Railway public).
- Skill `supabase` hướng dẫn migration bằng Supabase CLI; dự án vẫn dùng Alembic (ADR-003). Phần đó của skill không áp dụng.
- Cập nhật skill: `npx skills update -p`, xem diff trước khi commit.
