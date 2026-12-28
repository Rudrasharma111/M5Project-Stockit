import { Pagination } from "@/components/ui/Pagination";
import { Item } from "@/types/types";

interface ItemsTableProps {
  items: Item[];
  page: number;
  hasNext: boolean;
  canEdit: boolean;
  canDelete: boolean;
  deletingId: number | null;
  onPageChange: (nextPage: number) => void;
  onEdit: (item: Item) => void;
  onDelete: (item: Item) => void;
}

export function ItemsTable({
  items,
  page,
  hasNext,
  canEdit,
  canDelete,
  deletingId,
  onPageChange,
  onEdit,
  onDelete,
}: ItemsTableProps) {
  const showActions = canEdit || canDelete;

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      {items.length === 0 ? (
        <p className="p-8 text-center text-sm text-slate-500">
          No items found.
        </p>
      ) : (
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th className="px-5 py-3">ID</th>
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3 text-right">Stock</th>
              {showActions && <th className="px-5 py-3 text-right">Actions</th>}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {items.map((item) => {
              const isLowStock = item.quantity <= 5;
              const isDeleting = deletingId === item.id;

              return (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-5 py-3 font-mono text-xs text-slate-500">
                    {item.id}
                  </td>
                  <td className="px-5 py-3 font-medium text-slate-900">
                    {item.name}
                  </td>
                  <td className="px-5 py-3 text-slate-600">{item.category}</td>

                  <td className="px-5 py-3 text-right tabular-nums">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        isLowStock
                          ? "bg-red-100 text-red-700"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {item.quantity}
                    </span>
                  </td>

                  {showActions && (
                    <td className="space-x-2 whitespace-nowrap px-5 py-3 text-right">
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => onEdit(item)}
                          className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                          Edit
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => onDelete(item)}
                          className="rounded-lg border border-red-200 px-3 py-1 text-xs font-medium text-red-700 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          {isDeleting ? "Deleting..." : "Delete"}
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      <Pagination
        currentPage={page}
        hasNext={hasNext}
        onPageChange={onPageChange}
      />
    </div>
  );
}
