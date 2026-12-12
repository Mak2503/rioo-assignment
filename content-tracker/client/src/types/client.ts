import type { Dashboard } from "@/types/dashboard";
import type { Post } from "@/types/post";

export interface ClientView {
  client: string;
  month: string;
  progress: Dashboard["progress"];
  schedule: Pick<Post, "title" | "type" | "status" | "goLiveDate">[];
}
