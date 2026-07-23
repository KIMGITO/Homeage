# Homage Logistics - Supabase Authentication & Database Backend Documentation

This document describes the complete, production-ready backend architecture built for **Homage Logistics** using **Supabase Auth, PostgreSQL, Supabase Edge Functions, Row-Level Security (RLS), and Custom SMTP Providers**.

---

## Architecture Overview

- **Database**: Supabase PostgreSQL with custom extension triggers and security policies.
- **Authentication**: Role-based access control (RBAC) supporting `SHOP`, `RIDER`, and `DISPATCHER`.
- **Custom SMTP Provider**: Decoupled from Supabase's default templates, using dedicated Edge Functions to deliver emails via **Resend**, **SendGrid**, **Amazon SES**, or **Zoho SMTP**.
- **Edge Functions**: 12 single-responsibility functions handling OTP generation, email dispatch, rider approval, dispatcher creation, registration, and password management.
- **Service Layer**: Clean TypeScript service classes (`AuthService`, `EmailService`, `OTPService`, `NotificationService`, `ProfileService`, `DispatcherService`, `RiderService`, `ShopService`, `UserService`, `AuditService`) keeping all business logic out of API routes.
- **Validation**: Strict Zod schemas validating emails, passwords, international phone numbers, OTPs, and registration payloads.

---

## 1. Database Schema (`supabase/migrations/00001_auth_backend.sql`)

### Key Tables & Objects

1. `profiles`: Extends `auth.users` with `email`, `phone`, `full_name`, `role`, `account_status`, `is_email_verified`, `avatar_url`.
2. `shops`: Contains merchant-specific details (`business_name`, `business_location`, `contact_person`, `tax_id`).
3. `riders`: Contains fleet rider credentials (`vehicle`, `plate_number`, `national_id`, `emergency_contact`, `payment_model`, `commission_rate`, `base_salary`, `is_on_duty`, `cash_pouch_balance`, `wallet_balance`).
4. `dispatchers`: Contains internal staff records (`staff_number`, `position`, `department`).
5. `otp_codes`: Tracks 6-digit authorization codes, expirations, attempt limits, and verification status.
6. `user_sessions`: Records device IP addresses, user agents, and active login sessions.
7. `audit_logs`: Immutably logs administrative actions (`RIDER_APPROVED`, `USER_SUSPENDED`, `USER_ACTIVATED`).
8. `notification_tokens`: Stores FCM push notification device tokens.
9. `user_preferences`: Stores user-specific settings (`push_enabled`, `email_enabled`, `sms_enabled`, `theme`, `language`).
10. `email_logs`: Tracks dispatched email messages, SMTP providers, and delivery statuses.

---

## 2. Row-Level Security (RLS) Matrix

| Table | Anonymous | Authenticated (Self) | Dispatcher |
| :--- | :--- | :--- | :--- |
| `profiles` | Denied | Read/Update Own Record | Read/Update All Records |
| `shops` | Denied | Read/Update Own Record | Read/Update All Records |
| `riders` | Denied | Read/Update Own Record | Read/Update All Records |
| `dispatchers` | Denied | Read Own Record | Read/Update All Records |
| `audit_logs` | Denied | Denied | Read All Logs |
| `user_preferences` | Denied | Read/Update Own Record | Read/Update Own Record |

---

## 3. PostgreSQL Functions & Triggers

- `create_profile()`: Trigger function automatically executed whenever a new user registers in `auth.users`. Sets rider accounts to `PENDING_VERIFICATION` and shop accounts to `ACTIVE`.
- `generate_otp(email, phone, purpose)`: Generates a 6-digit OTP valid for 10 minutes, invalidating previous codes for that email.
- `verify_otp(email, code, purpose)`: Validates code, tracks invalid attempt counts (max 5), marks used, and updates email verification status.
- `expire_otp(email, purpose)`: Explicitly invalidates stale active codes.
- `approve_rider(rider_id, dispatcher_id)`: Promotes a pending rider's account status to `APPROVED` and creates an audit record.
- `suspend_user(target_id, dispatcher_id, reason)`: Suspends account access and logs the security action.
- `activate_user(target_id, dispatcher_id)`: Reinstates suspended account access.
- `log_activity(...)`: Inserts a structured entry into `audit_logs`.
- `send_notification_record(...)`: Creates an entry in `email_logs`.

