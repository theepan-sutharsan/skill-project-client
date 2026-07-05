"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Loader2, Plus } from "lucide-react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import { useAuth } from "@/providers/auth-provider";
import { getDashboard } from "@/services/dashboard";
import { Dashboard } from "@/types/dashboard";
import {
  updateSwapRequestStatus,
} from "@/services/swap-request";

export function DashboardView() {
  const { user } = useAuth();
  const [data, setData] = React.useState<Dashboard | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);

  const fetchData = React.useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const result = await getDashboard(user.users_id);
      setData(result);
    } catch {
      toast.error("Could not load your dashboard.");
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const respondToRequest = async (requestId: number, status: "accepted" | "declined") => {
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

  if (!data) return null;

  return (
    <Tabs defaultValue="offers">
      <TabsList className="flex-wrap h-auto">
        <TabsTrigger value="offers">My offers ({data.my_offers.length})</TabsTrigger>
        <TabsTrigger value="wanted">My wanted ({data.my_wanted.length})</TabsTrigger>
        <TabsTrigger value="sent">Sent ({data.requests_sent.length})</TabsTrigger>
        <TabsTrigger value="received">Received ({data.requests_received.length})</TabsTrigger>
        <TabsTrigger value="sessions">Sessions ({data.confirmed_sessions.length})</TabsTrigger>
      </TabsList>

      <TabsContent value="offers" className="mt-4">
        <div className="flex justify-end mb-3">
          <Button size="sm" asChild>
            <Link href="/admin/user-skills/new">
              <Plus className="size-4" /> Post a skill
            </Link>
          </Button>
        </div>
        {data.my_offers.length === 0 ? (
          <EmptyState message="You haven't posted any skills to teach yet." />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {data.my_offers.map((s) => (
              <Card key={s.user_skills_id}>
                <CardContent className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{s.skill_name}</p>
                    <p className="text-sm text-muted-foreground">{s.category}</p>
                  </div>
                  <Badge variant="outline" className="capitalize">{s.level}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </TabsContent>

      <TabsContent value="wanted" className="mt-4">
        <div className="flex justify-end mb-3">
          <Button size="sm" asChild>
            <Link href="/admin/user-skills/new">
              <Plus className="size-4" /> Post a skill
            </Link>
          </Button>
        </div>
        {data.my_wanted.length === 0 ? (
          <EmptyState message="You haven't posted any skills you want to learn yet." />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {data.my_wanted.map((s) => (
              <Card key={s.user_skills_id}>
                <CardContent className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{s.skill_name}</p>
                    <p className="text-sm text-muted-foreground">{s.category}</p>
                  </div>
                  <Badge variant="outline" className="capitalize">{s.level}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </TabsContent>

      <TabsContent value="sent" className="mt-4">
        {data.requests_sent.length === 0 ? (
          <EmptyState message="You haven't sent any swap requests yet." />
        ) : (
          <div className="grid gap-3">
            {data.requests_sent.map((r) => (
              <Card key={r.request_id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-medium">To {r.reciver_name}</p>
                    <p className="text-sm text-muted-foreground">
                      You offer {r.offered_skill_name} for {r.wanted_skill_name}
                    </p>
                  </div>
                  <StatusBadge status={r.status} />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </TabsContent>

      <TabsContent value="received" className="mt-4">
        {data.requests_received.length === 0 ? (
          <EmptyState message="You haven't received any swap requests yet." />
        ) : (
          <div className="grid gap-3">
            {data.requests_received.map((r) => (
              <Card key={r.request_id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">From {r.sender_name}</p>
                    <p className="text-sm text-muted-foreground">
                      They offer {r.offered_skill_name} for your {r.wanted_skill_name}
                    </p>
                  </div>
                  {r.status === "pending" ? (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => respondToRequest(r.request_id, "accepted")}
                      >
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => respondToRequest(r.request_id, "declined")}
                      >
                        Decline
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

      <TabsContent value="sessions" className="mt-4">
        {data.confirmed_sessions.length === 0 ? (
          <EmptyState message="No confirmed sessions yet." />
        ) : (
          <div className="grid gap-3">
            {data.confirmed_sessions.map((s) => (
              <Card key={s.session_id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-medium">
                      {s.session_date} at {s.session_time}
                    </p>
                    {s.meeting_link && (
                      <a
                        href={s.meeting_link}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm text-primary underline-offset-4 hover:underline"
                      >
                        Meeting link
                      </a>
                    )}
                  </div>
                  <StatusBadge status={s.status} />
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
