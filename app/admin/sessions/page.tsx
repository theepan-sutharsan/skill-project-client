import { SessionListView } from "@/sections/sessions/view/session-list-view";

export default function SessionsPage() {
  return (
    <div>
      <h1 className="text-3xl font-extrabold">Sessions</h1>
      <p className="text-muted-foreground mt-1">Your confirmed and upcoming swap sessions.</p>
      <div className="mt-6">
        <SessionListView />
      </div>
    </div>
  );
}
