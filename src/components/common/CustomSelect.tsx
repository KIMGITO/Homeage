import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, ChevronDown, Check, X, AlertCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export interface CustomSelectOption<T = string | number> {
  value: T;
  label: string;
  description?: string;
  secondaryInfo?: string;
  icon?: React.ComponentType<{ className?: string }>;
  badge?: {
    text: string;
    variant?: 'success' | 'warning' | 'info' | 'rose' | 'slate';
  };
  avatarUrl?: string;
  group?: string;
  disabled?: boolean;
  metadata?: Record<string, any>;
}

interface CustomSelectProps<T = string | number> {
  options: CustomSelectOption<T>[];
  value?: T | null;
  onChange: (value: T, option?: CustomSelectOption<T>) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  label?: string;
  disabled?: boolean;
  className?: string;
  isSearchable?: boolean;
  isClearable?: boolean;
  isLoading?: boolean;
  error?: string;
  renderOption?: (option: CustomSelectOption<T>, isSelected: boolean) => React.ReactNode;
}

export function CustomSelect<T extends string | number = string>({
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
}: CustomSelectProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const optionsListRef = useRef<HTMLDivElement>(null);

  // Find selected option
  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value),
    [options, value]
  );

  // Filter options based on search query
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
    const groups: Record<string, CustomSelectOption<T>[]> = {};
    const hasGroups = filteredOptions.some((o) => !!o.group);

    if (!hasGroups) return null;

    filteredOptions.forEach((opt) => {
      const gName = opt.group || 'Other';
      if (!groups[gName]) groups[gName] = [];
      groups[gName].push(opt);
    });

    return groups;
  }, [filteredOptions]);

  // Handle clicking outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Auto-focus search input when opened
  useEffect(() => {
    if (isOpen && isSearchable) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen, isSearchable]);

  // Reset highlight index when filtered list changes
  useEffect(() => {
    setHighlightedIndex(0);
  }, [searchQuery]);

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

  const renderSingleOptionItem = (option: CustomSelectOption<T>, index: number) => {
    const isSelected = option.value === value;
    const isHighlighted = index === highlightedIndex;
    const IconComp = option.icon;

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
          className={`cursor-pointer ${option.disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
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
        className={`px-3 py-2.5 rounded-xl cursor-pointer flex items-center justify-between gap-2.5 transition-all ${
          isSelected
            ? 'bg-[var(--brand-primary)]/15 text-[var(--brand-primary)] font-bold'
            : isHighlighted
            ? 'bg-[var(--bg-card-hover)] text-[var(--text-main)]'
            : 'text-[var(--text-main)] hover:bg-[var(--bg-card-hover)]'
        } ${option.disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {option.avatarUrl ? (
            <img src={option.avatarUrl} alt="" className="w-6 h-6 rounded-full object-cover shrink-0" />
          ) : IconComp ? (
            <IconComp className={`w-4 h-4 shrink-0 ${isSelected ? 'text-[var(--brand-primary)]' : 'text-[var(--text-muted)]'}`} />
          ) : null}

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold truncate">{option.label}</span>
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
              <p className="text-[10px] text-[var(--text-muted)] truncate mt-0.5">{option.description}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {option.secondaryInfo && (
            <span className="text-[10px] font-mono text-[var(--text-muted)] font-bold">{option.secondaryInfo}</span>
          )}
          {isSelected && <Check className="w-4 h-4 text-[var(--brand-primary)] stroke-[2.5]" />}
        </div>
      </div>
    );
  };

  const SelectedIcon = selectedOption?.icon;

  return (
    <div className={`relative w-full text-left font-sans ${className}`} ref={containerRef} onKeyDown={handleKeyDown}>
      {label && (
        <label className="block text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)] mb-1">
          {label}
        </label>
      )}

      {/* Select Control Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`w-full px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-2.5 transition-all text-xs ${
          disabled
            ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed border-[var(--border-main)]'
            : isOpen
            ? 'border-[var(--brand-primary)] bg-[var(--bg-surface)] ring-2 ring-[var(--brand-primary)]/20 shadow-xs'
            : error
            ? 'border-rose-500 bg-[var(--bg-surface)]'
            : 'border-[var(--border-main)] bg-[var(--bg-surface)] hover:bg-[var(--bg-card-hover)]'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {selectedOption?.avatarUrl ? (
            <img src={selectedOption.avatarUrl} alt="" className="w-5 h-5 rounded-full object-cover shrink-0" />
          ) : SelectedIcon ? (
            <SelectedIcon className="w-4 h-4 text-[var(--brand-primary)] shrink-0" />
          ) : null}

          {selectedOption ? (
            <div className="min-w-0 flex-1 text-left">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[var(--text-main)] truncate">{selectedOption.label}</span>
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
            <span className="text-[var(--text-muted)] font-normal truncate">{placeholder}</span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isLoading && <Loader2 className="w-4 h-4 text-[var(--brand-primary)] animate-spin" />}

          {isClearable && selectedOption && !disabled && (
            <span
              onClick={(e) => {
                e.stopPropagation();
                onChange('' as T);
              }}
              className="p-1 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}

          <ChevronDown
            className={`w-4 h-4 text-[var(--text-muted)] transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-[var(--brand-primary)]' : ''
            }`}
          />
        </div>
      </button>

      {error && <p className="text-[10px] text-rose-500 font-bold mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{error}</p>}

      {/* Options Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 left-0 right-0 mt-1.5 p-2 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-main)] shadow-2xl backdrop-blur-2xl max-h-72 flex flex-col"
          >
            {/* Search Input inside Dropdown */}
            {isSearchable && (
              <div className="relative mb-2 shrink-0">
                <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-2.5" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full pl-8 pr-8 py-1.5 text-xs rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] text-[var(--text-main)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--brand-primary)]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-2 text-[var(--text-muted)] hover:text-[var(--text-main)]"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            {/* Options List */}
            <div ref={optionsListRef} className="overflow-y-auto flex-1 space-y-1 pr-1 custom-scrollbar">
              {filteredOptions.length === 0 ? (
                <div className="py-6 text-center text-xs text-[var(--text-muted)] font-medium">
                  No matching options found.
                </div>
              ) : groupedOptions ? (
                (Object.entries(groupedOptions) as [string, CustomSelectOption<T>[]][]).map(([groupName, groupOpts]) => (
                  <div key={groupName} className="space-y-1">
                    <div className="px-3 py-1 text-[9px] font-extrabold uppercase tracking-wider text-[var(--text-muted)] bg-[var(--bg-surface)] rounded-lg">
                      {groupName}
                    </div>
                    {groupOpts.map((opt) => {
                      const idx = filteredOptions.indexOf(opt);
                      return renderSingleOptionItem(opt, idx);
                    })}
                  </div>
                ))
              ) : (
                filteredOptions.map((opt, idx) => renderSingleOptionItem(opt, idx))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
