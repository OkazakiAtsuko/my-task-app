-- todosテーブルの作成
create table todos (
  id bigint primary key generated always as identity,
  text text not null,
  is_completed boolean default false,
  created_at timestamp with time zone default now(),
  user_id uuid default auth.uid() -- 将来のログイン機能用
);

-- セキュリティ設定（Row Level Security）
alter table todos enable row level security;

-- 誰でも見れるようにするポリシー（開発用）
create policy "誰でもタスクを参照・作成できる" on todos
  for all using (true) with check (true);