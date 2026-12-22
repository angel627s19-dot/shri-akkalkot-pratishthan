# Shri Akkalkot Pratishthan — Official Website & Temple Management CMS

**Temple:** Swami Samarth Math, Sangli, Maharashtra  
**Stack:** Next.js 16 (App Router, TypeScript), Tailwind CSS v4, Prisma ORM (SQLite dev / PostgreSQL production schema included), Recharts, Lucide Icons, ExcelJS, jsPDF, Nodemailer, Razorpay Server Verification.

---

## Implemented Modules

### Public Devotional Website
- **Home (`/`)**: Announcement bar, sticky dropdown navigation, Swami Samarth hero banner, About the Math, highlights, live Darshan & Aarti schedule, upcoming events, Seva cards, featured gallery lightbox, donation & volunteer CTAs, devotee reflections, contact form, newsletter banner, and footer.
- **Shri Swami Samarth (`/swami-samarth`)**: Biography, lineage, teachings, experiences, Marathi quotes, and gallery.
- **Math Information (`/math-information`)**: History, Mission & Vision, Facilities, Trust & Management, Quick Info, and Math Gallery.
- **Darshan & Aarti (`/darshan-aarti`)**: Dynamic Morning/Evening Darshan timings, 4 daily Aarti schedules, Special Darshan & Seva cards, and Online Darshan modal.
- **Events & Utsav (`/events`, `/events/[slug]`)**: Category filtering, upcoming vs past separation, search, event detail pages, and live devotee registration (`POST /api/events/register`).
- **Gallery (`/gallery`)**: Photo, Video & Album tabs, category filters, search, pagination, and fullscreen lightbox.
- **Seva & Sevabhav (`/seva`, `/seva/[slug]`, `/sevabhav`)**: Individual Seva detail pages, benefits, donation quick-links, and volunteer registration (`POST /api/volunteers`).
- **Donations (`/donate`, `/my-donations`)**: Category selection, preset & custom INR amounts, anonymous option (setting-controlled), real Razorpay Order + server-side HMAC signature & capture verification (`/api/donations/order`, `/api/donations/verify`, `/api/payments/razorpay/webhook`), and PDF receipt generation (`/api/donations/receipt/[receiptNumber]`).
- **Contact Us (`/contact`)**: Sangli Math contact info, Google Maps integration, FAQ accordion, and contact form persisted to the admin inbox (`POST /api/contact`).
- **Dynamic CMS Pages (`/pages/[slug]`, `/about`)**: Rendered directly from database records managed in Admin -> Manage Pages.

### Authentication & RBAC (`/login`, `/register`, `/forgot-password`, `/reset-password`)
- Split-screen devotional authentication UI.
- Role-Based Access Control across 7 roles (`SUPER_ADMIN`, `ADMIN`, `CONTENT_MANAGER`, `EVENT_MANAGER`, `DONATION_MANAGER`, `VOLUNTEER_MANAGER`, `DEVOTEE`).
- Stateful revocable `UserSession` cookies (`HttpOnly`, `SameSite=Lax`), `bcryptjs` password hashing, rate limiting, email verification, and password reset tokens.

### Administration Dashboard & CMS (`/admin/*`)
1. **Dashboard (`/admin`)**: Real database KPIs, 7/30/90-day Visitors vs Page Views area chart, recent activities, quick actions, and upcoming event preview.
2. **Manage Pages (`/admin/pages`)**: Full CRUD, Rich Text Editor, Featured/Banner image upload, SEO metadata, Publish/Draft toggle, Menu visibility, and live Preview modal.
3. **Events & Utsav (`/admin/events`)**: Create/edit/delete/publish events and inspect registered devotee lists.
4. **Donations Management (`/admin/donations`)**: Search by donor/email/UTR, date & payment mode filtering, pagination, receipt inspection & PDF download, Donut payment mode analytics, and Excel/PDF exports.
5. **Sevabhav Management (`/admin/sevabhav`)**: Volunteer directory, approve pending applicants, log Seva hours & activity history, and export Excel/PDF reports.
6. **Gallery Management (`/admin/gallery`)**: Multi-file image upload with magic-byte verification, album CRUD, category/search filters, bulk selection & deletion, and pagination.
7. **Users Management (`/admin/users`)**: Role tabs, search/filter, inline Add/Edit User panel with photo upload, bulk activate/block/deactivate, login history viewer, and Excel/PDF export.
8. **Reports Management (`/admin/reports`)**: 6-month Visitor Analytics chart, Top Pages ranking, Report Generator with Excel/PDF/Print export, and New vs Returning Visitors overview.
9. **Settings (`/admin/settings`)**: General, Appearance (colors, theme, logo/favicon, live preview), Feature Toggles, Darshan & Aarti schedule editor, Encrypted SMTP settings + Test Email, SEO + `/sitemap.xml`, Security (password change, session timeout, allowed IPs), Database JSON Backup, Cache Clear, Session Cleanup, and Contact Inquiries Inbox.

---

## Local Setup & Verification

```bash
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run db:seed
npm run build
npm test
npm run dev
```

### Default Development Accounts (Seeded when `NODE_ENV !== "production"`)
- **Super Admin:** `admin@akkalkotpratishthan.org` / `Admin@2026!`
- **Content Manager:** `content@akkalkotpratishthan.org` / `Manager@2026!`
- **Event Manager:** `events@akkalkotpratishthan.org` / `Manager@2026!`
- **Donation Manager:** `donations@akkalkotpratishthan.org` / `Manager@2026!`
- **Volunteer Manager:** `seva@akkalkotpratishthan.org` / `Manager@2026!`
- **Registered Devotee:** `devotee@akkalkotpratishthan.org` / `Devotee@2026!`

---

## Production Credentials & Database Notes
- **Database:** Local runs on zero-config SQLite (`prisma/schema.prisma` -> `file:./dev.db`). A complete PostgreSQL-ready schema is included at `prisma/schema.postgresql.prisma` — copy it over `prisma/schema.prisma`, update `DATABASE_URL` in `.env`, and run `npx prisma migrate deploy`.
- **Payments:** Live Razorpay donations require `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` in `.env`. Without these credentials, `/api/donations/order` honestly reports gateway configuration status instead of simulating payments.
- **Email & Media Storage:** Configure SMTP inside **Admin -> Settings -> Email & Notifications** (or `SMTP_*` env vars) for email delivery. Configure `CLOUDINARY_*` env vars for cloud media storage (falls back to validated local storage under `/public/uploads/`).
