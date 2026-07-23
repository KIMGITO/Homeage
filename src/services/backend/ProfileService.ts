import { UserProfile } from '../../features/auth/types/auth';
import { updateProfileSchema, UpdateProfileInput } from '../../features/auth/validation/authSchemas';

export class ProfileService {
  /**
   * Validate and update user profile attributes
   */
  static async updateProfile(
    currentUser: UserProfile,
    updates: Partial<UserProfile>
  ): Promise<{ success: boolean; user?: UserProfile; error?: string }> {
    const validated = updateProfileSchema.safeParse(updates);
    if (!validated.success) {
      return { success: false, error: validated.error.issues[0].message };
    }

    const updatedUser: UserProfile = {
      ...currentUser,
      ...validated.data,
    };

    return { success: true, user: updatedUser };
  }
}
