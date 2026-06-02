Báo cáo & Lộ trình hoàn thiện EngoNow Tuition Manager
Kết quả khảo sát thực tế codebase tại D:\SAAS (Mon Jun 1, 2026).

0. Tóm tắt hiện trạng codebase (khảo sát thực tế)
Đây là một mock-up tĩnh thuần frontend, chưa có backend.

Hạng mục	Hiện trạng	File minh chứng
Entry point
1 file HTML, nạp React 18 + Babel standalone qua CDN
EngoNow Tuition Manager.html
Build system
Không có (không có package.json, không có Node, không có bundler)
—
Backend / API
Không có
—
Database
Không có — mọi dữ liệu là object JS in-memory
data.js (window.DATA)
State management
Custom store mutate window.DATA tại chỗ + subscribe/emit
store.jsx
Persistence
Không có — F5 là mất sạch dữ liệu nhập
—
Authentication
Không có — chỉ có toggle View as: Admin / Teacher / Parent
app.jsx (dòng 109–111)
Phân quyền (RBAC)
Hard-code theo role state, không có server enforcement
app.jsx (dòng 167–183)
Type safety
JS thuần, không TypeScript
—
Tests
Không có
—
CI/CD, monitoring, logs
Không có
—
Tài liệu
Không có README
—
Kiến trúc layer:

EngoNow Tuition Manager.html  →  app.css (design tokens)
                              →  data.js     (mock DATA + formatters)
                              →  icons.js    (SVG inline)
                              →  *.jsx       (React qua Babel runtime)
Tech stack tổng quan (hiện trạng vs cần đạt):

Hiện tại	Đề xuất production
Frontend
React 18 + Babel standalone qua CDN
Next.js 15 (App Router) + TypeScript + Tailwind/shadcn
Backend
Không có
Next.js Route Handlers / tRPC hoặc NestJS
DB
Object JS
PostgreSQL + Prisma (hoặc Supabase nếu muốn nhanh)
Auth
Không có
NextAuth/Auth.js + JWT, Zalo Login cho phụ huynh
Host
File tĩnh
Vercel (FE) + Supabase / Railway / Fly.io (DB)
1. So sánh chi tiết: Đã có / Thiếu
Quy ước: ✅ Đã có (hoạt động trên mock) · 🟡 Có một phần (chỉ UI, chưa lưu/chưa thật) · ❌ Chưa có

