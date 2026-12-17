import { RestockBoard } from "@/features/restock-orders/RestockBoard";

export default function RestockBoardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Restock Board</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage restock requests across Kanban stages. Moving an order to
          Received automatically updates inventory and logs an IN entry.
        </p>
      </div>

      <RestockBoard />
    </div>
  );
}