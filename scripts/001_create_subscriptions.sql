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

-- Policy to allow anyone to insert (public form)
CREATE POLICY "Allow public inserts" ON public.subscriptions
  FOR INSERT
  WITH CHECK (true);

-- Policy to allow reading subscriptions
CREATE POLICY "Allow public select" ON public.subscriptions
  FOR SELECT
  USING (true);
