import { UserProfile } from '../../features/auth/types/auth';
import { createDispatcherSchema } from '../../features/auth/validation/authSchemas';
import { EmailService } from './EmailService';
import { AuditService } from './AuditService';

export class DispatcherService {
  /**
   * Approve a pending rider account
   */
  static async approveRider(
    rider: UserProfile,
    dispatcherId: string
  ): Promise<{ success: boolean; updatedRider?: UserProfile; error?: string }> {
    if (rider.role !== 'RIDER') {
      return { success: false, error: 'Target user is not a Rider' };
    }

    const updatedRider: UserProfile = {
      ...rider,
      accountStatus: 'APPROVED',
    };

    await EmailService.sendTemplateEmail(rider.email, 'accountApproved', {
      recipientName: rider.fullName,
      actionUrl: 'https://homage.co.ke/login',
    });

    await AuditService.logActivity(dispatcherId, 'RIDER_APPROVED', 'RIDERS', rider.id, {
      riderName: rider.fullName,
    });

    return { success: true, updatedRider };
  }

  /**
   * Reject a rider account application
   */
  static async rejectRider(
    rider: UserProfile,
    dispatcherId: string,
    reason: string = 'Verification documents incomplete'
  ): Promise<{ success: boolean; updatedRider?: UserProfile }> {
    const updatedRider: UserProfile = {
      ...rider,
      accountStatus: 'REJECTED',
    };

    await AuditService.logActivity(dispatcherId, 'RIDER_REJECTED', 'RIDERS', rider.id, { reason });
    return { success: true, updatedRider };
  }

  /**
   * Provision a new internal Dispatcher account
   */
  static async createDispatcher(
    fullName: string,
    email: string,
    phone: string,
    position: string = 'Senior Dispatcher'
  ): Promise<{ success: boolean; dispatcher?: UserProfile; error?: string }> {
    const validated = createDispatcherSchema.safeParse({ fullName, email, phone, position });
    if (!validated.success) {
      return { success: false, error: validated.error.issues[0].message };
    }

    const staffNumber = `DSP-${Math.floor(100 + Math.random() * 900)}`;

    const dispatcher: UserProfile = {
      id: `dsp-${Date.now()}`,
      homageId: `DIS-${Math.floor(100000 + Math.random() * 900000)}`,
      email: validated.data.email,
      fullName: validated.data.fullName,
      phone: validated.data.phone,
      role: 'DISPATCHER',
      accountStatus: 'ACTIVE',
      isEmailVerified: true,
      staffNumber,
      position: validated.data.position,
      createdAt: new Date().toISOString(),
    };

    await EmailService.sendTemplateEmail(dispatcher.email, 'welcome', {
      recipientName: dispatcher.fullName,
      role: 'Dispatcher Staff',
      actionUrl: 'https://homage.co.ke/login',
    });

    return { success: true, dispatcher };
  }

  /**
   * Suspend a user account
   */
  static async suspendUser(
    user: UserProfile,
    dispatcherId: string,
    reason: string = 'Policy compliance review'
  ): Promise<{ success: boolean; updatedUser?: UserProfile }> {
    const updatedUser: UserProfile = {
      ...user,
      accountStatus: 'SUSPENDED',
    };

    await EmailService.sendTemplateEmail(user.email, 'accountSuspended', {
      recipientName: user.fullName,
      reason,
    });

    await AuditService.logActivity(dispatcherId, 'USER_SUSPENDED', 'PROFILES', user.id, { reason });

    return { success: true, updatedUser };
  }

  /**
   * Reactivate a suspended user account
   */
  static async activateUser(
    user: UserProfile,
    dispatcherId: string
  ): Promise<{ success: boolean; updatedUser?: UserProfile }> {
    const updatedUser: UserProfile = {
      ...user,
      accountStatus: 'ACTIVE',
    };

    await EmailService.sendTemplateEmail(user.email, 'accountReactivated', {
      recipientName: user.fullName,
    });

    await AuditService.logActivity(dispatcherId, 'USER_ACTIVATED', 'PROFILES', user.id);

    return { success: true, updatedUser };
  }
}
