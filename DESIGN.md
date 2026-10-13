---
name: Mâm
description: "Hôm nay ăn gì, để Mâm lo."
colors:
  clay: "#B5552F"
  clay-deep: "#9E4526"
  ivory: "#FAF8F3"
  cream: "#F0EBE2"
  field-white: "#FFFFFF"
  ink: "#1F1C19"
  muted-ink: "#5E574D"
  hairline: "#E6DFD8"
  input-edge: "#968C7F"
  leaf: "#4F6F4A"
  brick: "#A8352A"
typography:
  display:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "56px"
    fontWeight: 400
    lineHeight: 1.12
    letterSpacing: "-1px"
  headline:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "34px"
    fontWeight: 400
    letterSpacing: "-0.5px"
  title:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "28px"
    fontWeight: 400
    lineHeight: 1.25
    letterSpacing: "-0.4px"
  wordmark:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "30px"
    fontWeight: 400
    letterSpacing: "-0.5px"
  tagline:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.4
  body:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1
  numeral:
    fontFamily: "Be Vietnam Pro, system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 600
    fontFeature: "\"tnum\""
rounded:
  sm: "4.8px"
  md: "6.4px"
  lg: "8px"
  xl: "11.2px"
  sheet: "24px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  gutter: "20px"
  lg: "28px"
  xl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ivory}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "0 16px"
    height: "50px"
  button-outline:
    backgroundColor: "{colors.ivory}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "0 16px"
    height: "50px"
  button-outline-hover:
    backgroundColor: "{colors.cream}"
  button-link:
    textColor: "{colors.clay-deep}"
    typography: "{typography.body-sm}"
    height: "44px"
  input:
    backgroundColor: "{colors.field-white}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "0 14px"
    height: "50px"
  otp-slot:
    backgroundColor: "{colors.field-white}"
    textColor: "{colors.ink}"
    typography: "{typography.numeral}"
    rounded: "{rounded.lg}"
    height: "60px"
  card:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "16px"
  auth-sheet:
    backgroundColor: "{colors.ivory}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sheet}"
    padding: "28px 20px 40px"
  brand-panel:
    backgroundColor: "{colors.clay}"
    textColor: "{colors.ivory}"
---

# Design System: Mâm

## Overview

**Creative North Star: "Mâm cơm nhà"**

Mâm là một căn bếp sáng, yên và ấm: nền ngà, thẻ kem phẳng, chữ mực, một màu đất nung làm dấu hiệu thương hiệu. Tông màu lấy cảm giác của claude.ai (cam kết thương hiệu trong PRODUCT.md) nhưng không mượn bất kỳ tài sản nào của Claude. Chiều sâu đến từ chênh lệch tông giữa ngà và kem, không đến từ bóng đổ.

Hai giọng chữ chia việc rõ: chữ có chân Source Serif 4 cho tiêu đề, tên thương hiệu và khẩu hiệu; chữ không chân Be Vietnam Pro cho mọi thứ người dùng thao tác và mọi con số. Control lớn (cao 50px) vì app dùng một tay, trong bếp, ngoài chợ.

Hệ thống này được ghi từ code đã ship ở task 0.7a (màn đăng nhập và màn chào tạm). Màn "Hôm nay" bản F đã duyệt dưới dạng mock nhưng chưa build; các quy tắc của nó chỉ được ghi ở đây khi đã có trong token. Phần còn lại nằm trong danh sách khoảng trống bên dưới. Chế độ tối chưa quyết; khối `.dark` trong `globals.css` là mặc định của shadcn, không thuộc hệ thống.

**Key Characteristics:**
- Nền ngà, thẻ kem phẳng, chữ mực; không bóng trên bề mặt nằm yên.
- Đất nung là tín hiệu: phần thương hiệu ở màn vào, viền focus, vùng chọn chữ, con trỏ nhập, ô logo.
- Nút chính đặc màu mực.
- Tiêu đề chữ có chân 400, khít chữ âm; giao diện và số chữ không chân, số tabular.
- Control chính cao 50px, bo 8px; thẻ bo 11.2px.

