export interface AuditLogEntry {
  id: string;
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  details: Record<string, any>;
  timestamp: string;
}

export class AuditService {
  private static logs: AuditLogEntry[] = [];

  /**
   * Log administrative or security sensitive activity
   */
  static async logActivity(
    userId: string,
    action: string,
    entityType: string,
    entityId: string,
    details: Record<string, any> = {}
  ): Promise<AuditLogEntry> {
    const entry: AuditLogEntry = {
      id: `audit-${Date.now()}`,
      userId,
      action,
      entityType,
      entityId,
      details,
      timestamp: new Date().toISOString(),
    };

    this.logs.push(entry);
    console.log(`[AuditService] [${entry.action}] User: ${userId} Entity: ${entityType}:${entityId}`);

    return entry;
  }

  /**
   * Retrieve all recorded audit logs
   */
  static async getAuditLogs(): Promise<AuditLogEntry[]> {
    return [...this.logs];
  }
}
