import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { Search, ChevronDown, Check, X, AlertCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface AppSelectOption<T = string | number> {
  value: T;
  label: string;
  description?: string;
  secondaryInfo?: string;
  icon?: React.ComponentType<{ className?: string }> | string;
  badge?: {
    text: string;
    variant?: 'success' | 'warning' | 'info' | 'rose' | 'slate';
  };
  avatarUrl?: string;
  group?: string;
  disabled?: boolean;
  metadata?: Record<string, any>;
}

export interface AppSelectProps<T = string | number> {
  options: AppSelectOption<T>[];
  value?: T | null;
  onChange: (value: T, option?: AppSelectOption<T>) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  label?: string;
  disabled?: boolean;
  className?: string;
  isSearchable?: boolean;
  isClearable?: boolean;
  isLoading?: boolean;
  error?: string;
  renderOption?: (option: AppSelectOption<T>, isSelected: boolean) => React.ReactNode;
  onLoadMore?: () => void;
  hasMore?: boolean;
  emptyMessage?: string;
}

export function AppSelect<T extends string | number = string>({
  options,
  value,
  onChange,
  placeholder = 'Select an option...',
  searchPlaceholder = 'Type to search...',
  label,
  disabled = false,
  className = '',
  isSearchable = true,
  isClearable = false,
  isLoading = false,
  error,
  renderOption,
  onLoadMore,
  hasMore = false,
  emptyMessage = 'No matching options found.',
}: AppSelectProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const optionsListRef = useRef<HTMLDivElement>(null);

  // Check mobile screen size
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Selected Option object
  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value),
    [options, value]
  );

  // Instant filter
  const filteredOptions = useMemo(() => {
    if (!searchQuery.trim()) return options;
    const q = searchQuery.toLowerCase().trim();
    return options.filter((opt) => {
      const matchLabel = opt.label.toLowerCase().includes(q);
      const matchDesc = opt.description?.toLowerCase().includes(q);
      const matchGroup = opt.group?.toLowerCase().includes(q);
      const matchSecondary = opt.secondaryInfo?.toLowerCase().includes(q);
      return matchLabel || matchDesc || matchGroup || matchSecondary;
    });
  }, [options, searchQuery]);

  // Grouped options if grouping exists
  const groupedOptions = useMemo(() => {
    const hasGroups = filteredOptions.some((o) => !!o.group);
    if (!hasGroups) return null;

    const groups: Record<string, AppSelectOption<T>[]> = {};
    filteredOptions.forEach((opt) => {
      const gName = opt.group || 'General';
      if (!groups[gName]) groups[gName] = [];
      groups[gName].push(opt);
    });
    return groups;
  }, [filteredOptions]);

  // Handle click outside desktop popover
  useEffect(() => {
    if (isMobile) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMobile]);

  // Auto-focus search input when open
  useEffect(() => {
    if (isOpen && isSearchable) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 80);
      return () => clearTimeout(timer);
    }
  }, [isOpen, isSearchable]);

  // Reset highlight index when search changes
  useEffect(() => {
    setHighlightedIndex(0);
  }, [searchQuery]);

  // Infinite Scroll Listener
  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const target = e.currentTarget;
      if (
        onLoadMore &&
        hasMore &&
        !isLoading &&
        target.scrollHeight - target.scrollTop <= target.clientHeight + 60
      ) {
        onLoadMore();
      }
    },
    [onLoadMore, hasMore, isLoading]
  );

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;

    if (!isOpen) {
      if (e.key === 'Enter' || e.key === 'ArrowDown' || e.key === ' ') {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex((prev) => (prev < filteredOptions.length - 1 ? prev + 1 : 0));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : filteredOptions.length - 1));
        break;
      case 'Enter':
        e.preventDefault();
        if (filteredOptions[highlightedIndex]) {
          const target = filteredOptions[highlightedIndex];
          if (!target.disabled) {
            onChange(target.value, target);
            setIsOpen(false);
            setSearchQuery('');
          }
        }
        break;
      case 'Escape':
        e.preventDefault();
        setIsOpen(false);
        setSearchQuery('');
        break;
    }
  };

  const badgeStyles = {
    success: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30 dark:text-emerald-400',
    warning: 'bg-amber-500/10 text-amber-600 border-amber-500/30 dark:text-amber-400',
    info: 'bg-indigo-500/10 text-indigo-600 border-indigo-500/30 dark:text-indigo-400',
    rose: 'bg-rose-500/10 text-rose-600 border-rose-500/30 dark:text-rose-400',
    slate: 'bg-slate-500/10 text-slate-600 border-slate-500/30 dark:text-slate-400',
  };

  const renderIcon = (icon?: AppSelectOption<T>['icon'], isSelected = false) => {
    if (!icon) return null;
    if (typeof icon === 'string') {
      return <span className="shrink-0 text-base leading-none">{icon}</span>;
    }
    const IconComp = icon;
    return (
      <IconComp
        className={`w-4 h-4 shrink-0 ${
          isSelected ? 'text-[var(--brand-primary)]' : 'text-slate-400 dark:text-slate-500'
        }`}
      />
    );
  };

  const renderSingleOptionItem = (option: AppSelectOption<T>, index: number) => {
    const isSelected = option.value === value;
    const isHighlighted = index === highlightedIndex;

    if (renderOption) {
      return (
        <div
          key={String(option.value)}
          onClick={() => {
            if (option.disabled) return;
            onChange(option.value, option);
            setIsOpen(false);
            setSearchQuery('');
          }}
          className={`cursor-pointer min-h-[44px] flex items-center ${
            option.disabled ? 'opacity-40 cursor-not-allowed' : ''
          }`}
        >
          {renderOption(option, isSelected)}
        </div>
      );
    }

    return (
      <div
        key={String(option.value)}
        onMouseEnter={() => setHighlightedIndex(index)}
        onClick={() => {
          if (option.disabled) return;
          onChange(option.value, option);
          setIsOpen(false);
          setSearchQuery('');
        }}
        className={`px-3.5 py-3 sm:py-2.5 rounded-2xl cursor-pointer flex items-center justify-between gap-3 transition-all min-h-[44px] select-none ${
          isSelected
            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold'
            : isHighlighted
            ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
            : 'text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
        } ${option.disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {option.avatarUrl ? (
            <img src={option.avatarUrl} alt="" className="w-6 h-6 rounded-full object-cover shrink-0" />
          ) : (
            renderIcon(option.icon, isSelected)
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold truncate">{option.label}</span>
              {option.badge && (
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[9px] font-extrabold border uppercase tracking-wider ${
                    badgeStyles[option.badge.variant || 'info']
                  }`}
                >
                  {option.badge.text}
                </span>
              )}
            </div>
            {option.description && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {option.description}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {option.secondaryInfo && (
            <span className="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400">
              {option.secondaryInfo}
            </span>
          )}
          {isSelected && <Check className="w-4 h-4 text-emerald-500 stroke-[2.5]" />}
        </div>
      </div>
    );
  };

  return (
    <div
      className={`relative w-full text-left font-sans ${className}`}
      ref={containerRef}
      onKeyDown={handleKeyDown}
    >
      {label && (
        <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
          {label}
        </label>
      )}

      {/* Main Select Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`w-full px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-2.5 transition-all text-xs select-none whitespace-nowrap min-h-[44px] ${
          disabled
            ? 'bg-slate-100 dark:bg-slate-800/50 text-slate-400 cursor-not-allowed border-slate-200 dark:border-slate-800'
            : isOpen
            ? 'border-emerald-500 bg-white dark:bg-slate-900 ring-2 ring-emerald-500/20 shadow-sm'
            : error
            ? 'border-rose-500 bg-white dark:bg-slate-900'
            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {selectedOption?.avatarUrl ? (
            <img src={selectedOption.avatarUrl} alt="" className="w-5 h-5 rounded-full object-cover shrink-0" />
          ) : (
            renderIcon(selectedOption?.icon, true)
          )}

          {selectedOption ? (
            <div className="min-w-0 flex-1 text-left">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 dark:text-white truncate">
                  {selectedOption.label}
                </span>
                {selectedOption.badge && (
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[9px] font-extrabold border ${
                      badgeStyles[selectedOption.badge.variant || 'info']
                    }`}
                  >
                    {selectedOption.badge.text}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <span className="text-slate-400 font-medium truncate">{placeholder}</span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isLoading && <Loader2 className="w-4 h-4 text-emerald-500 animate-spin" />}

          {isClearable && selectedOption && !disabled && (
            <span
              onClick={(e) => {
                e.stopPropagation();
                onChange('' as T);
              }}
              className="p-1 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 transition"
              title="Clear selection"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}

          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-emerald-500' : ''
            }`}
          />
        </div>
      </button>

      {error && (
        <p className="text-[10px] text-rose-500 font-bold mt-1 flex items-center gap-1">
          <AlertCircle className="w-3 h-3" />
          {error}
        </p>
      )}

      {/* Options Dropdown Menu / Mobile Bottom Sheet */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Mobile Backdrop & Full-Screen Sheet */}
            {isMobile ? (
              <div className="fixed inset-0 z-50 flex flex-col justify-end bg-slate-950/70 backdrop-blur-xs">
                <motion.div
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                  className="bg-white dark:bg-slate-900 rounded-t-3xl border-t border-slate-200 dark:border-slate-800 max-h-[85vh] flex flex-col shadow-2xl overflow-hidden"
                >
                  {/* Top Bar / Drag Handle */}
                  <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
                    <div>
                      <h4 className="font-black text-slate-900 dark:text-white text-sm">
                        {label || 'Select Option'}
                      </h4>
                      {selectedOption && (
                        <p className="text-[11px] text-slate-500 truncate">
                          Selected: {selectedOption.label}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => setIsOpen(false)}
                      className="p-2 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Fixed Search Bar at Top */}
                  {isSearchable && (
                    <div className="p-3 border-b border-slate-100 dark:border-slate-800 shrink-0">
                      <div className="relative">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input
                          ref={searchInputRef}
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder={searchPlaceholder}
                          className="w-full pl-9 pr-9 py-2.5 text-xs rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                        />
                        {searchQuery && (
                          <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Mobile Scrollable Options */}
                  <div
                    ref={optionsListRef}
                    onScroll={handleScroll}
                    className="p-3 overflow-y-auto flex-1 space-y-1 custom-scrollbar"
                  >
                    {filteredOptions.length === 0 ? (
                      <div className="py-10 text-center text-xs text-slate-400 font-medium">
                        {emptyMessage}
                      </div>
                    ) : groupedOptions ? (
                      (Object.entries(groupedOptions) as [string, AppSelectOption<T>[]][]).map(
                        ([groupName, groupOpts]) => (
                          <div key={groupName} className="space-y-1 mb-2">
                            <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-500 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                              {groupName}
                            </div>
                            {groupOpts.map((opt) => {
                              const idx = filteredOptions.indexOf(opt);
                              return renderSingleOptionItem(opt, idx);
                            })}
                          </div>
                        )
                      )
                    ) : (
                      filteredOptions.map((opt, idx) => renderSingleOptionItem(opt, idx))
                    )}

                    {isLoading && (
                      <div className="py-3 text-center">
                        <Loader2 className="w-5 h-5 mx-auto text-emerald-500 animate-spin" />
                      </div>
                    )}
                  </div>
                </motion.div>
              </div>
            ) : (
              /* Desktop Popover Menu */
              <motion.div
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                transition={{ duration: 0.15 }}
                className="absolute z-50 left-0 right-0 mt-1.5 p-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl backdrop-blur-2xl max-h-72 flex flex-col"
              >
                {/* Search Bar inside Popover */}
                {isSearchable && (
                  <div className="relative mb-2 shrink-0">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={searchPlaceholder}
                      className="w-full pl-8 pr-8 py-1.5 text-xs rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}

                {/* Options List */}
                <div
                  ref={optionsListRef}
                  onScroll={handleScroll}
                  className="overflow-y-auto flex-1 space-y-1 pr-1 custom-scrollbar"
                >
                  {filteredOptions.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-400 font-medium">
                      {emptyMessage}
                    </div>
                  ) : groupedOptions ? (
                    (Object.entries(groupedOptions) as [string, AppSelectOption<T>[]][]).map(
                      ([groupName, groupOpts]) => (
                        <div key={groupName} className="space-y-1 mb-2">
                          <div className="px-3 py-1 text-[9px] font-extrabold uppercase tracking-wider text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                            {groupName}
                          </div>
                          {groupOpts.map((opt) => {
                            const idx = filteredOptions.indexOf(opt);
                            return renderSingleOptionItem(opt, idx);
                          })}
                        </div>
                      )
                    )
                  ) : (
                    filteredOptions.map((opt, idx) => renderSingleOptionItem(opt, idx))
                  )}

                  {isLoading && (
                    <div className="py-2 text-center">
                      <Loader2 className="w-4 h-4 mx-auto text-emerald-500 animate-spin" />
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
