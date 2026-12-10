-- Remove anonymous access to personal data. Server actions use the service role after validation/authentication.
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public inserts" ON public.subscriptions;
DROP POLICY IF EXISTS "Allow public select" ON public.subscriptions;

ALTER TABLE public.astrology_submissions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public inserts" ON public.astrology_submissions;
DROP POLICY IF EXISTS "Allow public select" ON public.astrology_submissions;

ALTER TABLE public.hayagriva_registrations ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow public Hayagriva inserts" ON public.hayagriva_registrations;
DROP POLICY IF EXISTS "Allow public Hayagriva select" ON public.hayagriva_registrations;
