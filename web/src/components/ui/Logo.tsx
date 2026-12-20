export function Logo({ light = false }: { light?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-xl font-bold text-lg ${
          light ? "bg-white text-[#0F3D3E]" : "bg-[#0F3D3E] text-white"
        }`}
      >
        S
      </div>
      <span
        className={`text-xl font-bold tracking-tight ${
          light ? "text-white" : "text-slate-900"
        }`}
      >
        Stockit
      </span>
    </div>
  );
}