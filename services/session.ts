import apiClient from "@/lib/api-client";
import { Session, SessionStatus } from "@/types/session";

export interface CreateSessionPayload {
  request_id: number;
  session_date: string; // YYYY-MM-DD
  session_time: string; // HH:MM
  meeting_link?: string;
}

export interface UpdateSessionPayload {
  session_date?: string;
  session_time?: string;
  meeting_link?: string;
  status?: SessionStatus;
}

export async function getSessions(params?: { user_id?: number; status?: SessionStatus }) {
  const { data } = await apiClient.get<{ sessions: Session[] }>("/api/sessions", { params });
  return data;
}

export async function getSession(sessionId: number) {
  const { data } = await apiClient.get<{ session: Session }>(`/api/sessions/${sessionId}`);
  return data;
}

export async function createSession(payload: CreateSessionPayload) {
  const { data } = await apiClient.post<{ message: string; session: Session }>(
    "/api/sessions",
    payload
  );
  return data;
}

export async function updateSession(sessionId: number, payload: UpdateSessionPayload) {
  const { data } = await apiClient.put<{ message: string; session: Session }>(
    `/api/sessions/${sessionId}`,
    payload
  );
  return data;
}

export async function deleteSession(sessionId: number) {
  const { data } = await apiClient.delete<{ message: string }>(`/api/sessions/${sessionId}`);
  return data;
}
