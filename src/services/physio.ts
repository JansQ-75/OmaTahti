import { updateData } from "./storage";

/** Physio marks the client's current observations as handled (e.g. after a phone call). */
export function markAttentionHandled(clientId: string) {
  const now = new Date().toISOString();
  updateData((d) => ({ ...d, clients: d.clients.map((c) => (c.id === clientId ? { ...c, attentionHandledAt: now } : c)) }));
}

export function savePhysioNotes(clientId: string, notes: string) {
  updateData((d) => ({ ...d, clients: d.clients.map((c) => (c.id === clientId ? { ...c, physioNotes: notes } : c)) }));
}
