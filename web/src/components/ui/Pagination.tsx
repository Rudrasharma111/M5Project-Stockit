// Previous / Next buttons.
// UI only, no API.
"use client";

import { Button } from "@/components/ui/Button";

interface PaginationProps {
  currentPage: number;
  hasNext: boolean;
  onPageChange: (page: number) => void;
}

export function Pagination({
  currentPage,
  hasNext,
  onPageChange,
}: PaginationProps) {
  return (
    <div className="flex items-center justify-between px-2 text-sm text-slate-600">
      <span>
        Page {currentPage}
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
            onPageChange(currentPage + 1)}
          disabled={!hasNext}
        >
          Next
        </Button>
      </div>
    </div>
  );
}