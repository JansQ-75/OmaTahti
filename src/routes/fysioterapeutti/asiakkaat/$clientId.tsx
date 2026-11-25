import { createFileRoute } from "@tanstack/react-router";
import { PhysioClientPage, type ClientTab } from "@/pages/physio/PhysioClientPage";

const TABS: ClientTab[] = ["tilanne", "harjoitteet", "viestit", "alkukartoitus"];

export const Route = createFileRoute("/fysioterapeutti/asiakkaat/$clientId")({
  validateSearch: (s: Record<string, unknown>): { valilehti?: ClientTab } =>
    TABS.includes(s["valilehti"] as ClientTab) ? { valilehti: s["valilehti"] as ClientTab } : {},
  head: () => ({
    meta: [
      { title: "Asiakkaan tiedot – OmaTahti" },
      { name: "description", content: "Asiakkaan alkukartoitus, harjoitusohjelma, edistyminen ja yhteydenotot." },
      { property: "og:title", content: "Asiakkaan tiedot – OmaTahti" },
      { property: "og:description", content: "Asiakkaan alkukartoitus, harjoitusohjelma, edistyminen ja yhteydenotot." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PhysioClientRoute,
});

function PhysioClientRoute() {
  const { clientId } = Route.useParams();
  const { valilehti } = Route.useSearch();
  return <PhysioClientPage key={`${clientId}-${valilehti ?? ""}`} clientId={clientId} initialTab={valilehti ?? "tilanne"} />;
}
