import { api } from "@/lib/api";
import type { TeamMember } from "@/types/post";

export const teamMemberService = {
  list: () => api<TeamMember[]>("/team-members"),
};
