import { AdminRoute } from "@/components/auth-guard";
import { AdminMemberManagementView } from "@/sections/admin/view/admin-member-management-view";

export default function ManageMembersPage() {
  return (
    <AdminRoute>
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Manage Members</h1>
        <p className="text-muted-foreground">
          Admin tools to view, edit, import, and export all platform members.
        </p>
      </div>
      <div className="mt-6">
        <AdminMemberManagementView />
      </div>
    </AdminRoute>
  );
}
