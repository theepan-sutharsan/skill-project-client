import { GuestRoute } from "@/components/auth-guard";
import { RegisterView } from "@/sections/auth/register-view";

export default function RegisterPage() {
  return (
    <GuestRoute>
      <RegisterView />
    </GuestRoute>
  );
}
