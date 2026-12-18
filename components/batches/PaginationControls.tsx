import { Button } from "@/components/shared/Button";

type PaginationControlsProps = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

// Previous / Next plus page numbers (max 5 buttons around the current page).
export function PaginationControls({ page, totalPages, onPageChange }: PaginationControlsProps) {
  // Nothing to paginate when everything fits on one page.
  if (totalPages <= 1) return null;

  // Keep the 5-button window inside the valid range.
  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  const end = Math.min(totalPages, start + 4);

  const pages: number[] = [];
  for (let number = start; number <= end; number++) pages.push(number);

  return (
    <nav className="flex flex-wrap items-center justify-center gap-2" aria-label="Pagination">
      <Button
        variant="outline"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </Button>

      {pages.map((number) => (
        <Button
          key={number}
          size="sm"
          variant={number === page ? "default" : "outline"}
          aria-current={number === page ? "page" : undefined}
          onClick={() => onPageChange(number)}
        >
          {number}
        </Button>
      ))}

      <Button
        variant="outline"
        size="sm"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </Button>
    </nav>
  );
}
