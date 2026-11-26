<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## OmaTahti architecture rules
- Frontend-only prototype: all data lives in one localStorage store (`src/services/storage.ts`) read by both roles, so role views never diverge; replace this module to add a backend.
- Route files in `src/routes` stay thin and render components from `src/pages`; `__root.tsx` is the composition layer (no App.tsx), because TanStack Router is fixed by the template.
- Programs and exercises are pure data in `src/data`; new body areas/programs are added there without UI changes.
- Demo seed data is built lazily with dates relative to today (never at module scope) so the demo stays current and Workers SSR stays safe.
- Only completed sessions count toward completions and streaks (`src/utils/progress.ts`); interrupted sessions never count.
- Role sections are guarded by `RoleLayout`; a mismatched role redirects to `/`.
- Feature logic lives in `src/features/<feature>` with pure rules in `*Logic.ts` (tested), and store writes in `src/services/<feature>.ts`, so UI stays thin and rules are testable.
- Program suggestion is rule-based in `src/features/program/programLogic.ts` (stage chosen from intake, template picked by `bodyArea` + `stage` from `src/data/programs.ts`); `client.program.origin` separates rule-based from physio-set programs so intake re-saves never overwrite physio work, and physio edits always set `status: "active"` with `approvedAt`.
- Physio client details live at `/fysioterapeutti/asiakkaat/$clientId`; list ordering and progress summaries are pure rules in `src/features/physio/physioLogic.ts`, and program edits go only through `src/services/program.ts` so client views read the same stored program.
- Intake answers autosave to `client.intakeDraft` on every change and move to `client.intake` only on save; body-area-specific intake options live in `src/data/intake.ts`.
- Intake editing uses shared pure deadline rules, enforced in store writes and the wizard guard; corrections preserve the first completedAt so they cannot extend the edit window.
- A guided workout is stored as one `ExerciseSession` per training session (`src/features/workout/workoutLogic.ts`); `exerciseId` is the first exercise when completed or the exercise where it was interrupted, so weekly counts stay per session.
- Single-exercise mode (`?yksittainen=true`) passes `single` to workoutLogic so finishing that exercise ends the session; exercise images live as asset pointers in `src/assets/exercises` referenced from `src/data/exercises.ts`.
- Progress charts are one shared component (`src/features/progress/ProgressCharts.tsx`) with pure rules in `progressLogic.ts`, so client and physio see identical progress; pain is recorded only after a workout/interrupt and also appended to `painLog`.
- Messages are one shared thread per client (`client.messages`), written only via `sendMessage` in `src/services/messages.ts`; unread = other role's messages after `messagesReadAt[role]`, so both nav badges derive from the same data.
- Weekly and situation summaries use pure rules in `src/features/summary/summaryLogic.ts` over the shared store; physio output is factual only, never treatment or program-change advice.

- Camera tracking is a browser-only reusable workout module with local MediaPipe model, explicit permission and cleanup; pure confidence/counting rules are tested, and only per-set estimates enter the shared store (never video).
- Shared store reads sanitize retired synthetic estimates while retaining workout records and intake, so legacy data cannot appear as real camera measurements.
- Baseline tests are selected from a body-area data registry; pure baseline rules validate bilateral results and store services finalize the intake atomically before program access, keeping video out of storage.
- An unfinished saved questionnaire has an empty completedAt and a separate questionnaireSavedAt; only full baseline finalization stamps completedAt, so the shared correction deadline starts at full completion.
- Baseline camera onboarding is a separate feature view shown on entry before pending test instructions; long instructions stay outside the live camera so the measurement view remains unobstructed.
- Workout butterfly feedback is an SVG overlay in video coordinates driven by pure butterflyLogic; it never feeds measurements or storage, keeping decoration separate from rehabilitation rules.
- Physio-only test clients are generated in `src/data/physioTestClients.ts` (ids `test-*`) and hidden from the client role picker, so client demos stay Aino/Mikko only.
- Physio prioritisation (high/medium/low, colours and reasons only, no points) is pure rules in `src/features/physio/priorityLogic.ts`, incl. negation-aware Finnish symptom-message detection; observations before the physio's last reply, program edit or "Merkitse käsitellyksi" (`attentionHandledAt`) no longer count. Client page: fixed Pikakatsaus with "Merkitse käsitellyksi" under the header, then tabs Harjoitteet/Viestit/Alkukartoitus (no notes); priority reasons carry measurements and timestamps. Conversations live in the client page's Viestit tab; `/fysioterapeutti/viestit` only redirects.
