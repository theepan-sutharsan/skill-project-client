"use client";

import * as React from "react";
import Link from "next/link";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAuth } from "@/providers/auth-provider";
import { getUserSkills, deleteUserSkill } from "@/services/user-skill";
import { UserSkill } from "@/types/user-skill";

export function UserSkillListView() {
  const { user } = useAuth();
  const [userSkills, setUserSkills] = React.useState<UserSkill[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [deletingId, setDeletingId] = React.useState<number | null>(null);

  const fetchData = React.useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const data = await getUserSkills({ user_id: user.users_id });
      setUserSkills(data.user_skills);
    } catch {
      toast.error("Could not load your skills.");
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async (id: number) => {
    try {
      await deleteUserSkill(id);
      toast.success("Skill removed.");
      setUserSkills((prev) => prev.filter((s) => s.user_skills_id !== id));
    } catch (error: any) {
      toast.error(error?.response?.data?.error || "Could not remove the skill.");
    } finally {
      setDeletingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-40 items-center justify-center text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
      </div>
    );
  }

  if (userSkills.length === 0) {
    return (
      <div className="rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground">
        You haven&apos;t posted any skills yet. Click &quot;Post a skill&quot; to get started.
      </div>
    );
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Skill</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Level</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {userSkills.map((s) => (
            <TableRow key={s.user_skills_id}>
              <TableCell className="font-medium">{s.skill_name}</TableCell>
              <TableCell>{s.category || "—"}</TableCell>
              <TableCell>
                <Badge variant={s.type === "offer" ? "default" : "secondary"} className="capitalize">
                  {s.type}
                </Badge>
              </TableCell>
              <TableCell className="capitalize">{s.level}</TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  <Button variant="ghost" size="icon" asChild>
                    <Link href={`/admin/user-skills/${s.user_skills_id}/edit`}>
                      <Pencil className="size-4" />
                    </Link>
                  </Button>
                  <Dialog
                    open={deletingId === s.user_skills_id}
                    onOpenChange={(open) => setDeletingId(open ? s.user_skills_id : null)}
                  >
                    <DialogTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <Trash2 className="size-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Remove this skill?</DialogTitle>
                        <DialogDescription>
                          This will remove &quot;{s.skill_name}&quot; from your{" "}
                          {s.type === "offer" ? "offered" : "wanted"} skills. This can&apos;t be
                          undone.
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setDeletingId(null)}>
                          Cancel
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={() => handleDelete(s.user_skills_id)}
                        >
                          Remove
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
