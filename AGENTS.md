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

## Project rules
- Roles live in public.user_roles checked via has_role(); students resolve via current_student_id(). Why: RLS without recursion.
- Students may only write via set_homework_done RPC and word_progress rows. Why: spec says students edit nothing else.
- Files go in private bucket `files` under `<student_id>/...` (grammar attachments under `grammar/`), opened by signed URL. Why: per-student isolation.
- Hub sections are shared components in src/components/hub reading HubProvider {studentId, editable}; student routes /app/*, teacher view /admin/alunos/$id/*. Why: one UI, edit mode for the teacher.
- Business rules (streak, milestones, overdue, flashcard weighting) live in src/lib/hub-rules.ts with tests in src/test/hub-rules.test.ts.
- Student invites run in the inviteStudent server function (service role, admin-checked).
- The A2+→B1 roadmap content lives in src/lib/roadmap-a2-b1.ts (from the teacher's Google Doc); progress in roadmap_progress/roadmap_stage_status, written by both teacher and student only via set_roadmap_item/set_roadmap_stage RPCs. Why: shared control; item keys are stored, so never renumber them.
