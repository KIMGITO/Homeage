import React, { useState } from 'react';
import { useAuthStore } from '../../../stores/authStore';
import { AppSelect } from '../../../components/common/AppSelect';
import { UserProfile, AccountStatus } from '../../auth/types/auth';
import {
  Users,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  KeyRound,
  UserPlus,
  Building,
  Bike,
  Shield,
  Phone,
  Mail,
  Plus,
  MessageSquare,
  PhoneCall,
  User,
} from 'lucide-react';
import { BottomSheet } from '../../../components/mobile/BottomSheet';
import { nativeService } from '../../../services/nativeService';
import { callService } from '../../calling/services/CallService';
import {
  AppInput,
  AppPhoneInput,
  AppSearchInput,
} from '../../../components/inputs';
import { useChatStore } from '../../communication/stores/chatStore';

export const DispatcherUserManagementView: React.FC = () => {
  const {
    currentUser,
    users,
    approveRider,
    rejectRider,
    suspendUser,
    activateUser,
    adminResetPassword,
    createDispatcherAccount,
  } = useAuthStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'SHOP' | 'RIDER' | 'DISPATCHER'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING_VERIFICATION' | 'APPROVED' | 'ACTIVE' | 'SUSPENDED'>('ALL');

  // Selected Profile Modal State
  const [selectedProfileUser, setSelectedProfileUser] = useState<UserProfile | null>(null);

  // New Dispatcher Modal
  const [isAddDispatcherOpen, setIsAddDispatcherOpen] = useState(false);
  const [newFullName, setNewFullName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newPosition, setNewPosition] = useState('Senior Dispatcher');
  const [creationError, setCreationError] = useState<string | null>(null);

  // Password Reset Output Toast/Alert state
  const [resetMsg, setResetMsg] = useState<{ name: string; pass: string } | null>(null);

  // Filtered Users List with Homage ID search support
  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.phone.includes(q) ||
      (u.homageId && u.homageId.toLowerCase().includes(q)) ||
      (u.businessName && u.businessName.toLowerCase().includes(q)) ||
      (u.plateNumber && u.plateNumber.toLowerCase().includes(q));

    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    const matchesStatus = statusFilter === 'ALL' || u.accountStatus === statusFilter;

    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleStartCall = (targetUser: UserProfile) => {
    nativeService.hapticImpact('medium');
    const callerParticipant = {
      userId: currentUser?.id || 'dsp-1',
      fullName: currentUser?.fullName || 'Central Control Admin',
      homageId: currentUser?.homageId || 'DIS-000001',
      role: currentUser?.role || 'DISPATCHER',
      phone: currentUser?.phone,
    };
    const receiverParticipant = {
      userId: targetUser.id,
      fullName: targetUser.fullName,
      homageId: targetUser.homageId || 'USR-001',
      role: targetUser.role,
      phone: targetUser.phone,
    };
    callService.initiateCall(callerParticipant, receiverParticipant, 'VOICE');
  };

  const handleSendMessage = (targetUser: UserProfile) => {
    nativeService.hapticImpact('light');
    if (typeof window !== 'undefined') {
      const event = new CustomEvent('app:open_direct_chat', { detail: { userId: targetUser.id } });
      window.dispatchEvent(event);
    }
  };

  const handleAddDispatcherSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCreationError(null);
    const res = createDispatcherAccount({
      fullName: newFullName,
      email: newEmail,
      phone: newPhone,
      position: newPosition,
    });

    if (!res.success && res.error) {
      setCreationError(res.error);
    } else {
      setIsAddDispatcherOpen(false);
      setNewFullName('');
      setNewEmail('');
      setNewPhone('');
    }
  };

  const pendingRidersCount = users.filter(
    (u) => u.role === 'RIDER' && u.accountStatus === 'PENDING_VERIFICATION'
  ).length;

  return (
    <div className="space-y-3.5 text-xs">
      {/* Header Banner & Add Dispatcher CTA */}
      <div className="flex items-center justify-between bg-[var(--bg-card)] p-3.5 rounded-3xl border border-[var(--border-main)] shadow-xs">
        <div>
          <h2 className="font-extrabold text-sm text-[var(--text-main)] flex items-center gap-1.5">
            <Users className="w-4 h-4 text-[var(--brand-primary)]" />
            User Management Hub
          </h2>
          <p className="text-[10px] text-[var(--text-muted)] font-medium mt-0.5">
            Total System Accounts: <strong>{users.length}</strong>
            {pendingRidersCount > 0 && (
              <span className="ml-2 text-amber-500 font-bold">
                ({pendingRidersCount} Pending Rider Approvals)
              </span>
            )}
          </p>
        </div>

        <button
          onClick={() => {
            nativeService.hapticImpact('medium');
            setIsAddDispatcherOpen(true);
          }}
          className="px-3 py-2 rounded-2xl bg-neon-blue-purple text-white font-black text-xs flex items-center gap-1 shadow-sm active:scale-95 transition-transform"
        >
          <UserPlus className="w-3.5 h-3.5" />
          + Staff
        </button>
      </div>

      {/* Password Reset Modal Notification */}
      {resetMsg && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 rounded-2xl space-y-1">
          <p className="font-extrabold flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            Password Reset Email Sent for {resetMsg.name}
          </p>
          <p className="text-[11px]">
            Temporary Password Code: <code className="bg-emerald-500/20 px-2 py-0.5 rounded font-black">{resetMsg.pass}</code>
          </p>
          <button
            onClick={() => setResetMsg(null)}
            className="text-[10px] underline font-bold text-emerald-600 dark:text-emerald-400"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search Input */}
      <AppSearchInput
        placeholder="Search users by name, email, phone, business..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        onClear={() => setSearchQuery('')}
        variant="outlined"
      />

      {/* Role Filter Tabs */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-main)] p-1 rounded-2xl flex items-center text-[10px] font-bold">
        {(['ALL', 'SHOP', 'RIDER', 'DISPATCHER'] as const).map((r) => (
          <button
            key={r}
            onClick={() => {
              nativeService.hapticSelection();
              setRoleFilter(r);
            }}
            className={`flex-1 py-1.5 rounded-xl transition-all capitalize ${
              roleFilter === r
                ? 'bg-[var(--bg-card)] text-[var(--brand-primary)] shadow-xs border border-[var(--border-main)] font-extrabold'
                : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      {/* User Cards List */}
      <div className="space-y-2.5">
        {filteredUsers.length > 0 ? (
          filteredUsers.map((u) => (
            <div
              key={u.id}
              className="p-3 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-main)] shadow-xs space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-main)] flex items-center justify-center font-black text-sm shrink-0">
                    {u.role === 'SHOP' ? (
                      <Building className="w-4 h-4 text-indigo-500" />
                    ) : u.role === 'RIDER' ? (
                      <Bike className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <Shield className="w-4 h-4 text-purple-500" />
                    )}
                  </div>
                  <div>
                    <div className="font-extrabold text-[var(--text-main)] text-xs flex items-center gap-1.5 flex-wrap">
                      <span>{u.fullName}</span>
                      <span className="px-1.5 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 font-mono text-[10px] font-bold">
                        {u.homageId}
                      </span>
                      {u.businessName && <span className="text-[var(--text-muted)]">({u.businessName})</span>}
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)] font-medium flex items-center gap-2 mt-0.5">
                      <span className="flex items-center gap-0.5">
                        <Mail className="w-3 h-3" />
                        {u.email}
                      </span>
                      <span>• {u.phone}</span>
                    </div>
                  </div>
                </div>

                <span
                  className={`px-2 py-0.5 rounded-full text-[9px] uppercase font-extrabold shrink-0 ${
                    u.accountStatus === 'APPROVED' || u.accountStatus === 'ACTIVE'
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                      : u.accountStatus === 'PENDING_VERIFICATION'
                      ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 animate-pulse'
                      : 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20'
                  }`}
                >
                  {u.accountStatus.replace(/_/g, ' ')}
                </span>
              </div>

              {/* Role Details */}
              <div className="p-2 bg-[var(--bg-surface)] rounded-xl border border-[var(--border-main)] text-[10px] text-[var(--text-muted)] flex items-center justify-between">
                <span>
                  Role: <strong className="text-[var(--text-main)]">{u.role}</strong>
                  {u.plateNumber && ` • Plate: ${u.plateNumber}`}
                  {u.nationalId && ` • ID: ${u.nationalId}`}
                  {u.staffNumber && ` • Staff #: ${u.staffNumber}`}
                </span>
                <span>Joined {new Date(u.createdAt).toLocaleDateString()}</span>
              </div>

              {/* Communication Quick Actions */}
              <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-[var(--border-subtle)]">
                <button
                  onClick={() => handleSendMessage(u)}
                  className="py-1.5 px-2 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/20 font-bold text-[10px] flex items-center justify-center gap-1 transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Message</span>
                </button>

                <button
                  onClick={() => handleStartCall(u)}
                  className="py-1.5 px-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-bold text-[10px] flex items-center justify-center gap-1 transition-colors"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Voice Call</span>
                </button>

                <button
                  onClick={() => {
                    nativeService.hapticImpact('light');
                    setSelectedProfileUser(u);
                  }}
                  className="py-1.5 px-2 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-main)] font-bold text-[10px] text-[var(--text-main)] flex items-center justify-center gap-1 transition-colors"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>View Profile</span>
                </button>
              </div>

              {/* Administrative Actions */}
              <div className="flex items-center justify-end gap-1.5 pt-0.5">
                {/* Approve / Reject Rider Buttons */}
                {u.role === 'RIDER' && u.accountStatus === 'PENDING_VERIFICATION' && (
                  <>
                    <button
                      onClick={() => approveRider(u.id)}
                      className="px-2.5 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] flex items-center gap-1 shadow-xs"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      Approve Rider
                    </button>
                    <button
                      onClick={() => rejectRider(u.id)}
                      className="px-2.5 py-1 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-[10px] flex items-center gap-1 shadow-xs"
                    >
                      <XCircle className="w-3 h-3" />
                      Reject
                    </button>
                  </>
                )}

                {/* Suspend / Activate Toggle */}
                {u.accountStatus === 'ACTIVE' || u.accountStatus === 'APPROVED' ? (
                  <button
                    onClick={() => suspendUser(u.id)}
                    className="px-2.5 py-1 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/20 font-bold text-[10px] flex items-center gap-1"
                  >
                    <ShieldAlert className="w-3 h-3" />
                    Suspend
                  </button>
                ) : u.accountStatus === 'SUSPENDED' ? (
                  <button
                    onClick={() => activateUser(u.id)}
                    className="px-2.5 py-1 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-bold text-[10px] flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    Activate
                  </button>
                ) : null}

                {/* Reset Password Button */}
                <button
                  onClick={() => {
                    const temp = adminResetPassword(u.id);
                    setResetMsg({ name: u.fullName, pass: temp });
                  }}
                  className="px-2.5 py-1 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-main)] font-bold text-[10px] text-[var(--text-main)] flex items-center gap-1"
                >
                  <KeyRound className="w-3 h-3" />
                  Reset Password
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="p-6 text-center bg-[var(--bg-card)] rounded-3xl border border-dashed border-[var(--border-main)] text-[var(--text-muted)] text-xs font-medium">
            No users match the active search and filter criteria.
          </div>
        )}
      </div>

      {/* CREATE DISPATCHER ACCOUNT MODAL */}
      <BottomSheet
        isOpen={isAddDispatcherOpen}
        onClose={() => setIsAddDispatcherOpen(false)}
        title="Create Dispatcher Staff Account"
        subtitle="Internal Dispatcher Provisioning"
      >
        <form onSubmit={handleAddDispatcherSubmit} className="space-y-3.5 text-xs">
          {creationError && (
            <p className="p-2.5 bg-red-500/10 text-red-500 font-extrabold rounded-xl text-xs">
              {creationError}
            </p>
          )}

          <AppInput
            label="Full Name"
            required
            placeholder="e.g. Samuel Otieno"
            value={newFullName}
            onChange={(e) => setNewFullName(e.target.value)}
            variant="outlined"
          />

          <div className="grid grid-cols-2 gap-2">
            <AppInput
              label="Staff Email"
              type="email"
              required
              placeholder="samuel@homage.co.ke"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              variant="outlined"
            />
            <AppPhoneInput
              label="Phone Number"
              required
              placeholder="+254 7XX XXX XXX"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              variant="outlined"
            />
          </div>

          <div>
            <AppSelect
              label="Position Title"
              options={[
                { value: 'Senior Dispatcher', label: 'Senior Dispatcher' },
                { value: 'Shift Supervisor', label: 'Shift Supervisor' },
                { value: 'Logistics Officer', label: 'Logistics Officer' },
              ]}
              value={newPosition}
              onChange={(val) => setNewPosition(String(val))}
              isSearchable={false}
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-2xl bg-neon-blue-purple text-white font-black text-xs shadow-md active:scale-98 transition-transform"
          >
            Create Staff Account
          </button>
        </form>
      </BottomSheet>

      {/* USER PROFILE DETAIL MODAL */}
      <BottomSheet
        isOpen={Boolean(selectedProfileUser)}
        onClose={() => setSelectedProfileUser(null)}
        title={selectedProfileUser?.fullName || 'User Profile'}
        subtitle={`Homage ID: ${selectedProfileUser?.homageId || 'N/A'}`}
      >
        {selectedProfileUser && (
          <div className="space-y-4 text-xs">
            <div className="p-4 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-main)] flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-purple-600 text-white font-black text-lg flex items-center justify-center shadow-md">
                {selectedProfileUser.fullName.charAt(0)}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-extrabold text-sm text-[var(--text-main)] truncate">{selectedProfileUser.fullName}</h3>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 font-mono text-[10px] font-extrabold">
                    {selectedProfileUser.homageId}
                  </span>
                  <span className="text-[10px] text-[var(--text-muted)] font-bold capitalize">{selectedProfileUser.role.toLowerCase()}</span>
                </div>
              </div>
            </div>

            <div className="p-3 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-main)] space-y-2 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)] font-semibold">Email:</span>
                <span className="font-bold text-[var(--text-main)]">{selectedProfileUser.email}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)] font-semibold">Phone:</span>
                <span className="font-bold text-[var(--text-main)]">{selectedProfileUser.phone}</span>
              </div>
              {selectedProfileUser.businessName && (
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)] font-semibold">Business:</span>
                  <span className="font-bold text-[var(--text-main)]">{selectedProfileUser.businessName}</span>
                </div>
              )}
              {selectedProfileUser.plateNumber && (
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-muted)] font-semibold">Vehicle Plate:</span>
                  <span className="font-bold text-[var(--text-main)]">{selectedProfileUser.plateNumber}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)] font-semibold">Account Status:</span>
                <span className="font-bold text-emerald-500 uppercase text-[10px]">{selectedProfileUser.accountStatus}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={() => {
                  const target = selectedProfileUser;
                  setSelectedProfileUser(null);
                  handleSendMessage(target);
                }}
                className="py-2.5 rounded-2xl bg-blue-600 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-transform"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Send Message</span>
              </button>

              <button
                onClick={() => {
                  const target = selectedProfileUser;
                  setSelectedProfileUser(null);
                  handleStartCall(target);
                }}
                className="py-2.5 rounded-2xl bg-emerald-600 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-transform"
              >
                <PhoneCall className="w-4 h-4" />
                <span>Voice Call</span>
              </button>
            </div>
          </div>
        )}
      </BottomSheet>
    </div>
  );
};
