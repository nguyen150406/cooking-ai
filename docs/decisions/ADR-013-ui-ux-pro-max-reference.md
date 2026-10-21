# ADR-013 — Thêm skill ui-ux-pro-max làm nguồn tra cứu UX

Ngày: 2026-10-20 · Trạng thái: chấp nhận · Thay mục 4 của ADR-005 về `ui-ux-pro-max`

## Bối cảnh

ADR-005 không cài `ui-ux-pro-max` vì trùng vai trò với `impeccable`. Chủ dự án muốn có thêm skill này. Repo `nextlevelbuilder/ui-ux-pro-max-skill` (MIT) có 7 skill. Skill chính `ui-ux-pro-max` mang dữ liệu CSV (119 luật UX, accessibility, ghi chú theo stack Next.js và shadcn) cùng script Python chỉ dùng thư viện chuẩn, không gọi mạng. Lệnh `--design-system` của nó tự đề xuất màu, font, phong cách và có thể ghi `design-system/MASTER.md`.

## Quyết định

1. **Chỉ cài skill `ui-ux-pro-max`.** Không cài brand, design, design-system, slides, ui-styling, banner-design. Cài cấp project ở `.claude/skills/`, dạng bản sao, khóa phiên bản trong `skills-lock.json`: `npx skills add nextlevelbuilder/ui-ux-pro-max-skill --skill ui-ux-pro-max --agent claude-code --copy`.
2. **Chỉ dùng để tra cứu và kiểm tra**: luật UX, accessibility, form, điều hướng, ghi chú theo stack. `impeccable`, `PRODUCT.md` và `DESIGN.md` vẫn quyết định hướng hình ảnh; hai bên nói khác nhau thì `DESIGN.md` thắng.
3. **Không dùng nó để đổi màu, font, phong cách hay tạo design system**: không chạy `--design-system` cho Mâm, không chạy `--persist`.
4. Chạy script bằng đường dẫn trong repo, vì biến `CLAUDE_PLUGIN_ROOT` trong `SKILL.md` chỉ có khi cài dạng plugin: `python3 .claude/skills/ui-ux-pro-max/scripts/search.py "<truy vấn>" --domain ux`.

## Hệ quả

- Repo thêm khoảng 3,6 MB (73 file, phần lớn là CSV và test của skill).
- Skill tự bật khi làm giao diện, cùng lúc với `impeccable`, nên tốn thêm token. Thấy thừa thì gỡ: `npx skills remove ui-ux-pro-max`, rồi ghi ADR mới.
- Cập nhật như ADR-005: `npx skills update -p`, xem diff trước khi commit.
