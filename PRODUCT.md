# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Frontend Next.js (App Router), TypeScript, Tailwind, shadcn/ui; backend FastAPI + Postgres; Supabase Auth. Đã chốt trong ADR-001 và ADR-005.

## Users

- Người dùng đầu tiên là gia đình của chủ dự án.
- Chủ dự án thao tác nhiều nhất: lên thực đơn, nhập pantry, theo dõi ngân sách. Quen dùng công nghệ.
- Các thành viên khác dùng mỗi người một chút: xem thực đơn, góp ý món, xem danh sách đi chợ, làm theo các bước nấu.
- Có thành viên được tính vào thực đơn nhưng không có tài khoản (ví dụ trẻ nhỏ). User và household member là hai khái niệm khác nhau (brief mục 6).
- Sau gia đình, sản phẩm có thể mở rộng cho các hộ khác. Hiện chưa có người dùng ngoài gia đình.

## Product Purpose

Trợ lý nấu ăn cho hộ gia đình, khép kín một vòng: pantry → thực đơn theo ngân sách → danh sách đi chợ → nấu → trừ pantry và ghi chi phí → học từ phản hồi.

Thành công là gia đình dùng hằng ngày: bớt phải nghĩ "hôm nay ăn gì", ít đồ hết hạn bị bỏ, nắm rõ tiền ăn uống.

## Positioning

- AI hiểu câu nói, gợi ý và giải thích. Tiền, số lượng tồn kho, quy đổi đơn vị, ngân sách do backend tính chính xác, không để AI đoán.
- Mọi thay đổi quan trọng do AI đề xuất phải được người dùng xác nhận trước khi ghi.
- Hiểu bối cảnh Việt Nam: món Việt, cách nói ở chợ ("2 ký gà 180k"), tiền VND.
- Biết cả nhà: khẩu vị, dị ứng, cả những thành viên không có tài khoản.

## Operating Context

Bốn tình huống sử dụng, đều quan trọng:

1. **Trong bếp lúc nấu:** điện thoại dựng trên kệ, tay ướt hoặc đang bận. Nhìn từ xa, chạm ít.
2. **Ở chợ, siêu thị:** một tay cầm điện thoại, có khi đứng ngoài nắng. Đánh dấu đã mua thật nhanh.
3. **Buổi tối lên thực đơn tuần:** ngồi thong thả, laptop hoặc điện thoại. Xem nhiều thông tin, chỉnh sửa, so sánh.
4. **Mua đồ về cất tủ:** nhập nhanh nhiều món vào pantry, kể cả gõ một câu tự nhiên.

Điện thoại là thiết bị chính ở ba trong bốn tình huống; laptop chủ yếu khi lên kế hoạch. Giao diện responsive; màn nấu ăn thiết kế cho điện thoại trước.

## Capabilities and Constraints

- Lộ trình theo `ROADMAP.md`. Release 1: household, pantry (FEFO), công thức có phiên bản, tìm công thức (RAG), thực đơn theo ngân sách, danh sách đi chợ, phiên nấu, phản hồi. Release 2: agent chat, giọng nói, cá nhân hóa.
- Giao diện tiếng Việt.
- Tiền là số nguyên VND. Thời gian hiển thị theo giờ Việt Nam (Asia/Ho_Chi_Minh).
- Chi phí ước tính khác chi phí thực tế; UI phải phân biệt rõ.
- Thay đổi quan trọng đi qua đề xuất → xác nhận. Khi AI hiểu chưa chắc, hiện bản nháp cho người dùng sửa, không tự ghi.
- Công thức không bị ghi đè; sửa là tạo phiên bản mới.
- Đăng ký tự do: đăng nhập và đăng ký là một luồng, mặc định bằng mã gửi qua email, có thể dùng mật khẩu (ADR-008); đăng nhập Google tạm hoãn (task 0.7b). Người lạ tạo được tài khoản nhưng chỉ thấy dữ liệu của household mình là thành viên.
- Trợ lý có một lối vào chung ("Hỏi trợ lý") trên mọi màn hình, không thành tab riêng. Release 1 dùng cho nhập nhanh bằng câu tự nhiên (Phase 3); hỏi đáp với agent từ Phase 9.
- Chưa quyết: chế độ tối.

## Brand Commitments

- Giọng văn gọn gàng, lịch sự, trung tính: câu ngắn, rõ, không đùa, không xưng hô thân mật. Ví dụ: "Còn 2 quả trứng. Gợi ý: trứng chiên."
- **Tông màu ấm, tham chiếu cảm giác của trang web Claude (claude.ai)** — chủ dự án chốt 2026-10-13 sau khi xem 5 hướng khác và không chọn: nền sáng ấm, điểm nhấn màu đất nung, nhiều khoảng thở, tiêu đề có chân kết hợp chữ giao diện không chân, yên tĩnh. Chỉ lấy cảm giác; không dùng logo, biểu tượng, font độc quyền hay tên của Claude/Anthropic.
- **Tên app: Mâm** (chốt 2026-10-13). Khẩu hiệu: "Hôm nay ăn gì, để Mâm lo." Chưa tra cứu nhãn hiệu chính thức; làm trước khi mở cho người ngoài gia đình.
- **Logo:** đôi đũa gắp một miếng ăn phía trên bát cơm; hai chiếc đũa chụm lại thành dấu mũ của chữ "â". Icon nền đất nung, bát màu ngà, đũa màu mực, miếng ăn vàng nghệ. File gốc: `docs/brand/mam-icon.svg` (icon app), `docs/brand/mam-mark.svg` (hình trên nền sáng). Không vẽ đũa cắm đứng trong bát (hình ảnh cúng giỗ).

## Evidence on Hand

- Tài liệu sản phẩm: `COOKING_AI_AGENT_MASTER_BRIEF.md`, `ROADMAP.md`.
- Chưa có ảnh món ăn, logo, lời chứng thực hay số liệu người dùng. Không được bịa ra.

## Product Principles

1. Dùng được trong tình huống thật: bếp, chợ, tủ lạnh. Ít chạm, đọc nhanh, dùng được một tay.
2. Người dùng luôn biết điều gì sắp thay đổi và vì sao: AI đề xuất kèm lý do ngắn (cái gì, vì sao, khi nào, làm gì), người xác nhận. Thao tác không mơ hồ thì làm ngay và cho hoàn tác, không mở hộp thoại.
3. Con số phải đúng và rõ nguồn: tiền và số lượng do hệ thống tính; ước tính luôn ghi là ước tính.
4. Giao diện thường trước, chat sau: mọi việc làm được bằng form và nút; chat và giọng nói là phần bổ sung.
5. Hành động trước, dữ liệu sau: hệ thống tự suy ra từ dữ liệu và đưa việc cần làm lên trước, xếp theo độ gấp; người dùng không phải đọc bảng để tự ra quyết định. Thông tin không cần hành động chiếm ít chỗ hơn thông tin cần hành động. Mỗi màn hình phục vụ một việc chính.

## Accessibility & Inclusion

Chưa chốt chuẩn cụ thể. Suy ra từ bối cảnh sử dụng (chưa được xác nhận riêng): vùng chạm lớn cho thao tác một tay hoặc tay ướt; độ tương phản đủ đọc ngoài nắng; chữ ở màn nấu ăn đọc được từ khoảng cách một cánh tay; font hỗ trợ đầy đủ dấu tiếng Việt.
