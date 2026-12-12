import { addDays } from "date-fns";
import { formatInTimeZone } from "date-fns-tz";

import { db } from "../db/index.js";
import { posts, teamMembers } from "../db/schema.js";
import { env } from "../config/env.js";

const now = new Date();

const date = (offset: number) =>
  formatInTimeZone(
    addDays(now, offset),
    env.APP_TIMEZONE,
    "yyyy-MM-dd",
  );

const month = formatInTimeZone(
  now,
  env.APP_TIMEZONE,
  "yyyy-MM",
);

async function seed() {
  const existingPosts = await db
    .select({ id: posts.id })
    .from(posts)
    .limit(1);

  if (existingPosts.length > 0) {
    throw new Error("Posts already exist. Seed aborted.");
  }

  await db
    .insert(teamMembers)
    .values([
      {
        name: "Rahul",
        email: "rahul@example.com",
        role: "Video Editor",
      },
      {
        name: "Priya",
        email: "priya@example.com",
        role: "Graphic Designer",
      },
      {
        name: "Arun",
        email: "arun@example.com",
        role: "Videographer",
      },
      {
        name: "Sarah",
        email: "sarah@example.com",
        role: "Brand Manager",
      },
    ])
    .onConflictDoNothing({
      target: teamMembers.email,
    });

  const members = await db.select().from(teamMembers);

  const owner = (email: string) => {
    const member = members.find((m) => m.email === email);

    if (!member) {
      throw new Error(`Team member not found: ${email}`);
    }

    return member.id;
  };

  await db.insert(posts).values([
    {
      title: "Product Launch Reel",
      type: "REEL",
      status: "EDIT",
      ownerId: owner("rahul@example.com"),
      month,
      dueDate: date(-2),
      goLiveDate: date(2),
    },
    {
      title: "Weekend Offer",
      type: "STATIC",
      status: "CLIENT_REVIEW",
      ownerId: owner("priya@example.com"),
      month,
      dueDate: date(-1),
      goLiveDate: date(0),
    },
    {
      title: "Behind the Scenes",
      type: "REEL",
      status: "SHOOT",
      ownerId: owner("arun@example.com"),
      month,
      dueDate: date(0),
      goLiveDate: date(4),
    },
    {
      title: "Festive Campaign",
      type: "STATIC",
      status: "APPROVED",
      ownerId: owner("priya@example.com"),
      month,
      dueDate: date(-1),
      goLiveDate: date(1),
      approvedAt: addDays(now, -2),
    },
    {
      title: "Brand Introduction",
      type: "REEL",
      status: "LIVE",
      ownerId: owner("rahul@example.com"),
      month,
      dueDate: date(-8),
      goLiveDate: date(-5),
      approvedAt: addDays(now, -8),
      liveAt: addDays(now, -5),
    },
    {
      title: "Product Showcase",
      type: "STATIC",
      status: "LIVE",
      ownerId: owner("priya@example.com"),
      month,
      dueDate: date(-6),
      goLiveDate: date(-3),
      approvedAt: addDays(now, -6),
      liveAt: addDays(now, -3),
    },
    {
      title: "Customer Testimonial",
      type: "REEL",
      status: "SCRIPT",
      ownerId: owner("sarah@example.com"),
      month,
      dueDate: date(6),
      goLiveDate: date(9),
    },
    {
      title: "New Year Teaser",
      type: "STATIC",
      status: "IDEA",
      ownerId: owner("sarah@example.com"),
      month,
      dueDate: date(10),
      goLiveDate: date(15),
    },
  ]);

  console.log("Database seeded successfully");
}

seed().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});