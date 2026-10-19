# ADR-011 — Thêm Figma MCP (remote) để chủ dự án tự thiết kế

Ngày: 2026-10-17 · Trạng thái: chấp nhận · Thay mục 3 của ADR-007 về Figma MCP

## Bối cảnh

Chủ dự án muốn tự thiết kế trên Figma và để Claude đọc thiết kế đó khi code, hoặc vẽ thẳng vào file Figma. ADR-007 từng loại Figma MCP khi mọi thiết kế còn làm trên Claude Design.

## Quyết định

1. Dùng **server MCP chính thức, bản remote** của Figma: `https://mcp.figma.com/mcp`, khai báo cấp project trong `.mcp.json`. Mỗi người tự đăng nhập Figma qua OAuth; không có key nào trong repo.
2. **Chỉ thêm MCP, không cài plugin Figma** (plugin kèm Agent Skills). `impeccable` vẫn là skill thiết kế chính (ADR-005).
3. Thiết kế đã duyệt vẫn lưu bản sao trong `.impeccable/mocks/approved/`, dù vẽ ở Figma hay Claude Design.

## Hệ quả

- Gói Figma Starter (free) hoặc seat View/Collab: công cụ đọc thiết kế bị giới hạn **6 lần gọi mỗi tháng**. Công cụ ghi vào file Figma không tính vào giới hạn và đang miễn phí trong giai đoạn beta, sau này sẽ tính phí theo lượng dùng.
- Seat Dev hoặc Full trên gói trả phí: giới hạn theo phút, đủ cho việc đọc thiết kế thường xuyên.
- Gỡ: xóa mục `figma` trong `.mcp.json`.
