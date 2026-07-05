export type SessionStatus = "scheduled" | "completed" | "cancelled";

export interface Session {
  session_id: number;
  request_id: number;
  session_date: string;
  session_time: string;
  meeting_link: string | null;
  status: SessionStatus;
}
