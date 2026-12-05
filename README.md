# ARUNODAYA LUXURY REAL ESTATE — Full-Stack Real Estate Portal

A complete, modern, and professional **Full-Stack Real Estate Portal** built with **React.js + Vite** (Frontend), **Node.js REST API (`server.js`)** (Backend), and **SQLite** (Relational Database via `node:sqlite`).

---

## Architecture & Tech Stack

```
┌───────────────────────────────────────────┐
│     React.js + Vite Frontend (`src/`)     │
│  (React Hooks, Router DOM, Pure CSS, JSX) │
└─────────────────────┬─────────────────────┘
                      │ /api -> http://localhost:3000
                      ▼
┌───────────────────────────────────────────┐
│     Node.js REST API Server (`server.js`) │
│  (`backend/routes.js`, `auth.js`, `db.js`)│
└─────────────────────┬─────────────────────┘
                      │
                      ▼
┌───────────────────────────────────────────┐
│     SQLite Database (`realestate.db`)     │
│   (ACID Relational Storage, node:sqlite)  │
└───────────────────────────────────────────┘
```

| Layer | Technology | Key Capabilities |
|---|---|---|
| **Frontend** | React.js 18, Vite 5, React Router DOM, Pure CSS, Lucide Icons | Responsive UI, Forest Green / White / Gold palette, Property Cards (Grid/List), A–Z Destination & Type Filters, Galleries, Mortgage Estimator, Admin Console |
| **Backend** | Node.js HTTP Engine (`server.js`, `backend/routes.js`, `backend/auth.js`) | Zero-dependency REST API, PBKDF2 SHA-512 password hashing (`node:crypto`), Session Token Management, CORS, File Uploads |
| **Database** | SQLite (`realestate.db` via `node:sqlite`, `backend/db.js`) | Relational Tables, Foreign Keys, Indexes, Persistent CRUD for Properties, Users, Reviews, Inquiries, Seller Submissions, Transactions, and Settings |

---

## 📋 Full-Stack Requirements Implementation

### 1. Property Listings
- High-resolution architectural photography, formatted currency prices, locations, and specifications (Beds, Baths, Sq Ft, Garage, Year Built).
- Fetched dynamically from SQLite via `GET /api/properties`.
- Supports both **Grid View** and **List View** rendering.

### 2. Property Filters & Search
- **Live Text Search**: Title, description, and location keyword matching.
- **Status Filter**: *All*, *For Sale*, *For Rent*.
- **Architecture Filter**: *Villa*, *Penthouse*, *House*, *Townhouse*, *Apartment*.
- **Location Filter**: *Beverly Hills*, *Manhattan*, *Miami Beach*, *Aspen*, *Austin*, *Malibu*.
- **Price Range Filter**: Min Price and Max Price query constraints.
- **Bedrooms Filter**: *Any*, *1+*, *2+*, *3+*, *4+*, *5+*.
- **Sorting**: *Featured First*, *Price: Low to High*, *Price: High to Low*, *Newest First*, *Largest Area*.
- Powered directly by SQL queries: `SELECT * FROM properties WHERE ... ORDER BY ...`.

### 3. Contact Owner & Showing Scheduling
- Interactive **Schedule Showing / Contact Owner** modal on each property.
- Captures buyer name, email, phone, preferred tour date, tour type (*In-Person Escorted*, *Virtual Video*, *Prospectus Request*), and message.
- Persists into the SQLite `inquiries` database table via `POST /api/inquiries`.
- Inquiries are directly viewable and manageable by Administrators inside the Admin Console.

### 4. Favorite Properties
- Users can click the animated heart icon to bookmark properties.
- Relational mapping stored in SQLite `favorites` table (`user_id`, `property_id`) via `POST /api/favorites/:id`.
- Automatically retrieves user-specific shortlisted estates on page load.
- One-click *Clear All Favourites* supported.

### 5. Admin Panel & Operations Console
- **Live Database KPIs**: Total Properties, Active For Sale, Active For Rent, Cumulative Valuation ($M), and Total Inquiries.
- **Dual Management Tabs**:
  1. **Manage Properties**: Add new listing, edit existing specifications, delete listing, and search table.
  2. **Contact Inquiries**: Review buyer messages, contact details, requested tour dates, and update status (*New*, *Contacted*, *Scheduled*, *Closed*).
