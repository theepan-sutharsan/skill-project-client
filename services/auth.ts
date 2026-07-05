import apiClient from "@/lib/api-client";
import { User } from "@/types/user";

export interface RegisterPayload {
  user_name: string;
  user_email: string;
  password: string;
  location?: string;
  profile_image?: string;
}

export interface LoginPayload {
  user_email: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  access_token: string;
  user: User;
}

export async function registerUser(payload: RegisterPayload) {
  const { data } = await apiClient.post<AuthResponse>("/api/auth/register", payload);
  return data;
}

export async function loginUser(payload: LoginPayload) {
  const { data } = await apiClient.post<AuthResponse>("/api/auth/login", payload);
  return data;
}
