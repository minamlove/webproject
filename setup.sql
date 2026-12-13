create table graves(
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  author text, title text not null, category text not null, description text,
  epitaph text, image text, burial_date date, created_at timestamptz default now());
create table comments(
  id bigint generated always as identity primary key,
  grave_id bigint not null references graves(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  author text, content text not null, created_at timestamptz default now());
alter table graves enable row level security;
alter table comments enable row level security;
create policy "read graves" on graves for select using (true);
create policy "add graves" on graves for insert to authenticated with check (user_id = auth.uid());
create policy "delete own graves" on graves for delete to authenticated using (user_id = auth.uid());
create policy "read comments" on comments for select using (true);
create policy "add comments" on comments for insert to authenticated with check (user_id = auth.uid());
