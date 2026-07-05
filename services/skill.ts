import apiClient from "@/lib/api-client";
import { Skill } from "@/types/skill";

export interface CreateSkillPayload {
  skill_name: string;
  category?: string;
}

export type UpdateSkillPayload = Partial<CreateSkillPayload>;

export async function getSkills(params?: { search?: string; category?: string }) {
  const { data } = await apiClient.get<{ skills: Skill[] }>("/api/skills", { params });
  return data;
}

export async function getSkill(skillId: number) {
  const { data } = await apiClient.get<{ skill: Skill }>(`/api/skills/${skillId}`);
  return data;
}

export async function createSkill(payload: CreateSkillPayload) {
  const { data } = await apiClient.post<{ message: string; skill: Skill }>(
    "/api/skills",
    payload
  );
  return data;
}

export async function updateSkill(skillId: number, payload: UpdateSkillPayload) {
  const { data } = await apiClient.put<{ message: string; skill: Skill }>(
    `/api/skills/${skillId}`,
    payload
  );
  return data;
}

export async function deleteSkill(skillId: number) {
  const { data } = await apiClient.delete<{ message: string }>(`/api/skills/${skillId}`);
  return data;
}
