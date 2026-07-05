import { UserSkillFormView } from "@/sections/user-skills/view/user-skill-form-view";

export default async function EditUserSkillPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <div>
      <h1 className="text-3xl font-extrabold">Edit skill</h1>
      <p className="text-muted-foreground mt-1">Update this skill posting.</p>
      <div className="mt-6">
        <UserSkillFormView userSkillsId={Number(id)} />
      </div>
    </div>
  );
}
