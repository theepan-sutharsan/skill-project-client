"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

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
import { createSkill, updateSkill, getSkill } from "@/services/skill";

const formSchema = z.object({
  skillName: z.string().min(1, "Skill name is required."),
  category: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export function SkillFormView({ skillId }: { skillId?: number }) {
  const router = useRouter();
  const isEditing = Boolean(skillId);

  const [isLoading, setIsLoading] = React.useState(isEditing);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(formSchema) });

  React.useEffect(() => {
    if (!skillId) return;
    (async () => {
      try {
        const data = await getSkill(skillId);
        setValue("skillName", data.skill.skill_name);
        setValue("category", data.skill.category || "");
      } catch {
        toast.error("Could not load skill.");
      } finally {
        setIsLoading(false);
      }
    })();
  }, [skillId, setValue]);

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    try {
      if (isEditing && skillId) {
        await updateSkill(skillId, {
          skill_name: values.skillName,
          category: values.category,
        });
        toast.success("Skill updated successfully.");
      } else {
        await createSkill({ skill_name: values.skillName, category: values.category });
        toast.success("Skill created successfully.");
      }
      router.push("/admin/skills");
    } catch (error: any) {
      toast.error(error?.response?.data?.errors?.[0] || "Something went wrong.");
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
        <CardTitle>{isEditing ? "Edit skill" : "Add a skill"}</CardTitle>
        <CardDescription>Add or update an entry in the master skill catalog.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="flex flex-col gap-4">
          <div className="grid gap-2">
            <Label htmlFor="skillName">Skill name</Label>
            <Input id="skillName" placeholder="e.g. Python" {...register("skillName")} />
            {errors.skillName && (
              <p className="text-sm text-destructive">{errors.skillName.message}</p>
            )}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="category">Category (optional)</Label>
            <Input id="category" placeholder="e.g. Programming" {...register("category")} />
          </div>
        </CardContent>
        <CardFooter className="gap-2 pt-6">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="size-4 animate-spin" />}
            {isEditing ? "Save changes" : "Add skill"}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.push("/admin/skills")}>
            Cancel
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
