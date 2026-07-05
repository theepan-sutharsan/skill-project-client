import { GuestRoute } from "@/components/auth-guard";
import { LoginView } from "@/sections/auth/login-view";

export default function LoginPage() {
  return (
    <GuestRoute>
      <LoginView />
    </GuestRoute>
  );
}
