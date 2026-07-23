import { registerRiderSchema, RegisterRiderInput } from '../../features/auth/validation/authSchemas';
import { UserProfile } from '../../features/auth/types/auth';
import { EmailService } from './EmailService';

export class RiderService {
  /**
   * Register a new Rider application
   */
  static async registerRider(input: RegisterRiderInput): Promise<{ success: boolean; rider?: UserProfile; error?: string }> {
    const validated = registerRiderSchema.safeParse(input);
    if (!validated.success) {
      return { success: false, error: validated.error.issues[0].message };
    }

    const rider: UserProfile = {
      id: `rider-${Date.now()}`,
      homageId: `RID-${Math.floor(100000 + Math.random() * 900000)}`,
      email: validated.data.email,
      fullName: validated.data.fullName,
      phone: validated.data.phone,
      role: 'RIDER',
      vehicle: validated.data.vehicle,
      plateNumber: validated.data.plateNumber,
      nationalId: validated.data.nationalId,
      emergencyContact: validated.data.emergencyContact,
      paymentModel: validated.data.paymentModel,
      commissionRate: validated.data.commissionRate,
      baseSalary: validated.data.baseSalary,
      accountStatus: 'PENDING_VERIFICATION',
      isEmailVerified: false,
      createdAt: new Date().toISOString(),
    };

    // Dispatch welcome email
    await EmailService.sendTemplateEmail(rider.email, 'welcome', {
      recipientName: rider.fullName,
      role: 'Rider Partner (Pending Approval)',
    });

    return { success: true, rider };
  }
}