1.1 Quản lý học viên (Student Management)
Tính năng	Hiện trạng	Ghi chú / File
Hồ sơ học viên cơ bản (tên, lớp, SĐT, người giám hộ)
🟡
data.js (dòng 19–24); modals.jsx AddStudentModal (dòng 13–42)
Phân biệt nhiều người giám hộ (cha/mẹ/khác) + quan hệ
🟡
modals.jsx (dòng 4: RELATIONS); hiện chỉ lưu 1 chuỗi
Ngày sinh, giới tính, trường học hiện tại, địa chỉ
❌
—
Lịch sử các lớp đã học (course history)
❌
Hiện 1 student gắn 1 classId
Placement test / đánh giá đầu vào
❌
—
Ghi chú tư vấn / chăm sóc
🟡
Có field note trong modal Add Student, nhưng không hiển thị lại
Anh chị em ruột (sibling) để giảm giá
🟡
Có field text trong modal, không có logic
Học phí còn thiếu
✅
store.jsx recordPayment (dòng 75–84)
Điểm danh học viên
❌
—
Upload ảnh / giấy tờ
❌
—
1.2 Quản lý giáo viên (Teacher Management)
Tính năng	Hiện trạng	Ghi chú
Danh sách giáo viên
🟡
Chỉ là Array<string> trong store.jsx dòng 20
Hồ sơ chi tiết (CCCD, chứng chỉ IELTS/TESOL, ảnh)
❌
—
Lịch dạy của 1 giáo viên
🟡
views_schedule.jsx TeacherSchedule filter theo c.teacher === myName (dòng 203) — đang hard-code "Mr. David Nguyen"
Tính lương theo giờ/buổi
❌
—
KPI / đánh giá từ học viên
❌
—
Xin nghỉ / phép
❌
—
Hợp đồng / điều khoản
❌
—
1.3 Quản lý lớp học (Class Management)
Tính năng	Hiện trạng	Ghi chú
CRUD lớp
✅
modals.jsx AddClassModal (dòng 79–112), views_more.jsx Classes view
Cấp độ chương trình
🟡
Field text program (IELTS 6.5, …). Không có taxonomy chuẩn
Sĩ số tối đa / waitlist
❌
—
Giáo trình / lesson plan
❌
—
Phòng học (object)
🟡
Chỉ là string room
Lịch học cố định hàng tuần
✅
days[], start, end trong data.js
Lịch học linh hoạt / theo buổi cụ thể
❌
—
Học bù / dời buổi
❌
—
Đóng lớp / kết khóa
❌
—
1.4 Lịch học & Lịch dạy (Scheduling)
Tính năng	Hiện trạng	Ghi chú
Timetable tuần
✅
views_schedule.jsx WeeklyTimetable (dòng 9–36)
Phát hiện trùng giờ giáo viên/phòng
❌
—
Lịch nghỉ lễ Việt Nam
❌
—
Đổi/dời lịch buổi cụ thể
❌
—
View tháng / drag-drop
❌
—
1.5 Điểm danh (Attendance)
Tính năng	Hiện trạng	Ghi chú
Điểm danh học viên
❌
Toàn bộ chưa có
Điểm danh giáo viên
❌
—
Thống kê tỉ lệ vắng
❌
—
Nghỉ có/không phép
❌
—
QR check-in
❌
—
1.6 Học phí & Tài chính (Billing & Finance)
Tính năng	Hiện trạng	Ghi chú
Tạo hóa đơn
✅ (mock)
modals.jsx NewInvoiceModal (dòng 45–75); store.jsx createInvoice
Gói học phí theo khóa / theo tháng
🟡
Có field cycle: 'course' | 'month' nhưng không sinh hóa đơn định kỳ
Ghi nhận thanh toán thủ công (cash)
✅
RecordPaymentModal + store.recordPayment
Đối soát chuyển khoản ngân hàng
🟡
views_admin_extra.jsx Reconciliation (dòng 5–66) — chỉ với 4 giao dịch mock trong store.jsx dòng 25–30. Chưa nối API ngân hàng
QR động VietQR
🟡
Hiển thị QR giả ngẫu nhiên (views_mobile.jsx QRCode dòng 5–22)
Voucher / khuyến mãi / giảm anh chị em
❌
—
Công nợ aging
🟡
Bảng aging trong views_more.jsx Reports (dòng 12–16) — số liệu hard-code
Hoàn tiền
❌
—
Chi phí (lương, mặt bằng)
❌
—
Báo cáo doanh thu
🟡
Chart đẹp nhưng dữ liệu là revenueTrend cứng trong data.js dòng 62–69
Xuất hóa đơn điện tử (Nghị định 123)
❌
—
1.7 Đánh giá & Báo cáo học tập (Academic Reports)
Tính năng	Hiện trạng
Bài kiểm tra giữa kỳ/cuối kỳ
❌
Điểm 4 kỹ năng (Listening/Reading/Writing/Speaking)
❌
Nhận xét giáo viên cho từng học viên
❌
Báo cáo tiến độ gửi phụ huynh
❌
Learning path / band progression
❌
1.8 CRM / Tư vấn tuyển sinh (Lead Management)
Tính năng	Hiện trạng
Danh sách lead
❌
Nguồn lead (Facebook, Zalo, walk-in)
❌
Pipeline tư vấn (Kanban)
❌
Lịch hẹn test đầu vào
❌
Tỉ lệ chốt (conversion)
❌
1.9 Marketing & Communication
Tính năng	Hiện trạng	Ghi chú
Compose & gửi nhắc học phí (Zalo/SMS/Email)
🟡
views_detail.jsx Collections (dòng 143–295) — toast giả, chưa gọi API thật
Template tin nhắn động (tên, số tiền, hạn)
✅
TEMPLATES (dòng 128–141 của views_detail.jsx)
Auto post lịch học vào nhóm Zalo lớp
🟡
views_schedule.jsx ScheduleView — UI đầy đủ, chưa nối API
Gửi tin nhắn hàng loạt (campaign)
❌
—
Chúc mừng sinh nhật / kỷ niệm
❌
—
1.10 Cổng phụ huynh / Cổng học viên
Tính năng	Hiện trạng	Ghi chú
Parent app (mobile mockup)
🟡
views_mobile.jsx ParentApp (dòng 24–72) — đẹp, có tab Học phí + Lịch học
Xem hóa đơn + QR pay
🟡
ParentPay (dòng 75–132) — QR & "I've completed the transfer" giả
Xem điểm danh / điểm số
❌
—
Đặt lịch họp phụ huynh
❌
—
Đăng nhập phụ huynh (OTP/Zalo Login)
❌
Hiện không có auth
Cổng học viên (bài tập, tài liệu)
❌
—
1.11 E-learning / Bài tập
Tính năng	Hiện trạng
Giao bài tập
❌
Nộp bài
❌
Chấm bài
❌
Ngân hàng câu hỏi
❌
Làm test online
❌
Video bài giảng
❌
1.12 Dashboard & Analytics
Tính năng	Hiện trạng	Ghi chú
KPI dashboard (collected, outstanding, overdue, rate)
🟡
views_main.jsx Dashboard — số liệu mix giữa derive thật và hằng số (collectedThisMonth = 198000000)
Revenue by campus
🟡
Hard-code trong views_more.jsx dòng 17–21
Donut program mix
🟡
Số cứng trong data.js dòng 71–76
Retention / NPS / churn
❌
—
Funnel tư vấn → ghi danh
❌
—
Export Excel/PDF
❌
Có nút "Export report" nhưng không hoạt động
1.13 Multi-tenant / Multi-branch
Hiện trạng
Cơ sở (campus)
🟡 — chỉ là Array<string> trong settings, có "Campus selector" trong sidebar nhưng không filter dữ liệu
Multi-tenant (nhiều trung tâm độc lập)
❌
1.14 Phân quyền (RBAC)
Hiện trạng
Role switching (Admin/Teacher/Parent)
🟡 — chỉ ở app.jsx, không enforce server
Vai trò Manager / Academic Manager / Sales / Receptionist
❌
Permission per resource
❌
1.15 Audit log & Bảo mật
Hiện trạng
Audit log thao tác
❌
Tuân thủ Nghị định 13/2023 về dữ liệu cá nhân
❌
Backup tự động
❌
2FA cho admin
❌
GDPR-style data export/delete
❌
1.16 Hạ tầng vận hành
Hiện trạng
Hosting, domain, SSL
❌ — đang chạy local file
CI/CD
❌
Staging environment
❌
Monitoring
❌
Error tracking (Sentry)
❌
2. Tích hợp bên ngoài: cần & ưu tiên
#	Tích hợp	Mức ưu tiên	Use case chính	Chi phí ước lượng / tháng	Ghi chú VN
1
Zalo OA + ZNS
🔴 Bắt buộc
Nhắc học phí, điểm danh, đổi lịch, OTP đăng nhập phụ huynh
Đăng ký OA verified ~350k/lần, ZNS template ~250–800đ/tin (gói ~500k–2M/tháng tùy số tin)
Phải đăng ký template trước, duyệt 1–5 ngày. Bắt buộc dùng đối tác chính thức (VMG, FPT, Stringee…)
2
VietQR / Napas 247
🔴 Bắt buộc
QR động trên hóa đơn, phụ huynh quét → tự ra số tiền + nội dung CK chuẩn để đối soát
Miễn phí (chỉ cần tài khoản ngân hàng) — dùng API img.vietqr.io
Đây là thay thế gần như free cho cổng thanh toán
3
API ngân hàng đối soát biến động số dư
🔴 Bắt buộc
Tự ghi nhận khi phụ huynh chuyển khoản → khớp INV-xxxx trong nội dung
Casso/Sepay: ~250k–500k/tháng; OCB/MB/TPB API: liên hệ
Đây là tính năng quan trọng nhất để giảm công nhập tay
4
SMS Brandname (Viettel/VNPT)
🟡 Nên có
Backup khi Zalo không nhận, gửi OTP
~600–900đ/tin, phí brand ~500k/tháng
Phụ huynh lớn tuổi vẫn dùng SMS
5
VNPAY / MoMo / ZaloPay
🟡 Nên có
Thanh toán ngay trong app phụ huynh (thẻ, ví)
Phí giao dịch ~1.5–2%
Tùy chọn — phụ huynh Việt vẫn ưa CK ngân hàng
6
Email (Resend / SendGrid)
🟡 Nên có
Hóa đơn PDF, báo cáo định kỳ cho phụ huynh
Resend free 3000/tháng, sau đó ~$20/tháng
—
7
Hóa đơn điện tử (Misa eInvoice / Viettel / VNPT)
🟡 Nên có (Bắt buộc nếu có MST)
Tuân thủ Nghị định 123/2020
~30k–100k/100 hóa đơn
Bắt buộc với doanh nghiệp có MST
8
Google OAuth + Zalo Login
🟡 Nên có
Đăng nhập 1-chạm cho phụ huynh/giáo viên
Free
Zalo Login dùng chung với Zalo OA
9
Object storage (Cloudflare R2 / Supabase Storage / S3)
🟡 Nên có
Ảnh học viên, scan giấy tờ, audio Speaking
R2: ~$0.015/GB/tháng (no egress)
R2 rẻ nhất cho VN
10
Sentry (error tracking)
🟡 Nên có
Báo lỗi production realtime
Free 5k events/tháng, paid $26/tháng
—
11
PostHog / Plausible / GA4
🟡 Nên có
Hành vi user, funnel
Free tier rộng
—
12
Google Meet / Zoom API
🟢 Tùy chọn
Tạo link lớp online tự động
Free (Meet với Google Workspace), Zoom ~$15/user
Chỉ nếu có lớp online
13
OpenAI / Gemini API
🟢 Tùy chọn
Chấm Writing tự động, sinh đề, chatbot tư vấn
Gemini Flash ~$0.30/1M tokens
Quick win marketing nhưng không khẩn cấp
14
Firebase Cloud Messaging
🟢 Tùy chọn
Push notification nếu làm app mobile
Free
Bỏ qua nếu chưa làm app
15
Google Maps API
🟢 Tùy chọn
Định vị cơ sở
$200/tháng free credit
—
Tổng chi phí vận hành ước lượng tháng:

