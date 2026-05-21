# BNMIT SmartPark — v2 Edition

> Premium campus parking management with AI plate recognition, ML predictions, and a hybrid SQL+NoSQL architecture. Built exclusively for the BNM Institute of Technology community.

A Database Management Systems Open-Ended Project · v2.0 · 2026

---

##  What's new in v2

```
01. New "Midnight Campus" editorial design system
02. Custom SVG logo with multiple variants
03. AI scanner with image preprocessing (2-3x better accuracy)
04. ML Prediction page — forecasts parking 8 hours ahead
05. Live Analytics dashboard with SQL aggregation charts
06. Interactive Zone Map with click-to-inspect
07. Gamified Leaderboard (SQL JOIN + GROUP BY demo)
08. Anonymous Vehicle Owner Lookup with messaging
09. QR Visitor Pass generator
10. SQL Playground — live query execution for faculty demo
11. Premium intro splash with curtain reveal
12. Rich scroll-triggered animations throughout
```

##  Design system

```
Theme: "Midnight Campus"
─────────────────────────────────────
Primary    Deep Ink Blue   #0A1628
Surface    Slate Cream     #F5F1EA
Accent     Burnt Sienna    #C8553D
Highlight  Aged Brass      #B8935A
Success    Sage Green      #6B8E5A
Fonts      Instrument Serif + Inter + JetBrains Mono
```

Vibe: Premium editorial. Timeless and serious. Not trendy.

---

##  Quick Start

```bash
# 1. Install
cd bnmit-smartpark
npm install

# 2. Set up environment
cp .env.local.example .env.local
# Edit .env.local with your Firebase + MySQL credentials

# 3. Set up MySQL (one-time)
brew install mysql
brew services start mysql
mysql -u root -p < database/schema.sql
mysql -u root -p bnmit_smartpark < database/sample-data.sql

# 4. Run
npm run dev
```

Open http://localhost:3000 — done.

---

##  Routes / Pages

```
Public:
├── /                  Premium landing page with intro splash
├── /login             Email magic-link sign-in
├── /privacy           Privacy policy
├── /terms             Terms of service
└── /about             About this project

User (after login):
├── /dashboard         Live user home
├── /report            Submit a report
├── /scan              AI plate scanner (Tesseract.js OCR)
├── /my-reports        Personal report history
├── /feed              Campus-wide live feed

New v2 features:
├── /predict           ML parking forecast
├── /analytics         Live SQL-powered charts
├── /zones             Interactive zone map
├── /leaderboard       Top reporters (gamification)
├── /lookup            Anonymous vehicle owner messaging
├── /visitor-pass      QR pass generator for guests
└── /sql-playground    Live SQL query executor (faculty demo!)

Admin:
├── /security          Security guard dashboard
└── /admin             SQL admin viewer

API:
├── /api/sql/users         CRUD users
├── /api/sql/reports       CRUD reports (PATCH for resolve)
├── /api/sql/vehicles      Vehicle lookup
├── /api/sql/stats         Aggregated stats (summary, zones, daily, top-reasons)
├── /api/sql/leaderboard   Top reporters JOIN+GROUP BY
└── /api/sql/query         Safe SELECT-only query runner
```

---

##  Database Architecture

### Hybrid SQL + NoSQL

```
MySQL (relational, 3NF)         Firestore (NoSQL)
─────────────────────────       ─────────────────────────
✓ Master records                ✓ Real-time updates
✓ 9 normalized tables           ✓ Live announcements
✓ Foreign-key integrity         ✓ User session
✓ Views + procedures            ✓ Email magic link auth
✓ Triggers                      ✓ Notifications
✓ Analytics queries             ✓ Activity feed sync
```

### MySQL Schema (Normalized to 3NF)

```
9 tables (all in 3NF):

departments       → BNMIT departments
roles            → user roles (student/staff/security/admin)
users            → master user records (firebase_uid bridge)
vehicles         → registered vehicles
parking_zones    → Block A/B/C, faculty, visitor lots
report_reasons   → category lookup
reports          → core reporting table (joins everything)
parking_announcements → security broadcasts
slot_logs        → gate in/out events for analytics

+ 3 VIEWS (vw_reports_full, vw_zone_stats, vw_daily_report_summary)
+ 2 STORED PROCEDURES (sp_resolve_report, sp_update_zone_occupancy)
+ 2 TRIGGERS (trg_prevent_self_report, trg_user_update)
```

---

##  AI Plate Recognition (improved)

**v2 improvements:**
- Grayscale conversion with contrast boost
- Adaptive thresholding for shadow handling
- Character whitelist (digits + uppercase only)
- Single-line page segmentation
- Dual-pass OCR (raw + preprocessed)
- Side-by-side preview shows the AI's work

**Pipeline:**
```
Camera → Image → [grayscale → contrast → threshold] → Tesseract OCR
       → Regex pattern match (Indian plates) → Plate number
```

---

##  Lab Rule Compliance

| Rule | How v2 satisfies it |
|------|---------------------|
| SQL + NoSQL integration | MySQL (master) + Firestore (live), bridged via API |
| 3NF normalization | 9 tables, justified in schema.sql comments |
| Database security | Triggers, FK constraints, prepared statements, parameterized queries |
| Recent trend | AI (Tesseract.js OCR) + ML (parking prediction) |
| Societal concern | Campus parking, emergency vehicle access |
| Web interface | Next.js + HTML + JavaScript |
| Documentation | README, SETUP-GUIDE, ER-diagram.txt, schema comments |

---

##  Demo Sequence (for faculty)

1. **Open landing page** — see new splash + editorial design
2. **Sign in** with BNMIT email
3. **Try AI Scanner** — show the before/after image preprocessing
4. **Submit a report** — instant success
5. **Open `/admin`** in new tab — see the report in MySQL
6. **Open `/sql-playground`** — run a live JOIN query
7. **Open `/leaderboard`** — show the JOIN+GROUP BY SQL
8. **Open `/predict`** — ML prediction explanation
9. **Open `/analytics`** — live SQL aggregations
10. **Open `/security`** → mark resolved → watch dashboard update in real time
11. **Open `/zones`** — interactive map
12. **Open `/visitor-pass`** — generate QR

That sequence proves every single rule in under 6 minutes.

---

##  Project Structure

```
bnmit-smartpark/
├── database/
│   ├── schema.sql              # MySQL 3NF schema
│   ├── sample-data.sql          # Test data
│   └── ER-diagram.txt          # ER notes + dbdiagram DSL
├── public/
│   └── favicon.svg             # New logo
├── src/
│   ├── app/                    # 19 pages + 6 API routes
│   ├── components/
│   │   ├── IntroSplash.jsx     # Premium curtain reveal
│   │   └── Logo.jsx            # Custom SVG logo system
│   └── lib/
│       ├── firebase.js         # NoSQL connection
│       └── mysql.js            # SQL connection pool
├── .env.local.example
├── package.json
├── README.md                   # ← you're here
└── SETUP-GUIDE.md
```

---


---

## Built with

Next.js 16 · React 19 · Tailwind CSS v4 · Firebase Firestore · MySQL 8 · Tesseract.js · Lucide React

---

Made with ❤️ for the BNMIT community · v2.0 — Edition · 2026
