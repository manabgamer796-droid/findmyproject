CREATE TABLE public.profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE DEFAULT auth.uid(),
  display_name text,
  currency text NOT NULL DEFAULT 'USD',
  country text NOT NULL DEFAULT 'US',
  language text NOT NULL DEFAULT 'en',
  notify_price boolean NOT NULL DEFAULT true,
  notify_opportunity boolean NOT NULL DEFAULT true,
  notify_saved_search boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.saved_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  kind text NOT NULL CHECK (kind IN ('product', 'opportunity')),
  item_id text NOT NULL,
  list_name text NOT NULL DEFAULT 'General',
  target_price numeric CHECK (target_price IS NULL OR target_price >= 0),
  alert_enabled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, kind, item_id)
);

CREATE TABLE public.alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  kind text NOT NULL CHECK (kind IN ('price', 'opportunity', 'saved_search')),
  label text NOT NULL,
  item_id text,
  threshold numeric CHECK (threshold IS NULL OR threshold >= 0),
  query text,
  enabled boolean NOT NULL DEFAULT true,
  last_triggered_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX alerts_user_created_idx ON public.alerts (user_id, created_at DESC);

CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  kind text NOT NULL DEFAULT 'system' CHECK (kind IN ('price', 'opportunity', 'saved_search', 'system')),
  title text NOT NULL,
  body text NOT NULL DEFAULT '',
  link text,
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX notifications_user_created_idx ON public.notifications (user_id, created_at DESC);

CREATE TABLE public.cost_calculations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL,
  currency text NOT NULL DEFAULT 'USD',
  inputs jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX cost_calculations_user_created_idx ON public.cost_calculations (user_id, created_at DESC);

CREATE TABLE public.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  title text NOT NULL,
  subject_kind text NOT NULL CHECK (subject_kind IN ('product', 'opportunity')),
  subject_id text NOT NULL,
  sections text[] NOT NULL DEFAULT '{}',
  ai_summary text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX reports_user_created_idx ON public.reports (user_id, created_at DESC);

CREATE TABLE public.recent_searches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  query text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX recent_searches_user_created_idx ON public.recent_searches (user_id, created_at DESC);

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['profiles','saved_items','alerts','notifications','cost_calculations','reports','recent_searches']
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON public.%I FROM anon', t);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
    EXECUTE format('CREATE POLICY "Owners can read" ON public.%I FOR SELECT TO authenticated USING ((select auth.uid()) = user_id)', t);
    EXECUTE format('CREATE POLICY "Owners can insert" ON public.%I FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id)', t);
    EXECUTE format('CREATE POLICY "Owners can update" ON public.%I FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id)', t);
    EXECUTE format('CREATE POLICY "Owners can delete" ON public.%I FOR DELETE TO authenticated USING ((select auth.uid()) = user_id)', t);
  END LOOP;
END $$;