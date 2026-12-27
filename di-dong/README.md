# Đáy Giếng cho iPhone và Android

Game nằm trong `game.html` (một trang, không gọi ra mạng). `boot.js` thêm phần của máy: giữ tiến độ trong bộ nhớ app, iCloud, rung, một lời nhắc, nút Back.

    npm ci
    npm run sync          # dựng www/ rồi chép vào hai dự án
    npx cap open ios      # cần máy Mac có Xcode 26 trở lên
    npx cap open android

`THU=1 node www.mjs` dựng bản có bài tự thử mà máy dựng trên GitHub chạy. Đừng gửi bản đó lên cửa hàng.
