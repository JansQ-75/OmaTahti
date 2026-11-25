// Pure rules for the physio's client views: who has contacted and a short progress summary.
import type { BodyArea, Client, Message, PainEntry } from "@/types";
import { completedSessions, currentStreak } from "@/utils/progress";
import { clientPriority, type Priority } from "./priorityLogic";

export function lastClientMessage(c: Client): Message | undefined {
  return [...c.messages].reverse().find((m) => m.from === "client");
}

export const hasContacted = (c: Client) => c.messages.some((m) => m.from === "client");

/** Clients who have contacted the physio first (latest contact first), then the rest in demo order. */
export function sortForPhysio(clients: Client[]): Client[] {
  const t = (c: Client) => {
    const m = lastClientMessage(c);
    return m ? new Date(m.date).getTime() : Number.NEGATIVE_INFINITY;
  };
  return clients
    .map((c, i) => ({ c, i }))
    .sort((a, b) => t(b.c) - t(a.c) || a.i - b.i)
    .map((x) => x.c);
}

export interface ClientFilter {
  /** Free-text name search, always applied. */
  query: string;
  /** Selected body areas; empty means "no body-area restriction". */
  areas: BodyArea[];
  /** Show clients whose intake is not done yet. */
  onlyWithoutIntake: boolean;
  /** Priority / unread-message quick filter; omitted means "Kaikki". */
  view?: "all" | Priority | "unread";
}

/**
 * Clients matching the physio list filters. The name search always narrows the
 * result; the body-area checkboxes and "intake not done" form one group where
 * any selected option may match (a client without an intake has no body area,
 * so the two options would otherwise never combine).
 */
export function filterForPhysio(clients: Client[], f: ClientFilter): Client[] {
  const q = f.query.trim().toLowerCase();
  const anyGroup = f.areas.length > 0 || f.onlyWithoutIntake;
  const view = f.view ?? "all";
  return [...clients].sort((a, b) => a.name.localeCompare(b.name, "fi")).filter((c) => {
    if (q && !c.name.toLowerCase().includes(q)) return false;
    if (view !== "all") {
      const p = clientPriority(c);
      if (view === "unread" ? !p.hasUnread : p.priority !== view) return false;
    }
    if (!anyGroup) return true;
    if (f.onlyWithoutIntake && !c.intake) return true;
    return f.areas.includes(c.intake?.bodyArea as BodyArea);
  });
}

export const countWithoutIntake = (clients: Client[]) => clients.filter((c) => !c.intake).length;

export interface ProgressSummary {
  /** Completed sessions in the last `days` days (interrupted never count). */
  completed: number;
  interrupted: number;
  /** Target for the same period from the program's times per week. */
  target: number;
  streak: number;
  latestPain?: PainEntry;
  /** Pain entries in the period, oldest first. */
  pain: PainEntry[];
}

export function progressSummary(c: Client, days = 14, now: Date = new Date()): ProgressSummary {
  // Calendar days: today and the previous days-1 days, so the result does not depend on the time of day.
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (days - 1));
  const from = start.getTime();
  const inPeriod = (iso: string) => new Date(iso).getTime() >= from;
  const pain = c.painLog.filter((p) => inPeriod(p.date)).sort((a, b) => a.date.localeCompare(b.date));
  const all = [...c.painLog].sort((a, b) => a.date.localeCompare(b.date));
  const latest = all[all.length - 1];
  return {
    completed: completedSessions(c.sessions).filter((s) => inPeriod(s.date)).length,
    interrupted: c.sessions.filter((s) => s.status === "interrupted" && inPeriod(s.date)).length,
    target: Math.round(((c.program?.timesPerWeek ?? 0) * days) / 7),
    streak: currentStreak(c.sessions, now),
    pain,
    ...(latest ? { latestPain: latest } : {}),
  };
}
