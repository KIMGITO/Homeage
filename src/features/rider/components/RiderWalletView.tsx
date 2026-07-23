import React from 'react';
import { Wallet } from 'lucide-react';
import { MoneyDisplay } from '../../../components/mobile/MoneyDisplay';
import { AppSwipeable } from '../../../components/common/AppSwipeable';
import { useTrashArchiveStore } from '../../../stores/trashArchiveStore';
import { TrashArchiveService } from '../../../services/backend/TrashArchiveService';

interface RiderWalletViewProps {
  walletBalance: number;
  riderTransactions: Array<{
    id: string;
    amount: number;
    description: string;
    timestamp: string;
  }>;
  onDeleteTransaction?: (id: string) => void;
  onArchiveTransaction?: (id: string) => void;
}

export const RiderWalletView: React.FC<RiderWalletViewProps> = ({
  walletBalance,
  riderTransactions,
  onDeleteTransaction,
  onArchiveTransaction,
}) => {
  const handleDelete = (t: { id: string; description: string; amount: number }) => {
    if (onDeleteTransaction) {
      onDeleteTransaction(t.id);
    } else {
      useTrashArchiveStore.getState().softDeleteItem({
        itemId: t.id,
        itemType: 'transaction',
        title: t.description,
        subtitle: `Amount: KES ${t.amount}`,
        publicReference: `TXN-${t.id.slice(-4)}`,
        itemData: t,
        userId: 'RIDER-CURRENT',
        actorName: 'Rider',
      });
      TrashArchiveService.softDelete({
        userId: 'RIDER-CURRENT',
        itemType: 'transaction',
        itemId: t.id,
        publicReference: `TXN-${t.id.slice(-4)}`,
      });
    }
  };

  const handleArchive = (t: { id: string; description: string; amount: number }) => {
    if (onArchiveTransaction) {
      onArchiveTransaction(t.id);
    } else {
      useTrashArchiveStore.getState().archiveItem({
        itemId: t.id,
        itemType: 'transaction',
        title: t.description,
        subtitle: `Amount: KES ${t.amount}`,
        publicReference: `TXN-${t.id.slice(-4)}`,
        itemData: t,
        userId: 'RIDER-CURRENT',
        actorName: 'Rider',
      });
      TrashArchiveService.archiveItem({
        userId: 'RIDER-CURRENT',
        itemType: 'transaction',
        itemId: t.id,
        publicReference: `TXN-${t.id.slice(-4)}`,
      });
    }
  };

  return (
    <div className="space-y-3.5">
      <div className="bg-[var(--bg-card)] p-4.5 rounded-3xl border border-[var(--border-main)] shadow-xs space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-extrabold uppercase text-[var(--text-muted)]">
              Total Wallet Balance
            </p>
            <MoneyDisplay amount={walletBalance} size="xl" variant="success" />
          </div>
          <div className="w-10 h-10 rounded-2xl bg-[var(--status-success-bg)] text-[var(--status-success-text)] flex items-center justify-center">
            <Wallet className="w-5 h-5" />
          </div>
        </div>
      </div>

      <h3 className="font-extrabold text-[var(--text-main)] text-xs uppercase tracking-wider">
        Earnings Ledger
      </h3>

      <div className="space-y-2">
        {riderTransactions.map((t) => (
          <AppSwipeable
            key={t.id}
            onDelete={() => handleDelete(t)}
            onArchive={() => handleArchive(t)}
            className="my-1"
          >
            <div className="p-3 bg-[var(--bg-card)] rounded-2xl border border-[var(--border-main)] text-xs flex items-center justify-between shadow-xs">
              <div>
                <p className="font-bold text-[var(--text-main)]">{t.description}</p>
                <p className="text-[10px] text-[var(--text-muted)]">
                  {new Date(t.timestamp).toLocaleTimeString()}
                </p>
              </div>
              <MoneyDisplay
                amount={t.amount}
                size="sm"
                variant={t.amount >= 0 ? 'success' : 'danger'}
              />
            </div>
          </AppSwipeable>
        ))}
      </div>
    </div>
  );
};

