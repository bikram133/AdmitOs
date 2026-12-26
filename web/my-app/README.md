# AdmitUS

AdmitUS is a college application workspace built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase.

## Local setup

1. Copy `.env.example` to `.env.local`. The supplied Supabase project URL and publishable key are already included.
2. Install dependencies and start the app:

   ```bash
   npm install
   npm run dev
   ```

3. Apply all SQL files in `supabase/migrations` in filename order. With the CLI, initialize/link the project and run `supabase db push`; alternatively, run each migration in the Supabase SQL Editor in filename order.
4. In Supabase Authentication URL Configuration, set the local site URL to `http://localhost:3000` and allow `http://localhost:3000/auth/callback`. Add your production callback URL before deployment.

The migrations create the application tables, RLS policies, the `student-documents` private bucket, the auth profile trigger, and private essay drafts. Only authorized users with `app_metadata.role = "admin"` can manage public university and scholarship records. Do not assign admin roles from client-side user metadata.

The Phase 1 student profile builder migration adds academic/test-score fields and private extracurricular, award, and research records. Existing project records are extended with a GitHub URL and project date; the new profile records are protected by user-scoped RLS.

`20261226123853_phase23_discovery_comparison_and_eligibility.sql` adds university discovery and comparison fields, private saved comparisons, and structured scholarship criteria. Scholarship profile-fit checks use only structured criteria and saved profile data; imported free-text eligibility is not treated as verified. Leave criteria unfilled until they are confirmed with the official provider.

The application tracker uses `20261225210000_application_checklist_and_essays.sql` for essay/SAT/recommendation checkboxes and to attach saved essay drafts to applications. Apply this migration before opening the Applications page; attached drafts remain in the essay workspace and are not copied over application notes.

To load `../../data/scholarships.json`, add your Supabase service-role key to `.env.local` as `SUPABASE_SERVICE_ROLE_KEY` (never commit it). From `web/my-app`, review the import with `npm run import:scholarships -- --dry-run`, then run `npm run import:scholarships`. The script deduplicates by source identity, keeps source status/date/link as provenance, and does not mark imported records verified or treat aggregator links as official URLs. This is a snapshot; confirm details and deadlines with the source before applying.

Alternatively, after applying the scholarship provenance migration, run `supabase/seeds/scholarships.sql` in the Supabase SQL Editor. The seed uses an idempotent upsert and preserves existing official URLs and verification values.

To load the QS 2027 university and admissions starter data, apply all migrations first, set `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`, then run `npm run import:universities -- --dry-run` followed by `npm run import:universities`. The importer validates the CSV, updates matching universities, and inserts missing records. The supplied deadline data is not universal; its verification status and source notes are shown with each university.

Alternatively, paste `supabase/seeds/universities.sql` into the Supabase SQL Editor. It adds any missing admissions columns and loads the 100 CSV records, updating matches by university name and country.

To load the QS 2026 dataset with acceptance rates and application links, paste `supabase/seeds/universities_qs_2026.sql` into the SQL Editor. It adds the required columns and inserts records that do not already exist by name and country. Acceptance rates are stored exactly as provided, including `N/A` and asterisk qualifiers.

The Chance Me workspace compares universities using the acceptance-rate heuristic. Apply `20261225200000_acceptance_rate_provenance.sql` to add optional acceptance-rate source and verification-date fields. Profile inputs entered in Chance Me are temporary and are not saved to `student_profiles`.

The Supabase clients are separated by runtime:

- `lib/supabase/client.ts` creates the browser client.
- `lib/supabase/server.ts` creates a request-scoped server client.
- `proxy.ts` refreshes auth cookies for protected routes.

The assistant provides a chat-layout preview with local draft prompts, but message sending and responses remain disabled until an AI provider is configured. No prompts are sent and no answers are generated.

## Validation

```bash
npm run check
```

## Production deployment

### Supabase

1. Apply every SQL migration in `supabase/migrations` in filename order.
2. Configure Supabase Authentication:
   - Set the site URL to the deployed app URL.
   - Allow `${APP_URL}/auth/callback` as a redirect URL.
   - Restrict CORS and auth settings to the deployment origin.
3. Confirm RLS policies are enabled and the `student-documents` storage bucket remains private.

### Environment variables

Set these in the deployment platform:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` or `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_APP_URL`
- `COLLEGEAI_API_KEY` only if CollegeAI autocomplete is enabled

`SUPABASE_SERVICE_ROLE_KEY` is for migration/import scripts only. Never expose it to Next.js client code or a `NEXT_PUBLIC_` variable.

### Container

The app supports a standalone Next.js container:

```bash
docker build -t admitos ./web/my-app
docker run --rm -p 3000:3000 \
  -e NEXT_PUBLIC_SUPABASE_URL="$NEXT_PUBLIC_SUPABASE_URL" \
  -e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="$NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY" \
  admitos
```

For production, set `NEXT_PUBLIC_APP_URL` to the public HTTPS origin and ensure the Supabase redirect allowlist matches it.
