# Fort Peck Hotel — Direct Guest Website & Staff Reception Platform

A unified dual-mode hospitality web application built for **The Fort Peck Hotel** (`175 S. Missouri Street, Fort Peck, MT 59223`, Est. 1934), a 2-story, 24-room Swiss Chalet timber lodge on the National Register of Historic Places.

The application pairs a public guest-facing hotel website and direct booking engine with an integrated real-time staff reception, housekeeping, automated room assignment, and maintenance dispatch portal—sharing live room inventory and reservation state across both modes.

---

## Features

### Public Guest Website
- **Hero & Live Availability Bar**: Quick date and guest selector displaying real-time room readiness synced from the front desk.
- **Visual Rooms Catalog**: Filterable catalog across all five 1934 Swiss Chalet room styles (*Classic 1934 Double & Twin*, *Clawfoot Heritage Room*, *Rocking-Chair Porch Room*, *Chief Engineer's Corner Suite*, and *Accessible Ground-Floor Room*) with custom room photography, room-detail lightbox, and live ready room numbers.
- **Direct Reservations & Mock Payments**: Online booking modal capturing stay preferences (floor level, clawfoot tub vs. walk-in shower, scenery view, quiet wing, porch access), supporting either simulated online card payment (`Pay Now (Mock)`) or pay-at-front-desk holds with automatic 8% Montana lodging tax calculation.
- **Mock Confirmation Emails**: Generates and previews realistic confirmation, booking-modification, payment-receipt, and cancellation emails in an interactive inbox preview modal.
- **Self-Service Booking Management**: Guests can look up any reservation by confirmation code (e.g. `FPH-3401`, `FPH-3402`) to modify dates, guest counts, room category, or notes, settle remaining balances via mock payment, preview confirmation emails, or cancel under the 48-hour policy.
- **1934 Heritage, Dining & Area Guide**: Property history, seasonal *Fort Peck Dining Room* and *Timber Lounge* overview, and nearby Missouri River Country landmarks.
- **Policies & FAQ**: Clear stay policies (check-in/out, 48-hour cancellation, deposits, pets/service animals, boat & trailer parking, quiet hours) and an interactive FAQ accordion.
- **In-Stay Maintenance Reporting**: Guests can submit room or property maintenance issues directly to the staff dispatch queue.

### Staff Reception Portal
- **Front Desk Ledger**: Unified reservation table for arrivals, in-house guests, departures, and full history with Express Check-In, Walk-In Registration, Check-Out & Folio Settlement, Brass Key & After-Hours Porch PIN log, and printable Guest Folio receipts.
- **Real-Time 24-Room Status Tracker**: Visual floor-by-floor status matrix (`Available`, `Needs Cleaning`, `Cleaning in Progress`, `Occupied`, `Maintenance OOO`) with 1-click `Needs Cleaning → Available` housekeeping release, compact Grid / Photos view toggle, and photo-equipped room inspection modal.
- **Automated Room Assignment Optimizer**: Scores and matches pending arrivals strictly against rooms marked `Available`, factoring in guest preferences, returning patron upgrades, quiet wing placement, and floor turnover clustering—supporting both single-guest assignment and one-click batch optimization.
- **Maintenance & Work Order Module**: Full lifecycle tracking (`Open`, `In Progress`, `Resolved`), urgency levels, automatic Out-of-Order room locking, technician assignment across the on-site roster, and controlled room release back to `Available` or `Needs Cleaning` upon resolution.

---

## Tech Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 8
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **State & Persistence**: React state persisted locally in `localStorage` (with 1-click sample data reset in the Staff Portal)

---

## Getting Started

### Prerequisites
- Node.js 20+ (or Bun)
- npm 10+

### Installation

```bash
npm install
```

### Environment Variables

Copy `.env.example` to `.env` if you plan to configure custom runtime URLs or environment values:

```bash
cp .env.example .env
```

### Development Server

Starts the Vite development server on port `3000`:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start development server on port 3000 |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run clean` | Remove build output artifacts |

---

## Project Structure

```text
.
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── .env.example
├── .gitignore
└── src/
    ├── App.tsx                         # Root dual-mode shell & shared live hotel state
    ├── main.tsx                        # Application entry point
    ├── index.css                       # Global Tailwind CSS & typography rules
    ├── assets/images/                  # Property & room category photography
    ├── data/
    │   ├── hotelProfile.ts             # Fort Peck Hotel profile, room categories, policies & FAQs
    │   ├── mockHotelData.ts            # Seeded 24-room inventory, guests, reservations & tickets
    │   └── roomImages.ts               # Centralized room & property image registry
    ├── types/
    │   └── hotel.ts                    # TypeScript interfaces for rooms, guests, bookings & tickets
    ├── utils/
    │   └── assignmentEngine.ts         # Available-only room scoring & batch assignment solver
    └── components/
        ├── PublicWebsite.tsx           # Guest-facing hotel website, visual catalog & Policies/FAQ
        ├── PublicBookingModal.tsx      # Direct booking flow with mock payment & email trigger
        ├── ManageBookingModal.tsx      # Guest self-service reservation lookup, edit, pay & cancel
        ├── MockEmailModal.tsx          # Simulated inbox confirmation/receipt/cancellation preview
        ├── GuestIssueModal.tsx         # In-stay guest maintenance submission modal
        ├── TopNav.tsx                  # Staff portal header & navigation
        ├── StatsBar.tsx                # Live occupancy, availability, housekeeping & maintenance KPIs
        ├── FrontDeskArrivals.tsx       # Front desk reception ledger table
        ├── RoomStatusTracker.tsx       # Real-time 24-room status grid & housekeeping turnover controls
        ├── AutoAssignmentOptimizer.tsx # Automated available-only room matching console
        ├── MaintenanceModule.tsx       # Work order tracking, technician assignment & resolution
        ├── CheckInModal.tsx            # Express check-in with available-only selector & room preview
        ├── CheckOutModal.tsx           # Folio settlement & automatic Needs Cleaning trigger
        ├── WalkInModal.tsx             # Walk-in guest registration from Available rooms
        ├── KeycardEncoderModal.tsx     # 1934 brass key ledger & after-hours front porch PIN
        └── FolioReceiptModal.tsx       # Printable itemized guest folio receipt
```

---

## Notes on Demo Mode

- **Simulated Payments & Emails**: Online card payments and confirmation/cancellation emails are mocked client-side for demonstration purposes—no real charges are processed and no external emails are transmitted.
- **Local Persistence**: Changes made across bookings, room statuses, check-ins, and maintenance tickets are saved in your browser's `localStorage`. Click **Reset** in the Staff Portal summary bar at any time to restore the initial 24-room sample dataset.
