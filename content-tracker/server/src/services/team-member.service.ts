import { asc } from "drizzle-orm";

import { db } from "../db/index.js";
import { teamMembers } from "../db/schema.js";

export async function listTeamMembers() {
  return db
    .select({
      id: teamMembers.id,
      name: teamMembers.name,
      role: teamMembers.role,
      email: teamMembers.email,
    })
    .from(teamMembers)
    .orderBy(asc(teamMembers.name));
}
