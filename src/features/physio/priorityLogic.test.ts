import { describe, expect, it } from "vitest";
import { buildSeedData } from "@/data/seed";
import { clientPriority, isSymptomMessage, sortWithinPriority } from "./priorityLogic";
import type { Client } from "@/types";

const aino = () => buildSeedData().clients.find((c) => c.id === "client-aino")!;
const now = new Date();
const iso = (hoursAgo: number) => new Date(now.getTime() - hoursAgo * 3600_000).toISOString();
/** Aino with a clean slate: handled just now, active this week, no unread messages. */
const calm = (): Client => {
  const c = aino();
  return { ...c, attentionHandledAt: iso(0.01), messagesReadAt: { ...c.messagesReadAt, physio: iso(0.01) } };
};
const withMsg = (c: Client, text: string): Client => ({ ...c, messages: [...c.messages, { id: "x", date: now.toISOString(), from: "client", text }] });

describe("message symptom analysis", () => {
  it("symptom messages are detected", () => {
    expect(isSymptomMessage("Kovaa kipua harjoituksen jälkeen")).toBe(true);
    expect(isSymptomMessage("Nilkka kipeytyi ja turposi jumpan jälkeen")).toBe(true);
    expect(isSymptomMessage("En pysty astumaan jalalle kunnolla tänään.")).toBe(true);
  });
  it("negated or relieved symptoms and ordinary news are not", () => {
    expect(isSymptomMessage("Minulla ei ole enää kipua")).toBe(false);
    expect(isSymptomMessage("Ei turvotusta tänään")).toBe(false);
    expect(isSymptomMessage("Kipu on helpottanut paljon")).toBe(false);
    expect(isSymptomMessage("Ostin uuden jumppamaton")).toBe(false);
    expect(isSymptomMessage("Nyt tuntuu paremmalta, kipu 2/10.")).toBe(false);
  });
});

describe("client priority", () => {
  it("an ordinary unread message is medium, not high", () => {
    expect(clientPriority(withMsg(calm(), "Ostin uuden jumppamaton"), now).priority).toBe("medium");
  });
  it("an unread message about symptoms is high", () => {
    expect(clientPriority(withMsg(calm(), "Kovaa kipua harjoituksen jälkeen"), now).priority).toBe("high");
  });
  it("increased swelling after a workout is high until marked handled", () => {
    const s = { id: "s", date: now.toISOString(), exerciseId: "x", status: "completed", swellingAfter: "lisaantyi" } as Client["sessions"][number];
    const c = { ...calm(), attentionHandledAt: iso(1), sessions: [...calm().sessions, s] };
    expect(clientPriority(c, now).priority).toBe("high");
    expect(clientPriority({ ...c, attentionHandledAt: new Date(now.getTime() + 1000).toISOString() }, now).priority).not.toBe("high");
  });
  it("unread clients come first within a column, then A–Ö", () => {
    const a: Client = { ...calm(), id: "a", name: "Aaro" };
    const b: Client = withMsg({ ...calm(), id: "b", name: "Öljy" }, "Hei");
    expect(sortWithinPriority([a, b], now).map((c) => c.id)).toEqual(["b", "a"]);
  });
});
