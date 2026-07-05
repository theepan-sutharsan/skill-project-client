export type UserRole = "member" | "admin";

export interface User {
  users_id: number;
  user_name: string;
  user_email: string;
  location: string | null;
  profile_image: string | null;
  role: UserRole;
  created_at: string;
}

export function isAdmin(user: Pick<User, "role"> | null | undefined): boolean {
  return user?.role === "admin";
}
