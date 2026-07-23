import { supabase } from '../supabaseClient';
import {
  RiderPaymentProfile,
  GlobalPaymentDefaults,
  BonusRule,
  PenaltyRule,
  ManualAdjustment,
  EarningsAuditRecord,
  CompletedDeliveryEarningsBreakdown,
  PaymentModelType,
} from '../../stores/riderEarningsStore';

export class RiderEarningsService {
  /**
   * Fetch Global Payment Defaults
   */
  static async getGlobalDefaults(): Promise<GlobalPaymentDefaults | null> {
    try {
      const { data, error } = await supabase
        .from('global_payment_defaults')
        .select('*')
        .limit(1)
        .single();

      if (error || !data) return null;

      return {
        defaultPaymentMethod: data.default_payment_method as PaymentModelType,
        defaultCommissionPercentage: Number(data.default_commission_percentage),
        defaultFixedAmount: Number(data.default_fixed_amount),
        defaultBonusEnabled: Boolean(data.default_bonus_enabled),
        defaultPenaltyEnabled: Boolean(data.default_penalty_enabled),
      };
    } catch (err) {
      console.warn('[RiderEarningsService] Falling back to local storage for defaults:', err);
      return null;
    }
  }

  /**
   * Update Global Payment Defaults
   */
  static async updateGlobalDefaults(
    defaults: Partial<GlobalPaymentDefaults>,
    actor: string = 'Dispatcher Admin'
  ): Promise<boolean> {
    try {
      const payload = {
        default_payment_method: defaults.defaultPaymentMethod,
        default_commission_percentage: defaults.defaultCommissionPercentage,
        default_fixed_amount: defaults.defaultFixedAmount,
        default_bonus_enabled: defaults.defaultBonusEnabled,
        default_penalty_enabled: defaults.defaultPenaltyEnabled,
        updated_by: actor,
        last_updated: new Date().toISOString(),
      };

      const { error } = await supabase
        .from('global_payment_defaults')
        .upsert(payload);

      return !error;
    } catch (err) {
      console.warn('[RiderEarningsService] Error updating global defaults in Supabase:', err);
      return false;
    }
  }

  /**
   * Fetch all active Rider Payment Profiles
   */
  static async getRiderProfiles(): Promise<RiderPaymentProfile[] | null> {
    try {
      const { data, error } = await supabase
        .from('rider_payment_profiles')
        .select('*')
        .is('deleted_at', null);

      if (error || !data) return null;

      return data.map((row) => ({
        id: row.id,
        riderId: row.rider_id,
        riderName: row.rider_name,
        paymentMethod: row.payment_method as PaymentModelType,
        commissionPercentage: Number(row.commission_percentage),
        fixedAmount: Number(row.fixed_amount),
        monthlySalary: Number(row.monthly_salary || 0),
        bonusEligible: Boolean(row.bonus_eligible),
        penaltyEligible: Boolean(row.penalty_eligible),
        isActive: Boolean(row.is_active),
        effectiveFrom: row.effective_from,
        lastUpdated: row.last_updated,
        updatedBy: row.updated_by,
      }));
    } catch (err) {
      console.warn('[RiderEarningsService] Falling back to local profiles:', err);
      return null;
    }
  }

  /**
   * Upsert a Rider Payment Profile
   */
  static async upsertRiderProfile(
    profile: Omit<RiderPaymentProfile, 'id' | 'lastUpdated'> & { id?: string },
    actor: string = 'Dispatcher Admin'
  ): Promise<boolean> {
    try {
      const payload = {
        rider_id: profile.riderId,
        rider_name: profile.riderName,
        payment_method: profile.paymentMethod,
        commission_percentage: profile.commissionPercentage,
        fixed_amount: profile.fixedAmount,
        monthly_salary: profile.monthlySalary || 0,
        bonus_eligible: profile.bonusEligible,
        penalty_eligible: profile.penaltyEligible,
        is_active: profile.isActive,
        effective_from: profile.effectiveFrom || new Date().toISOString().split('T')[0],
        last_updated: new Date().toISOString(),
        updated_by: actor,
      };

      const { error } = await supabase
        .from('rider_payment_profiles')
        .upsert(payload, { onConflict: 'rider_id' });

      return !error;
    } catch (err) {
      console.warn('[RiderEarningsService] Error upserting rider profile:', err);
      return false;
    }
  }

  /**
   * Fetch Bonus Rules
   */
  static async getBonusRules(): Promise<BonusRule[] | null> {
    try {
      const { data, error } = await supabase
        .from('earnings_bonus_rules')
        .select('*')
        .is('deleted_at', null)
        .order('created_at', { ascending: false });

      if (error || !data) return null;

      return data.map((row) => ({
        id: row.id,
        name: row.name,
        ruleType: row.rule_type as BonusRule['ruleType'],
        triggerValue: row.trigger_value,
        bonusAmount: Number(row.bonus_amount),
        isActive: row.is_active,
        createdAt: row.created_at,
      }));
    } catch (err) {
      return null;
    }
  }

