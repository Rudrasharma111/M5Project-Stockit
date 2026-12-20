export function Alert({
  kind = "error",
  message,
}: {
  kind?: "error" | "success";
  message: string | null;
}) {
  if (!message) return null;
  const styles =
    kind === "success"
      ? "border-green-200 bg-green-50 text-green-800"
      : "border-red-200 bg-red-50 text-red-700";

  return (
    <div className={`animate-fade-up rounded-xl border px-4 py-3 text-sm ${styles}`}>
      {message}
    </div>
  );
}