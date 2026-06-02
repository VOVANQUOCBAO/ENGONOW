# Kế hoạch thực thi chi tiết — Phân vai User vs AI Agent

> **Mục đích**: Chia mọi task trong `plan.md` (roadmap 8 phase) thành hai cột rõ ràng để chủ dự án biết việc nào phải tự làm, việc nào giao cho AI agent (Cursor) làm. Mỗi task có ID để dễ tham chiếu, ước lượng thời gian và tiêu chí hoàn thành.

> **Codebase hiện trạng** (D:\SAAS): Mock-up tĩnh React 18 + Babel CDN, 1 file HTML + 11 file JSX/JS, không có backend, DB hay build system. Mọi data nằm trong `data.js` (window.DATA): 5 lớp, 16 học viên, 4 giao dịch chờ đối soát.

---

## Quy ước ký hiệu

| Ký hiệu | Ý nghĩa |
|---|---|
| 🧑 | **User tự làm** — không thể delegate (quyết định kinh doanh, KYC, credentials, họp người, đăng ký dịch vụ) |
| 🤖 | **AI Agent làm** — giao cho Cursor agent (code, schema, integration, test, doc) |
| 🤝 | **Cần phối hợp** — User cung cấp input/quyết định, AI làm phần kỹ thuật |
| ⏱️ | Thời gian ước lượng (giờ thực thi, chưa tính chờ duyệt bên ngoài) |
| 🎯 | Tiêu chí Done (Definition of Done) |
| 🔴 / 🟡 / 🟢 | Mức ưu tiên: Bắt buộc / Nên có / Tùy chọn |

---

## Mục lục

