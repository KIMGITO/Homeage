import { registerShopSchema, RegisterShopInput } from '../../features/auth/validation/authSchemas';
import { UserProfile } from '../../features/auth/types/auth';
import { EmailService } from './EmailService';

export class ShopService {
  /**
   * Register a new Merchant Shop account
   */
  static async registerShop(input: RegisterShopInput): Promise<{ success: boolean; shop?: UserProfile; error?: string }> {
    const validated = registerShopSchema.safeParse(input);
    if (!validated.success) {
      return { success: false, error: validated.error.issues[0].message };
    }

    const shop: UserProfile = {
      id: `shop-${Date.now()}`,
      homageId: `SHP-${Math.floor(100000 + Math.random() * 900000)}`,
      email: validated.data.email,
      fullName: validated.data.fullName,
      phone: validated.data.phone,
      role: 'SHOP',
      businessName: validated.data.businessName,
      businessLocation: validated.data.businessLocation,
      contactPerson: validated.data.contactPerson || validated.data.fullName,
      accountStatus: 'ACTIVE',
      isEmailVerified: false,
      createdAt: new Date().toISOString(),
    };

    await EmailService.sendTemplateEmail(shop.email, 'welcome', {
      recipientName: shop.fullName,
      role: 'Merchant Shop Partner',
      actionUrl: 'https://homage.co.ke/login',
    });

    return { success: true, shop };
  }
}