- All changes update the database in real-time.

### 6. Database Integration
- SQLite database (`realestate.db`) initialized automatically on startup.
- Tables:
  - `users`: User identity, hashed passwords, salts, and roles.
  - `properties`: Complete property specifications, pricing, and JSON media.
  - `favorites`: Foreign-keyed user shortlisted properties.
  - `inquiries`: Buyer tour bookings and contact messages.
  - `sessions`: Active bearer authentication tokens.

### 7. User Authentication
- Frontend + Backend user authentication.
- Cryptographic password hashing using **PBKDF2 with SHA-512** and 16-byte random salts.
- Roles: `admin` (Executive privileges, CRUD operations, Inquiries view) and `client` (Browsing, Inquiries, Favorites).
- 1-Click Evaluation Credentials:
  - **Admin**: `admin@verdant.com` / `password123`
  - **Client**: `user@verdant.com` / `password123`

---

## 📁 Repository Structure

```
Realstate/
├── realestate.db                # SQLite Relational Database file (Auto-created)
├── server.js                    # Full-Stack Node.js HTTP Server + Static Host
├── preview.html                 # Instant zero-dependency Full-Stack browser client
├── package.json                 # Project configuration
├── index.html                   # Vite React application entry
├── vite.config.js               # Vite bundler configuration
├── README.md                    # System documentation
│
├── backend/                     # Node.js + SQLite REST API Layer
│   ├── auth.js                  # PBKDF2 hashing, sessions, and token verification
│   ├── db.js                    # Database connection, schemas, and seeding
│   ├── routes.js                # REST API endpoints & business logic
│   └── southIndiaCatalog.js     # Catalog seeding adapter
│
├── public/                      # Static property photos & assets
├── scripts/                     # Asset utility scripts
│
└── src/                         # React.js Frontend Source
    ├── App.jsx                  # Main routing & provider composition
    ├── main.jsx                 # Mount point
    ├── index.css                # White, Beige, Dark Green custom CSS design system
    ├── context/
    │   ├── PropertyContext.jsx  # Syncs with /api/properties + fallback
    │   ├── AuthContext.jsx      # Syncs with /api/auth + tokens
    │   ├── FavoritesContext.jsx # Syncs with /api/favorites
    │   └── ToastContext.jsx     # Feedback notifications
    ├── components/
    │   ├── Navbar.jsx           # Responsive header & mobile drawer
    │   ├── Footer.jsx           # Luxury footer & newsletter
    │   ├── PropertyCard.jsx     # Reusable property card (Grid/List)
    │   ├── SearchBar.jsx        # Hero search bar
    │   ├── FilterBar.jsx        # Complete filter, sort & view controls
    │   ├── Modal.jsx            # Animated dialog
    │   ├── InquiryModal.jsx     # Contact owner / tour booking modal
    │   └── MortgageCalculator.jsx # Financing estimator
    └── pages/
        ├── Home.jsx             # Hero, featured estates, locations & testimonials
        ├── Properties.jsx       # Complete catalog with real-time filters
        ├── PropertyDetails.jsx  # Gallery, specs, amenities & contact owner
        ├── Favorites.jsx        # Saved properties shortlist
        ├── Auth.jsx             # Login & Registration with demo helpers
        └── AdminDashboard.jsx   # Properties CRUD + Contact Inquiries manager
```

---

## How to Run the Full-Stack Application

### Terminal 1: Start Node.js + SQLite Backend Server (Port 3000)
```powershell
node server.js
```
* REST API Base: `http://localhost:3000/api/`

### Terminal 2: Start React + Vite Frontend (Port 5173)
```powershell
npm run dev
```
* Open: `http://localhost:5173/` (Vite proxies `/api` requests to `http://localhost:3000`)

### Build & Preview Production Frontend
```powershell
npm run build
npm run preview
```

---

## 🔑 Demo Evaluation Credentials

| Account Role | Email Address | Password | Permissions |
|---|---|---|---|
| **Administrator** | `admin@verdant.com` | `password123` | Full Admin Console, Property Add/Edit/Delete, View Inquiries, Database Metrics |
| **Client Member** | `user@verdant.com` | `password123` | Property Browsing, Save Favourites, Schedule Private Tours |
