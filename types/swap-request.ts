export type SwapRequestStatus = "pending" | "accepted" | "declined";

export interface SwapRequest {
  request_id: number;
  sender_id: number;
  sender_name: string | null;
  reciver_id: number;
  reciver_name: string | null;
  offter_skill_id: number;
  offered_skill_name: string | null;
  wanted_skill_id: number;
  wanted_skill_name: string | null;
  status: SwapRequestStatus;
  request_date: string;
}
