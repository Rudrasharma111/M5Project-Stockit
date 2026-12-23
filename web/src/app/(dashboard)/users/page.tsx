import { UsersPageClient } from "@/features/users/UsersPageClient";

export default function UsersPage() {
  return (
    <>
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0f3d3e]">
          users
        </h1>
      </div>
      <UsersPageClient />
    </>
  );
}