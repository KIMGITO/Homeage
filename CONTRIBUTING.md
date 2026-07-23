# Contributing Guidelines

Thank you for your interest in contributing to **Homage Logistics Platform**.

> **Note**: This is a proprietary repository owned by **Homage Logistics Ltd**. Contributions are restricted to authorized internal team members and approved enterprise contributors.

---

## 🔒 Access & Permissions

Before submitting code, ensure:
1. You have an active Developer Authorization Agreement on file with Homage Logistics Ltd.
2. You have signed the internal Contributor Non-Disclosure Agreement (NDA).

---

## 🛠 Development Workflow

### 1. Branch Naming Conventions
Follow the structured branch naming scheme:
- `feature/short-description` (e.g., `feature/swipe-undo-restore`)
- `fix/issue-description` (e.g., `fix/location-tariff-modal`)
- `refactor/component-name` (e.g., `refactor/rider-wallet-view`)

### 2. Code Style & Standards
- **TypeScript**: Strict type definitions required (`noImplicitAny`). Do not use `any` unless explicitly required for external vendor payloads.
- **Components**: Functional components with React 18 hooks.
- **Styling**: Tailwind CSS utility classes using existing theme CSS variables (`var(--bg-card)`, `var(--text-main)`).
- **Icons**: Exclusively use `lucide-react`.

### 3. Verification & Testing
Before opening a Pull Request:
```bash
# Verify TypeScript & ESLint rules
npm run lint

# Build the production bundle
npm run build
```

---

## 📝 Commit Message Guidelines

We follow Conventional Commits format:
- `feat: add universal swipe gesture to rider ledger`
- `fix: resolve optimistic undo restore in conversation store`
- `docs: update setup and API documentation`

---

## 📩 Support & Inquiries

For technical questions or authorization requests, contact the engineering lead at `dev@homage.co.ke`.
