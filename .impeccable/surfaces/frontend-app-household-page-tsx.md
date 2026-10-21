---
version: 1
slug: "frontend-app-household-page-tsx"
primary_target: "frontend/app/household/page.tsx"
related_targets: ["frontend/app/onboarding/page.tsx","frontend/app/join/[code]/page.tsx","frontend/app/household/settings/page.tsx","frontend/app/household/users/page.tsx"]
---

## Scope

Các màn Phase 1, mode operate: `/household` (màn Nhà), `/onboarding` (tạo nhà 3 bước), `/join/[code]` (vào nhà bằng link mời), `/household/settings` (cài đặt nhà), `/household/users` (người dùng và vai trò). Sửa thành viên là tấm trượt mở từ màn Nhà. Task 1.3–1.8 của `docs/specs/phase-1.md`.

Hình mẫu duyệt 2026-10-21 sau 3 vòng góp ý, trên canvas Claude Design; bản sao trong `.impeccable/mocks/approved/`: `household-mam`, `household-member-edit`, `household-settings`, `household-users`, `onboarding-1-house`, `onboarding-2-people`, `onboarding-3-invite`, `join`.

## Bài học từ các vòng góp ý (giữ khi build)

- Icon vẽ tay trước tên nguyên liệu bị chê xấu: khẩu vị chỉ bằng chữ.
- Không đặt hai mảng đảo màu sát nhau (khối tối chữ trắng cạnh nút sáng chữ đen); không có nút đen nhỏ trong dòng sáng; mỗi màn tối đa một nút đậm.
- Một viên một màu; phần chính và phần phụ khác nhau bằng độ đậm, không bằng màu.
- Lưới phải đều: thẻ cùng chiều cao, các ô cài đặt bằng nhau.
- Không dùng tên vai trò gia đình (Bố, Mẹ…) trong chữ gợi ý hay dữ liệu mẫu; không nhắc đích danh ai chưa vào Mâm.
- Bật/tắt dùng công tắc, không dùng chữ trạng thái có màu.

## Direction contract

THESIS: Nhà là một mâm cơm: mỗi người một bát quanh mâm, chạm vào bát để sửa người đó. Từ chối danh sách cài đặt kiểu hệ điều hành và thẻ icon trừu tượng.

OWN-WORLD: Thế giới của DESIGN.md (ngà, kem, mực; Source Serif 4 + Be Vietnam Pro). Khối đất nung trên cùng như màn đăng nhập, mang mâm nhìn từ trên và các bát ngà có chữ cái; tấm ngà bo 24px trượt lên che mép. Viên khẩu vị chỉ có chữ: nền kem chữ mực; dị ứng nền trắng viền đỏ nhạt, chữ đỏ gạch. Ô và viên đang chọn: nền trắng viền mực hoặc nổi nhẹ, không tô đen. Nút phụ là chữ đất nung sẫm.

STORY: Mở màn Nhà thấy cả nhà ngồi quanh mâm; biết ngay ai dị ứng gì, ai không ăn gì, ai thích gì; mời người nhà bằng một nút; tạo nhà là xếp từng bát lên mâm.

FIRST VIEWPORT: Màn Nhà: khối đất nung cao 352px gồm nút quay lại, "Nhà Nguyễn" chữ có chân 26px màu ngà, nút cài đặt; mâm 150px ở giữa; năm chỗ ngồi (trái, dưới trái, dưới, dưới phải, phải) là bát 52px kèm tên bên dưới, chỗ cuối là "Thêm" nét đứt. Tấm ngà: tiêu đề "Khẩu vị" chữ có chân 22px, ba dòng Dị ứng / Không ăn / Thích với viên "món · tên"; cuối màn hai ô bằng nhau (Khẩu phần, Không lặp món) và nút viền trắng "Mời người nhà vào Mâm".

FORM: Mâm cơm, ứng viên số 4 trong danh sách bảy bố cục của tôi; vòng chia trước đó (5, 7, 3) bị thay hết sau góp ý của chủ dự án; seed key 1edbedf5.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Còn mở

- DESIGN.md cần ghi thêm khi build xong: khối đất nung ngoài màn đăng nhập, viên chữ khẩu vị, ô chọn nền trắng, công tắc.
- Mâm và bát vẽ bằng SVG/HTML trong code, không dùng ảnh raster.
- Nhà hơn 5 người: chưa vẽ cách xếp chỗ quanh mâm cho 6–8 người.
