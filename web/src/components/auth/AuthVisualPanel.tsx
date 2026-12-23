export function AuthVisualPanel() {
  return (
    <aside className="relative hidden overflow-hidden rounded-2xl bg-[#0F3D3E] p-10 text-white lg:flex lg:flex-col lg:justify-center">
      <img
        src="/store-5619201_640.png"
        alt="Stockit warehouse shelves"
        className="absolute inset-0 h-full w-full object-cover opacity-30"
      />

      <div className="relative z-10 max-w-md space-y-3">
        <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
          Internal Staff Portal
        </span>
        <h2 className="text-3xl font-bold leading-tight">
          Simple, reliable inventory control for your daily shift.
        </h2>
        <p className="text-sm leading-relaxed text-white/85">
          Check live stock levels, record outgoing sales, and track incoming restock deliveries from one workspace.
        </p>
      </div>
    </aside>
  );
}