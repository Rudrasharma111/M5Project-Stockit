import Image from "next/image";

export function AuthVisualPanel() {
  return (
    <div className="relative hidden min-h-full overflow-hidden rounded-2xl bg-[#0F3D3E] p-10 text-white lg:flex lg:flex-col lg:justify-center">
      <Image
        src="/store-5619201_640.png"
        alt="Stockit warehouse shelves"
        fill
        priority
        sizes="50vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0F3D3E]/80 via-[#0F3D3E]/65 to-[#0F3D3E]/45" />

      <div className="relative z-10 space-y-3">
        <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
          Internal Staff Portal
        </span>
        <h2 className="text-3xl font-bold leading-tight">
          Simple, reliable inventory control for your daily shift.
        </h2>
        <p className="max-w-md text-sm leading-relaxed text-white/85">
          Check live stock levels, record outgoing sales, and track incoming restock deliveries from one workspace.
        </p>
      </div>
    </div>
  );
}