"use client";

import * as React from "react";
import { toast } from "sonner";
import { Loader2, Search, MapPin, Send } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/providers/auth-provider";
import { getUsers } from "@/services/user";
import { getUserSkills } from "@/services/user-skill";
import { createSwapRequest } from "@/services/swap-request";
import { User } from "@/types/user";
import { UserSkill } from "@/types/user-skill";

interface MemberWithSkills extends User {
  offers: UserSkill[];
}

export function MemberListView() {
  const { user: currentUser } = useAuth();
  const [members, setMembers] = React.useState<MemberWithSkills[]>([]);
  const [myOffers, setMyOffers] = React.useState<UserSkill[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [location, setLocation] = React.useState("");

  const [requestTarget, setRequestTarget] = React.useState<{
    member: MemberWithSkills;
    wantedSkill: UserSkill;
  } | null>(null);
  const [selectedOfferId, setSelectedOfferId] = React.useState<string>("");
  const [isSending, setIsSending] = React.useState(false);

  const fetchData = React.useCallback(async () => {
    if (!currentUser) return;
    setIsLoading(true);
    try {
      const [usersData, allOffers, mine] = await Promise.all([
        getUsers({ search: search || undefined, location: location || undefined }),
        getUserSkills({ type: "offer" }),
        getUserSkills({ user_id: currentUser.users_id, type: "offer" }),
      ]);

      const offersByUser = new Map<number, UserSkill[]>();
      for (const offer of allOffers.user_skills) {
        if (!offersByUser.has(offer.user_id)) offersByUser.set(offer.user_id, []);
        offersByUser.get(offer.user_id)!.push(offer);
      }

      const withSkills = usersData.users
        .filter((u) => u.users_id !== currentUser.users_id)
        .map((u) => ({ ...u, offers: offersByUser.get(u.users_id) || [] }));

      setMembers(withSkills);
      setMyOffers(mine.user_skills);
    } catch {
      toast.error("Could not load members.");
    } finally {
      setIsLoading(false);
    }
  }, [currentUser, search, location]);

  React.useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openRequestDialog = (member: MemberWithSkills, wantedSkill: UserSkill) => {
    if (myOffers.length === 0) {
      toast.error("Post a skill you offer before sending a swap request.");
      return;
    }
    setSelectedOfferId(String(myOffers[0].user_skills_id));
    setRequestTarget({ member, wantedSkill });
  };

  const sendRequest = async () => {
    if (!currentUser || !requestTarget || !selectedOfferId) return;
    setIsSending(true);
    try {
      await createSwapRequest({
        sender_id: currentUser.users_id,
        reciver_id: requestTarget.member.users_id,
        offter_skill_id: Number(selectedOfferId),
        wanted_skill_id: requestTarget.wantedSkill.user_skills_id,
      });
      toast.success(`Swap request sent to ${requestTarget.member.user_name}.`);
      setRequestTarget(null);
    } catch (error: any) {
      toast.error(
        error?.response?.data?.errors?.[0] ||
          error?.response?.data?.error ||
          "Could not send the swap request."
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input
            placeholder="Search members..."
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="relative flex-1 min-w-[200px]">
          <MapPin className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input
            placeholder="Filter by location..."
            className="pl-8"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex h-40 items-center justify-center text-muted-foreground">
          <Loader2 className="size-5 animate-spin" />
        </div>
      ) : members.length === 0 ? (
        <div className="rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground">
          No members found.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((member) => (
            <Card key={member.users_id}>
              <CardHeader>
                <CardTitle>{member.user_name}</CardTitle>
                {member.location && (
                  <CardDescription className="flex items-center gap-1">
                    <MapPin className="size-3" /> {member.location}
                  </CardDescription>
                )}
              </CardHeader>
              <CardContent>
                {member.offers.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No skills posted yet.</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {member.offers.map((skill) => (
                      <div
                        key={skill.user_skills_id}
                        className="flex items-center justify-between gap-2 rounded-md border px-3 py-2"
                      >
                        <div>
                          <p className="text-sm font-medium">{skill.skill_name}</p>
                          <Badge variant="outline" className="capitalize mt-1">
                            {skill.level}
                          </Badge>
                        </div>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => openRequestDialog(member, skill)}
                        >
                          <Send className="size-3.5" /> Request
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!requestTarget} onOpenChange={(open) => !open && setRequestTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send a swap request</DialogTitle>
            <DialogDescription>
              {requestTarget && (
                <>
                  Request <strong>{requestTarget.wantedSkill.skill_name}</strong> from{" "}
                  {requestTarget.member.user_name}. Choose which of your skills to offer in
                  return.
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <Select value={selectedOfferId} onValueChange={setSelectedOfferId}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select a skill to offer" />
            </SelectTrigger>
            <SelectContent>
              {myOffers.map((offer) => (
                <SelectItem key={offer.user_skills_id} value={String(offer.user_skills_id)}>
                  {offer.skill_name} ({offer.level})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRequestTarget(null)}>
              Cancel
            </Button>
            <Button onClick={sendRequest} disabled={isSending}>
              {isSending && <Loader2 className="size-4 animate-spin" />}
              Send request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
