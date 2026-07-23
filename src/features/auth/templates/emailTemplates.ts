// ====================================================================
// HOMAGE LOGISTICS - BRANDED HTML EMAIL TEMPLATES
// Homage Navy (#0f172a), Brand Indigo (#6366f1), Accent Emerald/Amber
// ====================================================================

const EMAIL_HEADER = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Homage Logistics</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 0; color: #1e293b; }
    .container { max-width: 580px; margin: 30px auto; background-color: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05); }
    .header { background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%); padding: 28px 24px; text-align: center; }
    .brand-title { color: #ffffff; font-size: 22px; font-weight: 900; letter-spacing: -0.5px; margin: 0; }
    .brand-subtitle { color: #818cf8; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; margin-top: 4px; }
    .body-content { padding: 32px 28px; }
    .heading { font-size: 18px; font-weight: 800; color: #0f172a; margin-top: 0; margin-bottom: 12px; }
    .text { font-size: 14px; line-height: 1.6; color: #475569; margin-bottom: 20px; }
    .otp-box { background-color: #f1f5f9; border: 2px dashed #6366f1; border-radius: 12px; padding: 18px; text-align: center; font-family: monospace; font-size: 32px; font-weight: 900; color: #4338ca; letter-spacing: 8px; margin: 24px 0; }
    .btn { display: inline-block; background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%); color: #ffffff !important; font-weight: 800; font-size: 14px; text-decoration: none; padding: 12px 28px; border-radius: 10px; box-shadow: 0 2px 8px rgba(99, 102, 241, 0.3); }
    .badge-approved { display: inline-block; background-color: #ecfdf5; color: #047857; font-weight: 800; font-size: 12px; padding: 6px 14px; border-radius: 20px; border: 1px solid #a7f3d0; }
    .badge-suspended { display: inline-block; background-color: #fef2f2; color: #b91c1c; font-weight: 800; font-size: 12px; padding: 6px 14px; border-radius: 20px; border: 1px solid #fecaca; }
    .footer { background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 20px; text-align: center; font-size: 12px; color: #94a3b8; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="brand-title">HOMAGE LOGISTICS</div>
      <div class="brand-subtitle">EXPRESS PARCEL & DISPATCH SYSTEM</div>
    </div>
    <div class="body-content">
`;

const EMAIL_FOOTER = `
    </div>
    <div class="footer">
      <p style="margin:0 0 6px 0;">Homage Logistics Central Dispatch Desk &bull; Nairobi, Kenya</p>
      <p style="margin:0;">Support: +254 700 000 000 &bull; support@homage.co.ke</p>
    </div>
  </div>
</body>
</html>
`;

export interface EmailTemplateData {
  recipientName?: string;
  otpCode?: string;
  actionUrl?: string;
  reason?: string;
  role?: string;
  timestamp?: string;
}

export const emailTemplates = {
  // 1. Registration OTP
  registrationOtp: (data: EmailTemplateData): { subject: string; html: string } => ({
    subject: 'Homage Logistics - Your Registration Security OTP Code',
    html: `
      ${EMAIL_HEADER}
        <h2 class="heading">Verify Your Email Address</h2>
        <p class="text">Hello <strong>${data.recipientName || 'Valued User'}</strong>,</p>
        <p class="text">Thank you for joining Homage Logistics. Please enter the following 6-digit One-Time Password (OTP) to complete your account registration:</p>
        <div class="otp-box">${data.otpCode || '000000'}</div>
        <p class="text" style="font-size: 12px; color: #64748b;">This OTP code is valid for <strong>10 minutes</strong>. Do not share this code with anyone, including Homage staff.</p>
      ${EMAIL_FOOTER}
    `,
  }),

  // 2. Forgot Password OTP
  forgotPassword: (data: EmailTemplateData): { subject: string; html: string } => ({
    subject: 'Homage Logistics - Password Reset Security Code',
    html: `
      ${EMAIL_HEADER}
        <h2 class="heading">Password Reset Request</h2>
        <p class="text">Hello <strong>${data.recipientName || 'User'}</strong>,</p>
        <p class="text">We received a request to reset the password for your Homage account. Use the authorization code below to set a new password:</p>
        <div class="otp-box">${data.otpCode || '000000'}</div>
        <p class="text" style="font-size: 12px; color: #64748b;">If you did not request a password reset, you can safely ignore this email.</p>
      ${EMAIL_FOOTER}
    `,
  }),

  // 3. Password Changed
  passwordChanged: (data: EmailTemplateData): { subject: string; html: string } => ({
    subject: 'Homage Logistics - Security Alert: Password Updated',
    html: `
      ${EMAIL_HEADER}
        <h2 class="heading">Your Password Was Successfully Changed</h2>
        <p class="text">Hello <strong>${data.recipientName || 'User'}</strong>,</p>
        <p class="text">This email confirms that your Homage Logistics account password was updated on <strong>${data.timestamp || new Date().toLocaleString()}</strong>.</p>
        <p class="text">If you performed this action, no further steps are needed. If you did NOT make this change, please contact Central Control immediately at <strong>+254 700 000 000</strong>.</p>
      ${EMAIL_FOOTER}
    `,
  }),

  // 4. Welcome
  welcome: (data: EmailTemplateData): { subject: string; html: string } => ({
    subject: 'Welcome to Homage Logistics Express Network!',
    html: `
      ${EMAIL_HEADER}
        <h2 class="heading">Welcome to the Homage Network! 🎉</h2>
        <p class="text">Hello <strong>${data.recipientName}</strong>,</p>
        <p class="text">Your account as a <strong>${data.role || 'Partner'}</strong> has been created. You can now log into the Homage Dispatch Portal to manage parcels, rider dispatches, and real-time order tracking.</p>
        <p style="text-align: center; margin: 28px 0;">
          <a href="${data.actionUrl || 'https://homage.co.ke/login'}" class="btn">Launch Homage Portal</a>
        </p>
      ${EMAIL_FOOTER}
    `,
  }),

  // 5. Account Approved
  accountApproved: (data: EmailTemplateData): { subject: string; html: string } => ({
    subject: 'Homage Logistics - Rider Account Verified & Approved! 🚀',
    html: `
      ${EMAIL_HEADER}
        <div style="text-align: center; margin-bottom: 16px;">
          <span class="badge-approved">✓ ACCOUNT VERIFIED BY DISPATCH CONTROL</span>
        </div>
        <h2 class="heading" style="text-align: center;">You Are Ready To Accept Deliveries!</h2>
        <p class="text">Hello <strong>${data.recipientName}</strong>,</p>
        <p class="text">Great news! Our Central Dispatch desk has reviewed your vehicle and ID credentials. Your Homage Rider account is now <strong>APPROVED and ACTIVE</strong>.</p>
        <p style="text-align: center; margin: 28px 0;">
          <a href="${data.actionUrl || 'https://homage.co.ke/login'}" class="btn">Start Accepting Rider Tasks</a>
        </p>
      ${EMAIL_FOOTER}
    `,
  }),

  // 6. Account Suspended
  accountSuspended: (data: EmailTemplateData): { subject: string; html: string } => ({
    subject: 'Homage Logistics - Important Account Status Update',
    html: `
      ${EMAIL_HEADER}
        <div style="text-align: center; margin-bottom: 16px;">
          <span class="badge-suspended">⚠ ACCOUNT TEMPORARILY SUSPENDED</span>
        </div>
        <h2 class="heading" style="text-align: center;">Account Status Suspended</h2>
        <p class="text">Hello <strong>${data.recipientName}</strong>,</p>
        <p class="text">Your Homage Logistics account access has been temporarily suspended by Central Dispatch Control.</p>
        <p class="text"><strong>Reason provided:</strong> ${data.reason || 'Pending routine policy review / Reconciliation check.'}</p>
        <p class="text">Please contact the Dispatch Desk at +254 700 000 000 for clarification.</p>
      ${EMAIL_FOOTER}
    `,
  }),

  // 7. Account Reactivated
  accountReactivated: (data: EmailTemplateData): { subject: string; html: string } => ({
    subject: 'Homage Logistics - Your Account Has Been Reactivated',
    html: `
      ${EMAIL_HEADER}
        <div style="text-align: center; margin-bottom: 16px;">
          <span class="badge-approved">✓ ACCOUNT REACTIVATED</span>
        </div>
        <h2 class="heading" style="text-align: center;">Welcome Back!</h2>
        <p class="text">Hello <strong>${data.recipientName}</strong>,</p>
        <p class="text">Your Homage Logistics account has been reinstated. You can now log back into the portal and resume normal operations.</p>
        <p style="text-align: center; margin: 28px 0;">
          <a href="${data.actionUrl || 'https://homage.co.ke/login'}" class="btn">Log In To Portal</a>
        </p>
      ${EMAIL_FOOTER}
    `,
  }),
};
