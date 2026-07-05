import { requireAuth } from "@/lib/authHelper";
import { redirect } from "next/navigation";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const userId = await requireAuth();
  if (userId !== "admin") {
    // Nếu không phải admin tối cao, văng ra trang chủ luôn
    redirect("/");
  }
  return <>{children}</>;
}
