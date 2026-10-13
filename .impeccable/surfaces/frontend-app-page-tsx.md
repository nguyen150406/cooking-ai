---
version: 1
slug: "frontend-app-page-tsx"
primary_target: "frontend/app/page.tsx"
related_targets: []
---

## Scope

Route `/` — màn "Hôm nay". Mode: operate. Bản đầy đủ cần dữ liệu kho bếp (Phase 2), thực đơn (Phase 6), ngân sách (Phase 7). Ở task 0.7a, `/` chỉ có lời chào + email từ `GET /me` + nút đăng xuất, trong cùng thế giới hình ảnh này.

Màn này chỉ trả lời 4 câu: hôm nay ăn gì, cần làm gì, gì cần dùng sớm, ngân sách còn bao nhiêu. Không phải dashboard; chi tiết nằm ở màn tương ứng.

Hình mẫu đã duyệt (tạm chốt 2026-10-13): artboard "Sau F" trên canvas Claude Design https://claude.ai/artifact/Keta46WKjJtttd24spdgTD, bản sao `.impeccable/mocks/approved/home-F.dc.html`. Tweaks đã chọn: chữ có chân Source Serif 4, chữ không chân Be Vietnam Pro, tên món và tên việc dùng chữ có chân, bật dải tuần, icon món, thành viên. Tham khảo hệ thống: `docs/references/claude-DESIGN.md` (chỉ học nguyên tắc).

## Direction contract

THESIS: Hệ thống đọc dữ liệu rồi nói việc cần làm, xếp theo độ gấp; người dùng không phải đọc bảng để tự suy luận. Từ chối kiểu dashboard, bảng tồn kho cần/có và màn nhiều chữ trên màn chính.

OWN-WORLD: Tông ấm theo cảm giác claude.ai. Nền ngà #FAF8F3; thẻ kem phẳng #F0EBE2 không đổ bóng, bo 12px, nút bo 8px; đúng một khối tối #1F1C19 mỗi màn để tạo nhịp (thẻ ngân sách); mực #1F1C19, chữ phụ #5E574D, đường kẻ #E6DFD8. Màu chỉ báo trạng thái: xanh #4F6F4A sẵn sàng, vàng đất #8A6420 dùng sớm, đỏ #A8352A thiếu/gấp; đất nung #B5552F chỉ cho tab đang chọn. Thành viên, ô icon món, ô icon việc: một tông trung tính, phân biệt bằng hình. Nút chính đặc màu mực. Source Serif 4 cho tiêu đề (400, khít chữ âm) và tên món/tên việc (500); Be Vietnam Pro cho nhãn, nút và mọi con số (tabular). Icon vẽ riêng theo đồ bếp, nét 1.9, mục đang chọn tô đặc.

STORY: Mở app thấy tuần này ở đâu, trưa/tối ăn món gì; làm ngay việc gấp nhất bằng một chạm (có hoàn tác); biết gì nên dùng sớm và tuần này còn bao nhiêu tiền — tất cả trong một màn, không cuộn.

FIRST VIEWPORT: Hàng trên: thành viên + "Nhà Nguyễn" + nút "Hỏi trợ lý". Ngày (chữ có chân 30px). Dải tuần T2–CN, hôm nay nền mực, chấm đỏ chỉ khi có vấn đề. Hai thẻ bữa: giờ, tên món kèm ô icon, trạng thái chữ + icon. "Cần làm": thẻ kem, mỗi dòng ô icon + tên việc + một dòng phụ ngắn + nút "Thêm" → "Đã thêm" và thông báo "Hoàn tác". Thẻ ngân sách tối "Còn 380.000 ₫". Điều hướng 5 icon + nhãn. Signature move: danh sách "Cần làm" theo độ gấp và một khối tối duy nhất cho ngân sách.

FORM: Việc cần làm trước (bố cục B, chỉnh theo đánh giá UX, rút gọn chữ, thêm nhịp, áp nguyên tắc hệ tham khảo); vị trí 3 trong danh sách 7 bố cục đã xếp hạng, thay bố cục 7 sau phản hồi; seed key 864c5d5b.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
