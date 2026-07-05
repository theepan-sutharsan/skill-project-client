"use client";

import * as React from "react";
import { toast } from "sonner";
import { Loader2, Video } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/status-badge";
import { useAuth } from "@/providers/auth-provider";
import { getSessions } from "@/services/session";
import { Session } from "@/types/session";

export function SessionListView() {
  const { user } = useAuth();
  const [sessions, setSessions] = React.useState<Session[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    (async () => {
      if (!user) return;
      setIsLoading(true);
      try {
        const data = await getSessions({ user_id: user.users_id });
        setSessions(data.sessions);
      } catch {
        toast.error("Could not load sessions.");
      } finally {
        setIsLoading(false);
      }
    })();
  }, [user]);

  if (isLoading) {
    return (
      <div className="flex h-40 items-center justify-center text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
      </div>
    );
  }

  if (sessions.length === 0) {
    return (
      <div className="rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground">
        No sessions scheduled yet. Accept a swap request to schedule one.
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {sessions.map((s) => (
        <Card key={s.session_id}>
          <CardContent className="flex items-start justify-between gap-3">
            <div>
              <p className="font-medium">
                {new Date(s.session_date).toLocaleDateString(undefined, {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}{" "}
                · {s.session_time.slice(0, 5)}
              </p>
              {s.meeting_link && (
                <a
                  href={s.meeting_link}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-sm text-primary underline-offset-4 hover:underline"
                >
                  <Video className="size-3.5" /> Join meeting
                </a>
              )}
            </div>
            <StatusBadge status={s.status} />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
