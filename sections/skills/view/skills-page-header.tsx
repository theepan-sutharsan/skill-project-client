"use client";

import Link from "next/link";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";

export function SkillsPageHeader() {
  const { isAdmin } = useAuth();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Skill Catalog</h1>
        <p className="mt-1 text-muted-foreground">
          {isAdmin
            ? "Manage the master list of skills available on the platform."
            : "Browse skills available on the platform."}
        </p>
      </div>
      {isAdmin && (
        <Button asChild>
          <Link href="/admin/skills/new">
            <Plus className="size-4" /> Add skill
          </Link>
        </Button>
      )}
    </div>
  );
}
