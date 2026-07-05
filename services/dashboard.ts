import apiClient from "@/lib/api-client";
import { Dashboard } from "@/types/dashboard";

export async function getDashboard(userId: number) {
  const { data } = await apiClient.get<Dashboard>(`/api/dashboard/${userId}`);
  return data;
}