  /**
   * Create Bonus Rule
   */
  static async createBonusRule(
    rule: Omit<BonusRule, 'id' | 'createdAt'>,
    actor: string = 'Dispatcher Admin'
  ): Promise<string | null> {
    try {
      const { data, error } = await supabase
        .from('earnings_bonus_rules')
        .insert({
          name: rule.name,
          rule_type: rule.ruleType,
          trigger_value: rule.triggerValue,
          bonus_amount: rule.bonusAmount,
          is_active: rule.isActive,
          created_by: actor,
        })
        .select('id')
        .single();

      if (error || !data) return null;
      return data.id;
    } catch (err) {
      return null;
    }
  }

  /**
   * Fetch Penalty Rules
   */
  static async getPenaltyRules(): Promise<PenaltyRule[] | null> {
    try {
      const { data, error } = await supabase
        .from('earnings_penalty_rules')
        .select('*')
        .is('deleted_at', null)
        .order('created_at', { ascending: false });

      if (error || !data) return null;

      return data.map((row) => ({
        id: row.id,
        name: row.name,
        penaltyType: row.penalty_type as PenaltyRule['penaltyType'],
        amount: Number(row.amount),
        isActive: row.is_active,
        createdAt: row.created_at,
      }));
    } catch (err) {
      return null;
    }
  }

  /**
   * Create Penalty Rule
   */
  static async createPenaltyRule(
    rule: Omit<PenaltyRule, 'id' | 'createdAt'>,
    actor: string = 'Dispatcher Admin'
  ): Promise<string | null> {
    try {
      const { data, error } = await supabase
        .from('earnings_penalty_rules')
        .insert({
          name: rule.name,
          penalty_type: rule.penaltyType,
          amount: rule.amount,
          is_active: rule.isActive,
          created_by: actor,
        })
        .select('id')
        .single();

      if (error || !data) return null;
      return data.id;
    } catch (err) {
      return null;
    }
  }

  /**
   * Fetch Manual Adjustments
   */
  static async getManualAdjustments(): Promise<ManualAdjustment[] | null> {
    try {
      const { data, error } = await supabase
        .from('earnings_manual_adjustments')
        .select('*')
        .is('deleted_at', null)
        .order('created_at', { ascending: false });

      if (error || !data) return null;

      return data.map((row) => ({
        id: row.id,
        riderId: row.rider_id,
        riderName: row.rider_name,
        adjustmentType: row.adjustment_type as ManualAdjustment['adjustmentType'],
        amount: Number(row.amount),
        reason: row.reason,
        notes: row.notes,
        createdBy: row.created_by,
        createdAt: row.created_at,
      }));
    } catch (err) {
      return null;
    }
  }

  /**
   * Log Manual Adjustment
   */
  static async addManualAdjustment(
    adj: Omit<ManualAdjustment, 'id' | 'createdAt'>,
    actor: string = 'Dispatcher Admin'
  ): Promise<string | null> {
    try {
      const { data, error } = await supabase
        .from('earnings_manual_adjustments')
        .insert({
          rider_id: adj.riderId,
          rider_name: adj.riderName,
          adjustment_type: adj.adjustmentType,
          amount: adj.amount,
          reason: adj.reason,
          notes: adj.notes || '',
          created_by: actor,
        })
        .select('id')
        .single();

      if (error || !data) return null;
      return data.id;
    } catch (err) {
      return null;
    }
  }

  /**
   * Log Audit Record
   */
  static async logAuditRecord(audit: Omit<EarningsAuditRecord, 'id' | 'timestamp'>): Promise<void> {
    try {
      await supabase.from('earnings_audit_trail').insert({
        change_type: audit.changeType,
        rider_id: audit.riderId || null,
        rider_name: audit.riderName || null,
        actor: audit.actor,
        previous_value: audit.previousValue,
        new_value: audit.newValue,
        notes: audit.notes,
      });
    } catch (err) {
      console.warn('[RiderEarningsService] Could not log audit to Supabase:', err);
    }
  }

  /**
   * Save Delivery Earnings Breakdown to Supabase
   */
  static async saveDeliveryEarnings(breakdown: CompletedDeliveryEarningsBreakdown): Promise<void> {
    try {
      await supabase.from('rider_delivery_earnings').insert({
        delivery_id: breakdown.deliveryId,
        reference_no: breakdown.referenceNo,
        rider_id: breakdown.riderId,
        rider_name: breakdown.riderName,
        delivery_fee: breakdown.deliveryFee,
        payment_method: breakdown.paymentMethod,
        commission_earned: breakdown.commissionEarned,
        fixed_amount_earned: breakdown.fixedAmountEarned,
        bonus_earned: breakdown.bonusEarned,
        penalty_deducted: breakdown.penaltyDeducted,
        manual_adjustment: breakdown.manualAdjustment,
        net_earnings: breakdown.netEarnings,
        completed_at: breakdown.completedAt,
      });
    } catch (err) {
      console.warn('[RiderEarningsService] Error saving delivery breakdown to Supabase:', err);
    }
  }
}
