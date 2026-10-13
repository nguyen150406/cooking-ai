# ADR-003 — Truy cập database: sync SQLAlchemy, psycopg 3, UUID

Ngày: 2026-10-13 · Trạng thái: chấp nhận

## Bối cảnh

Task 0.5 cần chốt cách backend nói chuyện với Postgres. Spec ghi SQLAlchemy 2 + Alembic nhưng chưa chọn kiểu sync/async, driver, kiểu khóa chính, và cách tạo database test trong Docker.

## Quyết định

1. **SQLAlchemy sync**, không async. Người dùng là một gia đình; FastAPI chạy endpoint `def` trong threadpool nên không nghẽn. Async thêm `await` khắp nơi và lỗi khó đọc cho người mới.
2. **Driver `psycopg[binary]` 3.** Hỗ trợ cả sync lẫn async, nên nếu sau này cần async thì không đổi driver. URL dạng `postgresql+psycopg://...`.
3. **Khóa chính UUID** (sinh bằng `uuid.uuid4` phía Python). Không đoán được id của household khác, không lộ quy mô, khớp với Supabase Auth.
4. **`docker/postgres-init.sql`** tạo `cooking_test` khi container khởi tạo lần đầu (image Postgres chỉ tạo sẵn một database).

## Hệ quả

- Id dài, khó đọc khi debug; chấp nhận.
- Script init chỉ chạy khi volume còn trống. Thêm database mới sau này phải `docker compose down -v` (mất dữ liệu dev) hoặc tạo tay.
- Docker Postgres map ra cổng **5433** trên máy dev vì máy chủ dự án đã có PostgreSQL 18 cài native chiếm 5432. CI và production không bị ảnh hưởng (dùng `DATABASE_URL` / `TEST_DATABASE_URL` riêng).
- Chuyển sang async (nếu cần) là đổi engine/session và thêm `await`, không đổi driver hay schema.
