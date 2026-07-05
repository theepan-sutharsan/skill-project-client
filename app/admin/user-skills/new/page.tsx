import { UserSkillFormView } from "@/sections/user-skills/view/user-skill-form-view";

export default function NewUserSkillPage() {
  return (
    <div>
      <h1 className="text-3xl font-extrabold">Post a skill</h1>
      <p className="text-muted-foreground mt-1">
        Share something you can teach, or something you want to learn.
      </p>
      <div className="mt-6">
        <UserSkillFormView />
      </div>
    </div>
  );
}
