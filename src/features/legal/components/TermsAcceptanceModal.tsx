import React, { useState, useRef, useEffect } from 'react';
import { useAuthStore } from '../../../stores/authStore';
import { useLegalStore } from '../stores/legalStore';
import { CURRENT_TERMS_VERSION } from '../types/legal';
import { ShieldCheck, FileText, CheckSquare, Square, X, AlertTriangle, ArrowDown } from 'lucide-react';
import { nativeService } from '../../../services/nativeService';

export const TermsAcceptanceModal: React.FC = () => {
  const { currentUser, isAuthenticated, logout } = useAuthStore();
  const { hasUserAccepted, acceptTerms } = useLegalStore();

  const [activeTab, setActiveTab] = useState<'TERMS' | 'PRIVACY'>('TERMS');
  const [isChecked, setIsChecked] = useState(false);
  const [hasScrolledBottom, setHasScrolledBottom] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const userId = currentUser?.id || '';
  const isAccepted = hasUserAccepted(userId);

  // If user is not authenticated or already accepted terms, do not show blocking modal
  if (!isAuthenticated || !currentUser || isAccepted) {
    return null;
  }

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
      if (scrollTop + clientHeight >= scrollHeight - 30) {
        setHasScrolledBottom(true);
      }
    }
  };

  const handleAccept = () => {
    if (!isChecked) return;
    nativeService.hapticNotification('success');
    acceptTerms(userId, {
      deviceInfo: typeof navigator !== 'undefined' ? navigator.userAgent : 'Homage Platform Client',
      ipAddress: '197.232.48.112',
    });
    nativeService.showToast('Terms & Conditions accepted successfully');
  };

  const handleCancel = () => {
    nativeService.hapticImpact('medium');
    logout();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3.5 sm:p-6 overflow-hidden animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-[var(--bg-surface)] text-[var(--text-main)] rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col max-h-[90vh] overflow-hidden">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 bg-[var(--bg-card)] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md">
              <ShieldCheck className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-[var(--text-main)]">
                Terms & Conditions
              </h2>
              <p className="text-[11px] text-[var(--text-muted)] font-medium">
                Homage Logistics Commercial Agreement • Version {CURRENT_TERMS_VERSION}
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 border border-amber-500/30">
            <AlertTriangle className="w-3 h-3" /> Mandatory
          </span>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-100 dark:border-slate-800 bg-[var(--bg-surface)] px-4 pt-2">
          <button
            type="button"
            onClick={() => {
              nativeService.hapticImpact('light');
              setActiveTab('TERMS');
            }}
            className={`flex-1 py-2.5 text-xs font-bold border-b-2 text-center transition-all cursor-pointer ${
              activeTab === 'TERMS'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            Terms & Conditions
          </button>
          <button
            type="button"
            onClick={() => {
              nativeService.hapticImpact('light');
              setActiveTab('PRIVACY');
            }}
            className={`flex-1 py-2.5 text-xs font-bold border-b-2 text-center transition-all cursor-pointer ${
              activeTab === 'PRIVACY'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            Privacy Policy
          </button>
        </div>

        {/* Scrollable Document Content */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto p-4 sm:p-6 text-xs leading-relaxed space-y-4 bg-[var(--bg-surface)] select-text"
        >
          {activeTab === 'TERMS' ? (
            <>
              <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/50 text-indigo-900 dark:text-indigo-200">
                <p className="font-semibold text-[11px]">
                  Welcome to Homage Logistics. Please review our Terms of Service carefully before operating as a Shop, Rider, or Dispatcher on our commercial platform.
                </p>
              </div>

              {/* Section 1 */}
              <section className="space-y-1.5">
                <h3 className="font-extrabold text-sm text-[var(--text-main)] flex items-center gap-1.5">
                  1. General Agreement & Eligibility
                </h3>
                <p className="text-[var(--text-muted)]">
                  By registering or logging into Homage Logistics, you agree to be bound by these Terms & Conditions. You must be at least 18 years of age and legally eligible to operate commercial transport or conduct shop retail in Kenya. You agree to provide true, current, and complete information during onboarding.
                </p>
              </section>

              {/* Section 2 */}
              <section className="space-y-1.5">
                <h3 className="font-extrabold text-sm text-[var(--text-main)]">
                  2. Accounts & Account Security
                </h3>
                <p className="text-[var(--text-muted)]">
                  Users are strictly responsible for maintaining account credential confidentiality. Password sharing or account sub-leasing is prohibited. False registrations, deceptive identity usage, or unverified rider accounts will be suspended or permanently terminated without prior notice.
                </p>
              </section>

              {/* Section 3 */}
              <section className="space-y-1.5">
                <h3 className="font-extrabold text-sm text-[var(--text-main)]">
                  3. Shop Operational Guidelines
                </h3>
                <p className="text-[var(--text-muted)]">
                  Shops must submit accurate parcel weight, pickup coordinates, and recipient contact information. Items must be safely packaged and clearly labeled with reference numbers. Shops remain responsible for the legality and accuracy of dispatched goods.
                </p>
              </section>

              {/* Section 4 */}
              <section className="space-y-1.5">
                <h3 className="font-extrabold text-sm text-[var(--text-main)]">
                  4. Rider Operational Obligations
                </h3>
                <p className="text-[var(--text-muted)]">
                  Riders agree to deliver parcels responsibly and safely within established time frames. Riders must safeguard all Cash-on-Delivery (COD) collections in their secure cash pouch. Undelivered or failed delivery parcels must be safely returned to Dispatch or the issuing Shop. Riders must comply with all Central Dispatcher instructions.
                </p>
              </section>

              {/* Section 5 */}
              <section className="space-y-1.5">
                <h3 className="font-extrabold text-sm text-[var(--text-main)]">
                  5. Dispatcher Authority & Control
                </h3>
                <p className="text-[var(--text-muted)]">
                  Dispatchers manage rider assignments, configure delivery zone pricing, approve or reject rider applications, reconcile cash pouches, and monitor overall fleet operations. Dispatch decisions regarding route priority and rider commission rates are binding.
                </p>
              </section>

              {/* Section 6 */}
              <section className="space-y-1.5">
                <h3 className="font-extrabold text-sm text-[var(--text-main)]">
                  6. Payments, Commissions & COD Reconciliation
                </h3>
                <p className="text-[var(--text-muted)]">
                  Delivery tariffs and zone rates are set by Central Dispatchers. Rider commissions and base pay models are calculated according to configured system rules. Daily COD reconciliation is mandatory at the end of each operational cycle before rider pouch clearance.
                </p>
              </section>

              {/* Section 7 */}
              <section className="space-y-1.5">
                <h3 className="font-extrabold text-sm text-[var(--text-main)]">
                  7. Communications Consent
                </h3>
                <p className="text-[var(--text-muted)]">
                  Users explicitly consent to receiving transactional push notifications, SMS OTP verification codes, system emails, in-app messages, and WebRTC voice calls necessary for courier operational dispatching.
                </p>
              </section>

              {/* Section 8 */}
              <section className="space-y-1.5">
                <h3 className="font-extrabold text-sm text-[var(--text-main)]">
                  8. Privacy & Data Handling
                </h3>
                <p className="text-[var(--text-muted)]">
                  We collect full names, phone numbers, email addresses, delivery location coordinates, and device push tokens to facilitate real-time delivery routing. Homage Logistics strictly guarantees that personal user data is never sold or traded to external third parties.
                </p>
              </section>

              {/* Section 9 */}
              <section className="space-y-1.5">
                <h3 className="font-extrabold text-sm text-[var(--text-main)]">
                  9. Acceptable Use Policy
                </h3>
                <p className="text-[var(--text-muted)]">
                  Users are strictly forbidden from engaging in fraudulent COD reports, abusive communications, system spamming, reverse engineering, or unauthorized API access to the Homage Logistics platform.
                </p>
              </section>

              {/* Section 10 */}
              <section className="space-y-1.5">
                <h3 className="font-extrabold text-sm text-[var(--text-main)]">
                  10. Limitation of Liability
                </h3>
                <p className="text-[var(--text-muted)]">
                  Homage Logistics is not liable for indirect losses, lost profits, or delivery delays resulting from incorrect user-supplied coordinates, traffic conditions, severe weather, or force majeure events beyond reasonable control.
                </p>
              </section>

              {/* Section 11 & 12 */}
              <section className="space-y-1.5">
                <h3 className="font-extrabold text-sm text-[var(--text-main)]">
                  11. Account Termination & Updates
                </h3>
                <p className="text-[var(--text-muted)]">
                  Accounts violating these terms may be suspended or permanently revoked. Homage Logistics reserves the right to publish updated terms. Users will be prompted to accept revised versions prior to continuing platform usage.
                </p>
              </section>
            </>
          ) : (
            <>
              <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 text-emerald-900 dark:text-emerald-200">
                <p className="font-semibold text-[11px]">
                  Your privacy is paramount. This Privacy Policy outlines what information Homage Logistics collects, why it is needed, and how we protect your commercial data.
                </p>
              </div>

              <section className="space-y-1.5">
                <h3 className="font-extrabold text-sm text-[var(--text-main)]">1. Information We Collect</h3>
                <ul className="list-disc pl-5 space-y-1 text-[var(--text-muted)]">
                  <li><strong>Account Identity:</strong> Full name, business title, national ID number, vehicle details, and profile photo.</li>
                  <li><strong>Contact Details:</strong> Email address and mobile phone number for OTP authentication and customer dispatch.</li>
                  <li><strong>Delivery Data:</strong> Origin shop address, destination customer address, package descriptions, and delivery values.</li>
                  <li><strong>Technical & Device Data:</strong> IP address, device model, operating system version, push tokens, and session timestamps.</li>
                </ul>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-extrabold text-sm text-[var(--text-main)]">2. Purpose of Data Collection</h3>
                <p className="text-[var(--text-muted)]">
                  Data is processed exclusively to manage courier logistics, calculate rider earnings, verify delivery completion, facilitate voice call communication, and reconcile daily cash pouches.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-extrabold text-sm text-[var(--text-main)]">3. Storage & Encryption Practices</h3>
                <p className="text-[var(--text-muted)]">
                  All sensitive data is encrypted in transit via standard TLS 1.3 and stored securely in cloud database infrastructure with strict row-level authorization rules.
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="font-extrabold text-sm text-[var(--text-main)]">4. User Data Rights & Contact</h3>
                <p className="text-[var(--text-muted)]">
                  Users have the right to request profile data export, update account details, or request account deletion by contacting central dispatch support at <strong>privacy@homagelogistics.co.ke</strong>.
                </p>
              </section>
            </>
          )}

          {!hasScrolledBottom && (
            <div className="sticky bottom-0 inset-x-0 py-2 bg-gradient-to-t from-[var(--bg-surface)] to-transparent flex items-center justify-center text-[10px] font-bold text-indigo-600 dark:text-indigo-400 gap-1 animate-pulse">
              <ArrowDown className="w-3 h-3" /> Scroll to read complete document
            </div>
          )}
        </div>

        {/* Footer Acceptance Controls */}
        <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800 bg-[var(--bg-card)] space-y-3">
          {/* Checkbox */}
          <button
            type="button"
            onClick={() => {
              nativeService.hapticImpact('light');
              setIsChecked(!isChecked);
            }}
            className="flex items-start gap-2.5 text-left cursor-pointer group select-none"
          >
            <div className="mt-0.5 text-indigo-600 dark:text-indigo-400 shrink-0 transition-transform group-active:scale-90">
              {isChecked ? (
                <CheckSquare className="w-5 h-5 fill-indigo-600 text-white dark:fill-indigo-500" />
              ) : (
                <Square className="w-5 h-5 text-slate-400" />
              )}
            </div>
            <span className="text-xs font-semibold text-[var(--text-main)] leading-tight">
              I have read and agree to the <span className="text-indigo-600 dark:text-indigo-400 underline">Terms & Conditions</span> and <span className="text-indigo-600 dark:text-indigo-400 underline">Privacy Policy</span>.
            </span>
          </button>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-[var(--text-main)] text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!isChecked}
              onClick={handleAccept}
              className={`px-5 py-2.5 rounded-xl text-xs font-extrabold transition-all shadow-md flex items-center gap-1.5 cursor-pointer ${
                isChecked
                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white active:scale-95 shadow-indigo-500/25'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
              }`}
            >
              <FileText className="w-4 h-4" />
              Accept & Continue
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
