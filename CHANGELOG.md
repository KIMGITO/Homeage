# Changelog

All notable changes to the Homage Logistics Platform will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

---

## [2.4.0] - 2026-07-23

### Fixed
- **Global Swipe Actions & Delete System**: Integrated `AppSwipeable` across all platform modules (Messages, Conversations, Notifications, Calls, Deliveries, Wallet Transactions, Locations, Users, Riders, Shops).
- **Optimistic Undo/Restore Engine**: Resolved issue where deleted items did not immediately reappear in active views when pressing Undo. Implemented `dispatchRestoreToStores` in `useTrashArchiveStore` to update Zustand stores instantly and maintain list position (`originalIndex`).
- **Call History Restoration**: Fixed bug in `callHistoryStore` where `onExecuteDeleteStoreAction` was re-adding items during soft deletion.
- **Wallet Ledger Undo**: Added `'transaction'` itemType support in `trashArchiveStore` for wallet transactions.

### Added
- **Bidirectional Swipe Gestures**: Swipe left for soft delete (red trash indicator), swipe right for archive (blue archive indicator) triggering at ~25% drag threshold.
- **Comprehensive Project Documentation**: Added `README.md`, proprietary `LICENSE`, `CHANGELOG.md`, `CONTRIBUTING.md`, `SECURITY.md`, and `CODE_OF_CONDUCT.md`.

---

## [2.3.0] - 2026-07-15

### Added
- **Trash & Archive Sheets**: Universal bottom sheet panels with filter tabs, bulk restore, permanent purge, and 30-day retention cleanup.
- **Location Tariff Negotiator**: Shop custom price request workflow with dispatcher approval pipeline.

---

## [2.0.0] - 2026-06-01

### Added
- Initial release of Homage Logistics platform featuring Dispatcher Portal, Mobile Rider View, and Real-Time Call overlay.