**Khoảng trống đã biết (có trong mock Home F, chưa có trong code):**
- Màu vàng đất "dùng sớm" chưa có token.
- Khối tối duy nhất mỗi màn (thẻ ngân sách nền mực) chưa có component.
- Bộ icon đồ bếp vẽ riêng (nét 1.9, mục đang chọn tô đặc) chưa có; code hiện dùng icon Lucide cho thao tác tiện ích.
- Thanh điều hướng 5 icon + nhãn, dải tuần, tên món/tên việc chữ có chân 500, thông báo "Hoàn tác" nổi chưa có.
- Đất nung cho tab đang chọn: chờ thanh điều hướng.

## Colors

Bảng màu ấm, ít sắc: một màu thương hiệu đất nung trên nền trung tính ngà-kem-mực, cộng hai màu trạng thái.

### Primary
- **Đất nung** (clay): màu thương hiệu. Nền khối thương hiệu ở màn đăng nhập (toàn bộ nửa trên trên điện thoại, nửa trái trên desktop), ô nền logo, viền và vòng focus của mọi control, nền vùng chọn chữ, con trỏ nhập liệu.
- **Đất nung sẫm** (clay-deep): chữ liên kết và nút dạng chữ ("Đăng nhập bằng mật khẩu", "Gửi mã mới"), đậm 600, gạch chân khi hover.

### Tertiary
- **Lá chuối** (leaf): trạng thái tốt, sẵn sàng ("Máy chủ đã xác nhận"), luôn đi kèm icon và chữ.
- **Gạch** (brick): lỗi và trạng thái gấp: chữ lỗi dưới ô nhập, viền ô không hợp lệ, vòng lỗi mờ 20%.

### Neutral
- **Ngà** (ivory): nền trang, nền tấm sheet đăng nhập, chữ trên nền mực và đất nung.
- **Kem** (cream): nền thẻ, nền hover của nút viền và nút ghost, nền skeleton.
- **Trắng ô nhập** (field-white): nền ô nhập, ô mã OTP và nút "Mở Gmail", để vùng nhập tách khỏi nền ngà.
- **Mực** (ink): chữ chính, nền nút chính.
- **Mực nhạt** (muted-ink): chữ phụ, mô tả dưới ô nhập, placeholder.
- **Đường kẻ** (hairline): đường phân cách, viền nút viền.
- **Viền ô nhập** (input-edge): viền ô nhập và ô OTP. Đạt tối thiểu 3:1 trên nền trắng để nhìn rõ khung ô cả khi đứng ngoài nắng.

**The Ink Action Rule.** Nút chính đặc màu mực với chữ ngà. Đất nung không làm nền nút.

**The Clay Signal Rule.** Đất nung là dấu hiệu thương hiệu và tiêu điểm: khối thương hiệu ở màn vào, logo, focus, vùng chọn, con trỏ. Trong màn thao tác nó không làm nền thẻ hay nút.

**The Deeper Clay Rule.** Chữ màu đất trên nền sáng dùng đất nung sẫm; đất nung gốc dành cho mảng màu và tín hiệu, không dùng cho chữ nhỏ.

## Typography

**Display Font:** Source Serif 4 (with Georgia, serif)
**Body Font:** Be Vietnam Pro (with system-ui, sans-serif)

**Character:** Chữ có chân mềm, hơi văn chương cho phần "nói chuyện" (tiêu đề, khẩu hiệu); chữ không chân hình học, đủ dấu tiếng Việt cho phần thao tác. Cả hai nạp subset `vietnamese`.

### Hierarchy
- **Display** (400, 56px, 1.12, nghiêng): khẩu hiệu "Hôm nay ăn gì, để Mâm lo." trên khối thương hiệu desktop.
- **Headline** (400, 34px): lời chào đầu màn ("Chào bạn").
- **Title** (400, 28px, 1.25): tiêu đề bước trong sheet ("Kiểm tra email"), cân dòng bằng `text-balance`.
- **Wordmark** (400, 30px; 22px ở thanh đầu màn trong app; 32px desktop): chữ "Mâm" cạnh logo.
- **Tagline** (400, 17px, 1.4, nghiêng): khẩu hiệu trên khối thương hiệu điện thoại.
- **Body** (400, 16px, 1.5): chữ trong ô nhập và nút lớn.
- **Body small** (400, 15px, 1.5): đoạn chữ phụ, nút dạng chữ, thông báo trong thẻ.
- **Label** (500, 14px, 1): nhãn ô nhập; mô tả và lỗi dưới ô cùng cỡ 14px, đậm 400.
- **Numeral** (600, 26px, tabular): ô mã OTP. Số đếm ngược và mọi con số khác cũng tabular.

