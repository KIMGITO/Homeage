import { useWalletStore } from '../stores/walletStore';
import { useAuthStore } from '../stores/authStore';

export function useWallet() {
  const {
    transactions,
    bonusRules,
    reconciliations,
    addTransaction,
    addBonusRule,
    toggleBonusRule,
    reconcileCod,
  } = useWalletStore();
  const { selectedRiderId } = useAuthStore();

  const riderTransactions = transactions.filter((t) => t.riderId === selectedRiderId);
  const activeBonusRules = bonusRules.filter((b) => b.isActive);

  return {
    transactions,
    riderTransactions,
    bonusRules,
    activeBonusRules,
    reconciliations,
    addTransaction,
    addBonusRule,
    toggleBonusRule,
    reconcileCod,
  };
}
