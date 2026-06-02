# ENGONOW

Mock-up quản lý trung tâm tiếng Anh — deploy static lên [Vercel](https://vercel.com) từ repo [VOVANQUOCBAO/ENGONOW](https://github.com/VOVANQUOCBAO/ENGONOW).

## Deploy lên Vercel (GitHub)

Repo GitHub hiện đang trống. Push code lên trước, rồi import trên Vercel.

### Bước 1 — Push code lên GitHub

```powershell
cd d:\SAAS
git init
git add .
git commit -m "Initial commit: EngoNow tuition manager mock-up"
git branch -M main
git remote add origin https://github.com/VOVANQUOCBAO/ENGONOW.git
git push -u origin main
```

> Nếu repo đã có `git init` hoặc `origin`, bỏ qua lệnh trùng.

### Bước 2 — Import trên Vercel

1. Vào [vercel.com/new](https://vercel.com/new)
2. Chọn **Import Git Repository** → `VOVANQUOCBAO/ENGONOW`
3. Cấu hình:

| Mục | Giá trị |
|-----|---------|
| **Root Directory** | *(để trống — deploy từ root repo)* |
| **Framework Preset** | Other |
| **Build Command** | *(để trống)* |
| **Output Directory** | *(để trống)* |
| **Install Command** | *(để trống)* |

4. Bấm **Deploy**

Sau vài phút bạn có URL dạng `https://engonow-xxx.vercel.app`.

> **URL gốc `/` tự chuyển sang `/SAAS1/`** (file `vercel.json` ở root).  
> Muốn app chạy thẳng tại `/` không có `/SAAS1`: Vercel → Settings → Root Directory → `SAAS1` → Redeploy.

### Bước 3 — Domain tùy chọn

Trong Vercel → Project → **Settings → Domains** → thêm domain riêng (vd. `app.engonow.vn`).

## Chạy local

```powershell
cd d:\SAAS\SAAS1
npm install
npm run dev
```

Mở http://localhost:3000

## Cấu trúc

```
SAAS/
├── SAAS1/          ← app web (Vercel Root Directory)
│   ├── index.html
│   ├── vercel.json
│   ├── app.jsx
│   └── ...
├── plan.md
└── execution-plan.md
```

## Lưu ý

- Đây là **frontend mock-up** (dữ liệu in-memory), chưa có backend/API.
- Vercel host file tĩnh — không cần `npm run build`.
- File `node_modules/` không push lên Git (đã có `.gitignore`).
