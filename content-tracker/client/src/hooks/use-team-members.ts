import { useQuery } from "@tanstack/react-query";
import { teamMemberService } from "@/services/team-member.service";

export function useTeamMembers() {
  return useQuery({
    queryKey: ["team-members"],
    queryFn: teamMemberService.list,
    staleTime: 5 * 60 * 1000,
  });
}
