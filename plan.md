# Plan: Deploy Anki Vocab Builder lên Vercel

## Bối cảnh

- Project là **web tĩnh thuần** (`index.html`, `style.css`, `app.js`), không build step, không backend.
- Trình duyệt gọi trực tiếp:
  - **AnkiConnect** tại `http://127.0.0.1:8765` (máy người dùng).
  - **AI provider** (Groq, Google, OpenRouter, DeepSeek, …) bằng API key lưu trong `localStorage`.
- Người dùng **đã cài sẵn AnkiConnect** → chỉ cần cấu hình CORS cho domain Vercel.

## Giả định

1. Deploy dạng **static site** (Framework Preset: `Other`), không thêm serverless function.
2. Mỗi người dùng tự nhập API key AI của mình trong phần Cài đặt (như hiện tại).
3. Anki + AnkiConnect chạy trên **cùng máy** với trình duyệt mở trang Vercel.

## Vấn đề cần xử lý trước khi deploy

> [!CAUTION]
> `app.js` dòng 20 đang **hardcode Groq API key** (`gsk_Q3cN...`). Deploy công khai = lộ key cho bất kỳ ai xem source.
> → Xóa key khỏi code (để `''`) **và revoke/rotate key** trên console.groq.com (key đã nằm trong lịch sử git).

| # | Vấn đề | Ảnh hưởng | Cách xử lý |
|---|--------|-----------|------------|
| 1 | Hardcode Groq key | Lộ key, bị lạm dụng quota | Đặt `groqApiKey: ''`, rotate key |
| 2 | CORS AnkiConnect chỉ cho `http://localhost` | Trang Vercel bị chặn khi gọi Anki | Thêm domain Vercel vào `webCorsOriginList` |
| 3 | Trang HTTPS gọi `http://127.0.0.1` | Chrome/Edge/Firefox cho phép (loopback được coi là secure); **Safari chặn** | Khuyến nghị dùng Chrome/Edge/Firefox |
| 4 | Chrome "Local Network Access" | Chrome mới sẽ hỏi quyền khi site public gọi localhost | Bấm **Allow** ở lần đầu |
| 5 | Provider 9Router (`localhost:20128`) | Tương tự Anki, cần chạy local | Giữ nguyên, ghi chú trong README |

## Các bước thực hiện

### 1. Dọn code trước khi public
- [ ] `app.js`: đổi `groqApiKey: 'gsk_...'` → `groqApiKey: ''`.
- [ ] Rotate Groq key cũ.
- [ ] (Tùy chọn) Cập nhật thông báo lỗi trong `ankiRequest` (dòng 266–274) để hướng dẫn thêm domain Vercel thay vì `"*"`.
- **Verify:** `Select-String app.js -Pattern "gsk_"` không trả về kết quả.

### 2. Thêm `vercel.json` (tối thiểu)
```json
{
  "cleanUrls": true,
  "headers": [
    {
      "source": "/(.*)",
      "headers": [{ "key": "X-Content-Type-Options", "value": "nosniff" }]
    }
  ]
}
```
> [!NOTE]
> File này không bắt buộc — Vercel tự serve `index.html`. Chỉ thêm nếu muốn header bảo mật; có thể bỏ qua cho đơn giản.

Thêm `.vercelignore` để không upload file thừa:
```
start.bat
ankiconnect.config
requirements.txt
skills/
AGENTS.md
plan.md
```

### 3. Deploy
**Cách A – qua GitHub (khuyến nghị):**
1. Push code lên `github.com/fromdevtocwithlove1/anki-vocab-builder`.
2. Vercel Dashboard → **Add New Project** → Import repo.
3. Framework Preset: **Other**; Build Command: *trống*; Output Directory: `.` (root).
4. Deploy → nhận URL dạng `https://anki-vocab-builder.vercel.app`.

**Cách B – qua CLI:**
```powershell
npm i -g vercel
vercel login
vercel --prod
```

- **Verify:** mở URL, trang load đầy đủ CSS/JS, Console không có lỗi 404.

### 4. Cấu hình AnkiConnect trên máy người dùng
Anki → **Tools → Add-ons → AnkiConnect → Config**:
```json
{
    "apiKey": null,
    "apiLogPath": null,
    "ignoreOriginList": [],
    "webBindAddress": "127.0.0.1",
    "webBindPort": 8765,
    "webCorsOriginList": [
        "http://localhost",
        "http://localhost:8080",
        "https://anki-vocab-builder.vercel.app"
    ]
}
```
- Thay bằng domain Vercel thực tế (không có dấu `/` cuối).
- **Khởi động lại Anki** sau khi lưu.
- Không khuyến nghị `"*"`: mọi website đều có thể đọc/ghi Anki của bạn.

> [!TIP]
> Vercel tạo thêm URL preview cho mỗi deploy (`*-git-*.vercel.app`). Chỉ whitelist domain production để tránh phải sửa config liên tục.

Cập nhật luôn file mẫu `ankiconnect.config` trong repo cho khớp.

### 5. Kiểm thử end-to-end
- [ ] Mở trang Vercel trên Chrome/Edge, Anki đang chạy.
- [ ] Nếu Chrome hỏi quyền truy cập mạng cục bộ → **Allow**.
- [ ] Header hiện **"AnkiConnect vX"** (trạng thái xanh).
- [ ] Mở Cài đặt → nhập API key AI → chọn Deck & Note Type (danh sách load từ Anki).
- [ ] Nhập 1 từ → Generate → **Thêm vào Anki** → kiểm tra note xuất hiện trong Anki.
- [ ] Tắt Anki → reload → thấy thông báo lỗi kết nối rõ ràng.

### 6. Tài liệu
- [ ] Thêm `README.md` ngắn: link Vercel, cách cấu hình CORS AnkiConnect, trình duyệt hỗ trợ, lưu ý API key chỉ lưu ở `localStorage`.

## Troubleshooting

| Triệu chứng | Nguyên nhân | Khắc phục |
|-------------|-------------|-----------|
| `Failed to fetch` khi test Anki | Anki chưa mở / CORS sai | Kiểm tra Anki đang chạy, domain trong `webCorsOriginList` khớp chính xác, restart Anki |
| Lỗi CORS trong Console | Origin không nằm trong whitelist | Copy đúng `location.origin` từ Console vào config |
| Chạy trên Safari không được | Safari chặn mixed content tới loopback | Dùng Chrome/Edge/Firefox, hoặc chạy local bằng `start.bat` |
| Chrome chặn, không hỏi quyền | Đã từng bấm Block | Site settings → Local network access → Allow |

## Ngoài phạm vi (có thể làm sau)
- Serverless proxy `/api/generate` giữ API key AI ở biến môi trường Vercel (cần nếu muốn người dùng **không** phải tự nhập key — nhưng sẽ phải chống lạm dụng quota).
- Custom domain.
