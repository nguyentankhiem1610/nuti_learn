-- Nuti: bảng dữ liệu và quyền truy cập dùng chung cho web và Android.
-- Người học chỉ đọc nội dung đã xuất bản và dữ liệu của chính mình.
-- Biên tập viên và quản trị viên sửa nội dung. Chỉ quản trị viên phân quyền.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- Tài khoản ------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  email text not null default '',
  role text not null default 'learner' check (role in ('learner', 'editor', 'admin')),
  status text not null default 'active' check (status in ('active', 'suspended')),
  level text not null default 'A1' check (level in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  created_at timestamptz not null default now()
);

-- Vai trò không bao giờ lấy từ metadata vì người dùng tự sửa được metadata.
create function private.sync_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name, email)
  values (new.id, left(coalesce(nullif(new.raw_user_meta_data ->> 'name', ''), split_part(coalesce(new.email, ''), '@', 1)), 80), coalesce(new.email, ''))
  on conflict (id) do update set name = excluded.name, email = excluded.email;
  return new;
end $$;
revoke all on function private.sync_profile() from public;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.sync_profile();
create trigger on_auth_user_updated after update of email, raw_user_meta_data on auth.users
  for each row execute function private.sync_profile();

-- security definer để đọc profiles mà không gọi lại chính sách của profiles.
create function private.has_role(allowed text[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and status = 'active' and role = any (allowed)
  )
$$;
revoke all on function private.has_role(text[]) from public;
grant execute on function private.has_role(text[]) to authenticated;

create function private.is_active() returns boolean
language sql stable set search_path = '' as $$ select private.has_role(array['learner', 'editor', 'admin']) $$;
create function private.is_staff() returns boolean
language sql stable set search_path = '' as $$ select private.has_role(array['editor', 'admin']) $$;
create function private.is_admin() returns boolean
language sql stable set search_path = '' as $$ select private.has_role(array['admin']) $$;
revoke all on function private.is_active(), private.is_staff(), private.is_admin() from public;
grant execute on function private.is_active(), private.is_staff(), private.is_admin() to authenticated;

create function private.protect_own_role() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.id = (select auth.uid()) and (new.role <> old.role or new.status <> old.status) then
    raise exception 'Bạn không thể tự đổi quyền hoặc trạng thái của chính mình.';
  end if;
  return new;
end $$;
create trigger protect_own_role before update of role, status on public.profiles
  for each row execute function private.protect_own_role();

-- Nội dung -------------------------------------------------------------------

create table public.words (
  id text primary key,
  word text not null,
  ipa text not null default '',
  pos text not null default '',
  level text not null default '',
  topic text not null default '',
  meanings text[] not null default '{}',
  definition text not null default '',
  example text not null default '',
  example_vi text not null default '',
  synonyms text[] not null default '{}',
  antonyms text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.word_sets (
  id text primary key,
  title text not null,
  description text not null default '',
  level text not null default '',
  words text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.courses (
  id text primary key,
  title text not null,
  description text not null default '',
  category text not null default '',
  level text not null default '',
  cover text not null default '',
  learners integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.chapters (
  id text primary key,
  course_id text not null references public.courses (id) on delete cascade,
  title text not null,
  position integer not null default 1,
  created_at timestamptz not null default now()
);
create index on public.chapters (course_id);

create table public.exercises (
  id text primary key,
  title text not null,
  description text not null default '',
  skill text not null default '',
  level text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.lessons (
  id text primary key,
  course_id text not null references public.courses (id) on delete cascade,
  chapter_id text not null references public.chapters (id) on delete cascade,
  position integer not null default 1,
  title text not null,
  minutes integer not null default 10,
  summary text not null default '',
  phrases jsonb not null default '[]',
  tip text not null default '',
  exercise_id text not null default '', -- chuỗi rỗng: bài học không kèm bài tập
  created_at timestamptz not null default now()
);
create index on public.lessons (course_id);
create index on public.lessons (chapter_id);

create table public.questions (
  id text primary key,
  exercise_id text not null references public.exercises (id) on delete cascade,
  type text not null check (type in ('multiple_choice', 'fill_blank', 'matching', 'ordering', 'listening', 'translation')),
  prompt text not null,
  text text not null default '',
  answer text not null default '',
  options text[] not null default '{}',
  pairs jsonb not null default '[]',
  explanation text not null default '',
  position integer not null default 1,
  created_at timestamptz not null default now()
);
create index on public.questions (exercise_id);

-- Dữ liệu của từng người học ---------------------------------------------------

create table public.folders (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null,
  name text not null,
  color text not null default 'primary',
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table public.vocabulary (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null,
  word_id text,
  word text not null,
  ipa text not null default '',
  pos text not null default '',
  meaning text not null,
  example text not null default '',
  example_vi text not null default '',
  folder_id text not null default '', -- chuỗi rỗng: chưa xếp thư mục
  note text not null default '',
  "interval" integer not null default 0,
  ease double precision not null default 2.5,
  reps integer not null default 0,
  lapses integer not null default 0,
  due timestamptz not null default now(),
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table public.activities (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null,
  type text not null,
  title text not null,
  minutes integer not null default 0,
  count integer not null default 0,
  xp integer not null default 0,
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table public.lesson_progress (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null,
  lesson_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table public.translations (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null,
  "from" text not null,
  "to" text not null,
  source text not null,
  result text not null,
  saved boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table public.exercise_results (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null,
  exercise_id text not null,
  correct integer not null,
  total integer not null,
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table public.notifications (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null,
  title text not null,
  body text not null default '',
  "to" text not null default '',
  read boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table public.settings (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id text not null default 'settings',
  phone text not null default '',
  level text not null default 'A1',
  bio text not null default '',
  daily_minutes integer not null default 20,
  daily_words integer not null default 10,
  target_level text not null default 'B1',
  remind_daily boolean not null default false,
  remind_time text not null default '20:00',
  notify_review boolean not null default true,
  notify_course boolean not null default true,
  notify_email boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- Quyền truy cập ---------------------------------------------------------------

alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (role, status, level) on public.profiles to authenticated;
-- Tài khoản bị khóa vẫn đọc được dòng của mình để ứng dụng báo đúng lý do.
create policy "Đọc hồ sơ của mình hoặc quản trị" on public.profiles
  for select to authenticated using (id = (select auth.uid()) or (select private.is_admin()));
create policy "Quản trị viên phân quyền" on public.profiles
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

do $$
declare
  name text;
begin
  foreach name in array array['words', 'word_sets', 'courses', 'chapters', 'lessons', 'exercises', 'questions'] loop
    execute format('alter table public.%I enable row level security', name);
    execute format('revoke all on public.%I from anon, authenticated', name);
    execute format('grant select, insert, update, delete on public.%I to authenticated', name);
    execute format('create policy "Ban nội dung toàn quyền" on public.%I for all to authenticated using ((select private.is_staff())) with check ((select private.is_staff()))', name);
  end loop;

  foreach name in array array['words', 'word_sets', 'courses', 'exercises'] loop
    execute format('create policy "Người học đọc nội dung đã xuất bản" on public.%I for select to authenticated using (status = ''published'' and (select private.is_active()))', name);
  end loop;

  foreach name in array array['folders', 'vocabulary', 'activities', 'lesson_progress', 'translations', 'exercise_results', 'notifications', 'settings'] loop
    execute format('alter table public.%I enable row level security', name);
    execute format('revoke all on public.%I from anon, authenticated', name);
    execute format('grant select, insert, update, delete on public.%I to authenticated', name);
    execute format('create policy "Chỉ chủ sở hữu" on public.%I for all to authenticated using (user_id = (select auth.uid()) and (select private.is_active())) with check (user_id = (select auth.uid()) and (select private.is_active()))', name);
  end loop;
end $$;

-- Chương, bài học và câu hỏi theo trạng thái của khóa học hoặc bộ bài chứa chúng.
create policy "Người học đọc chương đã xuất bản" on public.chapters for select to authenticated
  using ((select private.is_active()) and exists (select 1 from public.courses where courses.id = course_id and courses.status = 'published'));
create policy "Người học đọc bài học đã xuất bản" on public.lessons for select to authenticated
  using ((select private.is_active()) and exists (select 1 from public.courses where courses.id = course_id and courses.status = 'published'));
create policy "Người học đọc câu hỏi đã xuất bản" on public.questions for select to authenticated
  using ((select private.is_active()) and exists (select 1 from public.exercises where exercises.id = exercise_id and exercises.status = 'published'));
