import { SessionFormView } from "@/sections/sessions/view/session-form-view";

export default async function NewSessionPage({
  searchParams,
}: {
  searchParams: Promise<{ request_id?: string }>;
}) {
  const { request_id } = await searchParams;
  return (
    <div>
      <h1 className="text-3xl font-extrabold">Schedule a session</h1>
      <p className="text-muted-foreground mt-1">
        Agree on a date and time for your accepted swap.
      </p>
      <div className="mt-6">
        <SessionFormView requestId={request_id ? Number(request_id) : undefined} />
      </div>
    </div>
  );
}
