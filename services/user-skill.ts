import apiClient from "@/lib/api-client";
import { UserSkill, SkillType, SkillLevel } from "@/types/user-skill";

export interface CreateUserSkillPayload {
  user_id: number;
  skill_id: number;
  type: SkillType;
  level: SkillLevel;
}

export interface UpdateUserSkillPayload {
  skill_id?: number;
  type?: SkillType;
  level?: SkillLevel;
}

export async function getUserSkills(params?: {
  user_id?: number;
  type?: SkillType;
  category?: string;
  search?: string;
}) {
  const { data } = await apiClient.get<{ user_skills: UserSkill[] }>("/api/user-skills", {
    params,
  });
  return data;
}

export async function getUserSkill(userSkillsId: number) {
  const { data } = await apiClient.get<{ user_skill: UserSkill }>(
    `/api/user-skills/${userSkillsId}`
  );
  return data;
}

export async function createUserSkill(payload: CreateUserSkillPayload) {
  const { data } = await apiClient.post<{ message: string; user_skill: UserSkill }>(
    "/api/user-skills",
    payload
  );
  return data;
}

export async function updateUserSkill(userSkillsId: number, payload: UpdateUserSkillPayload) {
  const { data } = await apiClient.put<{ message: string; user_skill: UserSkill }>(
    `/api/user-skills/${userSkillsId}`,
    payload
  );
  return data;
}

export async function deleteUserSkill(userSkillsId: number) {
  const { data } = await apiClient.delete<{ message: string }>(
    `/api/user-skills/${userSkillsId}`
  );
  return data;
}
