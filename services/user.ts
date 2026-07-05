import apiClient from "@/lib/api-client";
import { User, UserRole } from "@/types/user";

export interface UpdateUserPayload {
  user_name?: string;
  user_email?: string;
  location?: string;
  profile_image?: string;
  password?: string;
  role?: UserRole;
}

export async function getUsers(params?: { search?: string; location?: string }) {
  const { data } = await apiClient.get<{ users: User[] }>("/api/users", { params });
  return data;
}

export async function getMe() {
  const { data } = await apiClient.get<{ user: User }>("/api/users/me");
  return data;
}

export async function getUser(userId: number) {
  const { data } = await apiClient.get<{ user: User }>(`/api/users/${userId}`);
  return data;
}

export async function updateUser(userId: number, payload: UpdateUserPayload) {
  const { data } = await apiClient.put<{ message: string; user: User }>(
    `/api/users/${userId}`,
    payload
  );
  return data;
}

export async function deleteUser(userId: number) {
  const { data } = await apiClient.delete<{ message: string }>(`/api/users/${userId}`);
  return data;
}
