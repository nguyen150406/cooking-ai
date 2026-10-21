# Phase 1 — Household

Trạng thái: 🟨 đang làm · Ước tính: 1,5 tuần (~30 giờ).

## Mục tiêu

Cả nhà dùng chung một "nhà" trên Mâm: người tạo nhà mời người khác bằng link, khai báo thành viên (kể cả người không có tài khoản) và khẩu vị cơ bản. Mọi endpoint của nhà kiểm quyền ở backend; người ngoài nhà nhận 403. Bạn giải thích được vì sao người ngoài không đọc được dữ liệu của nhà mình.

## Bạn học được

Multi-tenant (nhiều nhà trong một database), FastAPI dependency lồng nhau, quan hệ SQL (một–nhiều, nhiều–nhiều, khóa ngoại, unique, cascade), transaction ghi nhiều bảng, test phân quyền.

## Điều kiện trước

- Phase 0 đóng: 0.10 xong, `docs/learning/phase-0.md` hoàn thành, ROADMAP Phase 0 ✅.
- Đề xuất D1–D5 đã duyệt ngày 2026-10-20: `docs/decisions/ADR-012-household-scoping-and-invites.md`. Chủ dự án hiểu `PLAN.md` mục 3, mục 6 (phần Phase 0–1), mục 7 (phần Phase 1).

## Task (theo thứ tự dependency)

### 1.1 Hình mẫu các màn Phase 1
- [x] `impeccable shape` theo `PRODUCT.md`, `DESIGN.md`: tạo nhà (onboarding), màn Nhà (thành viên + khẩu vị), mời và tham gia, người dùng và vai trò. Ít chữ, thẻ, vừa một màn điện thoại. Duyệt 2026-10-21 (bố cục "Mâm cơm"); bản mô tả ở `.impeccable/surfaces/frontend-app-household-page-tsx.md`.
- DoD: chủ dự án duyệt; bản sao trong `.impeccable/mocks/approved/`.

### 1.2 Bảng household
- [ ] Models + một migration: `households`, `household_users`, `household_members`, `member_preferences` theo `PLAN.md` mục 6. Bật RLS cho 4 bảng mới và cho `users`, `alembic_version` (ADR-012).
- [ ] Test: tạo nhà + thành viên + khẩu vị rồi đọc lại; ràng buộc unique và CHECK chặn dữ liệu sai (vai trò lạ, khẩu vị trùng).
- DoD: `uv run alembic upgrade head` chạy trên `cooking` và `cooking_test`; `alembic downgrade -1` rồi `upgrade head` lại không lỗi.

### 1.3 Tạo nhà và danh sách nhà của tôi
- [ ] `POST /households` (nhà + OWNER + member liên kết, một transaction), `GET /households`.
- [ ] UI: `/onboarding` gồm tên nhà + "Bạn là ai trong nhà" (ví dụ "Bố"). `/` chuyển về `/onboarding` khi chưa có nhà; có nhà thì hiện tên nhà ở đầu màn. Nhà hiện tại lưu trong cookie `household_id`.
- [ ] Test: tạo nhà → có OWNER và member liên kết; `GET /households` chỉ trả nhà của mình; tên rỗng → 422.
- DoD: đăng nhập bằng tài khoản mới → tạo nhà → thấy tên nhà ở `/`.

### 1.4 Kiểm quyền theo nhà và cài đặt nhà
- [ ] Dependency `require_member(min_role)` trong `app/core/permissions.py`. `GET /households/{hid}`, `PATCH /households/{hid}` (ADMIN+).
- [ ] UI: cài đặt nhà (tên, số khẩu phần mặc định, số ngày không lặp món).
- [ ] Test: người ngoài → 403; `hid` không tồn tại → 403; MEMBER sửa nhà → 403; ADMIN sửa được; `avoid_repeat_days` âm → 422.
- DoD: test phân quyền xanh; bạn giải thích được thứ tự chạy: verify token → tìm user → tìm membership → so vai trò → endpoint.

### 1.5 Thành viên
- [ ] `GET/POST/PATCH/DELETE /households/{hid}/members`.
- [ ] UI `/household`: thành viên dạng thẻ, thêm/sửa/xóa.
- [ ] Test: CRUD; `mid` của nhà khác → 404; xóa member đang liên kết tài khoản → 409; người ngoài → 403.
- DoD: thêm một thành viên trẻ em không có tài khoản và thấy trong danh sách.

### 1.6 Khẩu vị
- [ ] `POST /households/{hid}/members/{mid}/preferences`, `DELETE .../preferences/{pid}`; `GET .../members` trả kèm khẩu vị.
- [ ] UI: chip Thích / Không thích / Dị ứng trên thẻ thành viên; thêm bằng một ô chữ.
- [ ] Test: thêm, trùng → 409, xóa; `pid` của member khác → 404; `kind` lạ → 422.
- DoD: mỗi thành viên trong nhà có ít nhất một khẩu vị thật.

### 1.7 Mời vào nhà
- [ ] `POST/DELETE /households/{hid}/invite` (ADMIN+), `GET /invites/{code}`, `POST /invites/{code}/accept`.
- [ ] UI: nút "Mời" (sao chép link / chia sẻ); trang `/join/[code]`: tên nhà + "Bạn là ai?" (chọn thành viên chưa liên kết, hoặc thêm mới) → vào nhà. Chưa đăng nhập thì qua `/auth` rồi quay lại đúng link.
- [ ] Test: mã sai → 404; tạo mã mới → mã cũ 404; tắt link → 404; đã là thành viên → 200, không tạo trùng; chọn member đã liên kết người khác → 409.
- DoD: tài khoản thứ hai mở link trên điện thoại, vào được nhà, thấy cùng danh sách thành viên.

### 1.8 Người dùng và vai trò
- [ ] `GET /households/{hid}/users`, `PATCH .../users/{uid}` (OWNER đổi vai trò), `DELETE .../users/{uid}` (OWNER xóa người, hoặc tự rời nhà).
- [ ] UI trong `/household`: danh sách người dùng, vai trò, nút rời nhà.
- [ ] Test: hạ hoặc xóa OWNER cuối cùng → 409; MEMBER đổi vai trò → 403; rời nhà xong đọc lại → 403; member liên kết còn nhưng hết liên kết.
- DoD: OWNER nâng một người lên ADMIN; người đó tạo được link mời.

### 1.9 Deploy và dùng thật
- [ ] Push → CI xanh → Render chạy migration trên Supabase. Cả nhà tạo tài khoản và vào nhà qua link.
- DoD: trên URL thật có ít nhất hai tài khoản trong cùng một nhà; một tài khoản ngoài nhà gọi `GET /households/{hid}` bằng curl nhận 403.

## Definition of Done của Phase 1

- Tất cả DoD trên đạt; CI xanh.
- Mọi endpoint `/households/{hid}/...` có test 403 (người ngoài nhà) và, nếu có id con, test 404 (id của nhà khác).
- `docs/learning/phase-1.md`: bạn tự vẽ (text) đường đi của `PATCH /households/{hid}/members/{mid}`: token → user → membership → vai trò → câu SQL có `household_id`.
- `PLAN.md` cập nhật nếu có chỗ làm khác bản nháp. Cột trạng thái Phase 1 trong `ROADMAP.md` chuyển ✅.

## Không làm ở phase này

Pantry, nguyên liệu, công thức, gọi LLM, xóa nhà, gửi email mời, thông báo, đăng nhập Google (0.7b), khẩu vị học từ phản hồi (Phase 11), màn "Hôm nay" bản đầy đủ (cần dữ liệu Phase 2, 6, 7).
