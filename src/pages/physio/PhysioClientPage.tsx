import { swellingLabel } from "@/features/swelling/swellingLogic";
import { Link } from "@tanstack/react-router";
import { BaselineSummary } from "@/features/baseline/BaselineSummary";
import { intakeComplete } from "@/features/baseline/baselineLogic";
import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MessageThread } from "@/features/messages/MessageThread";
import { unreadCount } from "@/features/messages/messageLogic";
import { markMessagesRead } from "@/services/messages";
import { markAttentionHandled, savePhysioNotes } from "@/services/physio";
import { PRIORITY_LABEL, clientPriority, type Priority } from "@/features/physio/priorityLogic";
export type ClientTab = "tilanne" | "harjoitteet" | "viestit" | "alkukartoitus";
import { SoftCard } from "@/components/common/Section";
import { bodyAreaLabel } from "@/data/bodyAreas";
import { getExercise } from "@/data/exercises";
import { IntakeSummary, formatDate, timeSince } from "@/features/intake/IntakeSummary";
import { answersFromIntake } from "@/features/intake/intakeLogic";
import { progressSummary } from "@/features/physio/physioLogic";
import { DotWeek, ProgressCharts } from "@/features/progress/ProgressCharts";
import { rangeDots } from "@/features/progress/progressLogic";
import { PhysioProgramEditor } from "@/features/program/PhysioProgramEditor";
import { useAppData } from "@/hooks/useAppData";
import type { Client } from "@/types";
import { PhysioSituationSummaryCard } from "@/features/summary/SummaryCards";

