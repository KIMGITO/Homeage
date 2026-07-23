export type HelpCategory =
  | 'Getting Started'
  | 'Creating Deliveries'
  | 'Managing Deliveries'
  | 'Finding Riders'
  | 'Location Pricing'
  | 'Payments & COD'
  | 'Wallet & Earnings'
  | 'Messages'
  | 'Voice Calls'
  | 'Notifications'
  | 'Account Management'
  | 'Troubleshooting'
  | 'Frequently Asked Questions'
  | 'Contact Support'
  | 'About Homage Logistics';

export interface HelpArticle {
  id: string;
  title: string;
  category: HelpCategory;
  summary: string;
  content: string[]; // paragraph blocks
  steps?: string[];
  tips?: string[];
  lastUpdated: string;
  isFaq?: boolean;
  faqAnswer?: string;
}

export interface BugReport {
  id: string;
  userId: string;
  userRole: string;
  title: string;
  description: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  createdAt: string;
}

export interface FeatureSuggestion {
  id: string;
  userId: string;
  title: string;
  category: string;
  description: string;
  createdAt: string;
}