---

## 4. Supabase Edge Functions (`supabase/functions/`)

Each Edge Function adheres to the unified response contract:

```json
{
  "success": true,
  "message": "Human readable description",
  "data": { ... },
  "error": null,
  "statusCode": 200
}
```

### Deployed Edge Functions:

1. `send-auth-otp`: Generates and delivers 6-digit verification code via custom SMTP provider.
2. `verify-auth-otp`: Validates 6-digit verification code.
3. `forgot-password`: Dispatches password reset code to requested email address.
4. `reset-password`: Validates code and updates account password with security alert notification.
5. `send-email`: Generic custom SMTP wrapper supporting **Resend**, **SendGrid**, **Amazon SES**, and **Zoho SMTP**.
6. `create-delivery-notification`: Logs delivery state change notification.
7. `send-push-notification`: Dispatches FCM mobile push notifications.
8. `approve-rider`: Dispatcher endpoint to approve pending rider registrations.
9. `create-dispatcher`: Internal staff account creation endpoint.
10. `register-shop`: Merchant shop registration endpoint.
11. `register-rider`: Rider fleet registration endpoint.
12. `update-profile`: Account profile update endpoint.

---

## 5. Service Layer Architecture (`src/services/backend/`)

The application isolates business logic inside modular TypeScript service classes:

- `AuthService`: Login, signup, logout, password resets, OTP requests.
- `EmailService`: HTML email rendering and delivery via custom SMTP APIs.
- `OTPService`: Code generation, expiration timers, and attempt limits.
- `NotificationService`: Push notification history and status tracking.
- `ProfileService`: User profile validation and updates.
- `DispatcherService`: Rider approvals/rejections, staff provisioning, account suspensions.
- `RiderService`: Rider registration payload parsing and initialization.
- `ShopService`: Merchant shop registration payload parsing and initialization.
- `UserService`: User account searching and role/status filtering.
- `AuditService`: Administrative security logging.

---

## 6. Custom SMTP Provider Setup Guide

Homage Logistics uses a dedicated custom SMTP pipeline for maximum deliverability and branding control.

### Supported Providers & Environment Variables

Add the following environment variables to `.env` or Supabase Secrets:

```env
SMTP_PROVIDER="RESEND" # Options: RESEND, SENDGRID, ZOHO, SES
SMTP_API_KEY="re_123456789"
SMTP_FROM_EMAIL="Homage Dispatch <notifications@homage.co.ke>"
```

---

## 7. Homage Branded HTML Email Templates

Re-usable HTML email templates in `src/features/auth/templates/emailTemplates.ts`:

1. **Registration OTP**: Displays 6-digit authorization code.
2. **Forgot Password**: Password reset authorization code.
3. **Password Changed**: Security confirmation timestamped message.
4. **Welcome**: Welcomes new Merchants and Riders to Homage Logistics.
5. **Account Approved**: Notifies riders when their national ID and vehicle details are verified.
6. **Account Suspended**: Details suspension reasons and dispatch contact info.
7. **Account Reactivated**: Reinstatement notification.

---

## 8. Deployment Commands

```bash
# 1. Apply PostgreSQL Migration
supabase db push

# 2. Deploy Edge Functions
supabase functions deploy send-auth-otp
supabase functions deploy verify-auth-otp
supabase functions deploy forgot-password
supabase functions deploy reset-password
supabase functions deploy send-email
supabase functions deploy create-delivery-notification
supabase functions deploy send-push-notification
supabase functions deploy approve-rider
supabase functions deploy create-dispatcher
supabase functions deploy register-shop
supabase functions deploy register-rider
supabase functions deploy update-profile

# 3. Set Custom SMTP Environment Secrets
supabase secrets set SMTP_PROVIDER=RESEND SMTP_API_KEY=your_key_here
```
