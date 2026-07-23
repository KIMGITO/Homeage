import { Delivery } from '../features/deliveries/types/delivery';
import { Rider } from '../features/riders/types/rider';
import { Shop } from '../features/shop/types/shop';
import { BonusRule, CodReconciliation, WalletTransaction } from '../features/wallet/types/wallet';
import { DailyClosing } from '../features/closing/types/closing';

export const INITIAL_SHOPS: Shop[] = [];
export const INITIAL_RIDERS: Rider[] = [];
export const INITIAL_DELIVERIES: Delivery[] = [];
export const INITIAL_BONUS_RULES: BonusRule[] = [];
export const INITIAL_TRANSACTIONS: WalletTransaction[] = [];
export const INITIAL_RECONCILIATIONS: CodReconciliation[] = [];
export const INITIAL_DAILY_CLOSINGS: DailyClosing[] = [];
