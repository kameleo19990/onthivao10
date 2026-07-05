import { requireAuth } from "@/lib/authHelper";

export default async function QuanLyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAuth();
  return <>{children}</>;
}
