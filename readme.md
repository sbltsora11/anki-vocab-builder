# Hướng dẫn sử dụng Anki Vocab Builder

## 1. Cài đặt AnkiConnect

Mở Anki, vào **Tools → Add-ons → Get Add-ons...** và nhập mã:

`2055492159`

Cài đặt xong, khởi động lại Anki và để Anki mở trong khi sử dụng ứng dụng.

## 2. Cấu hình AnkiConnect

Trong Anki, vào **Tools → Add-ons → AnkiConnect → Config**.

Cập nhật `webCorsOriginList` để cho phép địa chỉ trang Anki Vocab Builder truy cập Anki. Hãy dùng đúng địa chỉ trang bạn mở, **không thêm dấu `/` ở cuối**.

Có thể tham khảo file [`ankiconnect.config`](ankiconnect.config), nhưng đừng để giá trị `"*"` trong cấu hình vì điều đó cho phép mọi trang web truy cập Anki. Sau khi lưu cấu hình, khởi động lại Anki.

## 3. Mở ứng dụng và kiểm tra kết nối

- Nếu chạy ứng dụng trên máy tính, chạy file `start.bat`.
- Nếu dùng bản trực tuyến, mở trang Anki Vocab Builder.
- Trong ứng dụng, nhấn biểu tượng **Cài đặt**, tìm mục **AnkiConnect** rồi nhấn **Test** cạnh địa chỉ kết nối.

Nếu kết nối thành công, chọn **Deck** và **Note Type**. Để tạo thẻ bằng AI, nhập API key của nhà cung cấp AI trong phần cài đặt.

## 4. Nhập bộ thẻ có sẵn (không bắt buộc)

Nếu muốn dùng bộ thẻ mẫu trong project, nhập file [`anki file.apkg`](anki%20file.apkg) vào Anki. Bước này không thay thế việc cài đặt hoặc cấu hình AnkiConnect.
