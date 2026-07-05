export type SkillType = "offer" | "wanted";
export type SkillLevel = "beginner" | "Intermediate" | "advanced";

export interface UserSkill {
  user_skills_id: number;
  user_id: number;
  skill_id: number;
  skill_name: string | null;
  category: string | null;
  type: SkillType;
  level: SkillLevel;
}