Tối thiểu (MVP): ~700k–1.5M VND (Zalo OA + ZNS + Casso/Sepay + Resend + hosting)
Khuyến nghị: ~2.5–4M VND (thêm SMS brandname, hóa đơn điện tử, Sentry, R2)
3. Roadmap chi tiết — từ mockup → go-live thật
Mỗi phase đều có: Mục tiêu · Deliverables · Thời gian · DoD · Rủi ro · Team. Ưu tiên feature áp dụng MoSCoW trong từng phase.

Phase 0 — Chuẩn hóa nền tảng (2 tuần) 🏗️
Mục tiêu: Biến mock React-CDN thành codebase production-grade có CI/CD, DB và auth khung.

Deliverable	DoD
Khởi tạo project Next.js 15 + TypeScript + Tailwind + shadcn/ui
pnpm dev chạy được dashboard cũ đã port
Schema Prisma + PostgreSQL (Supabase free tier) — bảng: Center, Branch, User, Role, Student, Guardian, Teacher, Class, ClassSession, Enrollment, Invoice, Payment, BankTransaction
prisma migrate dev thành công, seed 1 trung tâm + 3 lớp + 16 học viên (port từ data.js)
Auth khung: Auth.js + Credentials (email/password) + JWT
Login/logout chạy, session lưu DB, middleware bảo vệ /admin
RBAC khung: enum Role { ADMIN, MANAGER, ACADEMIC, SALES, TEACHER, RECEPTIONIST, PARENT, STUDENT }
API + UI ẩn/hiện theo role; teacher không thấy fee
CI/CD: GitHub Actions (lint, typecheck, test) + deploy Vercel (FE) + Supabase (DB)
PR mở → auto preview URL
Tài liệu kỹ thuật: README, ARCHITECTURE.md, ER diagram
Đọc 15 phút là setup được local
Tích hợp Sentry + log structured (pino)
Lỗi production hiện trên dashboard Sentry
Rủi ro: Đội kéo dài giai đoạn setup. Mitigation: Dùng template create-t3-app hoặc next-shadcn-starter cắt 3–4 ngày.

