"use client";

import { Button } from "@/components/ui/Button";

interface PaginationProps {
  currentPage: number;
  totalPages?: number;
  onPageChange: (page: number) => void;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationProps) {
  const hasTotal = totalPages !== undefined;
  const isLast = hasTotal ? currentPage >= totalPages : false;

  return (
    <div className="flex items-center justify-between text-sm text-slate-600">
      <span>
        {hasTotal ? `Page ${currentPage} of ${totalPages}` : `Page ${currentPage}`}
      </span>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage <= 1}
        >
          Previous
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() =>
            onPageChange(hasTotal ? Math.min(totalPages, currentPage + 1) : currentPage + 1)
          }
          disabled={isLast}
        >
          Next
        </Button>
      </div>
    </div>
  );
}