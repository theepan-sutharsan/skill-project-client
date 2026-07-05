"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/providers/auth-provider";
import { getSwapRequests } from "@/services/swap-request";
import { createSession } from "@/services/session";
import { SwapRequest } from "@/types/swap-request";

const formSchema = z.object({
  requestId: z.string().min(1, "Select a swap request."),
  sessionDate: z.string().min(1, "Date is required."),
  sessionTime: z.string().min(1, "Time is required."),
  meetingLink: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export function SessionFormView({ requestId }: { requestId?: number }) {
  const { user } = useAuth();
  const router = useRouter();

  const [acceptedRequests, setAcceptedRequests] = React.useState<SwapRequest[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
  });

  React.useEffect(() => {
    (async () => {
      if (!user) return;
      setIsLoading(true);
      try {
        const [sentData, receivedData] = await Promise.all([
          getSwapRequests({ sender_id: user.users_id, status: "accepted" }),
          getSwapRequests({ reciver_id: user.users_id, status: "accepted" }),
        ]);
        const all = [...sentData.swap_requests, ...receivedData.swap_requests];
        setAcceptedRequests(all);
        if (requestId) {
          setValue("requestId", String(requestId));
        } else if (all.length > 0) {
          setValue("requestId", String(all[0].request_id));
        }
      } catch {
        toast.error("Could not load accepted swap requests.");
      } finally {
        setIsLoading(false);
      }
    })();
  }, [user, requestId, setValue]);

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    try {
      await createSession({
        request_id: Number(values.requestId),
        session_date: values.sessionDate,
        session_time: values.sessionTime,
        meeting_link: values.meetingLink || undefined,
      });
      toast.success("Session scheduled successfully.");
      router.push("/admin/sessions");
    } catch (error: any) {
      toast.error(
        error?.response?.data?.errors?.[0] ||
          error?.response?.data?.error ||
          "Could not schedule the session."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-40 items-center justify-center text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
      </div>
    );
  }

  if (acceptedRequests.length === 0) {
    return (
      <div className="rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground max-w-lg">
        You don&apos;t have any accepted swap requests to schedule yet.
      </div>
    );
  }

  return (
    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle>Schedule session</CardTitle>
        <CardDescription>
          Pick the accepted request, then agree on a date, time, and meeting link.
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="flex flex-col gap-4">
          <div className="grid gap-2">
            <Label>Swap request</Label>
            <Controller
              control={control}
              name="requestId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select an accepted request" />
                  </SelectTrigger>
                  <SelectContent>
                    {acceptedRequests.map((r) => (
                      <SelectItem key={r.request_id} value={String(r.request_id)}>
                        {r.offered_skill_name} ↔ {r.wanted_skill_name} (
                        {r.sender_id === user?.users_id ? r.reciver_name : r.sender_name})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.requestId && (
              <p className="text-sm text-destructive">{errors.requestId.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="sessionDate">Date</Label>
              <Input id="sessionDate" type="date" {...register("sessionDate")} />
              {errors.sessionDate && (
                <p className="text-sm text-destructive">{errors.sessionDate.message}</p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="sessionTime">Time</Label>
              <Input id="sessionTime" type="time" {...register("sessionTime")} />
              {errors.sessionTime && (
                <p className="text-sm text-destructive">{errors.sessionTime.message}</p>
              )}
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="meetingLink">Meeting link (optional)</Label>
            <Input
              id="meetingLink"
              placeholder="https://meet.google.com/..."
              {...register("meetingLink")}
            />
          </div>
        </CardContent>
        <CardFooter className="gap-2 pt-6">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="size-4 animate-spin" />}
            Schedule session
          </Button>
          <Button type="button" variant="outline" onClick={() => router.push("/admin/sessions")}>
            Cancel
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