Team: 1 Fullstack senior. Tổng: ~80 giờ.

Phase 1 — MVP nội bộ cho 1 trung tâm (5 tuần) 🚀
Mục tiêu: Trung tâm có thể bỏ Excel/Google Sheet, dùng hệ thống để vận hành hàng ngày.

Must (M): Students CRUD + Classes CRUD + Enrollment + Invoice + Payment + Dashboard + Settings + Audit log cơ bản
Should (S): Bulk import CSV từ Google Sheet hiện tại, Attendance đơn giản (mark present/absent/late)
Could (C): Bộ lọc / search nâng cao
Won't: Tích hợp Zalo (chuyển Phase 2)

Sprint	Deliverable	Thời gian
1.1
Port Students/Classes/Settings views sang Next.js + nối DB thật (đã có UI trong views_main.jsx, views_more.jsx, views_admin_extra.jsx)
1.5 tuần
1.2
Module Invoice + Payment với business rules thật: tạo theo cycle (course/month), cron job sinh hóa đơn định kỳ, ghi nhận cash
1 tuần
1.3
Module Attendance: 1 màn hình điểm danh nhanh cho giáo viên (tap-to-mark), report tỉ lệ vắng
1 tuần
1.4
Dashboard lấy số thật từ DB (thay collectedThisMonth = 198000000 hard-code trong views_main.jsx dòng 6)
0.5 tuần
1.5
Bulk import CSV/Excel (học viên, lớp, lịch sử thanh toán) — siêu quan trọng để onboard
1 tuần
DoD: Lễ tân có thể nhập 1 học viên mới + tạo hóa đơn + ghi nhận tiền mặt trong <60 giây. Giáo viên điểm danh 1 lớp trong <30 giây.

