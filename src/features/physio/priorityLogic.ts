// Rule-based client prioritisation for the physio. Only colours and plain reasons are shown, never points.
import type { Client, ExerciseSession } from "@/types";
import { unreadCount } from "@/features/messages/messageLogic";
import { intakeComplete } from "@/features/baseline/baselineLogic";

export type Priority = "high" | "medium" | "low";

export const PRIORITY_LABEL: Record<Priority, string> = {
  high: "Korkea prioriteetti",
  medium: "Keskitaso",
  low: "Matala prioriteetti",
};

/** Symptom words (stems) that signal worsening when they are not negated. */
const SYMPTOMS = [
  "kipu", "kipe", "kivu", "kipua", "särk", "särj", "vihlo", "pistä", "turvo", "turpo", "turvot",
  "kuumot", "punoit", "mustelm", "nyrjäh", "nyrjä", "kaaduin", "kaatui", "liukastu", "pahen", "pahempi", "apua",
];
/** Phrases that are themselves a functional problem despite containing a negation. */
const FUNCTIONAL = ["en pysty", "ei pysty", "en pääse", "en voi astua", "ei kestä", "en kestä", "ei kanna", "en saa astuttua"];
const NEGATIONS = ["ei", "en", "et", "eikä", "enkä", "ilman"];
const RELIEF = ["helpott", "parem", "hyvin", "kevyemm", "vähentyn", "väheni", "vähemmän", "hävin", "poissa", "loppun", "mennyt ohi", "meni ohi", "laantu", "lievit"];

/** True when the message describes symptoms or a functional problem (negations and relief excluded). */
export function isSymptomMessage(text: string): boolean {
  const clauses = text.toLowerCase().split(/[.!?;,\n]+|\s(?:mutta|ja|kun|vaikka)\s/);
  return clauses.some((clause) => {
    const c = ` ${clause.replace(/\s+/g, " ").trim()} `;
    if (FUNCTIONAL.some((f) => c.includes(` ${f}`))) return true;
    const words = c.trim().split(" ");
    const idx = words.findIndex((w) => SYMPTOMS.some((s) => w.startsWith(s)));
    if (idx < 0) return false;
    if (RELIEF.some((r) => c.includes(r))) return false;
    // A low reported pain level ("kipu 2/10") is not a worsening.
    const level = c.match(/(\d+)\s*\/\s*10/);
    if (level && Number(level[1]) < 5) return false;
    if (words.slice(0, idx).some((w) => NEGATIONS.includes(w))) return false;
    return true;
  });
}

const DAY = 86_400_000;

