-- 1. todosテーブルに user_id カラムを追加（誰のタスクか判別するため）
alter table todos add column if not exists user_id uuid default auth.uid();

-- 2. セキュリティ（RLS）を有効化
alter table todos enable row level security;

-- 3. 「自分のデータだけ」を操作できるポリシーを作成
create policy "Users can only access their own todos"
  on todos for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);