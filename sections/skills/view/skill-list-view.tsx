"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Loader2, Pencil, Trash2, Search } from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ImportExportToolbar } from "@/components/import-export-toolbar";
import {
  exportSkillsCsv,
  exportSkillsPdf,
  importSkillsCsv,
} from "@/services/admin";
import { deleteSkill, getSkills } from "@/services/skill";
import { Skill } from "@/types/skill";
import { useAuth } from "@/providers/auth-provider";

export function SkillListView() {
  const { isAdmin } = useAuth();
  const [skills, setSkills] = React.useState<Skill[]>([]);
  const [search, setSearch] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(true);
  const [deletingId, setDeletingId] = React.useState<number | null>(null);

  const fetchData = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getSkills({ search: search || undefined });
      setSkills(data.skills);
    } catch {
      toast.error("Could not load skills.");
    } finally {
      setIsLoading(false);
    }
  }, [search]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async (id: number) => {
    try {
      await deleteSkill(id);
      toast.success("Skill deleted.");
      setSkills((prev) => prev.filter((skill) => skill.skill_id !== id));
    } catch (error: any) {
      toast.error(error?.response?.data?.error || "Could not delete the skill.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {isAdmin && (
        <ImportExportToolbar
          entityLabel="Skills"
          onExportCsv={exportSkillsCsv}
          onExportPdf={exportSkillsPdf}
          onImportCsv={importSkillsCsv}
          onImported={fetchData}
          csvHint="CSV columns: skill_name, category"
        />
      )}

      <div className="relative max-w-sm">
        <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
        <Input
          placeholder="Search skills..."
          className="pl-8"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="flex h-40 items-center justify-center text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
        </div>
      ) : skills.length === 0 ? (
        <div className="rounded-xl border border-dashed py-10 text-center text-sm text-muted-foreground">
          No skills found.
        </div>
      ) : (
        <div className="rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Skill name</TableHead>
                <TableHead>Category</TableHead>
                {isAdmin && <TableHead className="text-right">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {skills.map((skill) => (
                <TableRow key={skill.skill_id}>
                  <TableCell className="font-medium">{skill.skill_name}</TableCell>
                  <TableCell>{skill.category || "—"}</TableCell>
                  {isAdmin && (
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" asChild>
                          <Link href={`/admin/skills/${skill.skill_id}/edit`}>
                            <Pencil className="size-4" />
                          </Link>
                        </Button>
                        <AlertDialog
                          open={deletingId === skill.skill_id}
                          onOpenChange={(open) => setDeletingId(open ? skill.skill_id : null)}
                        >
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <Trash2 className="size-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete this skill?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will remove &quot;{skill.skill_name}&quot; from the catalog.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(skill.skill_id)}>
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
