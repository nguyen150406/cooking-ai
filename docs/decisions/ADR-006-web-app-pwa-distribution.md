# ADR-006 — Phân phối cho gia đình: web app + PWA, chưa làm app store

Ngày: 2026-10-13 · Trạng thái: chấp nhận

## Bối cảnh

Thiết kế vẽ theo khung điện thoại vì cả nhà chủ yếu dùng điện thoại. Câu hỏi: người nhà cài và dùng app thế nào. Brief mục 2 ghi "web app trước; mobile có thể làm sau", và app store nằm ở Release 3.

## Quyết định

1. **Một web app responsive** (Next.js), mở bằng trình duyệt; cùng code cho điện thoại và laptop.
2. **Thêm PWA** (web app manifest, icon, màu, chế độ standalone) để "Thêm vào màn hình chính" trên iPhone (Safari) và Android (Chrome): có icon, mở toàn màn hình. Làm trước mốc dogfood (cuối Phase 2). Service worker và thông báo đẩy chỉ thêm khi có tính năng cần (ví dụ nhắc hết hạn).
3. **Chưa làm app store** (Apple 99 USD/năm, Google 25 USD, duyệt bản cập nhật). Nếu cần sau này, bọc chính web app thay vì viết lại.

## Hệ quả

- Cập nhật app có hiệu lực ngay cho cả nhà, không qua duyệt store.
- Thông báo đẩy trên iPhone cần iOS 16.4+ và app đã được thêm vào màn hình chính.
- Người lạ có link vẫn mở được trang; chặn bằng đăng nhập + chỉ người được mời mới vào household (Phase 1, cấu hình đăng ký ở 0.7/0.9).
