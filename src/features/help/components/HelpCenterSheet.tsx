import React, { useState } from 'react';
import { BottomSheet } from '../../../components/mobile/BottomSheet';
import { HELP_ARTICLES } from '../data/helpArticles';
import { HelpCategory, HelpArticle } from '../types/help';
import { ReportBugModal } from './ReportBugModal';
import { SuggestFeatureModal } from './SuggestFeatureModal';
import { nativeService } from '../../../services/nativeService';
import {
  HelpCircle,
  Search,
  ChevronRight,
  ChevronDown,
  Mail,
  MessageSquare,
  Phone,
  Bug,
  Sparkles,
  Info,
  FileText,
  ExternalLink,
  BookOpen,
  X,
  CheckCircle,
} from 'lucide-react';

interface HelpCenterSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenMessages?: () => void;
  onOpenTerms?: () => void;
}

const CATEGORIES: HelpCategory[] = [
  'Getting Started',
  'Creating Deliveries',
  'Managing Deliveries',
  'Finding Riders',
  'Location Pricing',
  'Payments & COD',
  'Wallet & Earnings',
  'Messages',
  'Voice Calls',
  'Notifications',
  'Account Management',
  'Troubleshooting',
  'Frequently Asked Questions',
  'Contact Support',
  'About Homage Logistics',
];

