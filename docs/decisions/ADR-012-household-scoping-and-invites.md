# ADR-012 — Household: phạm vi theo URL, link mời, cài đặt, khẩu vị, RLS

Ngày: 2026-10-20 · Trạng thái: chấp nhận

## Bối cảnh

Phase 1 làm nhà, người dùng của nhà, thành viên, khẩu vị và kiểm quyền. Brief yêu cầu mọi dữ liệu theo household và kiểm quyền ở backend, nhưng chưa chốt: request chỉ ra nhà bằng cách nào, người nhà vào nhà ra sao, cài đặt nhà lưu ở đâu, khẩu vị lưu thế nào khi chưa có danh mục nguyên liệu, có bật RLS không. Đây là đề xuất D1–D5 trong `PLAN.md`, chủ dự án duyệt ngày 2026-10-20.

## Quyết định

1. **API của nhà nằm dưới `/households/{household_id}/...`.** Dependency `require_member(min_role)` tra `household_users` theo (household_id, user hiện tại). Không có dòng hoặc vai trò thấp hơn yêu cầu thì trả 403, kể cả khi nhà không tồn tại. Tài nguyên con được tìm theo cả `household_id` lẫn `id`; không khớp thì trả 404.
2. **Vào nhà bằng link mời.** Cột `households.invite_code` sinh bằng `secrets.token_urlsafe(9)`; null nghĩa là link đang tắt. OWNER/ADMIN tạo mã mới (mã cũ hết hiệu lực) hoặc tắt link. Người nhận đăng nhập, chọn một member chưa liên kết hoặc thêm mới, rồi vào nhà với vai trò `MEMBER`.
3. **Không có bảng `household_preferences`.** `default_servings` (null nghĩa là bằng số member) và `avoid_repeat_days` (mặc định 5) là cột của `households`.
4. **Khẩu vị lưu bằng chữ.** `member_preferences` gồm `kind` (like|dislike|allergy) và `label`. Phase 2 thêm `ingredient_id` (nullable) và nối `label` với nguyên liệu qua alias. `allergy` là điều kiện cứng; `dislike` chỉ trừ điểm.
5. **Bật RLS không kèm policy trên mọi bảng trong schema `public`.** Bảng mới bật ngay trong migration tạo bảng; các bảng có sẵn (`users`, `alembic_version`) bật trong migration đầu tiên của Phase 1.

## Hệ quả

- Ai có link mời cũng vào được nhà. Gửi nhầm thì tạo mã mới hoặc tắt link; OWNER có thể xóa người khỏi nhà.
- Người dùng tự đoán được id nhà nhưng không đọc được gì nếu không có tên trong `household_users`.
- Endpoint không thuộc về một nhà (`/me`, `/households`, `/invites/{code}`) không đi qua `require_member`.
- Khẩu vị gõ tay có thể sai chính tả. Ở Phase 2, label nào không nối được với nguyên liệu thì hiện cho người dùng tự chọn.
- Backend kết nối bằng role sở hữu bảng nên không bị RLS chặn; kiểm tra lại trên Supabase ở task 1.9. Nếu sau này dùng Data API hay Realtime của Supabase thì phải viết policy cho từng bảng.
