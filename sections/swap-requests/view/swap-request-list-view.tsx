"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Loader2, CalendarPlus } from "lucide-react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import { useAuth } from "@/providers/auth-provider";
import { getSwapRequests, updateSwapRequestStatus } from "@/services/swap-request";
import { SwapRequest } from "@/types/swap-request";

export function SwapRequestListView() {
  const { user } = useAuth();
  const [sent, setSent] = React.useState<SwapRequest[]>([]);
  const [received, setReceived] = React.useState<SwapRequest[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  const fetchData = React.useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const [sentData, receivedData] = await Promise.all([
        getSwapRequests({ sender_id: user.users_id }),
        getSwapRequests({ reciver_id: user.users_id }),
      ]);
      setSent(sentData.swap_requests);
      setReceived(receivedData.swap_requests);
    } catch {
      toast.error("Could not load swap requests.");
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const respond = async (requestId: number, status: "accepted" | "declined") => {
    try {
      await updateSwapRequestStatus(requestId, status);
      toast.success(`Request ${status}.`);
      fetchData();
    } catch (error: any) {
      toast.error(error?.response?.data?.error || "Could not update the request.");
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-40 items-center justify-center text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
      </div>
    );
  }

  return (
    <Tabs defaultValue="received">
      <TabsList>
        <TabsTrigger value="received">Received ({received.length})</TabsTrigger>
        <TabsTrigger value="sent">Sent ({sent.length})</TabsTrigger>
      </TabsList>

      <TabsContent value="received" className="mt-4">
        {received.length === 0 ? (
          <EmptyState message="You haven't received any swap requests yet." />
        ) : (
          <div className="grid gap-3">
            {received.map((r) => (
              <Card key={r.request_id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">From {r.sender_name}</p>
                    <p className="text-sm text-muted-foreground">
                      They offer <strong>{r.offered_skill_name}</strong> for your{" "}
                      <strong>{r.wanted_skill_name}</strong>
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Sent {new Date(r.request_date).toLocaleDateString()}
                    </p>
                  </div>

                  {r.status === "pending" ? (
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => respond(r.request_id, "accepted")}>
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => respond(r.request_id, "declined")}
                      >
                        Decline
                      </Button>
                    </div>
                  ) : r.status === "accepted" ? (
                    <div className="flex items-center gap-2">
                      <StatusBadge status={r.status} />
                      <Button size="sm" variant="secondary" asChild>
                        <Link href={`/admin/sessions/new?request_id=${r.request_id}`}>
                          <CalendarPlus className="size-3.5" /> Schedule
                        </Link>
                      </Button>
                    </div>
                  ) : (
                    <StatusBadge status={r.status} />
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </TabsContent>

      <TabsContent value="sent" className="mt-4">
        {sent.length === 0 ? (
          <EmptyState message="You haven't sent any swap requests yet." />
        ) : (
          <div className="grid gap-3">
            {sent.map((r) => (
              <Card key={r.request_id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">To {r.reciver_name}</p>
                    <p className="text-sm text-muted-foreground">
                      You offer <strong>{r.offered_skill_name}</strong> for{" "}
                      <strong>{r.wanted_skill_name}</strong>
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Sent {new Date(r.request_date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={r.status} />
                    {r.status === "accepted" && (
                      <Button size="sm" variant="secondary" asChild>
                        <Link href={`/admin/sessions/new?request_id=${r.request_id}`}>
                          <CalendarPlus className="size-3.5" /> Schedule
                        </Link>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground">
      {message}
    </div>
  );
}
