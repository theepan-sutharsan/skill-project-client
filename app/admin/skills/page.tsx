import { SkillListView } from "@/sections/skills/view/skill-list-view";
import { SkillsPageHeader } from "@/sections/skills/view/skills-page-header";

export default function SkillsPage() {
  return (
    <div className="space-y-6">
      <SkillsPageHeader />
      <SkillListView />
    </div>
  );
}
