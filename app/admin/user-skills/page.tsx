import Link from "next/link";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { UserSkillListView } from "@/sections/user-skills/view/user-skill-list-view";

export default function UserSkillsPage() {
  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-extrabold">My Skills</h1>
          <p className="text-muted-foreground mt-1">
            Skills you can teach, and skills you want to learn.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/user-skills/new">
            <Plus className="size-4" /> Post a skill
          </Link>
        </Button>
      </div>
      <div className="mt-6">
        <UserSkillListView />
      </div>
    </div>
  );
}
