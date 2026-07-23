import { HelpArticle } from '../types/help';

export const HELP_ARTICLES: HelpArticle[] = [
  // Frequently Asked Questions
  {
    id: 'faq-1',
    title: 'How do I create a delivery?',
    category: 'Creating Deliveries',
    summary: 'Step-by-step guide on dispatching a new parcel request as a Shop.',
    content: [
      'Shops can create new delivery requests directly from the Shop Portal.',
      'Enter the recipient details including name, phone number, destination location zone, and package description.',
      'Specify Cash-on-Delivery (COD) amount if applicable and select parcel size.',
      'Once submitted, Central Dispatch receives the request and assigns an available Rider.',
    ],
    steps: [
      'Tap "New Delivery" on the Shop active tab.',
      'Select destination location from approved directory or type recipient details.',
      'Specify COD amount (KES) and parcel contents.',
      'Tap "Submit Request" to broadcast to Dispatch.',
    ],
    tips: [
      'Always double-check recipient phone numbers to ensure smooth Rider phone updates.',
      'Package items securely before Rider arrival.',
    ],
    lastUpdated: '2026-07-20',
    isFaq: true,
    faqAnswer:
      'To create a delivery, switch to the Shop portal, tap "New Delivery Request", select the destination zone, enter customer phone and COD amount, and tap Submit.',
  },
  {
    id: 'faq-2',
    title: 'How do I become a Rider?',
    category: 'Account Management',
    summary: 'Onboarding process for new courier Riders on Homage Logistics.',
    content: [
      'To register as a Rider, download or open Homage Logistics and tap "Register Account".',
      'Select the "Rider" role during account creation.',
      'Provide your full legal name, national ID, mobile phone number, vehicle type (e.g. Motorbike, Bicycle, Van), plate number, and emergency contact details.',
      'Upon submitting OTP verification, your account enters "Pending Verification". A Central Dispatcher will review and approve your profile.',
    ],
    steps: [
      'Open Login screen and tap "Create New Account".',
      'Select "Rider Courier" role.',
      'Enter contact, National ID, and vehicle registration numbers.',
      'Verify 6-digit email OTP code.',
      'Wait for Dispatch approval notification.',
    ],
    tips: [
      'Keep your vehicle registration document and National ID handy during onboarding.',
    ],
    lastUpdated: '2026-07-18',
    isFaq: true,
    faqAnswer:
      'Register on the app under "Rider Courier" with your National ID and vehicle details. After OTP verification, Central Dispatch will verify and approve your account.',
  },
  {
    id: 'faq-3',
    title: 'How is commission calculated?',
    category: 'Payments & COD',
    summary: 'Explanation of rider commission rules and base pay rates.',
    content: [
      'Rider commissions are configured by Dispatchers according to agreement terms (default 20% or custom percentage rate).',
      'When a delivery is completed, the delivery fee is split between rider earnings and platform revenue according to the rider payment model (Commission vs Base Salary).',
      'Collected COD funds belong to the issuing Shop and must be returned during daily closing.',
    ],
    tips: [
      'Track your real-time earnings in the Rider Wallet tab.',
      'Bonuses awarded by Dispatchers are credited 100% directly to your wallet.',
    ],
    lastUpdated: '2026-07-22',
    isFaq: true,
    faqAnswer:
      'Rider commission is calculated as a configured percentage (e.g., 80% rider share, 20% platform share) on total delivery fees, credited instantly upon delivery completion.',
  },
  {
    id: 'faq-4',
    title: 'How do I return COD money?',
    category: 'Payments & COD',
    summary: 'Cash-on-Delivery pouch reconciliation and daily closing procedures.',
    content: [
      'When you collect cash from recipients for COD orders, funds accumulate in your Cash Pouch.',
      'At the end of your shift or throughout the day, visit Central Dispatch or meetup with Dispatcher.',
      'The Dispatcher initiates "Rider Reconcile", counts physical cash, and clears your Cash Pouch.',
    ],
    steps: [
      'Go to Rider Wallet & Cash Pouch view.',
      'Check active Cash Pouch balance.',
      'Hand over physical cash to Dispatcher.',
      'Dispatcher executes Reconcile transaction in Dispatcher Portal.',
      'Receive instant confirmation and updated zero pouch balance.',
    ],
    lastUpdated: '2026-07-15',
    isFaq: true,
    faqAnswer:
      'Hand over collected COD cash to Central Dispatch. The Dispatcher reconciles your pouch in the Dispatcher Portal, updating your balance to zero.',
  },
  {
    id: 'faq-5',
    title: 'How do I recover deleted items?',
    category: 'Troubleshooting',
    summary: 'Using the 30-Day Trash & Retention Center to restore accidental deletions.',
    content: [
      'Homage Logistics features a 30-day soft-delete retention system.',
      'Whenever a delivery, location, conversation, or notification is deleted, it is placed in the Trash Center for 30 days before permanent purging.',
      'You can restore any item within 10 seconds via the instant Undo banner, or browse the Trash Center anytime.',
    ],
    steps: [
      'Tap "More Options" menu in the top bar.',
      'Select "Trash (30-Day Retention)".',
      'Locate the deleted item and tap "Restore".',
    ],
    lastUpdated: '2026-07-23',
    isFaq: true,
    faqAnswer:
      'Open the More Options menu, tap "Trash (30-Day Retention)", find your deleted delivery or record, and tap "Restore". Items are kept for 30 days.',
  },
  {
    id: 'faq-6',
    title: "Why can't I see my deliveries?",
    category: 'Troubleshooting',
    summary: 'Resolving delivery visibility, filter, and role issues.',
    content: [
      'If deliveries are not appearing in your portal:',
      '1. Check that you are logged into the correct active account and role (Shop vs Rider vs Dispatcher).',
      '2. Verify filter selections (Active, Completed, Cancelled).',
      '3. Ensure your device is connected to the internet.',
      '4. Check if the item was archived or soft-deleted into Trash.',
    ],
    lastUpdated: '2026-07-19',
    isFaq: true,
    faqAnswer:
      'Check your active role at the top header, verify tab filters (Active vs Completed), and ensure your account is in ACTIVE status.',
  },
  {
    id: 'faq-7',
    title: 'How do I contact Dispatch?',
    category: 'Contact Support',
    summary: 'Direct communication channels with Central Control Hub.',
    content: [
      'You can reach Central Dispatch via multiple direct channels:',
      '• Voice Call: Tap the Phone icon to initiate an in-app voice call with Dispatch.',
      '• Direct Chat: Open Messages & Chat to message the Central Control Hub directly.',
      '• Phone Hotline: Dial +254 700 000 000.',
    ],
    lastUpdated: '2026-07-21',
    isFaq: true,
    faqAnswer:
      'Tap the Phone or Chat icon in the app header to instantly reach Central Dispatch via voice call or direct message.',
  },

  // Category Guides
  {
    id: 'art-101',
    title: 'Getting Started with Homage Logistics',
    category: 'Getting Started',
    summary: 'Overview of platform roles, workflows, and core navigation.',
    content: [
      'Homage Logistics is a commercial logistics management ecosystem built for Shops, Riders, and Central Dispatchers.',
      'Each role features a specialized portal optimized for mobile operations:',
      '• Shops: Request package pickups, track live statuses, and review COD collections.',
      '• Riders: Receive assigned tasks, update delivery statuses, collect COD cash, and view wallet payouts.',
      '• Dispatchers: Control central pipeline, assign riders, set location zone tariffs, reconcile cash pouches, and run daily closings.',
    ],
    lastUpdated: '2026-07-20',
  },
  {
    id: 'art-102',
    title: 'Managing Location Pricing & Zone Tariffs',
    category: 'Location Pricing',
    summary: 'How Dispatchers configure delivery zone pricing and negotiated rates.',
    content: [
      'Location rates dictate delivery pricing across Nairobi zones (e.g. Westlands, Kilimani, CBD, Upper Hill, Industrial Area).',
      'Dispatchers can create custom location zones, set standard delivery prices, and set negotiated rates for high-volume shops.',
      'Shops and Riders can view the location directory anytime from the More Options menu.',
    ],
    lastUpdated: '2026-07-14',
  },
  {
    id: 'art-103',
    title: 'In-App Voice Calling & WebRTC Guidelines',
    category: 'Voice Calls',
    summary: 'How to place, answer, and manage voice calls between Shops, Riders, and Dispatch.',
    content: [
      'Homage Logistics includes native in-app WebRTC voice calling.',
      'You can place direct voice calls to assigned riders, shops, or dispatchers without sharing private personal phone numbers.',
      'Incoming calls loop standard ringtones with vibration feedback. You can mute ringtones, toggle speaker output, or switch audio devices during calls.',
    ],
    lastUpdated: '2026-07-23',
  },
  {
    id: 'art-104',
    title: 'Customizing Notification & Ringtone Settings',
    category: 'Notifications',
    summary: 'Controlling push alerts, custom sound effects, and vibration feedback.',
    content: [
      'Tailor your notification preferences in Notification Settings.',
      'You can toggle channels individually (New Messages, New Deliveries, Call Notifications, Wallet Updates).',
      'Assign distinct notification sounds (e.g., delivery_request, message, success, ringtone) with audio preview feedback.',
    ],
    lastUpdated: '2026-07-23',
  },
];