Pilot: Cho trung tâm dùng song song với Excel 2 tuần, thu feedback hàng ngày.

Rủi ro: Người dùng không quen → từ chối. Mitigation: Onboarding 1-1 với chủ trung tâm, hotline Zalo riêng, screen-recording hướng dẫn.

Team: 1 FE + 1 BE (hoặc 1 senior fullstack + 1 mid). Tổng: ~200 giờ.

Phase 2 — Tích hợp giao tiếp & thanh toán (4 tuần) 💬💰
Mục tiêu: Tự động hóa giao tiếp phụ huynh và đối soát thanh toán — đây là phần "wow" nhất.

Deliverable	Chi tiết	Thời gian
Đăng ký Zalo OA verified + ít nhất 4 ZNS template
nhắc học phí, nhắc lịch học, xác nhận thanh toán, OTP
Chạy song song (5–7 ngày chờ duyệt)
Tích hợp ZNS gửi thật từ module Collections (đã có UI ở views_detail.jsx dòng 143)
Thay setToast(...) mock bằng call ZNS API
1 tuần
Auto-post lịch học vào nhóm Zalo lớp (đã có UI ở views_schedule.jsx)
Cron job 20:00 mỗi tối + 07:00 thứ 2
0.5 tuần
VietQR động trên mọi hóa đơn (đã có QR giả ở views_mobile.jsx QRCode)
Thay bằng https://img.vietqr.io/image/{bank}-{acc}-compact2.jpg?amount=&addInfo=
0.5 tuần
Casso/Sepay webhook → auto-reconcile (đã có UI ở views_admin_extra.jsx Reconciliation)
Webhook nhận biến động số dư → match INV-xxxx trong description → recordPayment tự động
1 tuần
Email hóa đơn PDF (Resend + React Email template)
Tự gửi sau khi createInvoice
0.5 tuần
SMS Brandname backup (fail-over khi ZNS không gửi được)
—
0.5 tuần
DoD: 80% giao dịch CK được tự khớp không cần người nhập. Phụ huynh quét QR + chuyển → 30 giây sau nhận Zalo "Đã ghi nhận".

