import { DashboardView } from "@/sections/dashboard/view/dashboard-view";

export default function DashboardPage() {
  return (
    <div>
      <h1 className="text-3xl font-extrabold">Dashboard</h1>
      <p className="text-muted-foreground mt-1">
        Your skills, swap requests, and confirmed sessions in one place.
      </p>
      <div className="mt-6">
        <DashboardView />
      </div>
    </div>
  );
}
