import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AppSelect } from '../../../components/common/AppSelect';

interface LocationPaginationProps {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const LocationPagination: React.FC<LocationPaginationProps> = ({
  page,
  pageSize,
  total,
  totalPages,
  onPageChange,
}) => {
  if (total === 0) return null;

  const startRecord = (page - 1) * pageSize + 1;
  const endRecord = Math.min(page * pageSize, total);

  const pageOptions = Array.from({ length: totalPages }, (_, idx) => ({
    value: idx + 1,
    label: `${idx + 1}`,
  }));

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 py-2.5 px-3 bg-[var(--bg-card)] border-t border-[var(--border-main)] text-xs text-[var(--text-muted)] font-medium rounded-b-2xl">
      {/* Display: Showing 1–100 of 4,820 */}
      <div className="font-semibold text-[var(--text-main)]">
        Showing <span className="font-bold font-mono">{startRecord.toLocaleString()}</span>–
        <span className="font-bold font-mono">{endRecord.toLocaleString()}</span> of{' '}
        <span className="font-extrabold text-lime-700 dark:text-lime-400 font-mono">
          {total.toLocaleString()}
        </span>
      </div>

      {/* Pagination Controls */}
      <div className="flex items-center gap-2">
        {/* Jump to Page */}
        <div className="flex items-center gap-1.5 min-w-[130px]">
          <span className="text-[11px] font-bold shrink-0">Page</span>
          <div className="w-20">
            <AppSelect
              options={pageOptions}
              value={page}
              onChange={(val) => onPageChange(Number(val))}
              isSearchable={false}
            />
          </div>
          <span className="text-[11px] font-bold shrink-0">of {totalPages}</span>
        </div>

        {/* Previous & Next Buttons */}
        <div className="flex items-center gap-1 pl-1">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            title="Previous Page"
            aria-label="Previous Page"
            className="p-1.5 rounded-lg border border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:bg-[var(--bg-card-hover)] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer select-none shrink-0 whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages}
            title="Next Page"
            aria-label="Next Page"
            className="p-1.5 rounded-lg border border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--text-main)] hover:bg-[var(--bg-card-hover)] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer select-none shrink-0 whitespace-nowrap"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
