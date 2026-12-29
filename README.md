# 📘 English Hub — PTTH Lớp 10 HK1 & IELTS 4 Kỹ năng

Website tự học tiếng Anh trực quan, tối ưu cho cả **máy tính** và **điện thoại**, thiết kế chuẩn để host miễn phí 100% trên **GitHub Pages** và cập nhật nội dung cực kỳ dễ dàng.

## ✨ Các tính năng chính

1. **🃏 Flashcard từ vựng hàng tuần (tối ưu cho điện thoại)**
   - Đã nhập sẵn toàn bộ **65 từ vựng** từ 3 ảnh trong `D:\HỌC TIẾNG ANH\Từ vựng mới`:
     - `Tuần 29/12 — Unit 5 (Phần 2)`: 16 từ (STT 21–36)
     - `Tuần 17/12 — Unit 5 (Phần 1)`: 20 từ (STT 1–20)
     - `Tuần 09/12 — Từ vựng tổng hợp`: 29 từ (STT 13–41)
   - Mỗi thẻ có đủ: **Từ tiếng Anh**, **Từ loại**, **Phiên âm IPA**, **Phát âm chuẩn & chậm**, **Nghĩa tiếng Việt**, **Ví dụ đời sống tiếng Anh + dịch tiếng Việt**.
   - Hỗ trợ **lật thẻ 3D**, **vuốt trái/phải trên điện thoại**, **trắc nghiệm 4 đáp án**, **danh sách ôn nhanh**, và lưu trạng thái **Đã thuộc / Cần ôn lại**.
   - Mỗi tuần có **đường link riêng** gửi qua Zalo/Messenger để mở học ngay trên điện thoại:
     - `flashcard.html?deck=2026-12-29`
     - `flashcard.html?deck=2026-12-17`
     - `flashcard.html?deck=2026-12-09`
     - `flashcard.html?deck=all` (Tất cả từ vựng)
     - `flashcard.html?deck=review` (Chỉ các từ chưa thuộc)

2. **🏫 Ôn tập Tiếng Anh PTTH — Lớp 10 (Học kỳ 1)**
   - Hệ thống ngữ pháp cốt lõi Units 1–5 (Hiện tại đơn/tiếp diễn, Will/Be going to, Câu bị động, Câu ghép FANBOYS, Quá khứ đơn/tiếp diễn, Hiện tại hoàn thành, V-ing/To-V) + 12 câu trắc nghiệm có giải thích tiếng Việt chi tiết.

3. **🎯 Luyện IELTS 4 kỹ năng (Nền tảng Band 3.5–4.0 → 5.5)**
   - **Listening**: Chiến thuật Part 1 & bài nghe điền từ tự chấm điểm bằng âm thanh trực tiếp.
   - **Speaking**: Công thức trả lời A.R.E, bài mẫu có giọng đọc & đồng hồ bấm giờ 1 phút / 2 phút.
   - **Reading**: Chiến thuật Skimming/Scanning & bài đọc True/False/Not Given tự chấm điểm có dẫn chứng.
   - **Writing**: Sửa 3 lỗi phổ biến nhất của Band 3.5–4.0, từ vựng Task 1, dàn bài Task 2 & khung viết bài có bộ đếm từ tự động lưu nháp.

---

## 🚀 Hướng dẫn đưa website lên GitHub Pages (Không cần cài Git)

1. Đăng nhập tài khoản tại [github.com](https://github.com) (tạo tài khoản miễn phí nếu chưa có).
2. Bấm dấu **+** góc trên phải → chọn **New repository**.
3. Đặt tên kho, ví dụ: `english-hub` → chọn **Public** → bấm **Create repository**.
4. Ở màn hình tiếp theo, bấm dòng chữ **uploading an existing file**.
5. Mở thư mục `D:\HỌC TIẾNG ANH\website`, chọn **toàn bộ** file & thư mục bên trong (`index.html`, `flashcard.html`, `README.md`, thư mục `css`, thư mục `js`) rồi kéo thả vào trình duyệt GitHub → bấm **Commit changes**.
6. Vào tab **Settings** của kho → chọn mục **Pages** ở cột bên trái:
   - Mục **Branch**: chọn `main` và thư mục `/ (root)` → bấm **Save**.
7. Đợi khoảng 1–2 phút và tải lại trang, bạn sẽ thấy đường link website chính thức dạng:
   - Trang chủ: `https://<ten-github-cua-ban>.github.io/english-hub/`
   - Link học Flashcard trên điện thoại (VD tuần 29/12):
     `https://<ten-github-cua-ban>.github.io/english-hub/flashcard.html?deck=2026-12-29`

---

## 🔄 Cách cập nhật từ vựng hàng tuần trên GitHub

- **Cách 1 (Tự chỉnh trên web GitHub):**
  1. Mở website của bạn → vào mục **⚙️ Cập nhật GitHub** → nhập danh sách từ mới → bấm **Tạo mã cập nhật GitHub** → **Sao chép mã**.
  2. Vào kho GitHub → mở file `js/data-vocab.js` → bấm biểu tượng cây bút ✏️ (**Edit**).
  3. Dán đoạn mã vào ngay sau dòng `window.VOCAB_DECKS = [` → bấm **Commit changes**.
  4. Sau 1 phút website và link điện thoại mới sẽ tự động cập nhật!

- **Cách 2 (Cập nhật từ ảnh chụp mới):**
  - Lưu ảnh từ vựng tuần mới vào thư mục `D:\HỌC TIẾNG ANH\Từ vựng mới\`, sau đó mở Antigravity yêu cầu cập nhật ảnh mới vào `js/data-vocab.js` rồi tải file `js/data-vocab.js` mới lên GitHub là xong!
