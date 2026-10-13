# ADR-004 — Verify JWT Supabase bằng JWKS + PyJWT

Ngày: 2026-10-13 · Trạng thái: chấp nhận

## Bối cảnh

Task 0.6 cần backend tự xác minh access token do Supabase Auth phát. Project `sfaziylexegofwmxwdyg` dùng khóa ký bất đối xứng: JWKS tại `/auth/v1/.well-known/jwks.json` có một khóa `ES256` (P-256), `key_ops: ["verify"]`.

## Quyết định

1. **Thư viện `pyjwt[crypto]`.** `PyJWKClient` tải và cache JWKS; `jwt.decode` kiểm chữ ký, `exp`, `iss`, `aud`.
2. **Chỉ chấp nhận `ES256`**, `aud = "authenticated"`, `iss = {SUPABASE_URL}/auth/v1`. Ghim thuật toán để chặn `alg: none` và nhầm thuật toán. Backend không giữ secret nào để verify.
3. **`SUPABASE_URL` trong env** (không bí mật); issuer và URL JWKS suy ra từ đó.
4. **Lần đầu thấy `sub`** thì `INSERT ... ON CONFLICT (auth_provider_id) DO NOTHING`, an toàn khi hai request đầu tiên đến cùng lúc.
5. **Google provider dời sang task 0.7** (cần OAuth client trên Google Cloud). Email provider đủ cho DoD của 0.6.

## Hệ quả

- Lỗi tải JWKS (mạng, Supabase sự cố) hiện trả 401 như token sai. Tách thành 503 nếu gặp thực tế.
- Supabase đổi khóa (rotation): `PyJWKClient` tải lại JWKS khi gặp `kid` mới, không cần sửa code.
- Email trong `users` lấy lúc tạo lần đầu, chưa đồng bộ khi user đổi email ở Supabase. Thêm khi có tính năng đổi email.
- Đổi nhà cung cấp auth sau này chủ yếu là đổi issuer, URL JWKS và thuật toán.
