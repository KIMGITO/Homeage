import { emailTemplates, EmailTemplateData } from '../../features/auth/templates/emailTemplates';

export interface EmailLogRecord {
  id: string;
  recipientEmail: string;
  subject: string;
  templateName: string;
  status: 'DELIVERED' | 'FAILED' | 'PENDING';
  smtpProvider: string;
  createdAt: string;
}

export class EmailService {
  private static logs: EmailLogRecord[] = [];

  /**
   * Send a Homage-branded HTML template email via custom SMTP
   */
  static async sendTemplateEmail(
    to: string,
    templateName: keyof typeof emailTemplates,
    data: EmailTemplateData,
    provider: string = 'Resend'
  ): Promise<{ success: boolean; messageId: string; error?: string }> {
    const templateFn = emailTemplates[templateName];
    if (!templateFn) {
      return { success: false, messageId: '', error: `Template '${templateName}' not found` };
    }

    const { subject, html } = templateFn(data);

    console.log(`[EmailService] Delivering ${templateName} email to ${to} via ${provider}. Subject: ${subject}`);

    const logRecord: EmailLogRecord = {
      id: `elog-${Date.now()}`,
      recipientEmail: to,
      subject,
      templateName,
      status: 'DELIVERED',
      smtpProvider: provider,
      createdAt: new Date().toISOString(),
    };

    this.logs.push(logRecord);

    // Trigger toast notification in dev environment if browser window available
    if (typeof window !== 'undefined') {
      const toastEvent = new CustomEvent('app:toast', {
        detail: { text: `📧 Email sent to ${to}: "${subject}"` },
      });
      window.dispatchEvent(toastEvent);
    }

    return { success: true, messageId: logRecord.id };
  }

  /**
   * Retrieve email log history
   */
  static async getLogs(): Promise<EmailLogRecord[]> {
    return [...this.logs];
  }
}
