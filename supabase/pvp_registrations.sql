-- ============================================================================
-- Animalia: Wild Heroes — Online PvP Defense Squad Registry (1-Table Schema)
-- ============================================================================
-- วิธีติดตั้ง (ใช้เวลา ~2 นาที):
-- 1. สร้างโปรเจกต์ฟรีที่ https://supabase.com
-- 2. เปิดเมนู SQL Editor -> New Query -> วางโค้ดทั้งหมดนี้แล้วกด Run
-- 3. คัดลอก Project URL และ anon public key ไปใส่ใน Vercel Environment Variables:
--      VITE_SUPABASE_URL=https://xxxx.supabase.co
--      VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
-- ============================================================================

create table if not exists public.pvp_registrations (
  player_id text primary key check (char_length(player_id) between 8 and 64),
  edit_token text not null check (char_length(edit_token) between 12 and 96),
  player_name text not null check (char_length(trim(player_name)) between 2 and 28),
  title text not null default 'ผู้อัญเชิญแห่งพนาลัย' check (char_length(title) <= 40),
  trophies integer not null default 1000 check (trophies between 1000 and 99999),
  estimated_bp integer not null default 1000 check (estimated_bp between 100 and 5000000),
  squad_json jsonb not null check (
    jsonb_typeof(squad_json) = 'object'
    and jsonb_typeof(squad_json -> 'heroIds') = 'array'
    and jsonb_array_length(squad_json -> 'heroIds') = 3
  ),
  defense_wins integer not null default 0 check (defense_wins >= 0),
  defense_losses integer not null default 0 check (defense_losses >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_pvp_reg_bp on public.pvp_registrations (estimated_bp);
create index if not exists idx_pvp_reg_trophies on public.pvp_registrations (trophies desc, estimated_bp desc);
create index if not exists idx_pvp_reg_updated on public.pvp_registrations (updated_at desc);

-- ปิดการเข้าถึงตารางหลักโดยตรงเพื่อไม่ให้ใครอ่าน edit_token ของคนอื่นได้
alter table public.pvp_registrations enable row level security;

-- สร้าง View สาธารณะ (ซ่อน edit_token) สำหรับการสุ่มคู่แข่งและดูอันดับ Leaderboard
create or replace view public.pvp_registrations_public as
select
  player_id,
  player_name,
  title,
  trophies,
  estimated_bp,
  squad_json,
  defense_wins,
  defense_losses,
  updated_at
from public.pvp_registrations;

grant select on public.pvp_registrations_public to anon, authenticated;

-- 1) RPC ลงทะเบียนหรืออัปเดตทีมตั้งรับ 3v3 (ตรวจ edit_token กันคนอื่นมาเขียนทับ)
create or replace function public.upsert_pvp_registration(
  p_player_id text,
  p_edit_token text,
  p_player_name text,
  p_title text,
  p_trophies integer,
  p_estimated_bp integer,
  p_squad_json jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_existing_token text;
  v_clean_name text := left(trim(coalesce(p_player_name, '')), 28);
  v_clean_title text := left(trim(coalesce(p_title, 'ผู้อัญเชิญแห่งพนาลัย')), 40);
  v_trophies integer := greatest(1000, least(99999, coalesce(p_trophies, 1000)));
  v_bp integer := greatest(100, least(5000000, coalesce(p_estimated_bp, 1000)));
begin
  if char_length(v_clean_name) < 2 then
    raise exception 'ชื่อผู้อัญเชิญต้องยาวอย่างน้อย 2 ตัวอักษร';
  end if;

  if jsonb_typeof(p_squad_json -> 'heroIds') <> 'array' or jsonb_array_length(p_squad_json -> 'heroIds') <> 3 then
    raise exception 'ข้อมูลทีมต้องมีสัตว์เลี้ยงครบ 3 ตัว';
  end if;

  select edit_token into v_existing_token
  from public.pvp_registrations
  where player_id = p_player_id;

  if v_existing_token is not null and v_existing_token <> p_edit_token then
    raise exception 'ไม่ตรงกับรหัสสิทธิ์เจ้าของทีม';
  end if;

  insert into public.pvp_registrations (
    player_id, edit_token, player_name, title, trophies, estimated_bp, squad_json, updated_at
  ) values (
    p_player_id, p_edit_token, v_clean_name, v_clean_title, v_trophies, v_bp, p_squad_json, now()
  )
  on conflict (player_id) do update set
    player_name = excluded.player_name,
    title = excluded.title,
    trophies = excluded.trophies,
    estimated_bp = excluded.estimated_bp,
    squad_json = excluded.squad_json,
    updated_at = now();

  return jsonb_build_object('ok', true, 'updated_at', now());
end;
$$;

grant execute on function public.upsert_pvp_registration(text, text, text, text, integer, integer, jsonb) to anon, authenticated;

-- 2) RPC รายงานผลการประลองให้ทีมตั้งรับ (เพิ่มสถิติชนะ/แพ้ป้องกัน)
create or replace function public.report_pvp_defense_result(
  p_target_player_id text,
  p_challenger_won boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.pvp_registrations
  set
    defense_wins = defense_wins + case when p_challenger_won then 0 else 1 end,
    defense_losses = defense_losses + case when p_challenger_won then 1 else 0 end
  where player_id = p_target_player_id;
end;
$$;

grant execute on function public.report_pvp_defense_result(text, boolean) to anon, authenticated;

