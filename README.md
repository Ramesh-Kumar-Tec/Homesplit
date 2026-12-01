# HomeSplit

A mobile-first household expense app built with Next.js App Router, JavaScript JSX, Tailwind CSS, shadcn/ui-compatible components, and Supabase.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Supabase setup

The project URL and publishable key are in `.env.local`. Do not put a Supabase secret/service-role key in browser code or a `NEXT_PUBLIC_` variable.

The base schema is in `supabase/migrations/20261201000000_homesplit_schema.sql`. After that schema has been run, apply `supabase/migrations/20261201000002_web_household_join.sql` in the Supabase SQL Editor. This adds website-based household creation and join codes; no dashboard invitation is needed.

Members create an account on the HomeSplit webpage. The first person creates a household and shares its code from the People page. The other members choose **Join a home** and enter the code. Their membership records are created automatically.

The dashboard now reads real household data and shows empty states until expenses or recurring bills are added. It does not preload sample members or amounts.
