import { createFileRoute, redirect } from "@tanstack/react-router";

// Conversations now live on each client's page (Viestit tab); old links redirect there.
export const Route = createFileRoute("/fysioterapeutti/viestit")({
  validateSearch: (s: Record<string, unknown>): { asiakas?: string } =>
    typeof s["asiakas"] === "string" ? { asiakas: s["asiakas"] } : {},
  beforeLoad: ({ search }) => {
    if (search.asiakas)
      throw redirect({ to: "/fysioterapeutti/asiakkaat/$clientId", params: { clientId: search.asiakas }, search: { valilehti: "viestit" } });
    throw redirect({ to: "/fysioterapeutti" });
  },
});
