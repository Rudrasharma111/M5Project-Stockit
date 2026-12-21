import { Item } from "@/types/item.types";

export function ItemsList({
  items,
  page,
  limit,
  total,
  canEdit,
  canDelete,
  deletingId,
  onPageChange,
  onEdit,
  onDelete,
}: {
  items: Item[];
  page: number;
  limit: number;
  total: number;
  canEdit: boolean;
  canDelete: boolean;
  deletingId: number | null;
  onPageChange: (nextPage: number) => void;
  onEdit: (item: Item) => void;
  onDelete: (item: Item) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      {items.length === 0 ? (
        <p className="p-8 text-center text-sm text-slate-500">No items found.</p>
      ) : (
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th className="px-5 py-3">ID</th>
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3 text-right">Stock</th>
              {(canEdit || canDelete) && <th className="px-5 py-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50/70">
                <td className="whitespace-nowrap px-5 py-3 font-mono text-xs text-slate-500">
                  {item.id}
                </td>
                <td className="px-5 py-3 font-medium text-slate-900">{item.name}</td>
                <td className="px-5 py-3 text-slate-600">{item.category}</td>
                <td className="px-5 py-3 text-right tabular-nums">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      item.quantity <= 5
                        ? "bg-red-100 text-red-700"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {item.quantity}
                  </span>
                </td>
                {(canEdit || canDelete) && (
                  <td className="px-5 py-3 text-right space-x-2 whitespace-nowrap">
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
                        disabled={deletingId === item.id}
                        onClick={() => onDelete(item)}
                        className="rounded-lg border border-red-200 px-3 py-1 text-xs font-medium text-red-700 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        {deletingId === item.id ? "Deleting..." : "Delete"}
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="flex items-center justify-between border-t border-slate-200 px-5 py-3 text-xs text-slate-600">
        <span>
          Page {page} of {totalPages} ({total} total)
        </span>
        <div className="space-x-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium transition hover:bg-slate-50 disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium transition hover:bg-slate-50 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}



