import apiClient from "@/lib/api-client";
import { SwapRequest, SwapRequestStatus } from "@/types/swap-request";

export interface CreateSwapRequestPayload {
  sender_id: number;
  reciver_id: number;
  offter_skill_id: number;
  wanted_skill_id: number;
}

export async function getSwapRequests(params?: {
  sender_id?: number;
  reciver_id?: number;
  status?: SwapRequestStatus;
}) {
  const { data } = await apiClient.get<{ swap_requests: SwapRequest[] }>(
    "/api/swap-requests",
    { params }
  );
  return data;
}

export async function getSwapRequest(requestId: number) {
  const { data } = await apiClient.get<{ swap_request: SwapRequest }>(
    `/api/swap-requests/${requestId}`
  );
  return data;
}

export async function createSwapRequest(payload: CreateSwapRequestPayload) {
  const { data } = await apiClient.post<{ message: string; swap_request: SwapRequest }>(
    "/api/swap-requests",
    payload
  );
  return data;
}

export async function updateSwapRequestStatus(
  requestId: number,
  status: "accepted" | "declined"
) {
  const { data } = await apiClient.put<{ message: string; swap_request: SwapRequest }>(
    `/api/swap-requests/${requestId}/status`,
    { status }
  );
  return data;
}

export async function deleteSwapRequest(requestId: number) {
  const { data } = await apiClient.delete<{ message: string }>(
    `/api/swap-requests/${requestId}`
  );
  return data;
}
