import { Role } from '../../../types';
import { UserProfile, OtpSession, OtpPurpose } from '../types/auth';

export const generateHomageId = (role: Role, sequenceNumber?: number): string => {
  const prefix = role === 'DISPATCHER' ? 'DIS' : role === 'RIDER' ? 'RID' : 'SHP';
  const seq = sequenceNumber ?? Math.floor(1 + Math.random() * 9999);
  return `${prefix}-${seq.toString().padStart(6, '0')}`;
};

// Simulated Custom SMTP / Custom Email Sender Service
export const sendHomageBrandedEmail = (
  toEmail: string,
  subject: string,
  otpCode: string,
  purpose: OtpPurpose
) => {
  const htmlTemplate = `
    =================================================
    HOMAGE LOGISTICS - SECURITY VERIFICATION
    =================================================
    To: ${toEmail}
    Subject: ${subject}
    
    Hello,
    
    Your Homage Logistics verification OTP code is:
    👉 [ ${otpCode} ]
    
    This OTP is valid for 5 minutes. Do not share this code.
    Purpose: ${purpose === 'REGISTRATION' ? 'Account Registration' : 'Password Reset'}
    
    Regards,
    Homage Logistics Security Team
    =================================================
  `;

  console.log('📧 Custom Branded Email Sent:\n', htmlTemplate);

  // Dispatch custom browser event so UI Toast notification pops up showing the OTP for developer testing convenience
  if (typeof window !== 'undefined') {
    const toastEvent = new CustomEvent('app:toast', {
      detail: { text: `🔑 OTP Sent to ${toEmail}: Code is ${otpCode}` },
    });
    window.dispatchEvent(toastEvent);
  }
};

export const generateOtpCode = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const INITIAL_USERS: UserProfile[] = [
  {
    id: 'dsp-1',
    homageId: 'DIS-000001',
    email: 'dispatcher@homage.co.ke',
    fullName: 'Central Control Admin',
    phone: '+254 700 000 000',
    role: 'DISPATCHER',
    accountStatus: 'ACTIVE',
    isEmailVerified: true,
    staffNumber: 'DSP-101',
    position: 'Lead Dispatcher',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'shop-1',
    homageId: 'SHP-000001',
    email: 'fashion@homage.co.ke',
    fullName: 'Sarah Wanjiku',
    phone: '+254 712 345 678',
    role: 'SHOP',
    businessName: 'Nairobi Fashion Hub',
    businessLocation: 'Kimathi Street, House 4B',
    contactPerson: 'Sarah Wanjiku',
    accountStatus: 'ACTIVE',
    isEmailVerified: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'shop-2',
    homageId: 'SHP-000002',
    email: 'tech@homage.co.ke',
    fullName: 'David Omondi',
    phone: '+254 722 987 654',
    role: 'SHOP',
    businessName: 'TechMatrix Electronics',
    businessLocation: 'Luthuli Avenue, Shop 12',
    contactPerson: 'David Omondi',
    accountStatus: 'ACTIVE',
    isEmailVerified: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'shop-3',
    homageId: 'SHP-000003',
    email: 'green@homage.co.ke',
    fullName: 'Amina Mohamed',
    phone: '+254 733 112 233',
    role: 'SHOP',
    businessName: 'GreenGrocers Organic',
    businessLocation: 'Westlands Mall Kiosk',
    contactPerson: 'Amina Mohamed',
    accountStatus: 'ACTIVE',
    isEmailVerified: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'rider-1',
    homageId: 'RID-000001',
    email: 'alex@homage.co.ke',
    fullName: 'Kipchoge Alex',
    phone: '+254 700 111 222',
    role: 'RIDER',
    vehicle: 'Motorbike TVS 125',
    plateNumber: 'KMFB 492A',
    nationalId: '33445566',
    emergencyContact: '+254 711 999 888',
    paymentModel: 'COMMISSION',
    commissionRate: 20,
    accountStatus: 'APPROVED',
    isEmailVerified: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'rider-2',
    homageId: 'RID-000002',
    email: 'john@homage.co.ke',
    fullName: 'John Kiptoo',
    phone: '+254 700 333 444',
    role: 'RIDER',
    vehicle: 'Motorbike Honda Ace',
    plateNumber: 'KMCG 881B',
    nationalId: '22334455',
    emergencyContact: '+254 722 888 777',
    paymentModel: 'SALARY',
    baseSalary: 1200,
    accountStatus: 'APPROVED',
    isEmailVerified: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'rider-3',
    homageId: 'RID-000003',
    email: 'brian@homage.co.ke',
    fullName: 'Brian Mwangi',
    phone: '+254 700 555 666',
    role: 'RIDER',
    vehicle: 'Motorbike Boxer 150',
    plateNumber: 'KMDA 102C',
    nationalId: '11223344',
    emergencyContact: '+254 733 777 666',
    paymentModel: 'COMMISSION',
    commissionRate: 25,
    accountStatus: 'PENDING_VERIFICATION',
    isEmailVerified: true,
    createdAt: new Date().toISOString(),
  },
];
