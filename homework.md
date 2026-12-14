# Bài tập Session 06: Cùng một lời giao, trước và sau khi có quy ước

Được dùng AI (Antigravity). Không cần tự gõ code. Thời gian khoảng 2 giờ.

## Tình huống

Nhóm của bạn đã chốt nhiều điều qua tin nhắn: màu, cách ghi ngày, hủy thì làm gì. Agent không đọc được những tin đó. Bạn sẽ giao cùng một việc hai lần để thấy file quy ước thay đổi kết quả đến đâu.

## Đầu vào

Chọn một trong hai:

- **Dự án của bạn** sau buổi 05 (đã có `AGENTS.md` và `docs/design/`). Chọn hai màn **chưa dựng**.
- **App đặt phòng mẫu** trong gói (`starter-booking-app`), kèm `team-notes.md` và hai ảnh thiết kế trong `design-pack/`. Chạy `npm install`, `npm run server`, `npm run dev`.

## Việc cần làm

1. **Chuẩn bị hai bản.** Chép dự án thành hai thư mục `app-a` và `app-b`, để ngoài nhau, mỗi bản một repo Git đã commit. `app-a` không có `AGENTS.md` và `docs/design/`. `team-notes.md` để ngoài cả hai thư mục.
2. **Lượt A.** Mở `app-a`, hội thoại mới, giao việc bằng một câu ngắn. Ví dụ với app mẫu: nội dung `prompt-rooms.txt`. Chạy web, bấm thử, chụp màn hình, commit.
3. **Viết quy ước.** Trong `app-b`, đưa ảnh thiết kế vào `docs/design/`, nhờ agent soạn `AGENTS.md` từ tin nhắn nhóm (mẫu lời giao: `prompt-conventions.txt`). Đọc từng dòng, bỏ dòng không kiểm được, thêm điều còn thiếu. Commit. Đã có `AGENTS.md` từ buổi 05 thì soát lại.
4. **Lượt B.** Mở `app-b`, **hội thoại mới**, giao **đúng nguyên câu của lượt A**, không thêm chữ nào. Chạy web, bấm thử, chụp màn hình, commit.
5. **So sánh.** Kiểm từng quyết định trong `AGENTS.md` trên cả hai bản, điền `comparison.md`. Bấm mọi nút mới, tải lại trang, và thử lại màn đã có từ trước.
6. **Sửa chỗ còn lệch** trong `app-b`: nhờ agent sửa, kiểm lại. Lỗi nào lặp lại được thì bổ sung vào `AGENTS.md`.

## Nộp

- Link repo của `app-b` (có `AGENTS.md`, `docs/design/`).
- Ảnh các màn của lượt A và lượt B, đặt cạnh nhau.
- `comparison.md` đã điền.

Không đưa khóa API, mật khẩu hay tệp cấu hình MCP lên repo.

## Chấm (100)

| Tiêu chí | Điểm |
|---|---|
| Hai màn của lượt B chạy được và đúng quyết định đã ghi | 50 |
| `AGENTS.md` ngắn, cụ thể, kiểm được; hai lượt dùng đúng một lời giao, mỗi lượt một hội thoại mới | 25 |
| Bảng so sánh có bằng chứng (đã bấm gì, thấy gì) và kết luận | 25 |

Điểm không phụ thuộc vào việc lượt A sai nhiều hay ít. Lượt A đúng gần hết thì ghi đúng như vậy.

## Nâng cao (không bắt buộc, không tính vào 100)

Tách các quyết định về giao diện sang `.agents/rules/` với điều kiện kích hoạt, giữ `AGENTS.md` cho phần còn lại. Giao một việc mới ở hội thoại mới và ghi lại quy tắc có được áp dụng không.