**The Two Voices Rule.** Chữ có chân chỉ cho tiêu đề, wordmark và khẩu hiệu, luôn đậm 400 với chữ khít âm. Nhãn, nút, chữ thân và mọi con số dùng chữ không chân.

**The Tabular Number Rule.** Số đổi giá trị tại chỗ (mã, đồng hồ đếm, sau này là tiền và số lượng) dùng số tabular để không nhảy chữ.

## Layout

Một cột cho điện thoại trước. Màn trong app giới hạn rộng 448px, căn giữa, lề hai bên 20px, đầu trang cách 56px. Màn đăng nhập chia hai tầng trên điện thoại (khối thương hiệu đất nung ở trên, sheet ngà trượt lên phủ 10px) và chia hai nửa từ 1024px (khối thương hiệu bên trái co giãn, sheet rộng 440px nổi bên phải). Khối thương hiệu cao 272px ở bước nhập email và thu còn 124px ở các bước sau, chuyển cao 500ms `cubic-bezier(0.16, 1, 0.3, 1)`, chỉ khi người dùng không tắt chuyển động.

Nhịp khoảng cách theo bước 4px của Tailwind: 8px giữa các ô OTP, 12–16px giữa các trường trong form, 16px đệm trong thẻ, 28px đệm trên của sheet, 40px đệm sheet desktop.

**The Wet Hand Rule.** Control chính cao 50px; nút dạng chữ và nút quay lại có vùng chạm tối thiểu 44px. Không có control chạm nào nhỏ hơn 44px trên điện thoại, trừ nút icon trong ô nhập.

## Elevation & Depth

Hệ thống phẳng theo tông. Bề mặt nằm yên (thẻ, nút, ô nhập) không có bóng; chiều sâu đến từ kem trên ngà và trắng trên ngà. Bóng chỉ xuất hiện khi một lớp nổi lên trên một bề mặt khác, và bóng mang sắc nâu đất chứ không xám.

### Shadow Vocabulary
- **Sheet trên điện thoại** (`box-shadow: 0 -10px 30px -18px rgba(40,14,4,0.6)`): mép trên của sheet ngà đè lên khối đất nung.
- **Sheet trên desktop** (`box-shadow: 0 24px 48px -24px rgba(40,14,4,0.7)`): sheet đăng nhập nổi bên cạnh khối thương hiệu.
- **Khay minh hoạ** (`filter: drop-shadow(0 12px 18px rgba(40,14,4,0.45))`): hình mâm cơm trên khối đất nung.

**The Flat Card Rule.** Thẻ kem không bóng, không viền, không vòng. Muốn tách lớp thì đổi tông nền.

**The Float-Only Shadow Rule.** Bóng chỉ dành cho lớp nổi trên lớp khác (sheet, minh hoạ); bóng mang sắc ấm (nâu đất rgba(40,14,4,…) trên khối đất nung), không dùng đen trung tính.

## Shapes

Bo góc mềm vừa phải, tất cả suy ra từ một gốc 8px (`--radius`). Nút, ô nhập, ô OTP bo 8px; thẻ bo 11.2px; sheet đăng nhập bo 24px (chỉ hai góc trên trên điện thoại, cả bốn góc trên desktop). Nút nhỏ và nút icon nhỏ bo tối đa 6.4px. Logo là ô vuông bo rx 22/100. Ô OTP là sáu ô rời cách nhau 8px, không phải một dải liền.

## Components

### Buttons
Chắc, lớn, ít trang trí.
- **Shape:** bo 8px (lg); cỡ lớn cao 50px, đệm ngang 16px, chữ 16px.
- **Primary:** nền mực, chữ ngà, đậm 600 ở nút gửi form; hover giảm còn 80% độ đậm nền.
- **Outline:** nền ngà, viền đường kẻ, chữ mực; hover nền kem. Bản trên sheet có thể nền trắng ô nhập ("Mở Gmail").
- **Link:** chữ đất nung sẫm 600, 15px, gạch chân khi hover, cao 44px.
- **Hover / Focus:** focus có viền đất nung và vòng 3px đất nung 50%. Nhấn xuống dịch 1px. Đang gửi: spinner trước chữ, nút khoá.