Rủi ro:

ZNS template bị từ chối duyệt → chuẩn bị 3 phương án nội dung sẵn.
Casso không hỗ trợ ngân hàng của trung tâm → đổi ngân hàng (Vietcombank/MB/VPBank đều OK).
Team: 1 BE + 1 FE. Tổng: ~160 giờ.

Phase 3 — Cổng phụ huynh & học viên (4 tuần) 👨‍👩‍👧
Mục tiêu: Phụ huynh tự tra cứu, giảm tải hỗ trợ ở quầy lễ tân.

Deliverable	Thời gian
Đăng nhập phụ huynh bằng Zalo Login OAuth (1 chạm) + fallback OTP qua ZNS
1 tuần
Web responsive (mobile-first, dựa trên design views_mobile.jsx ParentApp đã có) — KHÔNG cần app native ở phase này
1 tuần
Trang phụ huynh: học phí + lịch sử + điểm danh con + lịch học + nhắn lại với giáo viên (qua Zalo)
1 tuần
Cổng học viên đơn giản (lịch học, tài liệu lớp, link Meet nếu có)
1 tuần
DoD: Phụ huynh đăng nhập <10 giây, xem được tất cả hóa đơn 6 tháng qua + điểm danh tháng hiện tại.

Team: 1 FE + 0.5 BE. Tổng: ~140 giờ.

Phase 4 — Học vụ nâng cao (5 tuần) 📚
Mục tiêu: Hệ thống không chỉ "thu tiền" mà thực sự hỗ trợ chất lượng dạy & học.

Deliverable	Ưu tiên (RICE)
Bài kiểm tra & nhận xét giáo viên theo 4 kỹ năng — sinh báo cáo PDF gửi Zalo phụ huynh cuối tháng
Reach 100% × Impact 3 × Confidence 0.8 / Effort 8 = 30 ⭐⭐
Ngân hàng câu hỏi + tạo test online (multiple choice, fill-blank)
RICE = 18
Giao/nộp bài tập (file upload + comment)
RICE = 22
Learning path / band progression chart
RICE = 12
AI chấm Writing sơ bộ (Gemini Flash) — quick win marketing
RICE = 25
Team: 1 FE + 1 BE + 0.5 QA. Tổng: ~200 giờ.

Phase 5 — CRM & Marketing (3 tuần) 📈
Mục tiêu: Tăng tỉ lệ chốt lead + retention.

Deliverable	Thời gian
Pipeline lead (Kanban): Mới → Đã liên hệ → Hẹn test → Đã test → Chốt → Mất
1 tuần
Form đăng ký nhúng vào website / Facebook → tự tạo lead
0.5 tuần
Campaign ZNS hàng loạt (theo segment: học viên overdue >30d, sắp hết khóa, không hoạt động 14d)
1 tuần
Auto nhắc đóng học phí lần 2 / lần 3 theo workflow
0.5 tuần
Team: 1 Fullstack. Tổng: ~120 giờ.

Phase 6 — Scale & Multi-branch (4 tuần) 🏢
Mục tiêu: Hỗ trợ chuỗi (mở rộng từ 1 → nhiều cơ sở), nâng báo cáo BI.

Deliverable	Thời gian
Migration schema: thêm branchId xuyên suốt, RLS (Row Level Security) hoặc enforce ở query layer
1 tuần
Selector cơ sở thực sự hoạt động (đã có UI ở app.jsx Sidebar dòng 78–85)
0.5 tuần
Báo cáo BI: doanh thu/cơ sở, retention, NPS, P&L đơn giản
1.5 tuần
Cân nhắc mobile app (React Native/Expo) chỉ nếu có >500 phụ huynh active
1 tuần (POC)
Team: 1 FE + 1 BE senior. Tổng: ~160 giờ.