/** Short Finnish time stamp: "tänään klo 14:15", "eilen klo 9:05" or "12.3.". */
export function whenLabel(iso: string, now: Date = new Date()): string {
  const d = new Date(iso);
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(now) - day(d)) / DAY);
  const clock = `klo ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
  if (diff === 0) return `tänään ${clock}`;
  if (diff === 1) return `eilen ${clock}`;
  return `${d.getDate()}.${d.getMonth() + 1}.`;
}

function painRose(s: ExerciseSession) {
  return s.painAfter !== undefined && (s.painAfter >= 6 || (s.painBefore !== undefined && s.painAfter - s.painBefore >= 2));
}
const worsened = (s: ExerciseSession) => painRose(s) || s.swellingAfter === "lisaantyi";

export interface PriorityResult {
  priority: Priority;
  /** Plain-language reasons, most important first. */
  reasons: string[];
  hasUnread: boolean;
  intakePending: boolean;
}

/**
 * Observations after the physio last handled the client (reply, program edit or
 * "Merkitse käsitellyksi") within the last 14 days raise the level.
 * High: worsening symptoms, repeated interruptions, or an unread message describing symptoms.
 * Medium: an ordinary unread message or dropping activity. Low: everything else.
 */
export function clientPriority(c: Client, now: Date = new Date()): PriorityResult {
  const t = now.getTime();
  const lastReply = [...c.messages].reverse().find((m) => m.from === "physio");
  const handled = Math.max(
    c.attentionHandledAt ? new Date(c.attentionHandledAt).getTime() : 0,
    lastReply ? new Date(lastReply.date).getTime() : 0,
  );
  const since = Math.max(handled, t - 14 * DAY);
  const after = (iso: string) => new Date(iso).getTime() > since;
  const recent = c.sessions.filter((s) => after(s.date));
  const high: string[] = [];
  const medium: string[] = [];

  const worse = recent.filter(worsened);
  const latest = (list: ExerciseSession[]) => list.reduce<ExerciseSession | undefined>((a, b) => (!a || b.date > a.date ? b : a), undefined);
  const sw = latest(worse.filter((s) => s.swellingAfter === "lisaantyi"));
  if (sw) high.push(`Turvotus lisääntynyt harjoituksen jälkeen · ${whenLabel(sw.date, now)}`);
  const pain = latest(worse.filter(painRose));
  if (pain && pain.painAfter !== undefined) {
    const rise = pain.painBefore !== undefined && pain.painAfter > pain.painBefore ? ` (+${pain.painAfter - pain.painBefore})` : "";
    high.push(`Kipu noussut: ${pain.painAfter}/10${rise} · ${whenLabel(pain.date, now)}`);
  }
  const interrupted = recent.filter((s) => s.status === "interrupted" && t - new Date(s.date).getTime() <= 7 * DAY);
  if (interrupted.length >= 2) high.push(`Toistuvia keskeytyksiä (${interrupted.length} viikon aikana)`);

  const hasUnread = unreadCount(c, "physio") > 0;
  if (hasUnread) {
    const readAt = c.messagesReadAt?.physio ? new Date(c.messagesReadAt.physio).getTime() : 0;
    const unread = c.messages.filter((m) => m.from === "client" && new Date(m.date).getTime() > readAt);
    const last = unread[unread.length - 1];
    const at = last ? ` · ${whenLabel(last.date, now)}` : "";
    if (unread.some((m) => isSymptomMessage(m.text))) high.unshift(`Uusi viesti oireista${at}`);
    else medium.push(`Uusi viesti${at}`);
  }

  const tpw = c.program?.timesPerWeek ?? 0;
  if (tpw > 0 && c.program?.status !== "proposed" && t - handled > 7 * DAY) {
    const done = c.sessions.filter((s) => s.status === "completed" && t - new Date(s.date).getTime() <= 7 * DAY).length;
    if (done < Math.ceil(tpw / 2)) medium.push("Harjoittelu vähentynyt");
  }

  const intakePending = !intakeComplete(c);
  const low = intakePending ? [c.intakeDraft || c.intake ? "Alkukartoitus kesken" : "Alkukartoitus tekemättä"] : ["Kuntoutus etenee suunnitellusti"];
  if (high.length) return { priority: "high", reasons: [...high, ...medium], hasUnread, intakePending };
  if (medium.length) return { priority: "medium", reasons: medium, hasUnread, intakePending };
  return { priority: "low", reasons: low, hasUnread, intakePending };
}

/** Within a priority column: clients with unread messages first, then alphabetical (A–Ö). */
export function sortWithinPriority(clients: Client[], now: Date = new Date()): Client[] {
  return [...clients].sort((a, b) => {
    const ua = clientPriority(a, now).hasUnread ? 0 : 1;
    const ub = clientPriority(b, now).hasUnread ? 0 : 1;
    return ua - ub || a.name.localeCompare(b.name, "fi");
  });
}

export function groupByPriority(clients: Client[], now: Date = new Date()): Record<Priority, Client[]> {
  const g: Record<Priority, Client[]> = { high: [], medium: [], low: [] };
  for (const c of clients) g[clientPriority(c, now).priority].push(c);
  return { high: sortWithinPriority(g.high, now), medium: sortWithinPriority(g.medium, now), low: sortWithinPriority(g.low, now) };
}
