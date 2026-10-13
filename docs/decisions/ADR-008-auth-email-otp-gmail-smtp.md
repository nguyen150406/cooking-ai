# ADR-008 — Đăng nhập: đăng ký tự do, mã email + mật khẩu, gửi thư qua Gmail SMTP

Ngày: 2026-10-13 · Trạng thái: chấp nhận

## Bối cảnh

Task 0.7a cần trang `/auth`. Chủ dự án chọn: ai có link cũng tự đăng ký; dùng được cả mã gửi qua email lẫn mật khẩu; trang gọn. Nhà cung cấp email mặc định của Supabase chỉ gửi tới thành viên team của project, tối đa 2 thư/giờ, và project free tạo sau 2026-06-03 không được sửa mẫu thư (không chèn được mã).

## Quyết định

1. **Đăng ký tự do.** Đăng nhập và đăng ký là một luồng: nhập email lần đầu là có tài khoản. Dữ liệu được bảo vệ bằng thành viên household (Phase 1), không bằng việc chặn đăng ký.
2. **Mặc định đăng nhập bằng mã gửi qua email** (`signInWithOtp` + `verifyOtp`). **Mật khẩu là lựa chọn phụ**; tạo tài khoản bằng mật khẩu cũng xác nhận bằng mã. Không làm luồng đặt lại mật khẩu: màn mật khẩu có link "Đăng nhập bằng mã" cho người quên mật khẩu; đổi mật khẩu để ở phần cài đặt sau này.
3. **SMTP riêng: Gmail của chủ dự án** qua mật khẩu ứng dụng (`smtp.gmail.com:587`). Mẫu thư "Magic Link" và "Confirm signup" viết tiếng Việt, chứa `{{ .Token }}`.
4. Thông báo lỗi không tiết lộ email đã có tài khoản hay chưa, **trừ màn tạo tài khoản bằng mật khẩu**: ở đó báo "Email này đã có tài khoản" và không gửi mã (chủ dự án chốt 2026-10-13, rủi ro thấp với app gia đình, dễ hiểu hơn cho người dùng).

## Hệ quả

- Mật khẩu ứng dụng Gmail chỉ nằm trong cài đặt SMTP của Supabase; thu hồi được ở tài khoản Google bất cứ lúc nào.
- Giới hạn khoảng 500 thư/ngày của Gmail đủ cho gia đình; mở rộng cho nhiều hộ thì chuyển sang dịch vụ có tên miền riêng (Resend, Brevo).
- Mã dài cố định 6 số: đặt "Email OTP Length" = 6 trong cài đặt Auth của Supabase; màn nhập mã vẽ 6 ô riêng và tự gửi khi đủ số.
- Người lạ tạo được tài khoản nhưng không thấy dữ liệu của household mà họ không thuộc về.
- Ai cũng dò được một email có dùng Mâm hay không qua màn tạo tài khoản bằng mật khẩu. Giới hạn tần suất của Supabase làm việc dò hàng loạt chậm lại; các luồng còn lại (mã, đăng nhập mật khẩu) vẫn trả lời như nhau.