/** Everything about one client for the physio, in four tabs; "Tilanne & Toimenpiteet" opens first. */
export function PhysioClientPage({ clientId, initialTab = "tilanne" }: { clientId: string; initialTab?: ClientTab }) {
  const data = useAppData();
  const [tab, setTab] = useState<ClientTab>(initialTab);
  const client = data?.clients.find((c) => c.id === clientId);
  const count = client?.messages.length;
  useEffect(() => {
    if (tab === "viestit" && client) markMessagesRead("physio", client.id);
  }, [tab, client?.id, count]);
  if (!data) return null;

  if (!client) {
    return (
      <div>
        <BackLink />
        <SoftCard className="mt-4">Asiakasta ei löytynyt.</SoftCard>
      </div>
    );
  }
  const pr = clientPriority(client);
  const unread = unreadCount(client, "physio");

  return (
    <div className="space-y-4">
      <BackLink />
      <div className="sticky top-0 z-10 -mx-1 rounded-3xl border border-border bg-card p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold md:text-3xl">{client.name}</h1>
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${PRIORITY_TONE[pr.priority]}`}>
            <span className={`h-2.5 w-2.5 rounded-full ${PRIORITY_DOT[pr.priority]}`} aria-hidden />
            {PRIORITY_LABEL[pr.priority]}
          </span>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {client.intake
            ? `${bodyAreaLabel(client.intake.bodyArea)} (${client.intake.side}) · ${client.intake.injuryType} · vammasta ${timeSince(client.intake.injuryDate)}`
            : client.intakeDraft
              ? "Alkukartoitus kesken"
              : "Alkukartoitus tekemättä"}
        </p>
        <p className="mt-1 text-sm font-medium">{pr.reasons[0]}</p>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as ClientTab)}>
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1">
          <TabsTrigger value="tilanne">Tilanne & Toimenpiteet</TabsTrigger>
          <TabsTrigger value="harjoitteet">Harjoitteet & Edistyminen</TabsTrigger>
          <TabsTrigger value="viestit">
            Viestit
            {unread > 0 && tab !== "viestit" && (
              <span className="ml-1.5 rounded-full bg-destructive px-1.5 text-xs font-semibold text-destructive-foreground">{unread}</span>
            )}
          </TabsTrigger>
          <TabsTrigger value="alkukartoitus">Alkukartoitus</TabsTrigger>
        </TabsList>

        <TabsContent value="tilanne" className="mt-4 space-y-5">
          <AttentionCard client={client} reasons={pr.priority === "low" ? [] : pr.reasons} onOpenMessages={() => setTab("viestit")} />
          <PhysioSituationSummaryCard client={client} />
          <NotesCard client={client} />
        </TabsContent>

        <TabsContent value="harjoitteet" className="mt-4">
          <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
            <SoftCard>
              <h2 className="mb-3 text-xl font-bold tracking-tight sm:text-2xl">Harjoitusohjelma</h2>
              <PhysioProgramEditor client={client} bare />
            </SoftCard>
            <ProgressCard client={client} />
          </div>
        </TabsContent>

        <TabsContent value="viestit" className="mt-4">
          <MessageThread client={client} role="physio" emptyText="Ei viestejä vielä. Voit aloittaa keskustelun." />
        </TabsContent>

        <TabsContent value="alkukartoitus" className="mt-4">
          <SoftCard>
            {client.intake && !intakeComplete(client) && (
              <p className="mb-4 font-semibold text-primary">Alkukartoitus on kesken · kameratestit puuttuvat</p>
            )}
            <BaselineSummary client={client} />
            {client.intake ? (
              <IntakeSummary audience="physio" answers={answersFromIntake(client.intake)} completedAt={client.intake.completedAt} />
            ) : (
              <p className="text-muted-foreground">
                {client.intakeDraft
                  ? "Asiakas on aloittanut alkukartoituksen, mutta ei ole vielä tallentanut sitä."
                  : "Asiakas ei ole vielä tehnyt alkukartoitusta."}
              </p>
            )}
          </SoftCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}

const PRIORITY_TONE: Record<Priority, string> = { high: "bg-destructive-soft", medium: "bg-warning-soft", low: "bg-success-soft" };
const PRIORITY_DOT: Record<Priority, string> = { high: "bg-destructive", medium: "bg-warning", low: "bg-success" };

function AttentionCard({ client, reasons, onOpenMessages }: { client: Client; reasons: string[]; onOpenMessages: () => void }) {
  return (
    <SoftCard>
      <h2 className="text-xl font-bold tracking-tight sm:text-2xl">Aktiiviset huomiot</h2>
      {reasons.length === 0 ? (
        <p className="mt-2 text-muted-foreground">Ei avoimia huomioita.</p>
      ) : (
        <>
          <ul className="mt-3 space-y-2">
            {reasons.map((r) => (
              <li key={r} className="rounded-xl bg-warning-soft p-3 text-sm font-medium">{r}</li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button onClick={() => markAttentionHandled(client.id)}>Merkitse käsitellyksi</Button>
            <Button variant="outline" onClick={onOpenMessages}>Avaa viestit</Button>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Viestiin vastaaminen tai ohjelman muokkaus merkitsee huomiot käsitellyiksi automaattisesti.</p>
        </>
      )}
    </SoftCard>
  );
}

function NotesCard({ client }: { client: Client }) {
  const [text, setText] = useState(client.physioNotes ?? "");
  const saved = text === (client.physioNotes ?? "");
  return (
    <SoftCard>
      <h2 className="text-xl font-bold tracking-tight sm:text-2xl">Muistiinpanot</h2>
      <Textarea className="mt-3 min-h-28" value={text} onChange={(e) => setText(e.target.value)} placeholder="Omat muistiinpanot asiakkaasta (näkyvät vain sinulle)" aria-label="Muistiinpanot" />
      <Button className="mt-2" variant="outline" disabled={saved} onClick={() => savePhysioNotes(client.id, text)}>
        {saved ? "Tallennettu" : "Tallenna muistiinpanot"}
      </Button>
    </SoftCard>
  );
}

function BackLink() {
  return (
    <Link to="/fysioterapeutti/asiakkaat" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
      <ArrowLeft className="h-4 w-4" /> Asiakkaat
    </Link>
  );
}

function ProgressCard({ client }: { client: Client }) {
  const s = progressSummary(client, 14);
  const [showAll, setShowAll] = useState(false);
  const allInterrupted = client.sessions.filter((x) => x.status === "interrupted").reverse();
  const interrupted = showAll ? allInterrupted : allInterrupted.slice(0, 3);
  const assessments = [...client.assessments].sort((a, b) => a.date.localeCompare(b.date));
  const empty = client.sessions.length === 0 && client.painLog.length === 0 && assessments.length === 0;

  return (
    <SoftCard>
      <h2 className="text-xl font-bold tracking-tight sm:text-2xl">Edistyminen ja kipuseuranta</h2>
      {empty ? (
        <p className="mt-2 text-muted-foreground">Harjoittelu- ja kipukirjauksia ei vielä ole.</p>
      ) : (
        <>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Figure label="Harjoituskerrat 2 viikon aikana" value={s.target ? `${s.completed} / ${s.target}` : String(s.completed)} />
            <Figure label="Keskeytetyt harjoitukset 2 viikon aikana" value={String(s.interrupted)} />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Vain loppuun asti tehdyt harjoitukset lasketaan harjoituskerroiksi.</p>

          <TwoWeekTraining client={client} />

          {client.sessions.some((x) => x.swellingAfter) && (
            <div className="mt-5">
              <h3 className="font-semibold">Turvotus harjoitusten jälkeen</h3>
              <ul className="mt-2 space-y-1 text-sm">
                {client.sessions.filter((x) => x.swellingAfter).slice(-5).reverse().map((x) => (
                  <li key={x.id}>{formatDate(x.date)} · {swellingLabel(x.swellingAfter!)}</li>
                ))}
              </ul>
            </div>
          )}

          {interrupted.length > 0 && (
            <div className="mt-5">
              <h3 className="font-semibold">Keskeytetyt harjoitukset</h3>
              <ul className="mt-2 space-y-2">
                {interrupted.map((x) => (
                  <li key={x.id} className="rounded-xl bg-warning-soft p-3 text-sm">
                    <span className="font-medium">{getExercise(x.exerciseId)?.name}</span> · {formatDate(x.date)}
                    {x.interruptReason && <> · {x.interruptReason}</>}
                    {x.painBefore !== undefined && x.painAfter !== undefined && (
                      <span className="text-muted-foreground">
                        {" "}
                        (kipu {x.painBefore}/10 → {x.painAfter}/10)
                      </span>
                    )}
                    {x.swellingAfter && <span className="text-muted-foreground"> · turvotus: {swellingLabel(x.swellingAfter).toLowerCase()}</span>}
                  </li>
                ))}
              </ul>
              {allInterrupted.length > 3 && (
                <button type="button" onClick={() => setShowAll(!showAll)} className="mt-2 min-h-10 text-sm font-semibold text-primary hover:underline">
                  {showAll ? "Näytä vähemmän" : `Näytä kaikki (${allInterrupted.length})`}
                </button>
              )}
            </div>
          )}

        </>
      )}
      <div className="mt-5">
        <ProgressCharts client={client} compact showMobilityChart />
      </div>
    </SoftCard>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-primary-soft p-3 text-center">
      <p className="text-xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function TwoWeekTraining({ client }: { client: Client }) {
  const programIds = client.program?.exercises.map((e) => e.exerciseId) ?? [];
  const { rows, totals } = rangeDots(client.sessions, programIds, 14);
  const ids = [...new Set([...programIds, ...Object.keys(totals)])];
  return (
    <div className="mt-5">
      <h3 className="font-semibold">Harjoittelu 2 viikon aikana</h3>
      <p className="mt-1 text-xs text-muted-foreground">Yksi pallo = yksi tehty liike. Vihreä päivä = kaikki ohjelman liikkeet tehty. Keskeytetyt eivät näy.</p>
      <div className="mt-3"><DotWeek rows={rows} programIds={programIds} cols={14} /></div>
      <ul className="mt-3 divide-y divide-border text-sm">
        {ids.map((id) => (
          <li key={id} className="flex justify-between gap-3 py-2">
            <span>{getExercise(id)?.name ?? id}</span>
            <span className="font-semibold">{totals[id] ?? 0} krt</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
