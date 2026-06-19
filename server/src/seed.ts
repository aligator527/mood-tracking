import { prisma } from "./lib/prisma.js";
import { hashPassword } from "./lib/auth.js";

const TAGS = [
  { label: "Exercise", category: "activity", color: "emerald" },
  { label: "Work", category: "activity", color: "blue" },
  { label: "Friends", category: "social", color: "amber" },
  { label: "Family", category: "social", color: "rose" },
  { label: "Good sleep", category: "sleep", color: "violet" },
  { label: "Poor sleep", category: "sleep", color: "slate" },
  { label: "Healthy meal", category: "diet", color: "lime" },
  { label: "Caffeine", category: "diet", color: "orange" },
  { label: "Meditation", category: "health", color: "teal" },
  { label: "Screen time", category: "other", color: "fuchsia" },
];

const WEATHER = ["sunny", "cloudy", "rainy", "snowy", "stormy", "windy"];

function pick<T>(arr: T[], n: number): T[] {
  return [...arr].sort(() => Math.random() - 0.5).slice(0, n);
}

async function main() {
  const email = "demo@aura.app";
  await prisma.user.deleteMany({ where: { email } });

  const user = await prisma.user.create({
    data: {
      email,
      name: "Demo Explorer",
      passwordHash: await hashPassword("demo12345"),
      onboarded: true,
      goals: ["Reduce stress", "Sleep better", "Notice patterns"],
      tags: { create: TAGS },
    },
  });

  const entries: {
    userId: string;
    mood: number;
    intensity: number;
    note: string | null;
    tags: string[];
    sleepHours: number;
    weather: string;
    loggedAt: Date;
  }[] = [];

  const notes = [
    "Felt grounded today.",
    "A bit overwhelmed but pushed through.",
    "Great conversation with a friend.",
    "Low energy, need more rest.",
    "Productive and calm.",
    "Anxious morning, better evening.",
    null,
    null,
  ];

  for (let i = 89; i >= 0; i--) {
    if (Math.random() < 0.12) continue; // some missed days
    const date = new Date();
    date.setDate(date.getDate() - i);
    date.setHours(20, Math.floor(Math.random() * 59), 0, 0);

    const sleep = 5 + Math.random() * 4;
    const chosen = pick(TAGS, 1 + Math.floor(Math.random() * 3)).map((t) => t.label);
    // Mood loosely correlates with sleep + exercise for realistic insights.
    let base = (sleep - 6.5) * 0.6 + 3;
    if (chosen.includes("Exercise")) base += 0.8;
    if (chosen.includes("Poor sleep")) base -= 1;
    if (chosen.includes("Meditation")) base += 0.5;
    const mood = Math.max(1, Math.min(5, Math.round(base + (Math.random() - 0.5))));

    entries.push({
      userId: user.id,
      mood,
      intensity: 3 + Math.floor(Math.random() * 7),
      note: notes[Math.floor(Math.random() * notes.length)],
      tags: chosen,
      sleepHours: Number(sleep.toFixed(1)),
      weather: WEATHER[Math.floor(Math.random() * WEATHER.length)],
      loggedAt: date,
    });
  }

  await prisma.moodEntry.createMany({ data: entries });
  console.log(`Seeded ${entries.length} entries for ${email} (password: demo12345)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
