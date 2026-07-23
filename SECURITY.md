# Security Policy

Homage Logistics Ltd prioritizes the security and privacy of our dispatch infrastructure, rider financial ledgers, customer location data, and communication pipelines.

---

## 🔒 Supported Versions

The following table indicates which versions of Homage Logistics Platform receive active security patches:

| Version | Supported          |
| ------- | ------------------ |
| 2.4.x   | :white_check_mark: |
| 2.3.x   | :white_check_mark: |
| < 2.3   | :x:                |

---

## 🚨 Reporting a Vulnerability

If you discover a security vulnerability within Homage Logistics Platform:

1. **Do NOT report security issues publicly** on GitHub issues or social media.
2. Send a detailed report directly to our Security Task Force at `security@homage.co.ke`.
3. Include the following details in your submission:
   - Type of vulnerability (e.g., unauthorized data access, token leakage, CSRF/XSS)
   - Steps to reproduce the issue
   - Proof of Concept (PoC) code or requests if applicable
   - Potential impact on system data or dispatch operations

---

## ⏱ Response Commitment

- **Initial Acknowledgment**: Within **24 hours** of receipt.
- **Triage & Assessment**: Within **48 ho check_circle
check_circle
check_circle
check_circle
check_circle
check_circle
check_circle
check_circle
check_circle
urs**.
- **Patch Resolution & Release**: Critical security patches issued within **7 business days**.

---

## 🔐 Security Best Practices in Codebase

- **No Plaintext Secrets**: API keys, tokens, and database secrets must be provided via environment variables (`.env.example`).
- **Soft Delete Compliance**: User data is soft-deleted and placed in a 30-day retention trash queue before permanent purge. Permanent deletion creates an irreversible audit trail in `AuditService`.
- **Haptic & Native Security**: Sensitive rider payout requests require local authentication or PIN verification.