### Cards / Containers
- **Corner Style:** bo 11.2px.
- **Background:** kem.
- **Shadow Strategy:** không bóng (The Flat Card Rule).
- **Border:** không.
- **Internal Padding:** 16px; 12px ở cỡ nhỏ.

### Inputs / Fields
- **Style:** cao 50px, nền trắng, viền 1px viền ô nhập, bo 8px, đệm ngang 14px, chữ 16px. Nhãn 14px đậm 500 phía trên, cách 8px; mô tả 14px mực nhạt phía dưới.
- **Focus:** viền đất nung và vòng 3px đất nung 50%; con trỏ nhập màu đất nung.
- **Error / Disabled:** viền gạch, vòng gạch 20%, thông báo lỗi chữ gạch 14px dưới ô (`role="alert"`). Disabled mờ 50%.
- **Ô có nút:** ô mật khẩu là nhóm ô nhập cùng kích thước, nút hiện/ẩn icon ghost nằm bên phải.

### Mã xác nhận (OTP)
Sáu ô rời, mỗi ô cao 60px chia đều chiều rộng, nền trắng, bo 8px, số 26px đậm 600 tabular. Ô đang nhập có viền mực 2px và con trỏ mực 2px; khi sai mã cả sáu ô viền gạch 2px, số vẫn màu mực, dòng lỗi có icon cảnh báo. Tự gửi khi đủ 6 số; ô nhập không bị khoá trong lúc kiểm tra để giữ bàn phím.

### Khối thương hiệu và sheet đăng nhập
Khối đất nung mang logo bản sáng (ô ngà, bát đất nung), wordmark, khẩu hiệu nghiêng và hình mâm cơm nhìn từ trên. Sheet ngà chứa form, bo 24px, nổi lên bằng bóng nâu đất. Ở các bước sau, khối thu nhỏ còn nút "Quay lại"/"Đổi email" và logo.

### Logo
Đôi đũa chụm thành dấu mũ chữ "â" gắp miếng ăn trên bát cơm. Bản thường: ô đất nung, bát ngà, đũa mực, miếng ăn vàng nghệ nhạt. Bản sáng trên nền đất nung: ô ngà, bát đất nung, miếng ăn nghệ đậm. File gốc `docs/brand/mam-icon.svg` và `docs/brand/mam-mark.svg`.

## Do's and Don'ts

### Do:
- **Do** dùng nút chính nền mực chữ ngà, cao 50px, bo 8px.
- **Do** đặt ô nhập trên nền trắng với viền ô nhập, để tách khỏi nền ngà.
- **Do** dùng viền và vòng focus 3px đất nung 50% cho mọi control.
- **Do** dùng đất nung sẫm cho chữ liên kết; giữ đất nung gốc cho mảng màu, logo, focus, vùng chọn, con trỏ.
- **Do** giữ tiêu đề Source Serif 4 đậm 400 khít chữ âm, mọi con số Be Vietnam Pro tabular.
- **Do** chỉ đổ bóng cho lớp nổi, với sắc ấm (nâu đất rgba(40,14,4,…) trên khối đất nung).
- **Do** chỉ chạy chuyển động khi người dùng không tắt chuyển động (`motion-safe`).

### Don't:
- **Don't** đổ bóng hay thêm viền, vòng cho thẻ kem.
- **Don't** dùng đất nung làm nền nút hay nền thẻ trong màn thao tác.
- **Don't** dùng chữ có chân cho nhãn, nút hoặc con số.
- **Don't** làm control chạm nhỏ hơn 44px trên điện thoại (ngoại lệ duy nhất: nút icon nằm trong ô nhập).
- **Don't** vẽ đũa cắm đứng trong bát ở logo hay minh hoạ.
- **Don't** coi khối `.dark` hiện có là chế độ tối của Mâm; chế độ tối chưa được quyết.
