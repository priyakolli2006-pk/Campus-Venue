import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  page,
  totalPages,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between pt-3 text-[13px] text-[#64746B]">
      <span>
        Page <strong className="text-[#183A37]">{page}</strong> of{' '}
        <strong className="text-[#183A37]">{totalPages}</strong>
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="h-8 px-2.5 rounded-[6px] border border-[#E2E5DC] bg-[#FFFEFB] text-[#183A37] disabled:opacity-40 hover:bg-[#E8EDE4] cursor-pointer inline-flex items-center gap-1"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Prev
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="h-8 px-2.5 rounded-[6px] border border-[#E2E5DC] bg-[#FFFEFB] text-[#183A37] disabled:opacity-40 hover:bg-[#E8EDE4] cursor-pointer inline-flex items-center gap-1"
        >
          Next
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
