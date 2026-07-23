/**
 * Reference Number Standardization Utility
 * Standard Format: PREFIX-XXXXX
 *
 * Rules:
 * - PREFIX identifies the module (DLV, PCL, LOC, MSG, NTF, WLT, CAL, USR, CNV, SHP, RDR, CLS, COD, REQ)
 * - XXXXX is strictly 5 uppercase alphanumeric characters.
 * - No dates.
 * - No UUIDs.
 * - No long numbers.
 * - No sequential IDs visible to users.
 */

export type ModulePrefix =
  | 'DLV' // Delivery
  | 'PCL' // Parcel / Return Parcel
  | 'LOC' // Location Request
  | 'MSG' // Message
  | 'NTF' // Notification
  | 'WLT' // Wallet Transaction
  | 'CAL' // Voice Call
  | 'USR' // User Profile
  | 'CNV' // Conversation
  | 'SHP' // Shop
  | 'RDR' // Rider
  | 'CLS' // Daily Closing
  | 'COD' // COD Reconciliation
  | 'REQ' // General Request
  | 'TXN' // Transaction
  | 'BNS'; // Bonus Rule

const ALPHANUMERIC_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * Generate a deterministic hash from a raw string (e.g., UUID or legacy ID)
 */
function hashString(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 33) ^ str.charCodeAt(i);
  }
  return Math.abs(hash);
}

/**
 * Generate a non-sequential 5-character uppercase alphanumeric hash code from any raw ID
 */
export function generate5CharHash(rawId: string): string {
  let hash = hashString(rawId);
  let result = '';
  for (let i = 0; i < 5; i++) {
    result += ALPHANUMERIC_CHARS[hash % ALPHANUMERIC_CHARS.length];
    hash = Math.floor(hash / ALPHANUMERIC_CHARS.length) + (rawId.charCodeAt(i % rawId.length) || 13);
  }
  return result;
}

/**
 * Generate a random 5-character alphanumeric code
 */
export function generateRandom5Code(): string {
  let result = '';
  for (let i = 0; i < 5; i++) {
    result += ALPHANUMERIC_CHARS.charAt(Math.floor(Math.random() * ALPHANUMERIC_CHARS.length));
  }
  return result;
}

/**
 * Generate a brand-new standard public reference number in PREFIX-XXXXX format.
 * Example: DLV-6Y055, PCL-A82F1, WLT-8B7P3
 */
export function generateReference(prefix: ModulePrefix | string): string {
  const p = (prefix || 'REF').toUpperCase();
  return `${p}-${generateRandom5Code()}`;
}

/**
 * Format any raw string ID, entity key, or legacy reference into standard PREFIX-XXXXX format.
 * Examples:
 *  - formatReference('DLV', 'DLV-6Y055') => 'DLV-6Y055'
 *  - formatReference('DLV', 'HOM-801')   => 'DLV-801A9' (deterministic 5-char hash)
 *  - formatReference('PCL', '123e4567-e89b-12d3-a456-426614174000') => 'PCL-K9M2P'
 */
export function formatReference(
  prefix: ModulePrefix | string,
  rawId?: string | null,
  _createdAt?: string | Date
): string {
  const p = (prefix || 'REF').toUpperCase();

  if (!rawId) {
    return generateReference(p);
  }

  const cleanRaw = String(rawId).trim().toUpperCase();

  // If cleanRaw matches exact PREFIX-XXXXX (5 chars after prefix), return directly
  const exactModuleRegex = new RegExp(`^${p}-[A-Z0-9]{5}$`);
  if (exactModuleRegex.test(cleanRaw)) {
    return cleanRaw;
  }

  // If cleanRaw matches any 3-letter prefix with 5 uppercase alphanumeric chars (e.g. PCL-A82F1)
  const generalRefRegex = /^[A-Z]{3}-[A-Z0-9]{5}$/;
  if (generalRefRegex.test(cleanRaw)) {
    // Convert prefix if requested module prefix differs
    const parts = cleanRaw.split('-');
    return `${p}-${parts[1]}`;
  }

  // Deterministically hash rawId to produce 5 uppercase chars
  const code5 = generate5CharHash(cleanRaw);
  return `${p}-${code5}`;
}

/**
 * Helper to check if a reference is valid standard format (PREFIX-XXXXX)
 */
export function isValidReference(ref: string): boolean {
  if (!ref) return false;
  return /^[A-Z]{3}-[A-Z0-9]{5}$/.test(ref.trim().toUpperCase());
}

/**
 * Format relative time (e.g., "5 mins ago", "2 hours ago", "Yesterday at 10:15 AM")
 */
export function formatRelativeTime(timestamp: string | Date): string {
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return 'Recently';

  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return 'Just now';
  } else if (diffInSeconds < 3600) {
    const mins = Math.floor(diffInSeconds / 60);
    return `${mins} min${mins > 1 ? 's' : ''} ago`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} hr${hours > 1 ? 's' : ''} ago`;
  } else {
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
