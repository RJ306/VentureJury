-- Run this in your Supabase SQL Editor (https://app.supabase.com → SQL Editor)

create table if not exists public.reports (
  id uuid default gen_random_uuid() primary key,
  idea text not null,
  market_report text default '',
  financial_report text default '',
  strategy_report text default '',
  debate_report text default '',
  fact_check_report text default '',
  final_report text default '',
  viability_score float default 0,
  user_id text,
  created_at timestamptz default now()
);

-- Enable Row Level Security (optional but recommended)
alter table public.reports enable row level security;

-- Allow public read/write for now (tighten this later with auth)
create policy "Allow all" on public.reports for all using (true);

-- Index for faster user queries
create index if not exists reports_user_id_idx on public.reports(user_id);
create index if not exists reports_created_at_idx on public.reports(created_at desc);
