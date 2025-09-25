# Vocabulary Flashcards PWA v3.0 - Animation Edition

Ứng dụng Progressive Web App (PWA) học từ vựng thông minh với thẻ ghi nhớ (Flashcards) và **animations tuyệt đẹp**. Phiên bản 3.0 được nâng cấp với **hiệu ứng chuyển động hấp dẫn** để tăng hứng thú học tập cho học sinh, cấu trúc modular với HTML, CSS, JS tách biệt hoàn toàn.

## TÍNH NĂNG MỚI V3.0 - ANIMATIONS

### Visual Effects & Animations:
- **Animated Rainbow Background**: Nền gradient 8 màu chuyển động mượt mà
- **Floating Sparkle Elements**: 5 điểm sáng nhấp nháy như sao trời  
- **Rainbow Text Animation**: Tiêu đề đổi màu cầu vồng thu hút
- **Particle Explosion Effects**: Hiệu ứng pháo hoa khi click
- **3D Hover Transformations**: Cards bay lên, xoay và phát sáng
- **Ripple & Sweep Effects**: Hiệu ứng sóng và ánh sáng trượt
- **Gamification Elements**: Tạo cảm giác chơi game khi học

### Interactive Learning Experience:
- **Bounce-in Animations**: Mọi element xuất hiện với hiệu ứng nảy
- **Success Burst Effects**: Phản hồi trực quan khi hoàn thành
- **Color Brightness Boost**: Màu sắc sáng lên khi tương tác
- **Visual Feedback**: Phản hồi tức thời cho mọi hành động
- **Progressive Loading**: Elements xuất hiện lần lượt tạo kịch tính
- **Wiggle & Pulse Effects**: Animations nhẹ nhàng giữ sự tập trung

## Tính năng học tập thông minh

### Trang chủ Dashboard (index.html)
- **Thống kê học tập**: Tổng từ vựng, tiến độ, điểm trung bình  
- **Hoạt động gần đây**: Theo dõi từ mới thêm
- **Thao tác nhanh**: Buttons với animations hấp dẫn
- **Sao lưu dữ liệu**: Export/Import JSON với hiệu ứng đẹp
- **Phím tắt**: Keyboard shortcuts tiện lợi

### Module CREATE (pages/create.html)
- **Thêm từ vựng mới**: Form nhanh với từ và nghĩa
- **Chỉnh sửa từ**: Click sửa để cập nhật từ vựng
- **Xóa từ**: Xác nhận trước khi xóa
- **Tìm kiếm**: Tìm từ vựng nhanh chóng
- **Thống kê**: Hiển thị tổng từ và số từ đã học
- **Xuất/Nhập**: Backup và restore dữ liệu JSON

### Module STUDY (pages/study.html)
- **Thẻ ghi nhớ 3D**: Hiệu ứng lật thẻ mượt mà
- **Click để hiện nghĩa**: Nhấp vào từ để xem định nghĩa bên cạnh
- **3 chế độ học**: Tất cả từ / Từ đã chọn / Từ chưa học
- **Điều khiển nhanh**: Phím tắt keyboard (←→ Space)
- **Trộn ngẫu nhiên**: Shuffle thứ tự học
- **Chế độ tự động**: Auto-play với timing

### Module QUIZ (pages/quiz.html)
- **Chọn từ cho quiz**: Tick chọn từ vựng muốn kiểm tra
- **Quiz trắc nghiệm**: 4 đáp án, tự động tạo đáp án sai
- **Tự động chuyển câu**: Sau 2 giây tự chuyển
- **Kết quả chi tiết**: Xem đáp án đúng/sai từng câu
- **Lịch sử quiz**: Theo dõi tiến bộ học tập
- **Thống kê**: Điểm trung bình, số quiz đã làm

### Tính năng PWA
- **Cài đặt như ứng dụng**: Có thể "Add to Home Screen" trên mobile và desktop
- **Hoạt động offline**: Sử dụng Service Worker để cache và hoạt động không cần internet
- **Responsive**: Thân thiện với mọi kích thước màn hình
- **Fast Loading**: Tải nhanh với caching thông minh

## Cách sử dụng

### Chạy ứng dụng
1. Mở file `index.html` trong trình duyệt web
2. Hoặc chạy local server:
   ```bash
   python3 -m http.server 8000
   # Sau đó mở http://localhost:8000
   ```

### Cài đặt như PWA
1. Mở ứng dụng trong Chrome/Edge/Safari
2. Nhấn nút "Cài đặt App" ở góc dưới bên phải
3. Hoặc vào menu trình duyệt > "Thêm vào màn hình chính"