- [Tổng quan vai trò](#tong-quan)
- [Phase 0 — Chuẩn hóa nền tảng](#phase-0)
- [Phase 1 — MVP nội bộ cho 1 trung tâm](#phase-1)
- [Phase 2 — Tích hợp giao tiếp & thanh toán](#phase-2)
- [Phase 3 — Cổng phụ huynh & học viên](#phase-3)
- [Phase 4 — Học vụ nâng cao](#phase-4)
- [Phase 5 — CRM & Marketing](#phase-5)
- [Phase 6 — Scale & Multi-branch](#phase-6)
- [Phase 7 — Hoàn thiện vận hành & Go-live](#phase-7)
- [Checklist tổng hợp việc User tự làm xuyên dự án](#checklist-user)
- [Bộ prompt mẫu cho AI Agent](#prompts)
- [Phụ lục — Bảng tra cứu nhanh](#phu-luc)

---

## Tổng quan vai trò {#tong-quan}

### 🧑 Việc User **PHẢI** tự làm (AI không thể thay)

1. **Quyết định kinh doanh**: pricing, scope MVP, ưu tiên feature, brand identity, tone tin nhắn ZNS.
2. **Đăng ký tài khoản dịch vụ bên ngoài**: Zalo OA verified, VNPAY merchant, Casso/Sepay, domain, hosting, Google Cloud, OpenAI key, Resend, Sentry, Cloudflare.
3. **KYC/giấy tờ pháp lý**: đăng ký Zalo OA cần giấy phép kinh doanh; hợp đồng với cổng thanh toán; đăng ký template ZNS phải chủ trung tâm ký.
4. **Cung cấp credentials/secrets/API keys**: AI tuyệt đối **không** được commit vào code; user phải nhập tay vào `.env.local` / Vercel env vars.
5. **Họp người**: discovery 90' với chủ trung tâm, demo, training nhân viên, review hàng tuần.
6. **Quyết định data thật**: cung cấp file Excel học viên/giáo viên hiện tại, audit data sạch trước migration.
7. **Quyết định UX/UI subjective**: chọn brand color, logo, copy text marketing.
8. **Test thực tế trên người dùng cuối**: phụ huynh/giáo viên dùng thử, thu feedback.
9. **Cấu hình DNS, SSL trên registrar, billing với Vercel/Supabase/AWS**.
10. **Code review, phê duyệt PR**: chất lượng cao cần con người đọc.
11. **Quyết định backup**: chọn ngân hàng nào nhận học phí, dùng MoMo hay VNPAY trước.
12. **Vận hành sau go-live**: trả lời support phụ huynh, fix data sai do nhân viên nhập.

### 🤖 Việc AI Agent **LÀM ĐƯỢC** (giao bằng Cursor agent)

1. Scaffold project Next.js 15 + TypeScript + Prisma + Auth.js + Tailwind + shadcn/ui.
2. Viết Prisma schema từ `data.js` hiện có; viết migration.
3. Implement CRUD module (học viên, lớp, giáo viên, hóa đơn, payment, attendance).
4. Implement auth flow (NextAuth credentials + Google + Zalo Login).
5. Implement RBAC middleware + permissions matrix.
6. Build/port UI components từ mock-up hiện tại sang Next.js components.
7. Viết integration code (Zalo ZNS, VNPAY, MoMo, VietQR, Casso/Sepay) — sau khi user cung cấp credentials.
8. Viết webhook handler cho Casso/Sepay đối soát ngân hàng.
9. Viết unit test, integration test, E2E test (Playwright).
10. Setup CI/CD (GitHub Actions), Sentry integration, log structured (pino).
11. Generate seed data fake bằng faker; viết script migration từ Excel sang DB.
12. Viết SQL queries phức tạp, tối ưu index, viết các báo cáo/dashboard với Recharts.
13. Viết email templates (HTML + React Email), draft nội dung ZNS template (user review).
14. Viết documentation kỹ thuật (README, ARCHITECTURE, ERD).
15. Refactor code cũ, fix bug có repro steps rõ ràng.

---

## Phase 0 — Chuẩn hóa nền tảng (2 tuần) 🏗️ {#phase-0}

### Mục tiêu

Biến mock React-CDN tại `D:\SAAS` thành codebase production-grade có CI/CD, DB và auth khung. Sau Phase 0 phải có 1 ứng dụng Next.js chạy được trên Vercel với DB Postgres thật.

### Task chi tiết

| # | Task | Ai làm | ⏱️ | 🎯 Done khi |
|---|---|---|---|---|
| 0.1 | Quyết định tech stack cuối cùng (Next.js 15 vs Remix; Postgres vs MySQL; Vercel vs self-host; pnpm vs npm) | 🧑 | 1h | Có file `DECISIONS.md` ghi rõ lý do mỗi lựa chọn |
| 0.2 | Mua domain (gợi ý: `engonow.vn` hoặc `engonow.com`) tại Mắt Bão / TenTen / Namecheap | 🧑 | 30' | Domain đã có trong tài khoản đăng ký |
| 0.3 | Tạo GitHub organization + repo private `engonow-app` | 🧑 | 15' | Có URL repo, đã invite AI dev nếu có |
| 0.4 | Tạo tài khoản Vercel (Hobby trước, lên Pro khi go-live) + connect GitHub repo | 🧑 | 20' | Repo đã link với Vercel project |
| 0.5 | Tạo Supabase project (region Singapore) + lấy `DATABASE_URL` + `DIRECT_URL` | 🧑 | 30' | Có 2 connection string trong tay |
| 0.6 | Tạo Google Cloud project + bật OAuth consent screen + tạo OAuth 2.0 Client ID cho web app | 🧑 | 45' | Có `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET` |
| 0.7 | Scaffold dự án Next.js 15 + TS + Tailwind v4 + shadcn/ui + Prisma + Auth.js v5 trong `D:\SAAS\engonow-app/` | 🤖 | 2h | `pnpm dev` chạy, mở `localhost:3000` thấy trang chủ |
| 0.8 | Setup `prettier`, `eslint`, `husky` + `lint-staged` pre-commit; cấu hình `tsconfig.json` strict | 🤖 | 1h | Commit bị block khi có lint/type error |
| 0.9 | Viết Prisma schema port từ `data.js` (Center, Branch, User, Role, Student, Guardian, Teacher, Class, ClassSession, Enrollment, Invoice, InvoiceItem, Payment, BankTransaction, AuditLog) | 🤖 | 4h | `prisma migrate dev` thành công; có ERD sinh tự động |
| 0.10 | Cung cấp `DATABASE_URL` vào `.env.local` và Vercel env vars (KHÔNG commit) | 🧑 | 10' | File `.env.local` có URL, `.gitignore` đúng, Vercel có env var |
| 0.11 | Viết seed script đổ đúng 16 học viên + 5 lớp + 4 giao dịch pending từ `data.js`/`store.jsx` vào DB | 🤖 | 2h | `pnpm db:seed` xong; `SELECT COUNT(*) FROM students` = 16 |
| 0.12 | Port toàn bộ UI mock (views_main, views_detail, views_more, views_schedule, views_mobile, views_admin_extra) sang Next.js App Router components — đọc data từ DB qua Server Components | 🤖 | 8h | Mọi trang trong mock hiện ra với data thật từ DB |
| 0.13 | Định nghĩa RBAC roles & permissions matrix (Admin / Manager / Academic / Sales / Teacher / Receptionist / Parent / Student) | 🤝 | 3h | User chốt scope, AI sinh file `lib/permissions.ts` |
| 0.14 | Implement Auth.js v5: Credentials provider (email + password, bcrypt) + Google OAuth + middleware bảo vệ `/admin` | 🤖 | 4h | Đăng nhập/đăng xuất chạy; session lưu DB; teacher không vào được `/admin/billing` |
| 0.15 | Setup Sentry: tạo project Sentry (User), AI nhúng `@sentry/nextjs` + source map upload | 🤝 | 1.5h | Lỗi runtime hiện trên Sentry dashboard trong <30s |
| 0.16 | Setup GitHub Actions CI: lint + typecheck + vitest + Prisma migrate check | 🤖 | 2h | PR có 4 check xanh trước khi merge |
| 0.17 | Setup Vercel preview deployment cho mỗi PR | 🤝 | 30' | User connect Vercel-GitHub; AI cấu hình `vercel.json` |
| 0.18 | Cấu hình DNS `engonow.vn` trỏ về Vercel (A record + CNAME `www`) | 🧑 | 30' (+chờ propagate) | `https://engonow.vn` mở được, có SSL |
| 0.19 | Viết `README.md` + `ARCHITECTURE.md` + script `pnpm setup` để dev mới onboard được trong 15' | 🤖 | 2h | Tester chạy theo README → setup xong trong 15' |
| 0.20 | Tạo 1 tài khoản admin đầu tiên (chủ trung tâm) qua seed hoặc CLI command | 🤝 | 30' | User cung cấp email + mật khẩu; AI thêm vào seed script |

### Deliverables Phase 0

- [ ] Repo GitHub có CI xanh, branch protection bật.
- [ ] Staging deploy lên `engonow.vercel.app` và `engonow.vn` có SSL.
- [ ] Schema DB chạy trên Supabase, seed thành công.
- [ ] Login Google + Email/Password hoạt động; RBAC middleware enforce.
- [ ] Sentry nhận event lỗi production.

### 🧑 Việc User **phải làm trước** khi AI bắt đầu Phase 1

- [ ] Mua domain (Task 0.2).
- [ ] Tạo Supabase + Vercel + GitHub + Google Cloud OAuth (Task 0.3–0.6).
- [ ] Chốt RBAC scope (Task 0.13) — quyết định role nào thấy gì.
- [ ] Cung cấp email/password admin đầu tiên (Task 0.20).

---

## Phase 1 — MVP nội bộ cho 1 trung tâm (5 tuần) 🚀 {#phase-1}

### Mục tiêu

Trung tâm bỏ Excel/Google Sheet, dùng hệ thống vận hành hàng ngày. Lễ tân nhập học viên + tạo hóa đơn trong <60 giây; giáo viên điểm danh 1 lớp trong <30 giây.

### Task chi tiết

| # | Task | Ai làm | ⏱️ | 🎯 Done khi |
|---|---|---|---|---|
| 1.1 | Họp discovery 90' với chủ trung tâm (mang 15 câu hỏi ở mục 4.4 plan.md) | 🧑 | 1.5h | Có biên bản trả lời 15 câu, file Excel data hiện tại |
| 1.2 | Quyết định MoSCoW Phase 1 dựa trên biên bản discovery (chốt MUST/SHOULD/COULD) | 🧑 | 2h | Có file `phase-1-scope.md` ký với chủ trung tâm |
| 1.3 | Cung cấp file Excel học viên + lịch sử thanh toán thật từ trung tâm | 🧑 | — (do trung tâm) | Có file `.xlsx`, AI bắt đầu phân tích cột |
| 1.4 | Module **Học viên** (Students) — CRUD đầy đủ: thêm, sửa, xóa (soft delete), bộ lọc theo lớp/trạng thái/cơ sở, search theo tên/SĐT | 🤖 | 12h | Lễ tân thêm 1 học viên trong <30s; có search realtime |
| 1.5 | Thêm fields còn thiếu vào Student: `dob`, `gender`, `school`, `address`, `photo_url`, `note`, `sibling_ids[]`, `placement_score` (port từ phân tích mục 1.1 plan.md) | 🤖 | 4h | Form thêm/sửa có đủ field; DB migration thành công |
| 1.6 | Tách bảng `Guardian` (n-n với Student) — hỗ trợ nhiều người giám hộ với quan hệ (mother/father/guardian/self) | 🤖 | 4h | 1 học viên có thể gắn 2+ guardian; mock hiện chỉ 1 chuỗi text |
| 1.7 | Module **Lớp** (Classes) — CRUD + sĩ số max + waitlist + ghi chú lesson plan + đóng lớp/kết khóa | 🤖 | 10h | Tạo lớp, enroll học viên, đóng lớp; có dialog confirm "đóng lớp" |
| 1.8 | Module **Giáo viên** (Teachers) — port từ `Array<string>` mock thành bảng đầy đủ (CCCD, chứng chỉ IELTS/TESOL, ảnh, hợp đồng PDF, lịch dạy) | 🤖 | 8h | Có trang `/admin/teachers`, upload ảnh + PDF |
| 1.9 | Module **Hóa đơn & Thanh toán** với business rules thật: tạo theo cycle (course/month), cron job sinh hóa đơn định kỳ vào ngày 1 hằng tháng | 🤖 | 12h | Đêm 1/7 tự sinh hóa đơn tháng 7 cho mọi lớp cycle=month; ghi nhận cash chạy |
| 1.10 | Hóa đơn item-line (chi tiết từng dòng phí: học phí, phí tài liệu, phụ thu) — không chỉ 1 số tổng như mock | 🤖 | 4h | Hóa đơn có ≥1 InvoiceItem; UI thêm/xóa item |
| 1.11 | Voucher / khuyến mãi / giảm anh chị em (logic discount: % hoặc số tiền cố định, gắn vào invoice) | 🤖 | 6h | Học viên có sibling tự giảm 10% khi tạo invoice |
| 1.12 | Module **Điểm danh** (Attendance) — 1 màn hình tap-to-mark cho giáo viên, có present/absent/late/excused | 🤖 | 8h | Giáo viên điểm danh 1 lớp 15 học viên trong <30s |
| 1.13 | Báo cáo tỉ lệ vắng theo học viên / lớp / tuần | 🤖 | 4h | Có chart % vắng 4 tuần gần nhất; cảnh báo học viên vắng >20% |
| 1.14 | Cung cấp brand identity (logo SVG, brand color hex, tagline) | 🧑 | 1–2 ngày (do designer) | Có file `logo.svg`, `brand-colors.json`, AI áp vào `tailwind.config.ts` |
| 1.15 | Dashboard số thật từ DB (thay `collectedThisMonth = 198000000` hard-code ở `views_main.jsx` dòng 6) — collected, outstanding, overdue, rate, revenue trend 6 tháng | 🤖 | 6h | Mọi số trên dashboard query từ DB, refresh khi có payment mới |
| 1.16 | Module **Cài đặt** (Settings) — port từ mock thành form lưu DB (centerName, tagline, bank info, zaloOA, campuses, teachers list) | 🤖 | 4h | Sửa tên trung tâm trong settings → hiển thị mọi nơi |
| 1.17 | Bulk import CSV/Excel học viên + lịch sử thanh toán — siêu quan trọng để onboard | 🤖 | 10h | User upload file Excel 16 dòng → DB có 16 record sạch, hiển thị preview & validation |
| 1.18 | Audit log cơ bản: ghi mọi mutation (create/update/delete student/invoice/payment) vào bảng `AuditLog` với userId + diff JSON | 🤖 | 4h | Mỗi action trên DB có 1 row AuditLog; có trang `/admin/audit` lọc theo user/date |
| 1.19 | Export báo cáo Excel/PDF (danh sách công nợ, danh sách lớp, dòng tiền tháng) — nút "Export report" hiện tại chưa hoạt động | 🤖 | 6h | Nhấn nút → tải file `.xlsx` đúng dữ liệu hiển thị |
| 1.20 | Filter & search nâng cao (đa điều kiện: lớp + trạng thái + ngày + cơ sở, lưu filter preset) | 🤖 | 4h | Lưu preset "Quá hạn IELTS 6.5" → mở lại đúng filter |
| 1.21 | Audit data file Excel trung tâm cung cấp (đối chiếu thủ công với hệ thống mới sau khi import) | 🧑 | 4h | User ký xác nhận "data sạch", AI có biên bản đối chiếu |
| 1.22 | Soft delete + restore cho Student, Class, Invoice (không xóa cứng) | 🤖 | 3h | Xóa học viên → cờ `deletedAt` set; trang `/admin/trash` có nút restore |
| 1.23 | Pilot song song với Excel 2 tuần — chủ trung tâm + lễ tân dùng thử | 🧑 | 2 tuần (vận hành) | Có log feedback hàng ngày, AI sửa bug theo report |
| 1.24 | Onboarding training cho lễ tân + chủ trung tâm (60' demo + cấp tài khoản) | 🧑 | 1h | Có screen-recording 5' lưu lại làm tài liệu |
| 1.25 | Viết E2E test Playwright cho 5 flow critical: thêm student, tạo invoice, ghi payment, điểm danh, login | 🤖 | 6h | `pnpm test:e2e` xanh trên CI |

### Deliverables Phase 1

- [ ] Lễ tân thêm học viên + tạo hóa đơn + ghi cash <60s.
- [ ] Giáo viên điểm danh lớp 15 học viên <30s.
- [ ] Dashboard hiển thị số thật, không hard-code.
- [ ] Bulk import từ Excel hoạt động.
- [ ] Có 5 E2E test xanh trên CI.
- [ ] Pilot 2 tuần kết thúc với ≥80% nhân viên muốn tiếp tục.

### 🧑 Việc User **phải làm trước/trong Phase 1**

- [ ] Tổ chức buổi discovery 90' (Task 1.1).
- [ ] Cung cấp file Excel data thật (Task 1.3).
- [ ] Cung cấp logo + brand color (Task 1.14).
- [ ] Audit data sau import (Task 1.21).
- [ ] Tổ chức pilot + training (Task 1.23–1.24).

---

## Phase 2 — Tích hợp giao tiếp & thanh toán (4 tuần) 💬💰 {#phase-2}

### Mục tiêu

Tự động hóa giao tiếp Zalo và đối soát thanh toán. Đây là phần "wow" nhất — 80% giao dịch CK tự khớp không cần nhập tay.

### Task chi tiết

| # | Task | Ai làm | ⏱️ | 🎯 Done khi |
|---|---|---|---|---|
| 2.1 | Đăng ký Zalo OA verified (cần giấy phép kinh doanh trung tâm) tại [oa.zalo.me](https://oa.zalo.me) | 🧑 | 30' đăng ký + 5–7 ngày chờ duyệt | OA có dấu tick xanh, có OA ID |
| 2.2 | Chọn đối tác ZNS chính thức (VMG / FPT / Stringee) + ký hợp đồng | 🧑 | 2–3 ngày | Có access token + secret key |
| 2.3 | Soạn 5 nội dung ZNS template (nhắc học phí, nhắc lịch học, xác nhận thanh toán, OTP đăng nhập, thông báo nghỉ lễ) | 🤝 | 4h | AI draft, user review, gửi Zalo duyệt |
| 2.4 | Submit 5 ZNS template lên Zalo + chờ duyệt (1–5 ngày/template) | 🧑 | 3–5 ngày chờ | Cả 5 template có trạng thái "Active" |
| 2.5 | Cung cấp OA ID + access token + 5 template ID vào Vercel env vars | 🧑 | 10' | Có `ZALO_OA_ID`, `ZALO_ACCESS_TOKEN`, `ZNS_TEMPLATE_*` |
| 2.6 | Tích hợp ZNS API (gửi tin) vào module Collections (đã có UI ở `views_detail.jsx` dòng 143) — thay `setToast()` mock bằng call thật | 🤖 | 8h | Nhấn "Send reminder" → phụ huynh nhận tin Zalo trong <10s |
| 2.7 | Bảng `ZnsLog` lưu mọi tin đã gửi (template, params, response code, cost) + trang `/admin/zns-logs` | 🤖 | 3h | Có log mọi tin; tính được tổng chi phí ZNS tháng |
| 2.8 | Cron job auto-post lịch học vào nhóm Zalo lớp (đã có UI ở `views_schedule.jsx`) — chạy 20:00 mỗi tối + 07:00 thứ 2 | 🤖 | 4h | Đúng giờ chạy có log + tin xuất hiện ở Zalo group |
| 2.9 | Quyết định ngân hàng chính nhận học phí + mở tài khoản nếu chưa có | 🧑 | 1–3 ngày | Có số TK ghi vào `settings.bankAcct` |
| 2.10 | VietQR động trên mọi hóa đơn — thay QR giả ở `views_mobile.jsx` dòng 5–22 bằng `https://img.vietqr.io/image/{bank}-{acc}-compact2.jpg?amount=&addInfo=INV-xxxx` | 🤖 | 4h | Quét QR bằng app ngân hàng → tự ra số tiền + nội dung CK |
| 2.11 | Đăng ký Casso hoặc Sepay (gói nhỏ ~250–500k/tháng) — link tài khoản ngân hàng để nhận webhook biến động số dư | 🧑 | 30' đăng ký + 1–2 ngày verify | Có webhook URL + API key |
| 2.12 | Webhook handler `/api/webhooks/casso` — nhận biến động số dư → parse `INV-xxxx` trong description → match invoice → `recordPayment()` tự động | 🤖 | 8h | Test: chuyển khoản 1k với nội dung `INV-2057` → hệ thống tự ghi nhận trong <30s |
| 2.13 | UI Reconciliation nâng cấp (đã có ở `views_admin_extra.jsx`): hiển thị real-time pending tx từ webhook + nút "Match thủ công" khi không tự khớp | 🤖 | 6h | Tx không khớp (nội dung CK sai) hiện ra cho lễ tân match |
| 2.14 | Đăng ký Resend / SendGrid + xác thực domain `engonow.vn` qua DNS | 🧑 | 30' + 1 ngày | DKIM, SPF, DMARC verified xanh |
| 2.15 | Email hóa đơn PDF với React Email — tự gửi sau khi `createInvoice` | 🤖 | 6h | Phụ huynh nhận email có file PDF đẹp; không vào spam |
| 2.16 | Sinh PDF hóa đơn server-side (`@react-pdf/renderer` hoặc Playwright print) | 🤖 | 4h | URL `/invoice/{id}/pdf` trả file `.pdf` đúng layout |
| 2.17 | (Tùy chọn) Đăng ký SMS Brandname (Viettel/VNPT) làm backup khi ZNS fail | 🧑 | 7–14 ngày | Có brand name + API key |
| 2.18 | Fallback SMS khi ZNS fail (queue retry 3 lần → SMS) | 🤖 | 4h | Mock fail ZNS → SMS gửi đi trong <30s |
| 2.19 | Trang config template ZNS trong settings — admin tự sửa nội dung (có placeholder `{name}`, `{amount}`, `{invoice}`, `{due_date}`) | 🤖 | 4h | Admin sửa "Chào {name}" → tin gửi sau dùng nội dung mới |
| 2.20 | Test thật: gửi ZNS đến 8 phụ huynh overdue, theo dõi tỉ lệ đọc + tỉ lệ chuyển khoản trong 24h | 🧑 + 🤖 | 1 ngày | Có báo cáo: gửi 8, đọc 7, trả tiền 5 |

### Deliverables Phase 2

- [ ] Module Collections gửi ZNS thật, có log đầy đủ.
- [ ] VietQR động xuất hiện trên mọi hóa đơn.
- [ ] Casso/Sepay webhook auto-reconcile ≥80% giao dịch.
- [ ] Email hóa đơn PDF tự gửi sau khi tạo invoice.
- [ ] Có dashboard chi phí ZNS/SMS hàng tháng.

### 🧑 Việc User **phải làm trong Phase 2**

- [ ] Đăng ký Zalo OA + ZNS template (Task 2.1–2.4) — bắt đầu càng sớm càng tốt vì chờ duyệt 5–7 ngày.
- [ ] Đăng ký Casso/Sepay + Resend (Task 2.11, 2.14).
- [ ] Chốt nội dung template ZNS (Task 2.3).
- [ ] Cung cấp mọi credentials qua env vars (Task 2.5).
- [ ] Quyết định ngân hàng chính (Task 2.9).

---

## Phase 3 — Cổng phụ huynh & học viên (4 tuần) 👨‍👩‍👧 {#phase-3}

### Mục tiêu

Phụ huynh tự tra cứu học phí + điểm danh con + lịch học → giảm tải lễ tân ≥60%.

### Task chi tiết

| # | Task | Ai làm | ⏱️ | 🎯 Done khi |
|---|---|---|---|---|
| 3.1 | Đăng ký Zalo Login (OAuth) — dùng chung với Zalo OA verified | 🧑 | 30' | Có `ZALO_APP_ID` + `ZALO_APP_SECRET` |
| 3.2 | Implement Zalo Login OAuth + Auth.js custom provider | 🤖 | 6h | Phụ huynh bấm "Đăng nhập với Zalo" → 1-chạm vào app |
| 3.3 | Fallback OTP qua ZNS (khi phụ huynh chưa link Zalo) — gửi mã 6 số, hết hạn 5' | 🤖 | 4h | Nhập SĐT → nhận OTP qua Zalo → đăng nhập trong <30s |
| 3.4 | Mapping `User.phone` ↔ `Guardian.phone` để tự liên kết tài khoản phụ huynh ↔ học viên | 🤖 | 3h | Phụ huynh login → thấy đúng con mình (không thấy con người khác) |
| 3.5 | Port `views_mobile.jsx ParentApp` (dòng 24–72) sang Next.js mobile-first responsive | 🤖 | 8h | Mở trên điện thoại đẹp như mock; bottom tab nav hoạt động |
| 3.6 | Trang **Học phí** phụ huynh: danh sách hóa đơn 6 tháng + lịch sử thanh toán + QR pay | 🤖 | 6h | Hiển thị đúng data của con; tap QR → mở app ngân hàng |
| 3.7 | Trang **Lịch học** phụ huynh: timetable tuần + lịch nghỉ lễ + thông báo dời buổi | 🤖 | 4h | Hiển thị lịch lớp con đang học |
| 3.8 | Trang **Điểm danh** phụ huynh: lịch sử có/vắng + tỉ lệ tháng | 🤖 | 3h | Thấy ngày nào con vắng + lý do (nếu giáo viên ghi) |
| 3.9 | Trang **Nhắn lại với giáo viên** — gửi tin nhắn qua Zalo OA (template "Phụ huynh hỏi thăm") | 🤖 | 4h | Nhấn nút → tin đến Zalo cá nhân của giáo viên (nếu có) hoặc OA inbox |
| 3.10 | Module **Cổng học viên** (cho học sinh ≥12 tuổi): lịch học + tài liệu lớp + link Google Meet nếu có lớp online | 🤖 | 6h | Học sinh login bằng email/Zalo, thấy lớp của mình |
| 3.11 | Quyết định: app native iOS/Android hay PWA? (khuyến nghị PWA Phase 3, native chỉ khi >500 phụ huynh active) | 🧑 | 1h | Có quyết định ghi vào `DECISIONS.md` |
| 3.12 | Setup PWA: manifest + service worker + install prompt + push notification (FCM) | 🤖 | 4h | Phụ huynh "Add to home screen" trên iOS/Android được |
| 3.13 | Push notification (FCM) cho phụ huynh: hóa đơn mới, điểm danh con, lịch học đổi | 🤖 | 6h | Phụ huynh nhận push <30s sau khi có sự kiện |
| 3.14 | Privacy policy + Terms of Service trang `/privacy` và `/terms` (tiếng Việt, tuân Nghị định 13/2023) | 🤝 | 4h | User cung cấp thông tin trung tâm; AI viết + format đẹp |
| 3.15 | Consent popup khi phụ huynh login lần đầu: đồng ý xử lý dữ liệu trẻ em | 🤖 | 2h | Không bấm consent → không vào app được |
| 3.16 | Demo cho 3–5 phụ huynh thật + thu feedback (qua nhóm Zalo) | 🧑 | 1 tuần | Có ≥10 feedback ghi nhận |
| 3.17 | Fix bug + UX polish dựa trên feedback phụ huynh | 🤖 | 8h | Đóng ≥80% issue feedback |
| 3.18 | Trang FAQ phụ huynh (8–10 câu thường gặp) | 🤝 | 2h | User cung cấp câu hỏi; AI format |

### Deliverables Phase 3

- [ ] Phụ huynh đăng nhập <10s.
- [ ] Trang phụ huynh có đủ học phí + lịch + điểm danh 6 tháng qua.
- [ ] PWA install được trên iOS + Android.
- [ ] Push notification chạy thật.
- [ ] Có privacy policy + consent.

### 🧑 Việc User **phải làm trong Phase 3**

- [ ] Đăng ký Zalo Login App (Task 3.1).
- [ ] Quyết định native vs PWA (Task 3.11).
- [ ] Cung cấp thông tin trung tâm cho privacy policy (Task 3.14).
- [ ] Tổ chức demo + thu feedback với phụ huynh thật (Task 3.16).

---

## Phase 4 — Học vụ nâng cao (5 tuần) 📚 {#phase-4}

### Mục tiêu

Hệ thống thực sự hỗ trợ chất lượng dạy & học — không chỉ "thu tiền". Quick win: AI chấm Writing (RICE=25).

### Task chi tiết

| # | Task | Ai làm | ⏱️ | 🎯 Done khi |
|---|---|---|---|---|
| 4.1 | Quyết định khung chuẩn đánh giá (Cambridge YLE / IELTS bands 0–9 / nội bộ) | 🧑 | 2h | Có file `assessment-framework.md` |
| 4.2 | Schema **Test** + **TestResult** + **SkillScore** (4 kỹ năng L/R/W/S) | 🤖 | 4h | Migration OK; có ERD update |
| 4.3 | UI giáo viên nhập điểm 4 kỹ năng + nhận xét cho từng học viên sau mỗi kỳ test | 🤖 | 8h | Giáo viên nhập điểm 1 lớp 15 học viên trong <5' |
| 4.4 | Sinh báo cáo PDF tháng cho phụ huynh (điểm 4 kỹ năng + nhận xét + biểu đồ tiến độ) + gửi ZNS link | 🤖 | 8h | Cuối tháng tự sinh + gửi 1 link đến Zalo phụ huynh |
| 4.5 | Đăng ký OpenAI hoặc Gemini API key | 🧑 | 30' | Có `OPENAI_API_KEY` hoặc `GEMINI_API_KEY` |
| 4.6 | Tích hợp AI chấm Writing sơ bộ (Gemini Flash) — học viên paste bài → AI feedback theo IELTS band descriptors | 🤖 | 10h | Test 5 bài Writing → AI feedback hợp lý, có band điểm 0–9 |
| 4.7 | Cấu hình prompt + few-shot examples cho AI chấm Writing (User-curated examples) | 🤝 | 4h | Có 10 example sample, AI dùng trong prompt |
| 4.8 | Module **Ngân hàng câu hỏi**: schema + UI quản lý câu hỏi (multiple choice, fill blank, matching) + tag theo skill + difficulty | 🤖 | 12h | Admin import 100 câu, filter theo tag/level |
| 4.9 | Module **Tạo test online** từ ngân hàng câu hỏi — giáo viên chọn 20 câu, set thời gian, share link cho học viên | 🤖 | 10h | Học viên vào link làm test, nộp bài, có điểm tự động |
| 4.10 | Module **Giao/nộp bài tập**: giáo viên giao bài (file PDF + mô tả), học viên upload file, giáo viên comment + chấm điểm | 🤖 | 10h | Flow: giao → nộp → chấm → trả → notification cho phụ huynh |
| 4.11 | Đăng ký Cloudflare R2 cho file storage (rẻ + no egress fee) | 🧑 | 30' | Có `R2_ACCOUNT_ID`, `R2_ACCESS_KEY`, `R2_SECRET` |
| 4.12 | Tích hợp R2 cho upload bài tập + audio Speaking + ảnh học viên | 🤖 | 4h | File upload chạy, URL CDN < 200ms |
| 4.13 | Audio recording Speaking trong browser (Web Audio API) + upload R2 | 🤖 | 6h | Học viên ghi 1' Speaking → file `.webm` upload OK |
| 4.14 | Biểu đồ tiến độ band 6 tháng (line chart Recharts) — cho từng học viên | 🤖 | 4h | Học viên xem chart tăng band từ 5.0 → 6.5 trong 6 tháng |
| 4.15 | Learning path: gợi ý khóa tiếp theo dựa trên band hiện tại + mục tiêu | 🤖 | 6h | Học viên band 5.5 + mục tiêu 6.5 → gợi ý "IELTS 6.5 Intensive" |
| 4.16 | Bài kiểm tra placement test khi onboard học viên mới (10 câu nhanh → suggest lớp phù hợp) | 🤖 | 6h | Lễ tân chạy placement → có suggested classId |
| 4.17 | User review chất lượng AI chấm Writing (so sánh với giáo viên thật trên 20 bài) | 🧑 | 4h | Có báo cáo "AI band khác giáo viên ±0.5 band trên 80% bài" |
| 4.18 | Tích hợp Google Meet API (tự tạo link Meet cho lớp online) | 🤖 | 4h | Tạo class với `online: true` → có Meet link tự động |
| 4.19 | E2E test cho flow tạo test → học viên làm → giáo viên chấm | 🤖 | 4h | Test xanh CI |

### Deliverables Phase 4

- [ ] Báo cáo PDF tháng tự gửi phụ huynh.
- [ ] AI chấm Writing chạy, có ≥80% accuracy.
- [ ] Ngân hàng câu hỏi có ≥100 câu.
- [ ] Giao/nộp bài tập + upload R2 chạy.
- [ ] Placement test cho học viên mới.

### 🧑 Việc User **phải làm trong Phase 4**

- [ ] Chốt assessment framework (Task 4.1).
- [ ] Cung cấp OpenAI/Gemini key + R2 credentials (Task 4.5, 4.11).
- [ ] Cung cấp 10 example bài Writing đã chấm để training prompt (Task 4.7).
- [ ] Audit chất lượng AI chấm Writing (Task 4.17).

---

## Phase 5 — CRM & Marketing (3 tuần) 📈 {#phase-5}

### Mục tiêu

Tăng tỉ lệ chốt lead + retention. Quy trình tuyển sinh từ Facebook → ghi danh trở thành 1 funnel rõ ràng.

### Task chi tiết

| # | Task | Ai làm | ⏱️ | 🎯 Done khi |
|---|---|---|---|---|
| 5.1 | Quyết định pipeline lead chuẩn (Mới → Đã liên hệ → Hẹn test → Đã test → Chốt → Mất) — có thể tùy chỉnh stage | 🧑 | 1h | Có file `lead-pipeline.md` |
| 5.2 | Schema **Lead** + **LeadActivity** (call/meeting/note) + **LeadSource** (Facebook, Zalo, walk-in, referral) | 🤖 | 3h | Migration OK |
| 5.3 | UI Kanban pipeline (drag-drop card giữa stage) — dùng `dnd-kit` | 🤖 | 10h | Sales kéo lead từ "Hẹn test" → "Đã test" mượt |
| 5.4 | Form đăng ký nhúng (`<iframe>` hoặc script tag) cho website + Facebook → tự tạo lead | 🤖 | 6h | Submit form trên web → lead xuất hiện trong CRM trong <5s |
| 5.5 | Tích hợp Facebook Lead Ads API (webhook nhận lead từ FB form) | 🤖 | 6h | Quảng cáo FB → lead tự sync sang CRM (cần FB Page access token) |
| 5.6 | Cung cấp Facebook Page access token (do chủ trung tâm cấp quyền) | 🧑 | 30' | Có `FB_PAGE_ACCESS_TOKEN` |
| 5.7 | Lịch hẹn test đầu vào (placement test) — sync với lịch nhân viên Sales | 🤖 | 4h | Sales tạo hẹn → tự gửi ZNS confirm cho phụ huynh |
| 5.8 | Tỉ lệ chốt (conversion funnel) — chart % chuyển giai đoạn + drop-off | 🤖 | 4h | Dashboard: "Tháng 6: 100 lead → 60 hẹn test → 40 chốt = 40% conversion" |
| 5.9 | Module **Campaign ZNS hàng loạt** theo segment (overdue >30d, sắp hết khóa, không hoạt động 14d) | 🤖 | 8h | Admin chọn segment + template → gửi 100 tin trong 5' với throttle |
| 5.10 | Workflow auto nhắc đóng học phí — lần 1 (đúng hạn), lần 2 (sau 3 ngày), lần 3 (sau 7 ngày escalation) | 🤖 | 6h | Học viên overdue 7 ngày → tự nhận 3 tin Zalo theo lịch |
| 5.11 | Birthday & milestone automation (sinh nhật, kỷ niệm 1 năm học, hoàn thành khóa) | 🤖 | 4h | Sáng ngày sinh nhật học viên → tự nhận ZNS chúc mừng |
| 5.12 | Tone giọng tin nhắn — chủ trung tâm review 10 mẫu campaign trước khi gửi thật | 🧑 | 2h | Có 10 mẫu đã được duyệt nội dung |
| 5.13 | Báo cáo retention + churn (% học viên kết thúc khóa & không tái đăng ký) | 🤖 | 4h | Chart: "Q1 churn rate 18%, Q2 14%" |
| 5.14 | Module Referral (giới thiệu bạn): mã code, thưởng % học phí khi bạn ghi danh | 🤖 | 6h | Phụ huynh share link → bạn dùng code → 2 bên tự cộng thưởng |
| 5.15 | NPS survey gửi ZNS cuối khóa (1 câu hỏi: "0–10 bạn giới thiệu trung tâm cho bạn bè không?") | 🤖 | 3h | Học viên kết thúc khóa → 7 ngày sau nhận ZNS NPS |
| 5.16 | Dashboard NPS theo lớp/giáo viên/tháng | 🤖 | 3h | Có chart promoters/passives/detractors |
| 5.17 | Báo cáo marketing ROI (chi phí ads/lead × conversion = chi phí/học viên mới) | 🤖 | 4h | Dashboard: "FB ads tháng 6: 5M VND, 60 lead, 15 chốt = 333k/học viên" |

### Deliverables Phase 5

- [ ] Pipeline Kanban có data thật từ Facebook/website.
- [ ] Campaign ZNS hàng loạt chạy được.
- [ ] Auto nhắc học phí 3 lần.
- [ ] Dashboard NPS + retention + churn.
- [ ] Module referral hoạt động.

### 🧑 Việc User **phải làm trong Phase 5**

- [ ] Chốt pipeline stages (Task 5.1).
- [ ] Cấp Facebook Page access token (Task 5.6).
- [ ] Review nội dung campaign trước khi gửi hàng loạt (Task 5.12).

---

## Phase 6 — Scale & Multi-branch (4 tuần) 🏢 {#phase-6}

### Mục tiêu

Hỗ trợ chuỗi (1 → nhiều cơ sở), nâng báo cáo BI. Selector cơ sở thực sự hoạt động (mock có UI nhưng không filter data — `app.jsx` Sidebar dòng 78–85).

### Task chi tiết

| # | Task | Ai làm | ⏱️ | 🎯 Done khi |
|---|---|---|---|---|
| 6.1 | Quyết định model multi-branch: shared database (mọi cơ sở chung DB, lọc theo `branchId`) hay multi-tenant (mỗi cơ sở DB riêng)? | 🧑 | 2h | Có file `DECISIONS.md` update |
| 6.2 | Migration schema: thêm `branchId` xuyên suốt Student, Class, Invoice, Payment, Teacher, Audit | 🤖 | 6h | Migration OK; mọi query filter theo `branchId` |
| 6.3 | Row Level Security (RLS) ở Supabase HOẶC enforce ở query layer (Prisma middleware) | 🤖 | 6h | Manager cơ sở A không thấy data cơ sở B |
| 6.4 | Sidebar campus selector thực sự filter data (port từ mock `app.jsx` dòng 78–85) — có option "Tất cả cơ sở" cho super admin | 🤖 | 4h | Chọn "Cơ sở Phùng Tá Chu" → dashboard chỉ show data cơ sở đó |
| 6.5 | Schema **Branch** đầy đủ (name, address, phone, manager, banking info riêng) | 🤖 | 3h | Mỗi branch có thể có TK ngân hàng riêng |
| 6.6 | Role **Branch Manager** — chỉ thấy + edit data cơ sở mình quản lý | 🤖 | 4h | Branch Manager A login → chỉ thấy data A |
| 6.7 | Báo cáo **doanh thu/cơ sở** (port số hard-code từ `views_more.jsx` dòng 17–21) | 🤖 | 4h | Chart bar: doanh thu 6 tháng × 3 cơ sở |
| 6.8 | Báo cáo **P&L đơn giản** (Revenue - Salary - Rent - Utility - Other) | 🤖 | 8h | Mỗi cơ sở có form input chi phí tháng; P&L tính tự động |
| 6.9 | Module **Chi phí vận hành** (Expense): nhập lương giáo viên (giờ × rate), mặt bằng, điện nước, marketing | 🤖 | 6h | Tháng 6: lương 80M, mặt bằng 30M, etc. |
| 6.10 | Tính lương giáo viên theo giờ/buổi dạy (auto từ attendance log) | 🤖 | 6h | Cuối tháng tự tính lương theo số buổi đã dạy × rate |
| 6.11 | Báo cáo BI: retention theo cơ sở, NPS theo cơ sở, top giáo viên theo NPS | 🤖 | 6h | Dashboard có 5–6 chart so sánh cơ sở |
| 6.12 | Quyết định: làm mobile app native (React Native/Expo) không? Chỉ khuyến nghị nếu >500 phụ huynh active | 🧑 | 2h | Có quyết định ghi `DECISIONS.md` |
| 6.13 | (Nếu chọn) POC React Native Expo app cho phụ huynh — reuse Auth + API có sẵn | 🤖 | 1 tuần | App build iOS + Android, demo 5 màn chính |
| 6.14 | Stress test: insert 10,000 student + 50,000 invoice + 200,000 payment vào staging — đo perf | 🤖 | 4h | API list student ≤300ms; report query ≤2s |
| 6.15 | Tối ưu index DB dựa trên slow query log | 🤖 | 4h | P95 query <500ms |
| 6.16 | Cache layer (Redis hoặc Vercel KV) cho dashboard query nặng | 🤝 | 4h | User tạo Vercel KV; AI tích hợp |
| 6.17 | Database backup point-in-time recovery (PITR) 7 ngày + daily snapshot S3 | 🤝 | 3h | User bật Supabase Pro; AI cấu hình script snapshot |

### Deliverables Phase 6

- [ ] Multi-branch isolation hoạt động (Manager A không thấy data B).
- [ ] Báo cáo doanh thu/cơ sở + P&L.
- [ ] Tính lương giáo viên tự động từ attendance.
- [ ] Perf <500ms P95.
- [ ] Backup PITR bật.

### 🧑 Việc User **phải làm trong Phase 6**

- [ ] Quyết định model multi-branch (Task 6.1).
- [ ] Nâng cấp Supabase Pro (Task 6.17).
- [ ] Quyết định có làm native app không (Task 6.12).

---

## Phase 7 — Hoàn thiện vận hành & Go-live (2 tuần) ✅ {#phase-7}

### Mục tiêu

Pen-test, tuân thủ Nghị định 13/2023, migration data thật, đào tạo, go-live chính thức.

### Task chi tiết

| # | Task | Ai làm | ⏱️ | 🎯 Done khi |
|---|---|---|---|---|
| 7.1 | Pen-test cơ bản OWASP Top 10 (SQL injection, XSS, CSRF, auth bypass, IDOR) | 🤖 | 8h | Báo cáo pen-test, fix High/Critical |
| 7.2 | Audit RBAC end-to-end (mọi endpoint kiểm tra quyền) | 🤖 | 6h | Không có endpoint nào leak data |
| 7.3 | Rate limiting + brute force protection (auth endpoints) | 🤖 | 3h | 5 lần login fail → khóa IP 15' |
| 7.4 | 2FA cho admin (Authenticator app hoặc SMS) | 🤖 | 4h | Admin login phải nhập mã 2FA |
| 7.5 | Trang Privacy Policy + Terms (cập nhật cho Nghị định 13/2023 — đặc biệt dữ liệu trẻ em <16) | 🤝 | 3h | User cung cấp thông tin pháp lý; AI viết |
| 7.6 | Hợp đồng DPA (Data Processing Agreement) với Supabase + Vercel + Resend | 🧑 | 1 tuần (xét duyệt) | Có DPA ký với mỗi nhà cung cấp |
| 7.7 | Consent popup cho phụ huynh khi onboard học viên (đồng ý xử lý dữ liệu trẻ em) | 🤖 | 3h | Phụ huynh phải tick consent mới tạo được học viên |
| 7.8 | API export data (GDPR-style): phụ huynh tải toàn bộ data con mình về JSON | 🤖 | 4h | Endpoint `/api/me/export` trả file JSON đầy đủ |
| 7.9 | API delete account (right to be forgotten): xóa hoặc anonymize | 🤖 | 4h | Phụ huynh request xóa → data anonymize trong 30 ngày |
| 7.10 | Audit log immutable (append-only, không sửa/xóa được) | 🤖 | 3h | Try sửa AuditLog → DB reject |
| 7.11 | Backup tự động: Supabase PITR 7 ngày + daily snapshot S3 (30 ngày retention) | 🤝 | 2h | User cấu hình; AI viết script |
| 7.12 | Test restore backup thành công 1 lần trên staging | 🤖 | 2h | Restore staging từ snapshot, verify data đúng |
| 7.13 | Disaster recovery playbook (Notion 1 trang: "Nếu Supabase down, làm gì?") | 🤖 | 3h | Có file `runbook.md` |
| 7.14 | Disaster recovery drill (User thực hiện theo runbook) | 🧑 | 2h | Drill xong, ghi nhận thời gian recover |
| 7.15 | Migration data Excel thật → DB hiện trường (final, không phải seed test) | 🤝 | 1 ngày | Tất cả học viên + lịch sử thanh toán đã trên DB |
| 7.16 | Đối chiếu data migration với Excel gốc — 3 lần audit | 🧑 | 4h | Có biên bản đối chiếu, ký bởi kế toán |
| 7.17 | Đào tạo Admin/Kế toán: 1 buổi 90' (slide + demo + Q&A) | 🧑 | 1.5h | Quay video lưu lại |
| 7.18 | Đào tạo Giáo viên: 1 buổi 45' (focus điểm danh + nhập điểm) | 🧑 | 45' | Video lưu lại |
| 7.19 | Video 5' cho Phụ huynh (cách dùng app) — đăng Zalo OA | 🧑 | 1h | Video upload Zalo + YouTube |
| 7.20 | User manual tiếng Việt (Notion/PDF, 8–12 trang) | 🤖 | 6h | Có file PDF download được từ app |
| 7.21 | Setup uptime monitoring (Better Stack / UptimeRobot) — alert Telegram/Zalo | 🤝 | 1h | User tạo account; AI cấu hình check 1' |
| 7.22 | Status page public (`status.engonow.vn`) | 🤖 | 2h | Hiển thị uptime 30 ngày |
| 7.23 | Smoke test go-live: chạy 20 flow critical trên production trước khi cutover | 🤖 | 4h | Checklist 20 case, tick xanh hết |
| 7.24 | Go-live (cutover): tắt Excel cũ, chuyển 100% sang hệ thống mới | 🧑 | 1 ngày | Trung tâm dùng 100% hệ thống mới |
| 7.25 | Hypercare 2 tuần sau go-live (hotline Zalo + dev on-call) | 🧑 + 🤖 | 2 tuần | Đóng ≥95% issue trong 24h |

### Deliverables Phase 7

- [ ] Pen-test xong, không có High/Critical.
- [ ] Có DPA với mọi nhà cung cấp.
- [ ] Backup + restore drill thành công.
- [ ] Data thật migrated, audit 3 lần.
- [ ] 3 buổi training xong, có video.
- [ ] Go-live + hypercare 2 tuần.

### 🧑 Việc User **phải làm trong Phase 7**

- [ ] Ký DPA với Supabase/Vercel/Resend (Task 7.6).
- [ ] Audit migration data (Task 7.16).
- [ ] Tổ chức 3 buổi training (Task 7.17–7.19).
- [ ] Quyết định ngày go-live (Task 7.24).
- [ ] Trực hypercare 2 tuần (Task 7.25).

---

## Checklist tổng hợp việc User tự làm xuyên dự án {#checklist-user}

### 📋 A. Tài khoản dịch vụ cần đăng ký

| Dịch vụ | Link | Phase | Thời gian xét duyệt | Chi phí ước lượng |
|---|---|---|---|---|
| [ ] Domain `.vn` hoặc `.com` | matbao.net / namecheap.com | 0 | 1h | ~750k/năm (.vn), ~250k/năm (.com) |
| [ ] GitHub organization | github.com | 0 | tức thì | Free / $4/user |
| [ ] Vercel account (Hobby → Pro) | vercel.com | 0 | tức thì | Free → $20/tháng |
| [ ] Supabase project | supabase.com | 0 | 10' | Free → $25/tháng |
| [ ] Google Cloud OAuth | console.cloud.google.com | 0 | 30' | Free |
| [ ] Sentry | sentry.io | 0 | 10' | Free → $26/tháng |
| [ ] **Zalo OA verified** (cần giấy phép KD) | oa.zalo.me | 2 | **5–7 ngày** | ~350k/lần đăng ký |
| [ ] Đối tác ZNS (VMG/FPT/Stringee) | vmg.vn / stringee.com | 2 | 2–3 ngày | ~500k–2M/tháng |
| [ ] **ZNS template** (5–10 mẫu) | qua đối tác ZNS | 2 | **3–5 ngày/template** | ~250–800đ/tin |
| [ ] **Casso** hoặc **Sepay** | casso.vn / sepay.vn | 2 | 1–2 ngày verify | ~250–500k/tháng |
| [ ] Resend / SendGrid | resend.com | 2 | 10' (xác thực domain 1 ngày) | Free 3k email/tháng → $20/tháng |
| [ ] SMS Brandname (Viettel/VNPT) | viettel.com.vn | 2 (tùy chọn) | **7–14 ngày** | ~600–900đ/tin + 500k/tháng brand |
| [ ] **VNPAY merchant** (tùy chọn) | vnpayment.vn | 2 (nếu cần) | **7–14 ngày**, ký hợp đồng | Phí ~1.5–2%/giao dịch |
| [ ] **MoMo merchant** (tùy chọn) | business.momo.vn | 2 (nếu cần) | 7–14 ngày | Phí ~1.5–2% |
| [ ] **Hóa đơn điện tử** (Misa/VNPT/Viettel) — bắt buộc nếu có MST | misa.vn | 2 hoặc 7 | 3–7 ngày | ~30k–100k/100 hóa đơn |
| [ ] Cloudflare R2 (file storage) | cloudflare.com | 4 | 10' | ~$0.015/GB/tháng, free egress |
| [ ] **OpenAI / Gemini API** | platform.openai.com / aistudio.google.com | 4 | 10' | ~$0.30/1M tokens (Gemini Flash) |
| [ ] **Facebook Page** + Lead Ads | business.facebook.com | 5 | 1 ngày | Free |
| [ ] **Mã số thuế** trung tâm (cho hóa đơn điện tử) | Cục thuế | 7 | đã có | đã có |

### 📋 B. Quyết định kinh doanh cần chốt

- [ ] **Pricing plan** cho từng lớp (Phase 0)
- [ ] **Brand identity**: logo SVG, brand color, tagline, tone giọng (Phase 1)
- [ ] **Tone tin nhắn ZNS** gửi phụ huynh (formal/friendly) (Phase 2)
- [ ] **Quy trình thu học phí hiện tại** (theo khóa, theo tháng, hỗn hợp?) (Phase 1)
- [ ] **Có dùng hóa đơn điện tử không?** MST trung tâm? (Phase 2/7)
- [ ] **Multi-branch hay 1 branch?** Có dùng chung tài chính? (Phase 6)
- [ ] **Có cần mobile app native không?** (PWA Phase 3 đủ chưa) (Phase 6)
- [ ] **Ngân hàng chính** nhận học phí (quyết định Casso hỗ trợ không) (Phase 2)
- [ ] **Assessment framework** (Cambridge YLE / IELTS / nội bộ) (Phase 4)
- [ ] **Pipeline lead stages** (Phase 5)
- [ ] **Multi-branch model**: shared DB hay multi-tenant (Phase 6)
- [ ] **Ngày go-live chính thức** (Phase 7)

### 📋 C. Việc trao đổi với chủ trung tâm

- [ ] **Buổi discovery 90'** — mang 15 câu hỏi ở mục 4.4 plan.md (Phase 1)
- [ ] Demo cuối Phase 1 (sau pilot 2 tuần)
- [ ] **Training Admin/Kế toán 90'** (Phase 7)
- [ ] **Training Giáo viên 45'** (Phase 7)
- [ ] **Quay video phụ huynh 5'** (Phase 7)
- [ ] **Họp review hàng tuần** (xuyên dự án)
- [ ] **Cung cấp file Excel data** + audit data sạch (Phase 1)
- [ ] **Review nội dung ZNS template** trước khi submit Zalo (Phase 2)
- [ ] **Review nội dung campaign** trước khi gửi hàng loạt (Phase 5)
- [ ] **Audit data migration** 3 lần với kế toán (Phase 7)
- [ ] **Ký SOW** từng phase

### 📋 D. Việc kỹ thuật User tự làm

- [ ] **Cấu hình DNS** trỏ về Vercel (Phase 0)
- [ ] **Xác thực SSL** trên Vercel (auto, nhưng verify)
- [ ] **Cung cấp Google OAuth Client ID/Secret** (Phase 0)
- [ ] **Cung cấp DATABASE_URL** vào Vercel env vars (Phase 0)
- [ ] **Cung cấp Zalo OA ID + access token + template ID** (Phase 2)
- [ ] **Cung cấp Casso/Sepay webhook secret** (Phase 2)
- [ ] **Cung cấp Resend API key + domain verified** (Phase 2)
- [ ] **Cung cấp Cloudflare R2 credentials** (Phase 4)
- [ ] **Cung cấp OpenAI/Gemini key** (Phase 4)
- [ ] **Cung cấp Facebook Page access token** (Phase 5)
- [ ] **Tạo tài khoản admin đầu tiên** (Phase 0)
- [ ] **Backup data thật** trước go-live (Phase 7)
- [ ] **Disaster recovery drill** (Phase 7)
- [ ] **Code review + phê duyệt PR** (xuyên dự án)

### 📋 E. Pháp lý

- [ ] Hợp đồng với đối tác ZNS chính thức (Phase 2)
- [ ] Hợp đồng cổng thanh toán (nếu dùng VNPAY/MoMo) (Phase 2)
- [ ] **DPA với Supabase + Vercel + Resend** (Phase 7)
- [ ] Privacy Policy + ToS đăng web (Phase 3)
- [ ] Consent xử lý dữ liệu trẻ em (Phase 3/7)
- [ ] Đăng ký xử lý dữ liệu cá nhân theo Nghị định 13/2023 (Phase 7)

---

## Bộ prompt mẫu cho AI Agent {#prompts}

> Copy-paste vào Cursor agent. Mỗi prompt được viết để chạy độc lập, có context đầy đủ về codebase tại `D:\SAAS`.

### Prompt 1 — Scaffold Phase 0

```
Scaffold dự án Next.js 15 + TypeScript + Tailwind v4 + shadcn/ui + Prisma + Auth.js v5 trong folder D:\SAAS\engonow-app/.

Yêu cầu:
- Dùng App Router (src/app, src/components, src/lib, src/server).
- Package manager: pnpm.
- Setup ESLint + Prettier + Husky + lint-staged + commitlint conventional commits.
- Setup vitest (unit) và Playwright (e2e).
- Setup GitHub Actions CI chạy: lint + typecheck + vitest + prisma migrate check.
- Tạo .env.example với các biến: DATABASE_URL, DIRECT_URL, NEXTAUTH_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET.
- Tạo README.md hướng dẫn dev local (clone → pnpm install → pnpm db:setup → pnpm dev) trong tối đa 15 phút.
- Trang chủ "/" tạm thời chỉ hiện logo + tagline EngoNow.

Sau khi xong, chạy pnpm dev và confirm localhost:3000 mở được.
```

### Prompt 2 — Port Prisma schema từ data.js

```
Đọc D:\SAAS\data.js và D:\SAAS\store.jsx, tạo Prisma schema hoàn chỉnh tại engonow-app/prisma/schema.prisma.

Models cần có:
- Center (multi-tenant root, future-proof)
- Branch (cơ sở: name, address, phone, managerId, bankName, bankAcct, bankHolder)
- User (id UUID, email unique, hashedPassword, role enum, branchId, name, phone, avatarUrl, emailVerified, createdAt, deletedAt)
- Role enum: ADMIN, MANAGER, ACADEMIC, SALES, TEACHER, RECEPTIONIST, PARENT, STUDENT
- Student (id UUID, name, dob, gender, school, address, phone, photoUrl, note, branchId, deletedAt + soft delete)
- Guardian (id, name, phone, relation enum [MOTHER, FATHER, GUARDIAN, SELF], email)
- StudentGuardian (n-n student ↔ guardian, isPrimary boolean)
- Teacher (id, userId FK, fullName, cccd, certifications JSON, photoUrl, hourlyRate, contractUrl)
- Class (id, name, code, program, fee, cycle enum [COURSE, MONTH], maxStudents, status enum [DRAFT, ACTIVE, CLOSED], branchId, teacherId, room, zaloGroup, color, deletedAt)
- ClassSchedule (classId, dayOfWeek 0-6, startTime, endTime) - thay cho days[] string
- Enrollment (classId, studentId, enrolledAt, completedAt, status)
- ClassSession (id, classId, sessionDate, startTime, endTime, status, googleMeetUrl)
- Attendance (sessionId, studentId, status enum [PRESENT, ABSENT, LATE, EXCUSED], note, markedBy, markedAt)
- Invoice (id, code unique (INV-xxxx), studentId, classId, totalAmount, paidAmount, status enum [DRAFT, ISSUED, PARTIAL, PAID, OVERDUE, VOID], dueDate, issuedAt, cycle, branchId, deletedAt)
- InvoiceItem (invoiceId, description, quantity, unitPrice, amount, discountPercent, discountAmount)
- Payment (id, invoiceId, amount, method enum [CASH, BANK_TRANSFER, ZALO_PAY, VNPAY, MOMO], note, paidAt, recordedBy, bankTxId)
- BankTransaction (id, externalId, bankName, accountNo, amount, description, fromAccount, transactionAt, matchedInvoiceId, status enum [PENDING, MATCHED, DISMISSED])
- ZnsLog (id, templateId, recipientPhone, params JSON, providerMessageId, status, cost, sentAt, errorMessage)
- AuditLog (id, userId, action, entityType, entityId, diffBefore JSON, diffAfter JSON, ip, userAgent, createdAt)

Yêu cầu:
- Mọi primary key dùng UUID v4 (@default(uuid())).
- Soft delete (deletedAt) cho Student, Class, Invoice, Teacher, User.
- Multi-branch ready: branchId trên Student, Class, Invoice, Teacher.
- Index: (studentId), (classId), (invoiceId), (branchId, status), (status, dueDate), (sessionDate).
- Relation đúng: 1 Student có nhiều Guardian qua StudentGuardian; 1 Invoice có nhiều InvoiceItem; 1 Invoice có nhiều Payment.
- Sinh ERD bằng prisma-erd-generator vào docs/erd.svg.

Sau khi tạo, chạy:
1. pnpm prisma format
2. pnpm prisma migrate dev --name init
3. pnpm prisma generate
4. Confirm migration thành công, ERD tồn tại tại docs/erd.svg.
```

### Prompt 3 — Seed data từ mock

```
Viết seed script engonow-app/prisma/seed.ts đổ data từ D:\SAAS\data.js và D:\SAAS\store.jsx vào DB:

1. 1 Center "EngoNow Academy" + 3 Branch ("Phùng Tá Chu", "Đường số 5", "Hồ Văn Long")
2. 5 Teacher (Mr. David Nguyen, Ms. Linh Tran, Mr. Khoa Le, Ms. Hannah Vo, Mr. Felix Pham) + tạo user account tương ứng (password "demo123" hash bcrypt)
3. 5 Class đúng như data.js classes[]
4. 16 Student đúng như data.js students[] (giữ nguyên tên, SĐT, phone, balance, due, invoice code)
5. Guardian cho mỗi student (parse từ chuỗi guardian, vd "Mrs. Hồng (mother)" → Guardian{name:"Mrs. Hồng", relation:MOTHER})
6. Invoice tương ứng (INV-2041 đến INV-2056) với status đúng (paid/due/overdue)
7. Payment history từ student.history[]
8. 4 BankTransaction pending từ store.jsx pending[] (status: PENDING)
9. 1 User admin "owner@engonow.vn" / "ChangeMe123!" với role ADMIN

Yêu cầu:
- Idempotent: chạy lại không bị duplicate (dùng upsert).
- Script `pnpm db:seed` chạy được.
- Sau khi chạy, SELECT COUNT(*) FROM students = 16, classes = 5, invoices = 16.
```

### Prompt 4 — Port UI mock sang Next.js

```
Port toàn bộ UI mock từ D:\SAAS\*.jsx sang Next.js components tại engonow-app/src/components/ và engonow-app/src/app/.

Mapping (mock → Next.js route):
- views_main.jsx Dashboard → src/app/(admin)/dashboard/page.tsx
- views_more.jsx Classes view → src/app/(admin)/classes/page.tsx
- views_more.jsx Reports → src/app/(admin)/reports/page.tsx
- views_detail.jsx StudentDetail → src/app/(admin)/students/[id]/page.tsx
- views_detail.jsx Collections → src/app/(admin)/collections/page.tsx
- views_schedule.jsx WeeklyTimetable → src/app/(admin)/schedule/page.tsx
- views_mobile.jsx ParentApp → src/app/(parent)/page.tsx
- views_admin_extra.jsx Reconciliation → src/app/(admin)/reconciliation/page.tsx
- modals.jsx → src/components/modals/* (mỗi modal thành 1 file)
- app.css → port design tokens sang tailwind.config.ts + globals.css

Yêu cầu:
- Mọi data lấy từ DB qua Server Components (await prisma.student.findMany()), không hardcode.
- Layout: src/app/(admin)/layout.tsx có Sidebar + Topbar (port từ app.jsx).
- Component shadcn/ui: Button, Card, Dialog, Table, Tabs, Select, Input — KHÔNG dùng inline style như mock.
- Icons: dùng lucide-react thay icons.js (mapping: Icons.Students → User2, Icons.Invoice → FileText, etc.)
- Vẫn giữ tiếng Việt UI như mock.
- KHÔNG copy code mock 1-1 — refactor sạch theo convention Next.js 15.

Sau khi xong, mở localhost:3000/dashboard phải thấy giao diện giống mock với data thật từ DB.
```

### Prompt 5 — Auth.js v5 + RBAC middleware

```
Implement Auth.js v5 cho engonow-app/:

1. Providers:
   - Credentials (email + password, bcrypt verify)
   - Google OAuth (dùng GOOGLE_CLIENT_ID/SECRET từ env)
2. Session strategy: database (lưu trong Prisma SessionStore).
3. Custom callback session: thêm user.role, user.branchId vào session.user.
4. Middleware src/middleware.ts:
   - / → public
   - /admin/* → cần role ADMIN, MANAGER, hoặc tương đương
   - /teacher/* → cần role TEACHER
   - /parent → cần role PARENT
   - /api/admin/* → cần role admin (return 403 nếu không)
5. Hàm `can(user, permission)` ở src/lib/permissions.ts dựa trên ma trận RBAC:
   - permissions: 'student:read', 'student:write', 'invoice:read', 'invoice:write', 'payment:write', 'settings:write', ...
   - Role matrix: ADMIN có tất cả; MANAGER có read+write trừ settings; TEACHER chỉ read student của lớp mình; PARENT chỉ read student là con mình; ...
6. UI: trang /login với form email/password + nút "Đăng nhập với Google".
7. Logout từ topbar.

Yêu cầu:
- Password hash bcrypt cost 10.
- Session expiry 7 ngày, sliding window.
- CSRF protection bật.
- Rate limit 5 fail/15' cho /api/auth/credentials.

Test: 
- Login owner@engonow.vn / ChangeMe123! → vào /admin/dashboard OK.
- Login teacher → vào /admin/billing → 403.
- Login Google lần đầu → tạo user mới với role PARENT default.
```

### Prompt 6 — Bulk import Excel

```
Implement bulk import học viên từ Excel (.xlsx) tại engonow-app/src/app/(admin)/import/page.tsx.

Yêu cầu:
1. UI upload .xlsx (drag-drop, max 5MB).
2. Parse bằng sheetjs (xlsx package).
3. Map cột: Họ tên / Lớp / SĐT phụ huynh / Tên phụ huynh / Quan hệ / Ngày bắt đầu / Học phí / Số đã đóng / Ghi chú.
4. Validation:
   - Tên không rỗng
   - SĐT đúng format VN (^0\d{9}$)
   - Lớp phải tồn tại trong DB (match theo tên class)
   - Số tiền là số dương
5. Preview bảng với highlight ô lỗi (đỏ) trước khi import.
6. Nút "Import" disabled khi còn ≥1 lỗi.
7. Sau khi import: hiển thị summary "Đã thêm 16 học viên, 16 hóa đơn, 12 payment history".
8. Rollback nếu insert giữa chừng fail (dùng transaction Prisma).
9. Audit log: ghi lại ai import file gì, bao nhiêu row.

Cung cấp template Excel mẫu engonow-app/public/templates/import-students.xlsx cho user download (chứa 3 row example).
```

### Prompt 7 — Zalo ZNS integration

```
Tích hợp Zalo ZNS vào engonow-app/. Lib chính: tự viết hoặc dùng @meta-mvc/zalo-sdk.

1. ENV cần: ZALO_OA_ID, ZALO_ACCESS_TOKEN, ZALO_REFRESH_TOKEN, ZNS_TEMPLATE_REMIND, ZNS_TEMPLATE_PAID, ZNS_TEMPLATE_OTP, ZNS_TEMPLATE_SCHEDULE.

2. src/server/zns.ts:
   - sendZns(templateId, recipientPhone, params: Record<string, string>): Promise<{success, messageId, cost}>
   - Tự refresh access token khi expired (Zalo token có 1h, dùng refresh token).
   - Retry 3 lần với exponential backoff (1s, 3s, 10s).
   - Log mọi attempt vào bảng ZnsLog.
   - Fallback: nếu fail sau 3 lần và có SMS provider config → gửi SMS.

3. Trong module Collections (port từ views_detail.jsx dòng 143–295), thay window.toast() bằng:
   ```ts
   await sendZns(ZNS_TEMPLATE_REMIND, student.guardian.phone, {
     ten_phu_huynh: student.guardian.name,
     ten_hoc_sinh: student.name,
     so_tien: formatVnd(invoice.balance),
     ma_hoa_don: invoice.code,
     han_dong: formatDate(invoice.dueDate),
   });
   ```

4. UI Collections: nút "Send reminders" hiển thị progress (Sending 1/8, 2/8...), kết thúc hiển thị "✅ Gửi thành công 7/8, lỗi 1" với link xem chi tiết ZnsLog.

5. Trang /admin/zns-logs:
   - Bảng list ZnsLog với filter (template, status, date range).
   - Cột: thời gian, template, người nhận, params, status, cost.
   - Tổng chi phí tháng hiện tại.

Yêu cầu:
- KHÔNG hardcode ZALO_ACCESS_TOKEN trong code.
- Webhook nhận callback từ Zalo (delivery status: sent/delivered/failed) tại /api/webhooks/zalo.
```

### Prompt 8 — Webhook Casso đối soát thanh toán

```
Implement webhook handler Casso để auto-reconcile thanh toán tại engonow-app/src/app/api/webhooks/casso/route.ts.

1. Casso gửi POST với body:
   ```json
   {
     "error": 0,
     "data": [{
       "id": 12345,
       "tid": "FT12345",
       "description": "INV-2041 NGUYEN MINH ANH",
       "amount": 6800000,
       "cusum_balance": 100000000,
       "when": "2026-06-01 10:30:00",
       "bank_sub_acc_id": "0123456789",
       "subAccId": null,
       "bankName": "Vietcombank"
     }]
   }
   ```

2. Verify signature (CASSO_WEBHOOK_SECRET trong header Authorization: Apikey xxx).

3. Với mỗi transaction:
   a. Lưu vào bảng BankTransaction (status: PENDING).
   b. Regex match "INV-\d+" trong description → tìm Invoice theo code.
   c. Nếu match được + amount === invoice.balance:
      - Gọi service createPayment({ invoiceId, amount, method: BANK_TRANSFER, bankTxId: tx.id })
      - Update BankTransaction.status = MATCHED, matchedInvoiceId.
      - Gửi ZNS "Đã ghi nhận" cho guardian.
   d. Nếu match được code nhưng amount mismatch → status: PENDING + flag review (UI hiện cờ vàng).
   e. Nếu không match được code → status: PENDING (UI list để lễ tân match thủ công).

4. Idempotent: trùng tx.id → bỏ qua.

5. UI /admin/reconciliation (port từ views_admin_extra.jsx):
   - Tab "Auto matched" (matched từ webhook)
   - Tab "Cần match thủ công" (pending)
   - Modal "Match thủ công": search học viên/invoice, click match → call API.
   - Nút "Bỏ qua" (DISMISSED).

6. Cron 1h/lần fallback: fetch Casso API list giao dịch 24h gần nhất, đối chiếu với BankTransaction đã có → catch nếu webhook miss.

Test với 4 transaction mock từ store.jsx pending[] để verify logic match.
```

### Prompt 9 — VietQR động

```
Thay QR giả ở D:\SAAS\views_mobile.jsx dòng 5–22 bằng VietQR động thật.

1. Tạo component src/components/vietqr.tsx:
   ```tsx
   <VietQR 
     bank={settings.bankCode}  // VCB, MBB, TCB, ...
     account={settings.bankAcct} 
     amount={invoice.balance} 
     content={invoice.code} 
     holder={settings.bankHolder} 
   />
   ```
   Render: `<img src="https://img.vietqr.io/image/{bank}-{account}-compact2.jpg?amount={amount}&addInfo={content}&accountName={holder}" />`

2. Trang phụ huynh /parent/invoices/[id]:
   - Hiển thị QR full screen
   - Số tiền + nội dung CK to rõ
   - Nút "Tôi đã chuyển khoản" → tạo BankTransaction status=PENDING (gắn flag manual_claim) để lễ tân review
   - Auto-poll 10s/lần check status invoice (đã PAID chưa) → nếu paid: confirmation animation + redirect.

3. Cập nhật bảng `settings`: thêm field `bankCode` enum (VCB, MBB, TCB, VPB, OCB, TPB, ACB, BIDV, VTB).

Test bằng cách quét QR sample (amount: 1000, content: INV-TEST) bằng app ngân hàng thật → app phải tự ra số tiền + nội dung.
```

### Prompt 10 — Cron job hóa đơn định kỳ

```
Implement cron job sinh hóa đơn tháng tại engonow-app/src/server/cron/generateMonthlyInvoices.ts.

Logic:
1. Chạy 00:00 ngày 1 hàng tháng (dùng Vercel Cron hoặc node-cron + pm2).
2. Query mọi Class có cycle=MONTH và status=ACTIVE.
3. Với mỗi enrollment active trong class đó:
   - Tạo Invoice mới: code = INV-{nextSeq}, totalAmount = class.fee, dueDate = ngày 10 tháng này, status=ISSUED.
   - Tạo 1 InvoiceItem default = học phí lớp.
   - Apply sibling discount nếu có (logic: nếu student có sibling đang học → giảm 10%).
   - Gửi ZNS template REMIND (template nhắc đóng học phí mới) cho guardian.
   - Gửi email PDF qua Resend.
4. Idempotent: kiểm tra đã có Invoice cho (studentId, classId, month) chưa → skip nếu có.
5. Audit log: ghi action "AUTO_GENERATE_INVOICE" với count.

Vercel cron config tại vercel.json:
```json
{ "crons": [{ "path": "/api/cron/generate-monthly-invoices", "schedule": "0 0 1 * *" }] }
```

Endpoint /api/cron/generate-monthly-invoices verify header `Authorization: Bearer ${CRON_SECRET}` để chỉ Vercel gọi được.

Test bằng cách trigger manual: POST /api/cron/generate-monthly-invoices với header → check DB thấy đúng số invoice mới được tạo.
```

### Prompt 11 — Module Attendance tap-to-mark

```
Implement module Attendance cho giáo viên tại engonow-app/src/app/(teacher)/attendance/[sessionId]/page.tsx.

UX (yêu cầu <30s cho lớp 15 học viên):
1. Mở URL → list học viên với avatar to + tên.
2. Mỗi học viên có 4 nút lớn: ✅ Present, ❌ Absent, ⏰ Late, 📝 Excused.
3. Bulk action: "Đánh tất cả Present" (default).
4. Tap nút → optimistic update + animation; lưu DB qua server action.
5. Bottom: "Hoàn tất" button → confirm và disable form.
6. Hiển thị progress: "12/15 đã điểm danh".
7. Mobile-first: hoạt động tốt trên điện thoại 5".

Backend:
- Server action markAttendance(sessionId, studentId, status, note?).
- Permission: chỉ teacher của class này (hoặc admin) được mark.
- Sau khi mark "Absent" cho 1 học viên → gửi ZNS thông báo phụ huynh (template SCHEDULE_ABSENT).
- Audit log mỗi mark.

Test E2E Playwright: login teacher → mở session → mark 15 học viên trong <30s.
```

### Prompt 12 — AI chấm Writing với Gemini

```
Tích hợp AI chấm Writing sơ bộ bằng Gemini Flash.

1. ENV: GEMINI_API_KEY.

2. src/server/ai/gradeWriting.ts:
   ```ts
   async function gradeWriting(input: { 
     essay: string; 
     prompt: string; 
     targetBand?: number;
   }): Promise<{
     band: number;  // 0-9
     scores: { taskAchievement: number; coherence: number; lexicalResource: number; grammaticalRange: number; };
     feedback: { strengths: string[]; weaknesses: string[]; suggestions: string[]; };
     correctedEssay: string;  // version có gạch dưới + sửa
   }>
   ```

3. Prompt template với 10 few-shot examples (User cung cấp 10 bài đã chấm).

4. UI /student/writing/[id]:
   - Textarea paste bài viết.
   - Chọn task (Task 1 hay Task 2) + topic.
   - Nút "Chấm bài" → loading 5–10s → hiển thị 4 chỉ số IELTS + band + feedback + bài sửa.
   - Lưu kết quả vào bảng WritingSubmission cho lưu lịch sử + so sánh tiến độ.

5. Rate limit: 10 lần/ngày/học viên (giảm chi phí API).

6. Tracking chi phí: log tokens used per request, dashboard /admin/ai-usage.

Test: paste 1 bài Writing Task 2 IELTS 6.0 → AI phải đánh giá đúng band 5.5–6.5.
```

### Prompt 13 — E2E test Playwright

```
Viết E2E test Playwright cho 5 flow critical tại engonow-app/e2e/:

1. e2e/auth.spec.ts: login email/password → redirect /admin/dashboard.
2. e2e/student-crud.spec.ts: thêm 1 student → xem detail → sửa SĐT → xóa (soft delete) → restore.
3. e2e/invoice-flow.spec.ts: tạo invoice → record cash payment → invoice status=PAID.
4. e2e/attendance.spec.ts: login teacher → mở session → mark 15 students → confirm DB.
5. e2e/parent-portal.spec.ts: login phụ huynh Zalo OAuth (mock) → xem invoice con → tap QR.

Yêu cầu:
- Setup: trước mỗi test reset DB về seed state.
- Page Object pattern (src/e2e/pages/*.ts).
- Run trên CI ở browser chromium + webkit.
- Screenshot khi fail.
- pnpm test:e2e xanh trên GitHub Actions.
```

### Prompt 14 — Setup Sentry + structured logging

```
Tích hợp Sentry + pino structured logging vào engonow-app/.

1. Sentry:
   - Install @sentry/nextjs.
   - Config Sentry cho client + server + edge runtime.
   - Source map upload trong build CI.
   - Tag: branchId, userId vào mỗi event.
   - Sample rate: 100% error, 10% transaction.
   - Ignore noise (404, abort fetch).

2. Pino structured logging:
   - src/lib/logger.ts với pino-pretty cho dev, pino JSON cho prod.
   - Mọi server action + API route log: { level, msg, userId, branchId, traceId, durationMs }.
   - Mọi error log lên Sentry tự động.

3. Request ID middleware: gán traceId vào header X-Request-Id để correlate logs ↔ Sentry.

4. Custom Sentry breadcrumbs cho mọi mutation Prisma.

Test:
- Throw Error trong API route → check Sentry dashboard có event trong <30s.
- Log info → check Vercel log có JSON đầy đủ context.
```

### Prompt 15 — GitHub Actions CI

```
Setup GitHub Actions CI tại engonow-app/.github/workflows/ci.yml.

Workflow:
1. on: pull_request + push to main.
2. Jobs (chạy song song):
   - lint: pnpm lint + pnpm prettier --check
   - typecheck: pnpm tsc --noEmit
   - test: pnpm vitest run --coverage
   - migrate-check: pnpm prisma migrate diff --from-schema-datamodel ... (chặn drift)
   - e2e: pnpm test:e2e (chỉ trên PR vào main)
   - build: pnpm build
3. Cache pnpm store + .next/cache.
4. Postgres service container cho test + e2e.
5. Required status check trên branch protection main.

Setup branch protection:
- main không được push trực tiếp.
- PR cần ≥1 approval.
- CI phải xanh.
```

### Prompt 16 — Multi-branch RLS

```
Implement multi-branch isolation cho engonow-app/.

1. Migration: thêm branchId vào mọi bảng cần isolation (Student, Class, Invoice, Payment, Attendance, AuditLog).

2. Prisma middleware src/server/db.ts:
   ```ts
   prisma.$use(async (params, next) => {
     const user = await getCurrentUser();
     if (user.role !== 'ADMIN' && params.model in BRANCH_SCOPED_MODELS) {
       params.args.where = { ...params.args.where, branchId: user.branchId };
     }
     return next(params);
   });
   ```

3. Server action helpers: tự inject branchId khi create.

4. Sidebar campus selector (port từ app.jsx dòng 78–85):
   - ADMIN: dropdown chọn branch (gồm "Tất cả").
   - MANAGER: lock vào branch của mình.
   - Selection lưu trong cookie + reflect URL param ?branch=xxx.

5. Test: tạo 2 user Manager ở 2 branch khác nhau → cùng query /api/students → mỗi user chỉ thấy data branch mình.

6. Audit: log mọi cross-branch access attempt (Admin xem branch khác).
```

### Prompt 17 — Báo cáo PDF tháng cho phụ huynh

```
Implement sinh báo cáo PDF tháng cho phụ huynh tại engonow-app/src/server/reports/monthlyReport.ts.

Nội dung báo cáo:
1. Header: logo trung tâm + tên học viên + lớp + tháng.
2. Attendance: bảng buổi học trong tháng + tỉ lệ có/vắng.
3. Test scores 4 kỹ năng (nếu có) + biểu đồ tiến độ band 6 tháng.
4. Teacher comment.
5. Bài tập đã giao + đã nộp.
6. Học phí: hóa đơn tháng + status.
7. Footer: contact info trung tâm.

Tech:
- Dùng @react-pdf/renderer hoặc Playwright print.
- Layout PDF responsive A4.
- Brand color từ tailwind config.

Cron job ngày 28 hàng tháng:
1. Loop mọi student active.
2. Sinh PDF + upload R2.
3. Lấy URL → gửi ZNS template MONTHLY_REPORT cho guardian với link.
4. Lưu MonthlyReport(studentId, month, pdfUrl, sentAt) trong DB.

Idempotent: skip nếu đã có report cho (studentId, year-month).

Test: chạy manual với 1 student → verify PDF đẹp + đầy đủ data + gửi ZNS thành công.
```

### Prompt 18 — Refactor code mock sang TypeScript strict

```
Refactor một module cụ thể từ mock D:\SAAS sang TypeScript strict trong engonow-app/.

Yêu cầu chung:
- Xóa mọi `any` (dùng zod schema infer hoặc type generic).
- Tách presentation (component) khỏi business logic (service/hook).
- Server action thay cho fetch API call client-side.
- Zod validation cho mọi user input.
- Error boundary cho UI.
- Loading state với Suspense.

Khi user gọi prompt này, chỉ định module cụ thể (vd: "Refactor Collections module từ views_detail.jsx dòng 143–295") để agent tập trung.
```

### Prompt 19 — Migration data Excel thật → DB

```
Viết script migration data thật từ Excel sang DB tại engonow-app/scripts/migrate-real-data.ts.

Input: file engonow-app/data-imports/real-data.xlsx (user cung cấp, KHÔNG commit).

Sheet:
- Students (Họ tên, Ngày sinh, Lớp, SĐT, Phụ huynh, Quan hệ, Địa chỉ, ...)
- Classes (Tên lớp, Mã, Giáo viên, Lịch, Học phí, ...)
- Teachers (Tên, CCCD, Email, SĐT, ...)
- Payment_History (Ngày, Học viên, Số tiền, Mã HĐ, Phương thức, ...)

Quy trình:
1. DRY RUN mặc định (--commit để thực sự ghi DB).
2. Validate row by row, output report Excel có cột "Status" + "Error" cho mỗi row.
3. User audit report → fix data nguồn → chạy lại.
4. Khi --commit: chạy trong 1 transaction Prisma, rollback nếu fail.
5. Log full vào file logs/migration-{timestamp}.log.
6. Báo cáo cuối: "Imported 234 students, 18 classes, 5 teachers, 1245 payment history records".

KHÔNG commit file Excel thật vào git (đã có trong .gitignore).
```

### Prompt 20 — Sửa bug cụ thể

```
Template prompt báo bug cho Cursor agent (User điền vào ô [...]):

"Repro bug:
1. Login user [role]: [email]
2. Vào trang [URL]
3. Click [button] → [behavior]

Expected: [behavior]
Actual: [behavior]

Browser: [Chrome/Safari/iOS]
Console error: [paste]
Screenshot: [link Imgur hoặc paste vào chat]

Fix yêu cầu:
- Tìm root cause (đừng patch triệu chứng).
- Viết regression test (vitest hoặc e2e) cho bug này.
- Update CHANGELOG.md.
- Tạo PR có description rõ."
```

---

## Phụ lục — Bảng tra cứu nhanh {#phu-luc}

### Mapping mock file → Phase

| File mock | Phase port | Module mới |
|---|---|---|
| `data.js` | 0 | Seed script + Prisma schema |
| `store.jsx` | 0–1 | Prisma client + Server Actions |
| `app.jsx` | 0 | Root layout + middleware auth |
| `app.css` | 0 | Tailwind config + globals.css |
| `components.jsx` | 0–1 | shadcn/ui components |
| `icons.js` | 0 | lucide-react |
| `views_main.jsx` Dashboard | 1 | `/admin/dashboard` |
| `views_more.jsx` Classes | 1 | `/admin/classes` |
| `views_more.jsx` Reports | 1 | `/admin/reports` |
| `views_detail.jsx` Collections | 2 | `/admin/collections` + ZNS |
| `views_schedule.jsx` | 1–2 | `/admin/schedule` + auto-post Zalo |
| `views_mobile.jsx` ParentApp | 3 | `/parent` PWA |
| `views_mobile.jsx` QRCode | 2 | VietQR component |
| `views_admin_extra.jsx` Reconciliation | 2 | Casso webhook + UI |
| `modals.jsx` | 0–1 | `src/components/modals/*` |

### Bảng RICE ưu tiên feature Phase 4–5 (tham khảo plan.md)

| Feature | Phase | RICE | Ghi chú |
|---|---|---|---|
| AI chấm Writing | 4 | 25 | Quick win marketing |
| Bài kiểm tra & nhận xét 4 kỹ năng | 4 | 30 | Cao nhất, làm trước |
| Giao/nộp bài tập | 4 | 22 | |
| Ngân hàng câu hỏi + test online | 4 | 18 | |
| Learning path / band progression | 4 | 12 | Tùy chọn |

### Tổng thời gian ước lượng (theo plan.md mục 4.1)

| Kịch bản | Thời gian | Tasks Phase | Cấu hình team |
|---|---|---|---|
| Tối thiểu (Phase 0–2) | ~11 tuần | 0, 1, 2 | 1 fullstack senior + 0.5 part-time |
| Đầy đủ (Phase 0–7, không native app) | ~29 tuần | 0–7 | 1 FE + 1 BE + 0.5 QA |
| Toàn diện (có mobile native) | ~36 tuần | 0–7 + native | + 1 mobile dev |

### Chi phí vận hành tối thiểu / tháng

| Item | Cost |
|---|---|
| Zalo OA + ZNS gói nhỏ | 500k–1M |
| Casso/Sepay | 250–500k |
| Resend | Free → $20 |
| Vercel | Free → $20 |
| Supabase | Free → $25 |
| Sentry | Free → $26 |
| Cloudflare R2 | ~$5–10 |
| Domain | ~65k/tháng amortized |
| **Tổng tối thiểu** | **~700k–1.5M VND/tháng** |
| **Khuyến nghị (+SMS brand, eInvoice, OpenAI)** | **~2.5–4M VND/tháng** |

### 5 Quick Wins thuyết phục chủ trung tâm (tham khảo plan.md 4.3)

1. Deploy mock-up hiện tại `D:\SAAS\EngoNow Tuition Manager.html` lên Vercel static — 10 phút, link mobile-friendly.
2. Demo Collections "Send reminders to 8 overdue students in 30 seconds" — pain point #1.
3. Wire VietQR thật vào 1 hóa đơn mẫu — quét được bằng app ngân hàng (free, không cần backend).
4. Bảng ROI: 1 lễ tân × 2h/ngày × 25 ngày × 60k = 3M VND/tháng tiết kiệm.
5. Cho dùng pilot 2 tuần song song với Excel — không rủi ro mất data.

---

> **Sử dụng tài liệu này như thế nào**:
> 1. Mỗi tuần, mở phase đang chạy, đánh dấu task hoàn thành ở cột Done.
> 2. Trước khi giao việc cho AI, đảm bảo task đó là 🤖 hoặc 🤝 — không phải 🧑.
> 3. Khi giao việc cho AI, copy nguyên prompt mẫu tương ứng từ mục [Bộ prompt mẫu](#prompts).
> 4. Mọi credentials/secrets do user nhập trực tiếp vào `.env.local` hoặc Vercel env vars — KHÔNG đưa vào prompt cho AI.
> 5. Cuối mỗi phase, review checklist Deliverables + ký SOW cho phase tiếp theo.

**Phiên bản**: 1.0 — Mon Jun 1, 2026  
**Tác giả**: AI Project Planner (dựa trên `plan.md` 692 dòng + khảo sát codebase `D:\SAAS`)
