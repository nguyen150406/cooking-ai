# ADR-009 — Ô nhập mã 6 số dùng `input-otp`

Ngày: 2026-10-13 · Trạng thái: chấp nhận

## Bối cảnh

Màn nhập mã đã duyệt (`.impeccable/mocks/approved/auth-code-D1.dc.html`) vẽ 6 ô riêng, nhập đủ là tự gửi. Sáu thẻ `<input>` tách rời hay hỏng khi dán mã, khi điện thoại tự điền mã từ email, và với trình đọc màn hình.

## Quyết định

Dùng component `InputOTP` của shadcn/ui, xây trên thư viện `input-otp`. Bên dưới chỉ có **một** `<input autocomplete="one-time-code">`; 6 ô là phần hiển thị.

## Hệ quả

- Thêm một dependency frontend: `input-otp`.
- Dán mã, tự điền mã và đọc màn hình chạy sẵn, không phải tự viết và tự test.
- Độ dài mã cố định 6 số (ADR-008); đổi độ dài phải sửa cả cài đặt Supabase lẫn số ô.
