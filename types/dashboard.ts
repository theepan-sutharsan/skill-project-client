import { User } from "./user";
import { UserSkill } from "./user-skill";
import { SwapRequest } from "./swap-request";
import { Session } from "./session";

export interface Dashboard {
  user: User;
  my_offers: UserSkill[];
  my_wanted: UserSkill[];
  requests_sent: SwapRequest[];
  requests_received: SwapRequest[];
  confirmed_sessions: Session[];
}
