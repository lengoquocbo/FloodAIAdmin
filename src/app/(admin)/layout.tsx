import { AuthGuard } from "@/components/auth";
import { Shell } from "@/components/shell";
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <Shell>{children}</Shell>
    </AuthGuard>
  );
}
