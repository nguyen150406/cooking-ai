# ADR-007 — Công cụ thiết kế ↔ code: Claude Design, Playwright MCP, shadcn MCP

Ngày: 2026-10-13 · Trạng thái: chấp nhận · Mục 3 về Figma MCP được thay bởi ADR-011

## Bối cảnh

Màn "Hôm nay" được thiết kế lặp nhiều vòng trên Claude Design (canvas https://claude.ai/artifact/Keta46WKjJtttd24spdgTD). Khi dựng frontend cần đối chiếu bản dựng với thiết kế và dùng đúng component shadcn.

## Quyết định

1. **Claude Design** là nơi vẽ và duyệt hình mẫu; bản đã duyệt lưu bản sao trong `.impeccable/mocks/approved/` và được tham chiếu trong surface brief. Sau 0.7a, cân nhắc đồng bộ component shadcn lên một design system bên Claude Design (DesignSync).
2. **MCP cấp project trong `.mcp.json`, khóa phiên bản:**
   - `playwright` (`@playwright/mcp@0.0.83`, Microsoft): mở app ở khung điện thoại, chụp màn hình, so với thiết kế.
   - `shadcn` (`shadcn@4.21.4 mcp --cwd frontend`, chính thức): tìm và cài component từ registry; chạy được khi `frontend/components.json` tồn tại (task 0.7a).
3. **Không dùng** MCP bên thứ ba điều khiển Claude Design (`claude-design-mcp`), Figma MCP. Supabase MCP để task 0.9 (chỉ đọc, giới hạn project). Next.js DevTools MCP khi frontend lớn hơn.

## Hệ quả

- Lần đầu mở dự án, Claude Code hỏi chủ dự án có tin các MCP trong `.mcp.json` không; phải đồng ý một lần.
- Playwright MCP dùng trình duyệt có sẵn trên máy (Chrome).
- Nâng phiên bản MCP: sửa số phiên bản trong `.mcp.json`, xem changelog trước.
