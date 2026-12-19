# InkDay Cozy 4-Season Intro (Svelte 5 + Vite + TypeScript)

Bộ khung mở màn (Intro) cho InkDay xây dựng trên **Svelte 5 + Vite + TypeScript**, tự động build & deploy lên GitHub Pages qua GitHub Actions (không cần `package-lock.json` sẵn).

## Cách chạy & Đưa lên GitHub Pages
1. Giải nén thư mục dự án, mở bằng **VS Code** (hoặc tải lên kho GitHub mới rồi mở **GitHub Codespaces**).
2. Chạy thử trên máy:
   ```bash
   npm install
   npm run dev
   ```
3. Push code lên nhánh `main` trên GitHub → vào **Settings → Pages → Source: GitHub Actions** là hệ thống tự kiểm tra TypeScript (`svelte-check`), nén tối ưu bằng Vite và xuất web tĩnh siêu mượt!
