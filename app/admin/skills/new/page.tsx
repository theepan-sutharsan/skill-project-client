import { AdminRoute } from "@/components/auth-guard";
import { SkillFormView } from "@/sections/skills/view/skill-form-view";

export default function NewSkillPage() {
  return (
    <AdminRoute>
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Add a skill</h1>
        <p className="mt-1 text-muted-foreground">Add a new entry to the skill catalog.</p>
        <div className="mt-6">
          <SkillFormView />
        </div>
      </div>
    </AdminRoute>
  );
}