Phase 7 — Hoàn thiện vận hành & Go-live (2 tuần) ✅
Deliverable	DoD
Pen-test cơ bản (OWASP Top 10) + fix
Không còn lỗi High/Critical
Tuân thủ Nghị định 13/2023: chính sách bảo vệ dữ liệu cá nhân, consent khi onboard học viên/phụ huynh, data export/delete
Có trang /privacy, popup consent, API export
Backup tự động (Supabase point-in-time recovery 7 ngày + daily snapshot S3)
Thử restore thành công 1 lần
Disaster recovery playbook
Tài liệu 1 trang, drill 1 lần
Migration data Excel → DB hiện trường
Tất cả 16+ học viên + lịch sử đầy đủ
Đào tạo: 1 buổi 90' Admin/Kế toán, 1 buổi 45' Giáo viên, 1 video 5' cho Phụ huynh
Quay video lưu lại
User manual (Notion/PDF) tiếng Việt
8–12 trang
Team: 1 Fullstack + 1 QA tạm. Tổng: ~80 giờ.

4. Tổng hợp & khuyến nghị cuối
4.1 Tổng thời gian & nhân lực
Kịch bản	Thời gian	Cấu hình team
Tối thiểu (chỉ làm Phase 0–2 để dùng nội bộ)
~11 tuần (~2.5 tháng)
1 fullstack senior + 0.5 FE/BE bán thời gian
Đầy đủ (Phase 0–7, không có app native)
~29 tuần (~7 tháng)
1 FE + 1 BE + 0.5 QA
Toàn diện (có mobile app)
~36 tuần (~9 tháng)
+ 1 mobile dev
4.2 5 rủi ro lớn nhất & mitigation
#	Rủi ro	Tác động	Mitigation
1
Zalo OA / ZNS template bị từ chối hoặc giới hạn quota
Mất kênh giao tiếp chính
Đăng ký song song 2 nhà cung cấp (VMG + Stringee), chuẩn bị fallback SMS brandname từ ngày 1
2
Casso/API ngân hàng down → đối soát thủ công lại
Mất WOW feature
Có nút "Đối soát thủ công" làm fallback (đã có UI ở Reconciliation), giám sát uptime
3
Người dùng (lễ tân, giáo viên) kháng cự đổi từ Excel
Pilot thất bại
Onboarding 1-1, cử Champion User trong trung tâm, giữ song song Excel 2 tuần đầu
4
Migration data từ Excel/Sheet rối ren, thiếu, không chuẩn
Lệch tài chính, mất uy tín
Audit 100% data trước khi go-live, đối chiếu 3 lần, có cycle "data review week"
5
Vi phạm Nghị định 13/2023 về dữ liệu cá nhân (đặc biệt là dữ liệu trẻ em <16)
Phạt 100M+ VND, ảnh hưởng giấy phép
Có consent rõ ràng từ phụ huynh, hợp đồng DPA với nhà cung cấp cloud, lưu data tại VN/Singapore
4.3 Quick wins trong 2 tuần đầu (để thuyết phục chủ trung tâm chốt dự án)
Demo live mockup hiện tại trên Vercel (deploy EngoNow Tuition Manager.html lên Vercel static = 10 phút) — đưa link chủ trung tâm tự bấm trên điện thoại.
Module Collections "Send reminders to 8 overdue students in 30 seconds" — đây là pain point #1 và mockup đã làm cực kỳ tốt (views_detail.jsx Collections). Trình diễn live 2 phút là chốt.
VietQR thật trên 1 hóa đơn mẫu → tự quét bằng app ngân hàng → tự ra số tiền + nội dung — đây là demo "thật" mà cần <1 ngày để wire (free, không cần backend).
Bảng tính ROI: 1 lễ tân tiết kiệm ~2 giờ/ngày × 25 ngày × 60k/giờ = 3M VND/tháng chỉ riêng module Collections + Reconciliation.
4.4 Câu hỏi cần làm rõ với chủ trung tâm trước khi viết dòng code đầu
Quy mô & business:

Hiện tại trung tâm có bao nhiêu học viên active? Bao nhiêu lớp? Bao nhiêu giáo viên?
1 cơ sở hay nhiều? Nếu nhiều, có dùng chung hệ thống tài chính không?
Dữ liệu hiện tại đang ở đâu (Excel, Sheet, Misa, KiotViet…)? Có sẵn không?
Mô hình học phí: theo khóa, theo tháng, theo buổi, hay hỗn hợp? Có anh chị em giảm giá không? Có gói combo?
Có dùng mã số thuế không (quyết định có cần hóa đơn điện tử)?
Vận hành: 6. Tài khoản ngân hàng nhận học phí là ngân hàng nào? (Quyết định Casso hỗ trợ không.) 7. Đã có Zalo OA chưa? Verified chưa? 8. Lớp chỉ offline hay có online? Nếu online dùng nền tảng gì? 9. Có làm placement test không? Theo chuẩn nào (Cambridge YLE, IELTS, nội bộ)?

Ngân sách & timeline: 10. Ngân sách dự kiến tổng (dev + vận hành năm 1)? 11. Deadline mong muốn go-live? Có ràng buộc mùa tuyển sinh không (tháng 5–8, tháng 12–1)? 12. Có muốn app mobile native ngay không, hay web responsive đủ? 13. Sau go-live ai sẽ là người vận hành/maintain hệ thống nội bộ?

Pháp lý: 14. Đã có chính sách bảo mật & điều khoản cho phụ huynh chưa? 15. Có ký consent với phụ huynh về việc xử lý dữ liệu trẻ em không?

Bước tiếp theo đề xuất: Đặt 1 buổi 90' với chủ trung tâm để trả lời 15 câu hỏi trên + demo live mockup hiện tại + chốt scope Phase 0–2. Sau đó kick-off Phase 0 trong tuần kế tiếp.

Báo cáo đã hoàn tất ở trên. Bạn có thể bắt đầu hành động ngay với một trong 3 hướng sau, tùy mức độ cam kết hiện tại của chủ trung tâm:

Bước hành động đề xuất ngay tuần này
🟢 Nếu chủ trung tâm CHƯA chốt — chỉ cần 1 ngày để có demo thuyết phục:

Deploy mock-up hiện tại lên Vercel (kéo thả folder D:\SAAS vào vercel.app — vì là HTML tĩnh, không cần build) → có link mobile-friendly để chủ trung tâm tự bấm
Wire VietQR thật vào 1 hóa đơn mẫu (thay QRCode giả ở views_mobile.jsx dòng 5–22 bằng <img src="https://img.vietqr.io/image/VCB-0123456789-compact2.jpg?amount=6800000&addInfo=INV-2041" />) → demo quét được bằng app ngân hàng thật
Mang theo bảng ROI (tiết kiệm ~3M VND/tháng riêng module Collections)
🟡 Nếu chủ trung tâm ĐÃ chốt nhưng chưa rõ scope — chạy 1 buổi discovery 90':

Mang 15 câu hỏi ở mục 4.4 đi gặp
Sau buổi, viết lại Phase 1 scope dựa trên câu trả lời thật (số học viên, ngân hàng, Zalo OA hiện có…)
Ký SOW Phase 0–2
🔴 Nếu đã chốt và sẵn sàng kick-off — bắt đầu Phase 0 ngay:

Tôi có thể hỗ trợ tiếp bằng cách scaffold project Next.js 15 + Prisma + Auth.js tại D:\SAAS\engonow-app/ ngay trong session này, với schema Prisma đã được port sát từ data.js hiện có (Class, Student, Guardian, Invoice, Payment, BankTransaction…) và seed file dùng đúng 16 học viên + 5 lớp + 4 giao dịch chờ đối soát hiện có. Nếu bạn muốn, chỉ cần nói "scaffold Phase 0" là tôi bắt đầu.
Bạn muốn đi theo hướng nào?