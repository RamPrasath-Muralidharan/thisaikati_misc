-- Create subscriptions table for storing form submissions
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  address TEXT NOT NULL,
  mobile TEXT NOT NULL,
  subscription_month TEXT NOT NULL,
  amount DECIMAL(10,2) DEFAULT 200.00,
  payment_status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- Public database access is closed. Validated server actions use the service role.
DROP POLICY IF EXISTS "Allow public inserts" ON public.subscriptions;
DROP POLICY IF EXISTS "Allow public select" ON public.subscriptions;
