import { requireAuth } from "@/lib/authHelper";

export default async function GenerateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAuth();
  return <>{children}</>;
}
