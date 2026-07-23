# Deployment & Migration Checklist - Homage Logistics

Target Supabase Project: `https://iirevcmgmjjtjrscukfi.supabase.co`

---

## 1. Database Migrations Audit

- [x] `00001_auth_backend.sql` (Profiles, Shops, Riders, Dispatchers, OTP Codes, Audit Logs)
- [x] `00002_communication_system.sql` (Conversations, Messages, User Presence, Notifications, Devices)
- [x] `00003_locations.sql` (Locations & Pricing Directory)
- [x] `00004_voice_calling.sql` (WebRTC Voice Calls & Signalling)
- [x] `00005_public_references.sql` (Public References Directory)
- [x] `00006_storage_buckets.sql` (Buckets & RLS for Profile Images, Attachments, Documents, Delivery Images)
- [x] `00007_realtime_setup.sql` (Realtime Publication for all live tables)
- [x] `00008_auth_and_rls_audit.sql` (Strict RLS enforcement across all roles)

### Execution Command
```bash
npx supabase db push
```

---

## 2. Storage Buckets Verification

Verify the following storage buckets exist in Supabase Console -> Storage:
1. `profile-images` (Public read, Authenticated upload)
2. `attachments` (Public read, Authenticated upload)
3. `documents` (Private read, Authenticated upload)
4. `delivery-images` (Public read, Authenticated upload)

---

## 3. Realtime Enablement Verification

Verify Realtime is enabled for the following tables in Supabase Console -> Database -> Publications (`supabase_realtime`):
- `deliveries`
- `conversations`
- `messages`
- `user_presence`
- `notifications`
- `calls`
- `active_calls`
- `call_signalling`
- `locations`

---

## 4. Edge Functions Deployment & Audit

Deploy all 47 Edge Functions to the project:

```bash
npx supabase functions deploy
```

Verify secrets are set in Supabase Console -> Settings -> Edge Functions:
- `SMTP_PROVIDER` (e.g. RESEND)
- `SMTP_API_KEY`
- `SMTP_FROM_EMAIL`

---

## 5. Firebase & FCM Configuration

1. Set `VITE_FIREBASE_*` variables in `.env`.
2. Upload `google-services.json` (Android) / `GoogleService-Info.plist` (iOS) into the Capacitor native projects.
3. Configure FCM VAPID Key for web push.

---

## 6. Client Application Validation

- [ ] `npm run dev`: Dev server starts on port 3000
- [ ] `npm run build`: Production bundle compiles cleanly
- [ ] `npx tsc --noEmit`: 0 TypeScript errors
- [ ] Mobile/Capacitor sync: `npx cap sync` succeeds
