import { Link } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { PageHeader } from "@/components/common/Section";
import { SwitchRoleButton } from "@/components/navigation/RoleActions";
import { useAppData } from "@/hooks/useAppData";
import { bodyAreaLabel } from "@/data/bodyAreas";
import { PRIORITY_LABEL, clientPriority, groupByPriority, type Priority } from "@/features/physio/priorityLogic";

const TONE: Record<Priority, { dot: string; head: string }> = {
  high: { dot: "bg-destructive", head: "bg-destructive-soft" },
  medium: { dot: "bg-warning", head: "bg-warning-soft" },
  low: { dot: "bg-success", head: "bg-success-soft" },
};

export function PhysioHomePage() {
  const data = useAppData();
  if (!data) return null;
  const groups = groupByPriority(data.clients);

  return (
    <div className="space-y-6">
      <PageHeader title="Hei, Laura!" subtitle="Asiakkaat prioriteetin mukaan" action={<SwitchRoleButton />} />
      <div className="grid gap-4 md:grid-cols-3">
        {(["high", "medium", "low"] as const).map((p) => (
          <section key={p} className="flex min-w-0 flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm" aria-label={PRIORITY_LABEL[p]}>
            <h2 className={`flex items-center gap-2 px-4 py-3 text-base font-bold ${TONE[p].head}`}>
              <span className={`h-3 w-3 rounded-full ${TONE[p].dot}`} aria-hidden />
              {PRIORITY_LABEL[p]} ({groups[p].length})
            </h2>
            <ul className="max-h-[60vh] space-y-2 overflow-y-auto p-3">
              {groups[p].length === 0 && <li className="p-2 text-sm text-muted-foreground">Ei asiakkaita</li>}
              {groups[p].map((c) => {
                const r = clientPriority(c);
                return (
                  <li key={c.id} className="relative">
                    <Link
                      to="/fysioterapeutti/asiakkaat/$clientId"
                      params={{ clientId: c.id }}
                      className="block rounded-2xl border border-border bg-background p-3 pr-12 text-sm transition-colors hover:bg-muted"
                    >
                      <span className="font-semibold">{c.name}</span>
                      <p className="text-xs text-muted-foreground">
                        {c.intake ? `${bodyAreaLabel(c.intake.bodyArea)} (${c.intake.side})` : "Vamma-alue ei tiedossa"}
                      </p>
                      <ul className="mt-1 space-y-0.5">
                        {r.reasons.map((reason) => (
                          <li key={reason}>{reason}</li>
                        ))}
                      </ul>
                    </Link>
                    {r.hasUnread && (
                      <Link
                        to="/fysioterapeutti/asiakkaat/$clientId"
                        params={{ clientId: c.id }}
                        search={{ valilehti: "viestit" }}
                        aria-label={`Uusi viesti asiakkaalta ${c.name}`}
                        className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground"
                      >
                        <MessageCircle className="h-4 w-4" />
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