export const HelpCenterSheet: React.FC<HelpCenterSheetProps> = ({
  isOpen,
  onClose,
  onOpenMessages,
  onOpenTerms,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<HelpCategory | 'ALL'>('ALL');
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>('faq-1');
  const [selectedArticle, setSelectedArticle] = useState<HelpArticle | null>(null);

  const [isBugModalOpen, setIsBugModalOpen] = useState(false);
  const [isFeatureModalOpen, setIsFeatureModalOpen] = useState(false);

  // Filter articles based on query & category
  const filteredArticles = HELP_ARTICLES.filter((article) => {
    const matchesCategory = selectedCategory === 'ALL' || article.category === selectedCategory;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      article.title.toLowerCase().includes(q) ||
      article.summary.toLowerCase().includes(q) ||
      article.category.toLowerCase().includes(q) ||
      article.content.some((c) => c.toLowerCase().includes(q));

    return matchesCategory && matchesSearch;
  });

  const faqs = filteredArticles.filter((a) => a.isFaq);

  const handlePhoneSupport = () => {
    nativeService.hapticImpact('medium');
    if (typeof window !== 'undefined') {
      window.location.href = 'tel:+254700000000';
    }
    nativeService.showToast('Dialing Homage Support Hotline: +254 700 000 000');
  };

  const handleEmailSupport = () => {
    nativeService.hapticImpact('medium');
    if (typeof window !== 'undefined') {
      window.location.href = 'mailto:support@homagelogistics.co.ke?subject=Homage%20Logistics%20Support%20Inquiry';
    }
    nativeService.showToast('Opening Email Client to support@homagelogistics.co.ke');
  };

  return (
    <>
      <BottomSheet isOpen={isOpen} onClose={onClose} title="Help Center & Support">
        <div className="space-y-4 pb-6 text-xs">
          
          {/* Instant Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search help, FAQs, or delivery guides..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-9 py-2.5 rounded-2xl bg-[var(--bg-surface)] border border-slate-200 dark:border-slate-800 text-[var(--text-main)] text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-indigo-500 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Article Detail Sub-View */}
          {selectedArticle ? (
            <div className="space-y-3.5 p-4 rounded-2xl bg-[var(--bg-surface)] border border-slate-200 dark:border-slate-800 animate-in fade-in">
              <button
                onClick={() => setSelectedArticle(null)}
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 hover:underline cursor-pointer"
              >
                ← Back to Help Center
              </button>

              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-bold text-[10px] uppercase">
                  {selectedArticle.category}
                </span>
                <h3 className="font-extrabold text-base text-[var(--text-main)] mt-1.5">
                  {selectedArticle.title}
                </h3>
                <p className="text-[10px] text-[var(--text-muted)]">
                  Last updated {selectedArticle.lastUpdated}
                </p>
              </div>

              <div className="space-y-2 text-[11px] leading-relaxed text-[var(--text-main)]">
                {selectedArticle.content.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              {selectedArticle.steps && (
                <div className="p-3 rounded-xl bg-[var(--bg-card)] border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <span className="font-bold text-[11px] text-[var(--text-main)]">Step-by-Step Instructions:</span>
                  <ol className="list-decimal pl-4 space-y-1 text-[11px] text-[var(--text-muted)]">
                    {selectedArticle.steps.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                </div>
              )}

              {selectedArticle.tips && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 space-y-1 text-amber-900 dark:text-amber-200">
                  <span className="font-bold text-[11px]">Pro Tip:</span>
                  <ul className="list-disc pl-4 space-y-0.5 text-[10px]">
                    {selectedArticle.tips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <>
              {/* Category Filter Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                <button
                  type="button"
                  onClick={() => {
                    nativeService.hapticImpact('light');
                    setSelectedCategory('ALL');
                  }}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                    selectedCategory === 'ALL'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-main)] border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  All Help Topics
                </button>
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      nativeService.hapticImpact('light');
                      setSelectedCategory(cat);
                    }}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-main)] border border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* FAQs Accordion */}
              {faqs.length > 0 && (
                <div className="space-y-2">
                  <div className="px-1 font-extrabold text-[11px] text-[var(--text-muted)] tracking-wider uppercase flex items-center justify-between">
                    <span>Frequently Asked Questions</span>
                    <span className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400">{faqs.length} FAQs</span>
                  </div>

                  <div className="bg-[var(--bg-surface)] rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/60 overflow-hidden">
                    {faqs.map((faq) => {
                      const isExpanded = expandedFaqId === faq.id;
                      return (
                        <div key={faq.id} className="transition-colors">
                          <button
                            type="button"
                            onClick={() => {
                              nativeService.hapticImpact('light');
                              setExpandedFaqId(isExpanded ? null : faq.id);
                            }}
                            className="w-full px-4 py-3 text-left font-extrabold text-xs text-[var(--text-main)] flex items-center justify-between gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer"
                          >
                            <span>{faq.title}</span>
                            {isExpanded ? (
                              <ChevronDown className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                            ) : (
                              <ChevronRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                            )}
                          </button>

                          {isExpanded && (
                            <div className="px-4 pb-3.5 text-[11px] leading-relaxed text-[var(--text-muted)] bg-slate-50/50 dark:bg-slate-900/30 border-t border-slate-100 dark:border-slate-800/40 space-y-2 animate-in fade-in">
                              <p>{faq.faqAnswer || faq.summary}</p>
                              <button
                                type="button"
                                onClick={() => {
                                  nativeService.hapticImpact('medium');
                                  setSelectedArticle(faq);
                                }}
                                className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 underline inline-flex items-center gap-1 cursor-pointer"
                              >
                                Read full guide <ExternalLink className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* All Articles List */}
              <div className="space-y-2">
                <div className="px-1 font-extrabold text-[11px] text-[var(--text-muted)] tracking-wider uppercase">
                  Guides & Knowledge Base
                </div>

                <div className="bg-[var(--bg-surface)] rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/60 overflow-hidden">
                  {filteredArticles.map((article) => (
                    <button
                      key={article.id}
                      type="button"
                      onClick={() => {
                        nativeService.hapticImpact('light');
                        setSelectedArticle(article);
                      }}
                      className="w-full px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div>
                        <span className="text-[9px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                          {article.category}
                        </span>
                        <div className="font-extrabold text-xs text-[var(--text-main)]">
                          {article.title}
                        </div>
                        <p className="text-[10px] text-[var(--text-muted)] line-clamp-1 mt-0.5">
                          {article.summary}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Contact Support Options */}
              <div className="space-y-2 pt-2">
                <div className="px-1 font-extrabold text-[11px] text-[var(--text-muted)] tracking-wider uppercase">
                  Contact Support & Feedback
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {/* Email Support */}
                  <button
                    type="button"
                    onClick={handleEmailSupport}
                    className="p-3 rounded-2xl bg-[var(--bg-surface)] border border-slate-200 dark:border-slate-800 hover:border-indigo-500/50 text-left space-y-1 transition-all cursor-pointer active:scale-95"
                  >
                    <div className="w-8 h-8 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div className="font-bold text-xs text-[var(--text-main)]">Email Support</div>
                    <div className="text-[10px] text-[var(--text-muted)]">support@homagelogistics.co.ke</div>
                  </button>

                  {/* Message Dispatcher */}
                  <button
                    type="button"
                    onClick={() => {
                      nativeService.hapticImpact('medium');
                      onClose();
                      if (onOpenMessages) onOpenMessages();
                    }}
                    className="p-3 rounded-2xl bg-[var(--bg-surface)] border border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 text-left space-y-1 transition-all cursor-pointer active:scale-95"
                  >
                    <div className="w-8 h-8 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                      <MessageSquare className="w-4 h-4" />
                    </div>
                    <div className="font-bold text-xs text-[var(--text-main)]">Message Dispatcher</div>
                    <div className="text-[10px] text-[var(--text-muted)]">Direct chat in Comm Hub</div>
                  </button>

                  {/* Phone Hotline */}
                  <button
                    type="button"
                    onClick={handlePhoneSupport}
                    className="p-3 rounded-2xl bg-[var(--bg-surface)] border border-slate-200 dark:border-slate-800 hover:border-amber-500/50 text-left space-y-1 transition-all cursor-pointer active:scale-95"
                  >
                    <div className="w-8 h-8 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div className="font-bold text-xs text-[var(--text-main)]">Phone Support</div>
                    <div className="text-[10px] text-[var(--text-muted)]">+254 700 000 000</div>
                  </button>

                  {/* Report Bug */}
                  <button
                    type="button"
                    onClick={() => {
                      nativeService.hapticImpact('medium');
                      setIsBugModalOpen(true);
                    }}
                    className="p-3 rounded-2xl bg-[var(--bg-surface)] border border-slate-200 dark:border-slate-800 hover:border-rose-500/50 text-left space-y-1 transition-all cursor-pointer active:scale-95"
                  >
                    <div className="w-8 h-8 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                      <Bug className="w-4 h-4" />
                    </div>
                    <div className="font-bold text-xs text-[var(--text-main)]">Report a Bug</div>
                    <div className="text-[10px] text-[var(--text-muted)]">Submit diagnostic logs</div>
                  </button>
                </div>

                {/* Suggest Feature */}
                <button
                  type="button"
                  onClick={() => {
                    nativeService.hapticImpact('medium');
                    setIsFeatureModalOpen(true);
                  }}
                  className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white flex items-center justify-between shadow-md active:scale-98 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                      <Sparkles className="w-4 h-4 text-white" />
                    </div>
                    <div className="text-left">
                      <div className="font-extrabold text-xs">Suggest a New Feature</div>
                      <div className="text-[10px] text-purple-100">Share product ideas with engineering</div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-white/80" />
                </button>
              </div>

              {/* About Homage Logistics */}
              <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-slate-200 dark:border-slate-800 space-y-2 text-center">
                <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white font-extrabold flex items-center justify-center text-sm mx-auto shadow-md">
                  HL
                </div>
                <div className="font-extrabold text-sm text-[var(--text-main)]">Homage Logistics</div>
                <div className="text-[10px] text-[var(--text-muted)] font-mono space-y-0.5">
                  <p>Version 2.4.0-prod (Build 2026.07.23)</p>
                  <p>© 2026 Homage Logistics Ltd. All rights reserved.</p>
                  <p>Proprietary Commercial Platform</p>
                </div>

                <div className="pt-2 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      nativeService.hapticImpact('light');
                      if (onOpenTerms) onOpenTerms();
                    }}
                    className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" /> View Legal Terms & Privacy
                  </button>
                </div>
              </div>
            </>
          )}

        </div>
      </BottomSheet>

      <ReportBugModal isOpen={isBugModalOpen} onClose={() => setIsBugModalOpen(false)} />
      <SuggestFeatureModal isOpen={isFeatureModalOpen} onClose={() => setIsFeatureModalOpen(false)} />
    </>
  );
};
