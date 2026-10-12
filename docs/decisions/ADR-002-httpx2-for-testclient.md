# ADR-002 — Dùng httpx2 thay httpx cho TestClient

Ngày: 2026-10-12 · Trạng thái: chấp nhận

## Bối cảnh

Spec 0.4 ghi dev dependency `httpx` cho `TestClient`. Starlette 1.7 (dưới FastAPI 0.143) cảnh báo `Using httpx with starlette.testclient is deprecated; install httpx2 instead` và sẽ bỏ hỗ trợ `httpx` ở bản sau. `httpx` bản ổn định đứng ở 0.28.1 từ 2024-12; `httpx2` do nhóm Pydantic duy trì, cùng API, phát hành đều từ 2026-05.

## Quyết định

Dev dependency dùng `httpx2` thay `httpx`. Code test không đổi vì chỉ import `fastapi.testclient`.

## Hệ quả

- Hết cảnh báo; không vỡ test khi Starlette bỏ `httpx`.
- Nếu backend cần tự gọi HTTP ra ngoài (ví dụ fetch JWKS ở 0.6), dùng `httpx2` và chuyển nó lên `dependencies`.
