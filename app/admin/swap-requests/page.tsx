import { SwapRequestListView } from "@/sections/swap-requests/view/swap-request-list-view";

export default function SwapRequestsPage() {
  return (
    <div>
      <h1 className="text-3xl font-extrabold">Swap Requests</h1>
      <p className="text-muted-foreground mt-1">
        Track requests you&apos;ve sent and respond to requests you&apos;ve received.
      </p>
      <div className="mt-6">
        <SwapRequestListView />
      </div>
    </div>
  );
}
