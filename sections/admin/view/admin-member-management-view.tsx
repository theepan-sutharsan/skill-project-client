"use client";

import * as React from "react";
import { toast } from "sonner";
import { Loader2, Pencil, Trash2 } from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ImportExportToolbar } from "@/components/import-export-toolbar";
import {
  exportMembersCsv,
  exportMembersPdf,
  importMembersCsv,
} from "@/services/admin";
import { deleteUser, getUsers, updateUser } from "@/services/user";
import { User, UserRole } from "@/types/user";
import { useAuth } from "@/providers/auth-provider";

export function AdminMemberManagementView() {
  const { user: currentUser, refreshUser } = useAuth();
  const [members, setMembers] = React.useState<User[]>([]);
  const [search, setSearch] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(true);
  const [editingUser, setEditingUser] = React.useState<User | null>(null);
  const [deletingUser, setDeletingUser] = React.useState<User | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const [form, setForm] = React.useState({
    user_name: "",
    user_email: "",
    location: "",
    role: "member" as UserRole,
    password: "",
  });

  const fetchMembers = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getUsers({ search: search || undefined });
      setMembers(data.users);
    } catch {
      toast.error("Could not load members.");
    } finally {
      setIsLoading(false);
    }
  }, [search]);

  React.useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const openEdit = (member: User) => {
    setEditingUser(member);
    setForm({
      user_name: member.user_name,
      user_email: member.user_email,
      location: member.location || "",
      role: member.role || "member",
      password: "",
    });
  };

  const saveMember = async () => {
    if (!editingUser) return;
    setIsSaving(true);
    try {
      const payload = {
        user_name: form.user_name,
        user_email: form.user_email,
        location: form.location || undefined,
        role: form.role,
        ...(form.password ? { password: form.password } : {}),
      };
      await updateUser(editingUser.users_id, payload);
      toast.success("Member updated.");
      setEditingUser(null);
      await fetchMembers();
      if (currentUser?.users_id === editingUser.users_id) {
        await refreshUser();
      }
    } catch (error: any) {
      toast.error(
        error?.response?.data?.errors?.[0] ||
          error?.response?.data?.error ||
          "Could not update member."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deletingUser) return;
    try {
      await deleteUser(deletingUser.users_id);
      toast.success("Member deleted.");
      setDeletingUser(null);
      await fetchMembers();
    } catch (error: any) {
      toast.error(error?.response?.data?.error || "Could not delete member.");
    }
  };

  return (
    <div className="space-y-6">
      <ImportExportToolbar
        entityLabel="Members"
        onExportCsv={exportMembersCsv}
        onExportPdf={exportMembersPdf}
        onImportCsv={importMembersCsv}
        onImported={fetchMembers}
        csvHint="CSV columns: user_name, user_email, password, location, role"
      />

      <Input
        placeholder="Search members..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        className="max-w-sm"
      />

      {isLoading ? (
        <div className="flex h-40 items-center justify-center text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
        </div>
      ) : (
        <div className="rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((member) => (
                <TableRow key={member.users_id}>
                  <TableCell className="font-medium">{member.user_name}</TableCell>
                  <TableCell>{member.user_email}</TableCell>
                  <TableCell>{member.location || "—"}</TableCell>
                  <TableCell>
                    <Badge variant={member.role === "admin" ? "default" : "secondary"}>
                      {member.role || "member"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {member.created_at ? new Date(member.created_at).toLocaleDateString() : "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(member)}>
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeletingUser(member)}
                        disabled={member.users_id === currentUser?.users_id}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={!!editingUser} onOpenChange={(open) => !open && setEditingUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit member</DialogTitle>
            <DialogDescription>Update profile details or change the member role.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="user_name">Name</Label>
              <Input
                id="user_name"
                value={form.user_name}
                onChange={(event) => setForm((prev) => ({ ...prev, user_name: event.target.value }))}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="user_email">Email</Label>
              <Input
                id="user_email"
                type="email"
                value={form.user_email}
                onChange={(event) => setForm((prev) => ({ ...prev, user_email: event.target.value }))}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={form.location}
                onChange={(event) => setForm((prev) => ({ ...prev, location: event.target.value }))}
              />
            </div>
            <div className="grid gap-2">
              <Label>Role</Label>
              <Select
                value={form.role}
                onValueChange={(value: UserRole) => setForm((prev) => ({ ...prev, role: value }))}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="member">Member</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">New password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Leave blank to keep current password"
                value={form.password}
                onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingUser(null)}>
              Cancel
            </Button>
            <Button onClick={saveMember} disabled={isSaving}>
              {isSaving && <Loader2 className="size-4 animate-spin" />}
              Save changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deletingUser} onOpenChange={(open) => !open && setDeletingUser(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this member?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes {deletingUser?.user_name} and all related skill postings,
              requests, and sessions.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
