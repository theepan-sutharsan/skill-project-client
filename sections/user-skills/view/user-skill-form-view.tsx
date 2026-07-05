"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/providers/auth-provider";
import { getSkills, createSkill } from "@/services/skill";
import {
  createUserSkill,
  updateUserSkill,
  getUserSkill,
} from "@/services/user-skill";
import { Skill } from "@/types/skill";

const formSchema = z.object({
  skillId: z.string().min(1, "Select a skill."),
  type: z.enum(["offer", "wanted"]),
  level: z.enum(["beginner", "Intermediate", "advanced"]),
});

type FormValues = z.infer<typeof formSchema>;

export function UserSkillFormView({ userSkillsId }: { userSkillsId?: number }) {
  const { user } = useAuth();
  const router = useRouter();
  const isEditing = Boolean(userSkillsId);

  const [skills, setSkills] = React.useState<Skill[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isNewSkillOpen, setIsNewSkillOpen] = React.useState(false);
  const [newSkillName, setNewSkillName] = React.useState("");
  const [newSkillCategory, setNewSkillCategory] = React.useState("");
  const [isCreatingSkill, setIsCreatingSkill] = React.useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { type: "offer", level: "beginner" },
  });

  const loadSkills = React.useCallback(async () => {
    const data = await getSkills();
    setSkills(data.skills);
  }, []);

  React.useEffect(() => {
    (async () => {
      setIsLoading(true);
      try {
        await loadSkills();
        if (isEditing && userSkillsId) {
          const data = await getUserSkill(userSkillsId);
          setValue("skillId", String(data.user_skill.skill_id));
          setValue("type", data.user_skill.type);
          setValue("level", data.user_skill.level);
        }
      } catch {
        toast.error("Could not load skill data.");
      } finally {
        setIsLoading(false);
      }
    })();
  }, [isEditing, userSkillsId, loadSkills, setValue]);

  const handleCreateNewSkill = async () => {
    if (!newSkillName.trim()) {
      toast.error("Skill name is required.");
      return;
    }
    setIsCreatingSkill(true);
    try {
      const data = await createSkill({
        skill_name: newSkillName.trim(),
        category: newSkillCategory.trim() || undefined,
      });
      toast.success("Skill added to the catalog.");
      await loadSkills();
      setValue("skillId", String(data.skill.skill_id));
      setIsNewSkillOpen(false);
      setNewSkillName("");
      setNewSkillCategory("");
    } catch (error: any) {
      toast.error(error?.response?.data?.errors?.[0] || "Could not create the skill.");
    } finally {
      setIsCreatingSkill(false);
    }
  };

  const onSubmit = async (values: FormValues) => {
    if (!user) return;
    setIsSubmitting(true);
    try {
      if (isEditing && userSkillsId) {
        await updateUserSkill(userSkillsId, {
          skill_id: Number(values.skillId),
          type: values.type,
          level: values.level,
        });
        toast.success("Skill updated successfully.");
      } else {
        await createUserSkill({
          user_id: user.users_id,
          skill_id: Number(values.skillId),
          type: values.type,
          level: values.level,
        });
        toast.success("Skill posted successfully.");
      }
      router.push("/admin/user-skills");
    } catch (error: any) {
      toast.error(error?.response?.data?.errors?.[0] || error?.response?.data?.error || "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-40 items-center justify-center text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
      </div>
    );
  }

  return (
    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle>{isEditing ? "Edit skill" : "Post a skill"}</CardTitle>
        <CardDescription>
          Add a skill you can teach, or a skill you&apos;d like to learn.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="flex flex-col gap-4">
          <div className="grid gap-2">
            <Label>Skill</Label>
            <Controller
              control={control}
              name="skillId"
              render={({ field }) => (
                <div className="flex gap-2">
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Select a skill" />
                    </SelectTrigger>
                    <SelectContent>
                      {skills.map((skill) => (
                        <SelectItem key={skill.skill_id} value={String(skill.skill_id)}>
                          {skill.skill_name}
                          {skill.category ? ` · ${skill.category}` : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button type="button" variant="outline" size="icon" onClick={() => setIsNewSkillOpen(true)}>
                    <Plus className="size-4" />
                  </Button>
                </div>
              )}
            />
            {errors.skillId && (
              <p className="text-sm text-destructive">{errors.skillId.message}</p>
            )}
          </div>

          <div className="grid gap-2">
            <Label>Type</Label>
            <Controller
              control={control}
              name="type"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="offer">Offer — I can teach this</SelectItem>
                    <SelectItem value="wanted">Wanted — I want to learn this</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="grid gap-2">
            <Label>Level</Label>
            <Controller
              control={control}
              name="level"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="Intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>
        </CardContent>
        <CardFooter className="gap-2 pt-6">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="size-4 animate-spin" />}
            {isEditing ? "Save changes" : "Post skill"}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.push("/admin/user-skills")}>
            Cancel
          </Button>
        </CardFooter>
      </form>

      <Dialog open={isNewSkillOpen} onOpenChange={setIsNewSkillOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a new skill</DialogTitle>
            <DialogDescription>
              Can&apos;t find the skill you&apos;re looking for? Add it to the catalog.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <div className="grid gap-2">
              <Label htmlFor="newSkillName">Skill name</Label>
              <Input
                id="newSkillName"
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
                placeholder="e.g. Guitar"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="newSkillCategory">Category (optional)</Label>
              <Input
                id="newSkillCategory"
                value={newSkillCategory}
                onChange={(e) => setNewSkillCategory(e.target.value)}
                placeholder="e.g. Music"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsNewSkillOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateNewSkill} disabled={isCreatingSkill}>
              {isCreatingSkill && <Loader2 className="size-4 animate-spin" />}
              Add skill
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
