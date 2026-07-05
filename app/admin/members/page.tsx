import { MemberListView } from "@/sections/members/view/member-list-view";

export default function MembersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Browse Members</h1>
        <p className="mt-1 text-muted-foreground">
          Find members and the skills they offer to send swap requests.
        </p>
      </div>
      <MemberListView />
    </div>
  );
}
