import { UserProfile, UserRole } from '../../features/auth/types/auth';

export class UserService {
  /**
   * Search users by keyword matching name, email, phone, plate, or business
   */
  static filterUsers(
    users: UserProfile[],
    query: string,
    roleFilter: 'ALL' | UserRole = 'ALL',
    statusFilter: string = 'ALL'
  ): UserProfile[] {
    const cleanQ = query.toLowerCase().trim();

    return users.filter((u) => {
      const matchesQuery =
        !cleanQ ||
        u.fullName.toLowerCase().includes(cleanQ) ||
        u.email.toLowerCase().includes(cleanQ) ||
        u.phone.includes(cleanQ) ||
        (u.businessName && u.businessName.toLowerCase().includes(cleanQ)) ||
        (u.plateNumber && u.plateNumber.toLowerCase().includes(cleanQ));

      const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
      const matchesStatus = statusFilter === 'ALL' || u.accountStatus === statusFilter;

      return matchesQuery && matchesRole && matchesStatus;
    });
  }
}
