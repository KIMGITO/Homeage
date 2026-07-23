import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { handleCors, buildResponse } from '../_shared/response.ts';
import { sendEmailViaCustomProvider } from '../_shared/smtp.ts';

serve(async (req: Request) => {
  const corsRes = handleCors(req);
  if (corsRes) return corsRes;

  try {
    const { to, subject, html, templateName, provider } = await req.json();

    if (!to || !subject || !html) {
      return buildResponse(false, 'Missing required parameters (to, subject, html)', null, 'MISSING_PARAMS', 400);
    }

    const mailRes = await sendEmailViaCustomProvider({
      to,
      subject,
      html,
      provider,
    });

    if (!mailRes.success) {
      return buildResponse(false, 'Email dispatch failed', null, mailRes.error, 500);
    }

    return buildResponse(
      true,
      'Email successfully delivered via custom SMTP provider',
      { messageId: mailRes.messageId, recipient: to, templateName: templateName || 'CUSTOM' },
      null,
      200
    );
  } catch (err: any) {
    return buildResponse(false, 'Send email error', null, err.message, 500);
  }
});