### Sử dụng cơ bản
1. **Tạo bộ thẻ**: Nhấn "Tạo Bộ Thẻ Mới" và nhập tên
2. **Thêm thẻ**: Vào bộ thẻ > Nhập từ vựng và định nghĩa
3. **Học**: Nhấn "Học" để xem thẻ với hiệu ứng lật
4. **Quiz**: Nhấn "Quiz" để làm bài kiểm tra (cần ít nhất 4 thẻ)

## Công nghệ sử dụng

- **HTML5**: Cấu trúc semantic, modular pages
- **CSS3**: Custom styling với Flexbox/Grid, animations, gradients
- **JavaScript ES6+**: Modular architecture với Classes
- **Service Worker**: Offline functionality
- **Local Storage**: Lưu trữ dữ liệu client-side
- **Web App Manifest**: PWA configuration
- **Responsive Design**: Mobile-first approach

## Cải tiến v2.0 (Modular Edition)

### Kiến trúc mới
- **Tách biệt HTML/CSS/JS**: Dễ dàng maintain và scale
- **Module hóa chức năng**: Mỗi page có logic riêng
- **Shared components**: Core classes được chia sẻ
- **Clean navigation**: Menu điều hướng rõ ràng

### Trải nghiệm người dùng
- **Responsive hoàn toàn**: Tối ưu cho mọi device
- **Smooth animations**: Hiệu ứng mượt mà
- **Keyboard shortcuts**: Điều khiển nhanh bằng phím
- **Notifications**: Thông báo thân thiện

### Tính năng nâng cao
- **Smart search**: Tìm kiếm thông minh
- **Auto-play study**: Chế độ học tự động
- **Quiz history**: Theo dõi lịch sử làm bài
- **Data export/import**: Backup và restore dễ dàng

## Cấu trúc file mới (Modular)

```
Vocabulary_App/
├── index.html              # Trang chủ - Dashboard
├── manifest.json           # Cấu hình PWA
├── service-worker.js       # Service Worker cho offline
├── icon-192.png           # Icon 192x192
├── icon-512.png           # Icon 512x512
├── README.md              # Hướng dẫn này
├── pages/                 # Các trang riêng biệt
│   ├── create.html        # Trang tạo từ vựng
│   ├── study.html         # Trang học với flashcards
│   └── quiz.html          # Trang quiz trắc nghiệm
└── src/                   # Source code
    ├── css/
    │   └── style.css      # CSS chính cho toàn bộ app
    └── js/
        ├── app.js         # Core classes (VocabularyManager, QuizManager)
        ├── create.js      # JavaScript cho trang Create
        ├── study.js       # JavaScript cho trang Study
        └── quiz.js        # JavaScript cho trang Quiz
```

## Thiết kế UX/UI

- **Màu sắc**: Blue theme (#3b82f6) chuyên nghiệp
- **Typography**: Font Inter dễ đọc
- **Animations**: Smooth transitions, 3D card flip
- **Responsive**: Mobile-first design
- **Accessibility**: Keyboard navigation, clear contrast

## Lưu trữ dữ liệu

Tất cả dữ liệu được lưu trữ trong `localStorage` của trình duyệt:
- `vocabulary_decks`: Mảng chứa tất cả bộ thẻ và thẻ
- Dữ liệu tự động sync khi thay đổi
- Hoạt động hoàn toàn offline

## Tùy chỉnh

Bạn có thể dễ dàng tùy chỉnh:
- **Màu sắc**: Thay đổi `theme-color` và class TailwindCSS
- **Font**: Thay đổi Google Fonts import
- **Animations**: Điều chỉnh CSS transitions/animations
- **Icon**: Thay thế file icon-192.png và icon-512.png

## Trình duyệt hỗ trợ

- Chrome 67+
- Firefox 63+  
- Safari 11.1+
- Edge 79+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Test PWA

Để test tính năng PWA:
1. Mở Chrome DevTools
2. Vào tab "Application" 
3. Kiểm tra "Service Workers", "Manifest", "Storage"
4. Test offline: Vào "Network" tab > Tick "Offline"

## Đóng góp

Ứng dụng này được tạo như một file HTML duy nhất để dễ dàng deploy và sử dụng. Bạn có thể:
- Fork và customize theo nhu cầu
- Thêm tính năng mới (spaced repetition, categories, etc.)
- Cải thiện UI/UX
- Thêm themes

## License

MIT License - Sử dụng tự do cho mọi mục đích.

---

Được tạo cho cộng đồng học tập Việt Nam.
