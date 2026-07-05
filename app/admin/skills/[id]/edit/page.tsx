import { AdminRoute } from "@/components/auth-guard";
import { SkillFormView } from "@/sections/skills/view/skill-form-view";

export default async function EditSkillPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <AdminRoute>
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Edit skill</h1>
        <p className="mt-1 text-muted-foreground">Update this catalog entry.</p>
        <div className="mt-6">
          <SkillFormView skillId={Number(id)} />
        </div>
      </div>
    </AdminRoute>
  );
}
