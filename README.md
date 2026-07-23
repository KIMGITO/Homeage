# Homage Logistics Platform

**Quick. Convenient. Reliable.**

Homage Logistics is an enterprise-grade, multi-portal logistics and delivery dispatching platform designed for high-density urban logistics operations. Built with React, TypeScript, Tailwind CSS, and Zustand, the system provides real-time delivery tracking, rider dispatching, location tariff management, embedded calling/chat communications, and a resilient, optimistic global swipe soft-delete and archive system with instant 10-second undo recovery.

---

## 🌟 Core Features & Capability Matrix

### 🚀 Global Swipe & Universal Undo Engine
- **Universal Swipe Gestures**: Seamless bidirectional swipe-to-delete (swipe left) and swipe-to-archive (swipe right) across all platform lists (Deliveries, Notifications, Messages, Call Logs, Rider Wallet Ledger, Locations, Users).
- **Optimistic Soft Delete & Soft Archive**: Immediate UI removal with underlying persistence in `useTrashArchiveStore`.
- **Instant 10-Second Undo Restoration**: Reverts soft-deleted or archived items back into their precise position in active feature lists without requiring a page refresh.
- **Centralized Trash & Archive Sheets**: Filterable management sheets with bulk restoration, permanent purge, and 30-day automatic retention cleanup.

### 📱 Mobile Rider & Portal Interfaces
- **Dispatcher Portal**: High-density operational dashboard featuring live active delivery monitoring, rider fleet dispatching, location pricing adjustments, and wallet ledgers.
- **Rider Portal**: Mobile-first touch interface with slide-to-accept delivery cards, stage updates (Picked Up, In Transit, Delivered), and earnings wallet summaries.
- **Shop & Customer Views**: Simplified delivery creation, live reference tracking, and communication shortcuts.

### 📍 Intelligent Location & Tariff Engine
- **CBD & Zone Pricing Engine**: Zone-based standard tariffs and custom negotiated location rates.
- **Negotiation Workflow**: Shop price request submission and dispatcher approval/rejection pipeline with automated location master table insertion.

### 💬 Real-Time Communications & Calling
- **Embedded Voice Calling**: Simulated WebRTC voice caller overlay with duration tracking and call history logs.
- **Direct Messaging & Notifications**: Unified chat conversations and push notification alerts with deep links.

---

## 🛠 Tech Stack & Architecture

- **Frontend Framework**: React 18 with TypeScript & Vite
- **Styling**: Tailwind CSS v4, custom CSS variables for light/dark dynamic themes
- **State Management**: Zustand with persistent storage (`zustand/middleware`)
- **Animations & Gestures**: `motion/react` for layout transitions and Framer-motion style gestures
- **Icons**: `lucide-react`
- **Backend Simulation**: Supabase Auth/DB client stubs with local storage persistence and audit logging

---

## 📂 Directory Structure

```
/src
 ├── components/
 │    ├── common/          # Reusable UI controls (AppSwipeable, Header, Trash/Archive sheets, Undo snackbar)
 │    ├── dispatcher/      # Dispatcher portal views and management dashboards
 │    ├── inputs/          # Standardized form input components
 │    └── mobile/          # Mobile-optimized cards, bottom sheets, and navigation bars
 ├── features/
 │    ├── calling/         # Call interface, stores, and history logs
 │    ├── communication/   # Messaging, chat windows, notifications, and stores
 │    ├── location/        # Location tariffs, negotiation flows, and stores
 │    └── rider/           # Rider view, active delivery cards, and earnings ledger
 ├── services/
 │    ├── backend/         # TrashArchiveService, AuditService, Supabase client
 │    └── nativeService.ts # Haptic feedback and native OS wrappers
 ├── store/                # Global logistics store & core state
 └── stores/               # TrashArchiveStore, DeliveryStore, AuthStore
```

---

## ⚡ Getting Started

### Prerequisites
- Node.js (v18.0.0 or higher)
- npm or bun

### Installation
```bash
# Clone the repository
git clone https://github.com/homage-logistics/platform.git

# Navigate to project directory
cd platform

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will launch at `http://localhost:3000`.

---

## 🔒 Security & Compliance

Homage Logistics strictly adheres to data privacy standards and enterprise soft-delete compliance. Permanent deletion of records is logged in audit logs and restricted to authorized administrative users.

For details, refer to [SECURITY.md](./SECURITY.md) and [LICENSE](./LICENSE).
