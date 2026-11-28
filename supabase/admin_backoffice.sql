-- ============================================================================
-- Animalia: Wild Heroes — Admin Back-Office, Player Tracking, Ban, Gifts & Announcements
-- Phase 1 Database Schema & Secure Server-Side RPCs (Supabase PostgreSQL)
-- ============================================================================
-- วิธีติดตั้ง (รันครั้งเดียวบนโปรเจกต์ Supabase เดิมที่มี player_cloud_saves.sql แล้ว):
-- 1. เปิด Supabase -> SQL Editor -> New Query -> วางโค้ดทั้งหมดนี้แล้วกด Run
-- 2. รหัสผ่านแอดมินเริ่มต้นฝั่งฐานข้อมูลคือ: animalia2026
--    (แนะนำให้เปลี่ยนทันทีผ่านหน้า Admin Console หรือรันคำสั่งด้านล่างใน SQL Editor):
--      update public.admin_config
--      set pin_hash = crypt('รหัสผ่านใหม่ของคุณ', gen_salt('bf', 10)), updated_at = now()
--      where id = 1;
-- 3. ทุกตารางเปิด RLS ปิดการอ่าน/เขียนโดยตรงจากภายนอก และบังคับผ่าน RPC ที่ตรวจสิทธิ์เท่านั้น
-- ============================================================================

create extension if not exists pgcrypto;

-- ============================================================================
-- 1) ระบบยืนยันตัวตนแอดมินฝั่งเซิร์ฟเวอร์ (Admin Config, Sessions, Audit Logs)
-- ============================================================================

create table if not exists public.admin_config (
  id smallint primary key default 1 check (id = 1),
  pin_hash text not null,
  updated_at timestamptz not null default now()
);

alter table public.admin_config enable row level security;

-- ตั้งรหัสผ่านเริ่มต้น 'animalia2026' เฉพาะกรณีที่ยังไม่มีข้อมูล (ไม่เขียนทับรหัสที่เปลี่ยนไปแล้ว)
insert into public.admin_config (id, pin_hash)
values (1, crypt('animalia2026', gen_salt('bf', 10)))
on conflict (id) do nothing;

create table if not exists public.admin_sessions (
  token text primary key,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  last_used_at timestamptz not null default now()
);

create index if not exists idx_admin_sessions_expires on public.admin_sessions (expires_at);
alter table public.admin_sessions enable row level security;

create table if not exists public.admin_audit_logs (
  id bigserial primary key,
  action text not null check (char_length(action) between 1 and 80),
  target_id text,
  detail_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_admin_audit_created on public.admin_audit_logs (created_at desc);
create index if not exists idx_admin_audit_target on public.admin_audit_logs (target_id);
alter table public.admin_audit_logs enable row level security;

-- ฟังก์ชันภายใน: ตรวจความถูกต้องของ Admin Session Token (ห้ามเปิด execute ให้ anon)
create or replace function public._assert_admin_session(p_token text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_clean text := trim(coalesce(p_token, ''));
begin
  if char_length(v_clean) < 16 then
    raise exception 'UNAUTHORIZED_ADMIN';
  end if;

  delete from public.admin_sessions where expires_at <= now();

  update public.admin_sessions
  set last_used_at = now()
  where token = v_clean and expires_at > now();

  if not found then
    raise exception 'UNAUTHORIZED_ADMIN';
  end if;
end;
$$;

revoke all on function public._assert_admin_session(text) from public, anon, authenticated;

-- ฟังก์ชันภายใน: บันทึก Audit Log
create or replace function public._write_admin_audit(
  p_action text,
  p_target_id text default null,
  p_detail jsonb default '{}'::jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.admin_audit_logs (action, target_id, detail_json)
  values (p_action, p_target_id, coalesce(p_detail, '{}'::jsonb));
end;
$$;

revoke all on function public._write_admin_audit(text, text, jsonb) from public, anon, authenticated;

-- RPC 1.1: ล็อกอินแอดมินด้วย PIN ฝั่งเซิร์ฟเวอร์
create or replace function public.admin_login(p_pin text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_hash text;
  v_token text := encode(gen_random_bytes(32), 'hex');
  v_expires timestamptz := now() + interval '12 hours';
begin
  select pin_hash into v_hash from public.admin_config where id = 1;
  if v_hash is null or v_hash <> crypt(coalesce(p_pin, ''), v_hash) then
    return jsonb_build_object('ok', false, 'error', 'รหัสผ่านแอดมินไม่ถูกต้อง');
  end if;

  delete from public.admin_sessions where expires_at <= now();

  insert into public.admin_sessions (token, expires_at)
  values (v_token, v_expires);

  perform public._write_admin_audit('admin_login', null, jsonb_build_object('expires_at', v_expires));

  return jsonb_build_object(
    'ok', true,
    'token', v_token,
    'expires_at', v_expires
  );
end;
$$;

grant execute on function public.admin_login(text) to anon, authenticated;

-- RPC 1.2: ตรวจสอบว่า Token แอดมินยังใช้งานได้หรือไม่
create or replace function public.admin_verify_session(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_exp timestamptz;
begin
  select expires_at into v_exp
  from public.admin_sessions
  where token = trim(coalesce(p_token, '')) and expires_at > now();

  if not found then
    return jsonb_build_object('ok', false, 'error', 'เซสชันแอดมินหมดอายุ กรุณาเข้าสู่ระบบใหม่');
  end if;

  update public.admin_sessions set last_used_at = now() where token = trim(p_token);
  return jsonb_build_object('ok', true, 'expires_at', v_exp);
end;
$$;

grant execute on function public.admin_verify_session(text) to anon, authenticated;

-- RPC 1.3: ออกจากระบบแอดมิน
create or replace function public.admin_logout(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.admin_sessions where token = trim(coalesce(p_token, ''));
  return jsonb_build_object('ok', true);
end;
$$;

grant execute on function public.admin_logout(text) to anon, authenticated;

-- RPC 1.4: เปลี่ยนรหัสผ่านแอดมินฝั่งฐานข้อมูลจากหน้า Admin Console
create or replace function public.admin_change_pin(
  p_token text,
  p_old_pin text,
  p_new_pin text
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_hash text;
  v_new text := trim(coalesce(p_new_pin, ''));
begin
  perform public._assert_admin_session(p_token);

  if char_length(v_new) < 6 then
    return jsonb_build_object('ok', false, 'error', 'รหัสผ่านแอดมินใหม่ต้องยาวอย่างน้อย 6 ตัวอักษร');
  end if;

  select pin_hash into v_hash from public.admin_config where id = 1;
  if v_hash is null or v_hash <> crypt(coalesce(p_old_pin, ''), v_hash) then
    return jsonb_build_object('ok', false, 'error', 'รหัสผ่านเดิมไม่ถูกต้อง');
  end if;

  update public.admin_config
  set pin_hash = crypt(v_new, gen_salt('bf', 10)), updated_at = now()
  where id = 1;

  delete from public.admin_sessions where token <> trim(p_token);
  perform public._write_admin_audit('admin_change_pin', null, '{}'::jsonb);

  return jsonb_build_object('ok', true);
exception
  when others then
    if sqlerrm = 'UNAUTHORIZED_ADMIN' then
      return jsonb_build_object('ok', false, 'code', 'UNAUTHORIZED_ADMIN', 'error', 'สิทธิ์แอดมินหมดอายุ กรุณาล็อกอินใหม่');
    end if;
    raise;
end;
$$;

grant execute on function public.admin_change_pin(text, text, text) to anon, authenticated;

-- ============================================================================
-- 2) ตารางผู้เล่น (Cloud Saves + Lightweight Guest Presence + ระบบแบน)
-- ============================================================================

-- สร้างตาราง player_cloud_saves อัตโนมัติหากยังไม่เคยรัน player_cloud_saves.sql มาก่อน
create table if not exists public.player_cloud_saves (
  account_id text primary key check (char_length(account_id) between 8 and 80),
  email text not null unique check (char_length(trim(email)) between 5 and 120),
  password_hash text not null,
  session_token text not null,
  display_name text not null default 'ผู้อัญเชิญ' check (char_length(trim(display_name)) between 1 and 32),
  player_level integer not null default 1 check (player_level >= 1),
  save_version integer not null default 1 check (save_version >= 1),
  save_json jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_cloud_saves_email on public.player_cloud_saves (lower(email));
create index if not exists idx_cloud_saves_updated on public.player_cloud_saves (updated_at desc);
alter table public.player_cloud_saves enable row level security;

alter table public.player_cloud_saves
  add column if not exists is_banned boolean not null default false,
  add column if not exists ban_reason text,
  add column if not exists banned_until timestamptz,
  add column if not exists banned_at timestamptz,
  add column if not exists last_seen_at timestamptz;

-- RPC สมัครสมาชิก / ผูกบัญชีอีเมล (รองรับกรณีรันไฟล์นี้ไฟล์เดียวโดยไม่ต้องรัน player_cloud_saves.sql แยก)
create or replace function public.cloud_register_account(
  p_account_id text,
  p_email text,
  p_password text,
  p_display_name text,
  p_save_json jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_name text := left(trim(coalesce(p_display_name, '')), 32);
  v_acc_id text := trim(coalesce(p_account_id, ''));
  v_token text := encode(gen_random_bytes(24), 'hex');
  v_lv integer := greatest(1, coalesce((p_save_json ->> 'playerLevel')::integer, 1));
begin
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$' then
    return jsonb_build_object('ok', false, 'error', 'รูปแบบอีเมลไม่ถูกต้อง');
  end if;

  if char_length(coalesce(p_password, '')) < 4 then
    return jsonb_build_object('ok', false, 'error', 'รหัสผ่านต้องมีความยาวอย่างน้อย 4 ตัวอักษร');
  end if;

  if char_length(v_acc_id) < 8 then
    v_acc_id := 'acc_' || encode(gen_random_bytes(8), 'hex');
  end if;

  if char_length(v_name) < 1 then
    v_name := split_part(v_email, '@', 1);
  end if;

  if exists (select 1 from public.player_cloud_saves where lower(email) = v_email) then
    return jsonb_build_object('ok', false, 'error', 'อีเมลนี้ถูกลงทะเบียนบนระบบคลาวด์แล้ว กรุณาใช้เมนูเข้าสู่ระบบ');
  end if;

  if exists (select 1 from public.player_cloud_saves where account_id = v_acc_id) then
    v_acc_id := 'acc_' || encode(gen_random_bytes(8), 'hex');
  end if;

  insert into public.player_cloud_saves (
    account_id, email, password_hash, session_token, display_name, player_level, save_version, save_json, updated_at, last_seen_at
  ) values (
    v_acc_id,
    v_email,
    crypt(p_password, gen_salt('bf', 8)),
    v_token,
    v_name,
    v_lv,
    1,
    coalesce(p_save_json, '{}'::jsonb),
    now(),
    now()
  );

  return jsonb_build_object(
    'ok', true,
    'account_id', v_acc_id,
    'email', v_email,
    'display_name', v_name,
    'session_token', v_token,
    'save_version', 1,
    'updated_at', now()
  );
end;
$$;

grant execute on function public.cloud_register_account(text, text, text, text, jsonb) to anon, authenticated;

create index if not exists idx_cloud_saves_banned on public.player_cloud_saves (is_banned) where is_banned = true;
create index if not exists idx_cloud_saves_last_seen on public.player_cloud_saves (last_seen_at desc);

-- ตารางติดตามผู้เล่นแบบเบา (เก็บทั้ง Guest ที่ทดลองเล่น และผู้เล่นผูกอีเมล)
create table if not exists public.player_presence (
  account_id text primary key check (char_length(account_id) between 6 and 80),
  account_type text not null default 'guest' check (account_type in ('guest', 'email')),
  display_name text not null default 'ผู้อัญเชิญ' check (char_length(trim(display_name)) between 1 and 40),
  email text,
  player_level integer not null default 1 check (player_level >= 1),
  cleared_stages_count integer not null default 0 check (cleared_stages_count >= 0),
  owned_heroes_count integer not null default 0 check (owned_heroes_count >= 0),
  gold integer not null default 0 check (gold >= 0),
  crystals integer not null default 0 check (crystals >= 0),
  is_banned boolean not null default false,
  ban_reason text,
  banned_until timestamptz,
  banned_at timestamptz,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create index if not exists idx_presence_last_seen on public.player_presence (last_seen_at desc);
create index if not exists idx_presence_type on public.player_presence (account_type);
create index if not exists idx_presence_banned on public.player_presence (is_banned) where is_banned = true;
alter table public.player_presence enable row level security;

-- ซิงก์ผู้เล่นคลาวด์เดิมที่มีอยู่แล้วเข้าสู่ตาราง player_presence
insert into public.player_presence (
  account_id, account_type, display_name, email, player_level,
  cleared_stages_count, owned_heroes_count, gold, crystals,
  is_banned, ban_reason, banned_until, banned_at, first_seen_at, last_seen_at
)
select
  c.account_id,
  'email',
  c.display_name,
  c.email,
  greatest(1, c.player_level),
  case
    when jsonb_typeof(c.save_json -> 'clearedStages') = 'object'
      then (select count(*)::integer from jsonb_object_keys(c.save_json -> 'clearedStages'))
    else 0
  end,
  case
    when jsonb_typeof(c.save_json -> 'ownedHeroes') = 'object'
      then (select count(*)::integer from jsonb_object_keys(c.save_json -> 'ownedHeroes'))
    else 0
  end,
  greatest(0, floor(coalesce((c.save_json -> 'inventory' ->> 'gold')::numeric, 0))::integer),
  greatest(0, floor(coalesce((c.save_json -> 'inventory' ->> 'crystals')::numeric, 0))::integer),
  c.is_banned,
  c.ban_reason,
  c.banned_until,
  c.banned_at,
  c.created_at,
  coalesce(c.last_seen_at, c.updated_at)
from public.player_cloud_saves c
on conflict (account_id) do nothing;

-- ============================================================================
-- 3) ระบบของขวัญ / ชดเชยให้ผู้เล่น (Individual & Global Compensation Mail)
-- ============================================================================

create table if not exists public.player_gifts (
  id uuid primary key default gen_random_uuid(),
  target_account_id text, -- NULL = แจกผู้เล่นทุกคนทั้งเซิร์ฟเวอร์, ระบุ account_id = ส่งรายบุคคล
  title text not null check (char_length(trim(title)) between 1 and 120),
  message text not null default '' check (char_length(message) <= 1000),
  rewards_json jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_player_gifts_target on public.player_gifts (target_account_id, created_at desc);
create index if not exists idx_player_gifts_active on public.player_gifts (is_active, created_at desc);
alter table public.player_gifts enable row level security;

create table if not exists public.player_gift_claims (
  gift_id uuid not null references public.player_gifts(id) on delete cascade,
  account_id text not null,
  claimed_at timestamptz not null default now(),
  primary key (gift_id, account_id)
);

create index if not exists idx_gift_claims_account on public.player_gift_claims (account_id);
alter table public.player_gift_claims enable row level security;

-- ============================================================================
-- 4) ระบบประกาศ & แบนเนอร์ Slideshow ในหน้าเกมเพลย์ (Game Announcements)
-- ============================================================================

create table if not exists public.game_announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 1 and 120),
  subtitle text not null default '' check (char_length(subtitle) <= 240),
  body text not null default '',
  category text not null default 'news' check (category in ('event', 'update', 'maintenance', 'news')),
  image_url text,
  image_link_url text, -- ลิงก์บนภาพเมื่อคลิกแบนเนอร์ (เช่น https://... หรือ URL กิจกรรม)
  banner_theme text not null default 'emerald' check (banner_theme in ('emerald', 'amber', 'crimson', 'royal', 'ocean', 'obsidian')),
  action_label text,
  action_tab text,
  priority integer not null default 100,
  is_active boolean not null default true,
  show_in_slideshow boolean not null default true,
  show_popup_on_login boolean not null default false,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_announcements_active_priority
  on public.game_announcements (is_active, priority desc, created_at desc);
alter table public.game_announcements enable row level security;

-- ============================================================================
-- 5) Public / Player RPCs (Presence Heartbeat, Ban Check, Gifts, Announcements)
-- ============================================================================

-- RPC 5.1: รายงานสถานะผู้เล่นแบบเบา (ใช้ได้ทั้ง Guest & Email) + เช็คแบน + นับของขวัญค้างรับ
create or replace function public.player_report_presence(
  p_account_id text,
  p_account_type text default 'guest',
  p_display_name text default 'ผู้อัญเชิญ',
  p_email text default null,
  p_player_level integer default 1,
  p_cleared_stages integer default 0,
  p_owned_heroes integer default 0,
  p_gold integer default 0,
  p_crystals integer default 0
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_acc text := left(trim(coalesce(p_account_id, '')), 80);
  v_type text := case when lower(coalesce(p_account_type, '')) = 'email' then 'email' else 'guest' end;
  v_name text := left(trim(coalesce(p_display_name, 'ผู้อัญเชิญ')), 40);
  v_email text := nullif(lower(trim(coalesce(p_email, ''))), '');
  v_pres public.player_presence%rowtype;
  v_cloud_banned boolean := false;
  v_cloud_reason text := null;
  v_cloud_until timestamptz := null;
  v_is_banned boolean := false;
  v_ban_reason text := null;
  v_banned_until timestamptz := null;
  v_pending_gifts integer := 0;
begin
  if char_length(v_acc) < 6 then
    return jsonb_build_object('ok', false, 'error', 'INVALID_ACCOUNT_ID');
  end if;
  if char_length(v_name) < 1 then
    v_name := 'ผู้อัญเชิญ';
  end if;

  insert into public.player_presence (
    account_id, account_type, display_name, email,
    player_level, cleared_stages_count, owned_heroes_count, gold, crystals,
    first_seen_at, last_seen_at
  ) values (
    v_acc, v_type, v_name, v_email,
    greatest(1, coalesce(p_player_level, 1)),
    greatest(0, coalesce(p_cleared_stages, 0)),
    greatest(0, coalesce(p_owned_heroes, 0)),
    greatest(0, coalesce(p_gold, 0)),
    greatest(0, coalesce(p_crystals, 0)),
    now(), now()
  )
  on conflict (account_id) do update set
    account_type = case when excluded.account_type = 'email' then 'email' else player_presence.account_type end,
    display_name = excluded.display_name,
    email = coalesce(excluded.email, player_presence.email),
    player_level = greatest(1, excluded.player_level),
    cleared_stages_count = greatest(0, excluded.cleared_stages_count),
    owned_heroes_count = greatest(0, excluded.owned_heroes_count),
    gold = greatest(0, excluded.gold),
    crystals = greatest(0, excluded.crystals),
    last_seen_at = now();

  select * into v_pres from public.player_presence where account_id = v_acc;

  if v_pres.is_banned and v_pres.banned_until is not null and v_pres.banned_until <= now() then
    update public.player_presence
    set is_banned = false, ban_reason = null, banned_until = null, banned_at = null
    where account_id = v_acc;
    v_pres.is_banned := false;
    v_pres.ban_reason := null;
    v_pres.banned_until := null;
  end if;

  select is_banned, ban_reason, banned_until
  into v_cloud_banned, v_cloud_reason, v_cloud_until
  from public.player_cloud_saves
  where account_id = v_acc;

  if found then
    if v_cloud_banned and v_cloud_until is not null and v_cloud_until <= now() then
      update public.player_cloud_saves
      set is_banned = false, ban_reason = null, banned_until = null, banned_at = null
      where account_id = v_acc;
      v_cloud_banned := false;
      v_cloud_reason := null;
      v_cloud_until := null;
    end if;

    update public.player_cloud_saves
    set last_seen_at = now()
    where account_id = v_acc;
  end if;

  v_is_banned := coalesce(v_pres.is_banned, false) or coalesce(v_cloud_banned, false);
  v_ban_reason := coalesce(v_cloud_reason, v_pres.ban_reason);
  v_banned_until := coalesce(v_cloud_until, v_pres.banned_until);

  select count(*) into v_pending_gifts
  from public.player_gifts g
  where g.is_active = true
    and (g.expires_at is null or g.expires_at > now())
    and (g.target_account_id is null or g.target_account_id = v_acc)
    and not exists (
      select 1 from public.player_gift_claims cl
      where cl.gift_id = g.id and cl.account_id = v_acc
    );

  return jsonb_build_object(
    'ok', true,
    'is_banned', v_is_banned,
    'ban_reason', v_ban_reason,
    'banned_until', v_banned_until,
    'unclaimed_gifts_count', v_pending_gifts
  );
end;
$$;

grant execute on function public.player_report_presence(text, text, text, text, integer, integer, integer, integer, integer) to anon, authenticated;

-- RPC 5.2: ดึงรายการของขวัญ/ชดเชยที่รอรับของผู้เล่น
create or replace function public.player_list_pending_gifts(p_account_id text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_acc text := left(trim(coalesce(p_account_id, '')), 80);
  v_items jsonb;
begin
  if char_length(v_acc) < 6 then
    return jsonb_build_object('ok', false, 'items', '[]'::jsonb);
  end if;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', g.id,
      'is_global', (g.target_account_id is null),
      'title', g.title,
      'message', g.message,
      'rewards_json', g.rewards_json,
      'expires_at', g.expires_at,
      'created_at', g.created_at
    ) order by g.created_at desc
  ), '[]'::jsonb)
  into v_items
  from public.player_gifts g
  where g.is_active = true
    and (g.expires_at is null or g.expires_at > now())
    and (g.target_account_id is null or g.target_account_id = v_acc)
    and not exists (
      select 1 from public.player_gift_claims cl
      where cl.gift_id = g.id and cl.account_id = v_acc
    );

  return jsonb_build_object('ok', true, 'items', v_items);
end;
$$;

grant execute on function public.player_list_pending_gifts(text) to anon, authenticated;

-- RPC 5.3: กดรับของขวัญ/ชดเชย (ป้องกันรับซ้ำระดับ Primary Key)
create or replace function public.player_claim_gift(
  p_account_id text,
  p_gift_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_acc text := left(trim(coalesce(p_account_id, '')), 80);
  v_gift public.player_gifts%rowtype;
begin
  if char_length(v_acc) < 6 or p_gift_id is null then
    return jsonb_build_object('ok', false, 'error', 'ข้อมูลไม่ถูกต้อง');
  end if;

  select * into v_gift
  from public.player_gifts
  where id = p_gift_id
    and is_active = true
    and (expires_at is null or expires_at > now())
    and (target_account_id is null or target_account_id = v_acc)
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'ไม่พบของขวัญนี้หรือหมดอายุแล้ว');
  end if;

  begin
    insert into public.player_gift_claims (gift_id, account_id)
    values (v_gift.id, v_acc);
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'code', 'ALREADY_CLAIMED', 'error', 'คุณได้รับของขวัญรายการนี้ไปแล้ว');
  end;

  return jsonb_build_object(
    'ok', true,
    'gift_id', v_gift.id,
    'title', v_gift.title,
    'rewards_json', v_gift.rewards_json
  );
end;
$$;

grant execute on function public.player_claim_gift(text, uuid) to anon, authenticated;

-- RPC 5.4: ดึงรายการประกาศที่เปิดใช้งานอยู่สำหรับหน้าเกมเพลย์ (Slideshow + Notice Board)
create or replace function public.get_active_announcements()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_items jsonb;
begin
  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', a.id,
      'title', a.title,
      'subtitle', a.subtitle,
      'body', a.body,
      'category', a.category,
      'image_url', a.image_url,
      'image_link_url', a.image_link_url,
      'banner_theme', a.banner_theme,
      'action_label', a.action_label,
      'action_tab', a.action_tab,
      'priority', a.priority,
      'show_in_slideshow', a.show_in_slideshow,
      'show_popup_on_login', a.show_popup_on_login,
      'starts_at', a.starts_at,
      'ends_at', a.ends_at,
      'created_at', a.created_at,
      'updated_at', a.updated_at
    ) order by a.priority desc, a.created_at desc
  ), '[]'::jsonb)
  into v_items
  from public.game_announcements a
  where a.is_active = true
    and (a.starts_at is null or a.starts_at <= now())
    and (a.ends_at is null or a.ends_at > now());

  return jsonb_build_object('ok', true, 'items', v_items);
end;
$$;

grant execute on function public.get_active_announcements() to anon, authenticated;

-- ============================================================================
-- 6) อัปเกรด Cloud Save RPCs & PvP Public View ให้บังคับใช้สถานะแบนจริง
-- ============================================================================

create or replace function public.cloud_login_account(
  p_email text,
  p_password text
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_row public.player_cloud_saves%rowtype;
  v_new_token text := encode(gen_random_bytes(24), 'hex');
begin
  select * into v_row
  from public.player_cloud_saves
  where lower(email) = v_email
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'ไม่พบบัญชีอีเมลนี้บนระบบคลาวด์ กรุณาลงทะเบียนก่อน');
  end if;

  if v_row.password_hash <> crypt(coalesce(p_password, ''), v_row.password_hash) then
    return jsonb_build_object('ok', false, 'error', 'รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง');
  end if;

  if v_row.is_banned then
    if v_row.banned_until is not null and v_row.banned_until <= now() then
      update public.player_cloud_saves
      set is_banned = false, ban_reason = null, banned_until = null, banned_at = null
      where account_id = v_row.account_id;
      update public.player_presence
      set is_banned = false, ban_reason = null, banned_until = null, banned_at = null
      where account_id = v_row.account_id;
    else
      return jsonb_build_object(
        'ok', false,
        'code', 'ACCOUNT_BANNED',
        'ban_reason', coalesce(v_row.ban_reason, 'บัญชีนี้ถูกระงับการใช้งานโดยผู้ดูแลระบบ'),
        'banned_until', v_row.banned_until,
        'error', 'บัญชีนี้ถูกระงับการใช้งาน: ' || coalesce(v_row.ban_reason, 'กรุณาติดต่อผู้ดูแลระบบ')
      );
    end if;
  end if;

  update public.player_cloud_saves
  set session_token = v_new_token, last_seen_at = now()
  where account_id = v_row.account_id;

  return jsonb_build_object(
    'ok', true,
    'account_id', v_row.account_id,
    'email', v_row.email,
    'display_name', v_row.display_name,
    'session_token', v_new_token,
    'save_version', v_row.save_version,
    'save_json', v_row.save_json,
    'updated_at', v_row.updated_at
  );
end;
$$;

grant execute on function public.cloud_login_account(text, text) to anon, authenticated;

create or replace function public.cloud_save_progress(
  p_account_id text,
  p_session_token text,
  p_display_name text,
  p_save_json jsonb,
  p_expected_min_version integer default 0
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.player_cloud_saves%rowtype;
  v_next_ver integer;
  v_lv integer := greatest(1, coalesce((p_save_json ->> 'playerLevel')::integer, 1));
  v_name text := left(trim(coalesce(p_display_name, '')), 32);
begin
  select * into v_row
  from public.player_cloud_saves
  where account_id = p_account_id
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'NOT_FOUND', 'error', 'ไม่พบบัญชีคลาวด์นี้');
  end if;

  if v_row.is_banned then
    if v_row.banned_until is not null and v_row.banned_until <= now() then
      update public.player_cloud_saves
      set is_banned = false, ban_reason = null, banned_until = null, banned_at = null
      where account_id = v_row.account_id;
    else
      return jsonb_build_object(
        'ok', false,
        'code', 'ACCOUNT_BANNED',
        'ban_reason', coalesce(v_row.ban_reason, 'บัญชีนี้ถูกระงับการใช้งานโดยผู้ดูแลระบบ'),
        'banned_until', v_row.banned_until,
        'error', 'บัญชีนี้ถูกระงับการใช้งาน'
      );
    end if;
  end if;

  if v_row.session_token <> coalesce(p_session_token, '') then
    return jsonb_build_object('ok', false, 'code', 'SESSION_EXPIRED', 'error', 'บัญชีนี้ถูกเข้าสู่ระบบจากเครื่องอื่น กรุณาเข้าสู่ระบบใหม่อีกครั้ง');
  end if;

  if coalesce(p_expected_min_version, 0) > 0 and v_row.save_version > p_expected_min_version then
    return jsonb_build_object(
      'ok', false,
      'code', 'VERSION_CONFLICT',
      'server_version', v_row.save_version,
      'error', 'พบเซฟเวอร์ชันใหม่กว่าบนคลาวด์ กรุณาดึงเซฟล่าสุดก่อน'
    );
  end if;

  v_next_ver := v_row.save_version + 1;

  update public.player_cloud_saves
  set
    display_name = case when char_length(v_name) > 0 then v_name else display_name end,
    player_level = v_lv,
    save_version = v_next_ver,
    save_json = coalesce(p_save_json, save_json),
    updated_at = now(),
    last_seen_at = now()
  where account_id = v_row.account_id;

  return jsonb_build_object(
    'ok', true,
    'save_version', v_next_ver,
    'updated_at', now()
  );
end;
$$;

grant execute on function public.cloud_save_progress(text, text, text, jsonb, integer) to anon, authenticated;

create or replace function public.cloud_load_progress(
  p_account_id text,
  p_session_token text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.player_cloud_saves%rowtype;
begin
  select * into v_row
  from public.player_cloud_saves
  where account_id = p_account_id
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'code', 'NOT_FOUND', 'error', 'ไม่พบบัญชีคลาวด์นี้');
  end if;

  if v_row.is_banned then
    if v_row.banned_until is not null and v_row.banned_until <= now() then
      update public.player_cloud_saves
      set is_banned = false, ban_reason = null, banned_until = null, banned_at = null
      where account_id = v_row.account_id;
    else
      return jsonb_build_object(
        'ok', false,
        'code', 'ACCOUNT_BANNED',
        'ban_reason', coalesce(v_row.ban_reason, 'บัญชีนี้ถูกระงับการใช้งานโดยผู้ดูแลระบบ'),
        'banned_until', v_row.banned_until,
        'error', 'บัญชีนี้ถูกระงับการใช้งาน'
      );
    end if;
  end if;

  if v_row.session_token <> coalesce(p_session_token, '') then
    return jsonb_build_object('ok', false, 'code', 'SESSION_EXPIRED', 'error', 'เซสชันหมดอายุ (มีการเข้าสู่ระบบจากเครื่องอื่น) กรุณาเข้าสู่ระบบใหม่');
  end if;

  update public.player_cloud_saves set last_seen_at = now() where account_id = v_row.account_id;

  return jsonb_build_object(
    'ok', true,
    'account_id', v_row.account_id,
    'email', v_row.email,
    'display_name', v_row.display_name,
    'save_version', v_row.save_version,
    'save_json', v_row.save_json,
    'updated_at', v_row.updated_at
  );
end;
$$;

grant execute on function public.cloud_load_progress(text, text) to anon, authenticated;

-- อัปเดต View PvP สาธารณะ (ถ้าติดตั้ง pvp_registrations แล้ว) เพื่อซ่อนผู้เล่นที่ถูกแบนจากกระดานอันดับ
do $$
begin
  if to_regclass('public.pvp_registrations') is not null then
    execute $view$
      create or replace view public.pvp_registrations_public as
      select
        r.player_id,
        r.player_name,
        r.title,
        r.trophies,
        r.estimated_bp,
        r.squad_json,
        r.defense_wins,
        r.defense_losses,
        r.updated_at
      from public.pvp_registrations r
      left join public.player_cloud_saves c on c.account_id = r.player_id
      left join public.player_presence p on p.account_id = r.player_id
      where coalesce(c.is_banned, false) = false
        and coalesce(p.is_banned, false) = false
    $view$;
    execute 'grant select on public.pvp_registrations_public to anon, authenticated';
  end if;
end $$;

-- ============================================================================
-- 7) Admin Back-Office RPCs (Dashboard, Players, Ban, Gifts, Announcements, Logs)
-- ============================================================================

-- RPC 7.1: สรุปตัวเลข KPI ภาพรวมสำหรับหน้า Admin Console
create or replace function public.admin_get_dashboard_stats(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total_players integer := 0;
  v_email_players integer := 0;
  v_guest_players integer := 0;
  v_active_24h integer := 0;
  v_new_7d integer := 0;
  v_banned_count integer := 0;
  v_active_announcements integer := 0;
  v_active_gifts integer := 0;
begin
  perform public._assert_admin_session(p_token);

  with merged as (
    select
      coalesce(c.account_id, p.account_id) as account_id,
      case when c.account_id is not null or p.account_type = 'email' then 'email' else 'guest' end as account_type,
      coalesce(c.is_banned, p.is_banned, false) as is_banned,
      coalesce(c.banned_until, p.banned_until) as banned_until,
      greatest(coalesce(c.last_seen_at, c.updated_at, to_timestamp(0)), coalesce(p.last_seen_at, to_timestamp(0))) as last_seen_at,
      least(coalesce(c.created_at, now()), coalesce(p.first_seen_at, now())) as created_at
    from public.player_cloud_saves c
    full outer join public.player_presence p on p.account_id = c.account_id
  )
  select
    count(*),
    count(*) filter (where account_type = 'email'),
    count(*) filter (where account_type = 'guest'),
    count(*) filter (where last_seen_at >= now() - interval '24 hours'),
    count(*) filter (where created_at >= now() - interval '7 days'),
    count(*) filter (where is_banned = true and (banned_until is null or banned_until > now()))
  into
    v_total_players,
    v_email_players,
    v_guest_players,
    v_active_24h,
    v_new_7d,
    v_banned_count
  from merged;

  select count(*) into v_active_announcements
  from public.game_announcements
  where is_active = true
    and (starts_at is null or starts_at <= now())
    and (ends_at is null or ends_at > now());

  select count(*) into v_active_gifts
  from public.player_gifts
  where is_active = true
    and (expires_at is null or expires_at > now());

  return jsonb_build_object(
    'ok', true,
    'total_players', v_total_players,
    'email_players', v_email_players,
    'guest_players', v_guest_players,
    'active_24h', v_active_24h,
    'new_7d', v_new_7d,
    'banned_count', v_banned_count,
    'active_announcements', v_active_announcements,
    'active_gifts', v_active_gifts
  );
exception
  when others then
    if sqlerrm = 'UNAUTHORIZED_ADMIN' then
      return jsonb_build_object('ok', false, 'code', 'UNAUTHORIZED_ADMIN', 'error', 'สิทธิ์แอดมินหมดอายุ กรุณาล็อกอินใหม่');
    end if;
    raise;
end;
$$;

grant execute on function public.admin_get_dashboard_stats(text) to anon, authenticated;

-- RPC 7.2: ดึงรายชื่อผู้เล่นทั้งหมด (Email + Guest) พร้อมค้นหา/กรอง/แบ่งหน้า
create or replace function public.admin_list_players(
  p_token text,
  p_search text default '',
  p_filter text default 'all', -- 'all' | 'email' | 'guest' | 'active24h' | 'banned'
  p_limit integer default 30,
  p_offset integer default 0
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_q text := lower(trim(coalesce(p_search, '')));
  v_filter text := lower(trim(coalesce(p_filter, 'all')));
  v_limit integer := greatest(1, least(100, coalesce(p_limit, 30)));
  v_offset integer := greatest(0, coalesce(p_offset, 0));
  v_total integer := 0;
  v_items jsonb;
begin
  perform public._assert_admin_session(p_token);

  with merged as (
    select
      coalesce(c.account_id, p.account_id) as account_id,
      case when c.account_id is not null or p.account_type = 'email' then 'email' else 'guest' end as account_type,
      (c.account_id is not null) as has_cloud_save,
      coalesce(c.display_name, p.display_name, 'ผู้อัญเชิญ') as display_name,
      coalesce(c.email, p.email) as email,
      greatest(coalesce(c.player_level, 1), coalesce(p.player_level, 1)) as player_level,
      coalesce(c.save_version, 0) as save_version,
      coalesce(
        p.cleared_stages_count,
        case when jsonb_typeof(c.save_json -> 'clearedStages') = 'object'
          then (select count(*)::integer from jsonb_object_keys(c.save_json -> 'clearedStages'))
          else 0
        end,
        0
      ) as cleared_stages_count,
      coalesce(
        p.owned_heroes_count,
        case when jsonb_typeof(c.save_json -> 'ownedHeroes') = 'object'
          then (select count(*)::integer from jsonb_object_keys(c.save_json -> 'ownedHeroes'))
          else 0
        end,
        0
      ) as owned_heroes_count,
      coalesce(p.gold, floor(coalesce((c.save_json -> 'inventory' ->> 'gold')::numeric, 0))::integer, 0) as gold,
      coalesce(p.crystals, floor(coalesce((c.save_json -> 'inventory' ->> 'crystals')::numeric, 0))::integer, 0) as crystals,
      (
        (coalesce(c.is_banned, false) and (c.banned_until is null or c.banned_until > now()))
        or (coalesce(p.is_banned, false) and (p.banned_until is null or p.banned_until > now()))
      ) as is_banned,
      coalesce(c.ban_reason, p.ban_reason) as ban_reason,
      coalesce(c.banned_until, p.banned_until) as banned_until,
      greatest(coalesce(c.last_seen_at, c.updated_at, to_timestamp(0)), coalesce(p.last_seen_at, to_timestamp(0))) as last_seen_at,
      c.updated_at as cloud_updated_at,
      least(coalesce(c.created_at, now()), coalesce(p.first_seen_at, now())) as created_at
    from public.player_cloud_saves c
    full outer join public.player_presence p on p.account_id = c.account_id
  ),
  filtered as (
    select * from merged
    where (
      v_q = ''
      or lower(account_id) like '%' || v_q || '%'
      or lower(display_name) like '%' || v_q || '%'
      or lower(coalesce(email, '')) like '%' || v_q || '%'
    )
    and (
      v_filter = 'all'
      or (v_filter = 'email' and account_type = 'email')
      or (v_filter = 'guest' and account_type = 'guest')
      or (v_filter = 'active24h' and last_seen_at >= now() - interval '24 hours')
      or (v_filter = 'banned' and is_banned = true)
    )
  )
  select
    (select count(*) from filtered),
    coalesce(
      (
        select jsonb_agg(row_to_json(paged) order by paged.last_seen_at desc)
        from (
          select * from filtered
          order by last_seen_at desc
          limit v_limit offset v_offset
        ) paged
      ),
      '[]'::jsonb
    )
  into v_total, v_items;

  return jsonb_build_object(
    'ok', true,
    'total', v_total,
    'limit', v_limit,
    'offset', v_offset,
    'items', v_items
  );
exception
  when others then
    if sqlerrm = 'UNAUTHORIZED_ADMIN' then
      return jsonb_build_object('ok', false, 'code', 'UNAUTHORIZED_ADMIN', 'error', 'สิทธิ์แอดมินหมดอายุ กรุณาล็อกอินใหม่');
    end if;
    raise;
end;
$$;

grant execute on function public.admin_list_players(text, text, text, integer, integer) to anon, authenticated;

-- RPC 7.3: ดูรายละเอียดผู้เล่นรายบุคคล + Save JSON ล่าสุด + ประวัติของขวัญ & Audit
create or replace function public.admin_get_player_detail(
  p_token text,
  p_account_id text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_acc text := trim(coalesce(p_account_id, ''));
  v_cloud public.player_cloud_saves%rowtype;
  v_has_cloud boolean := false;
  v_pres public.player_presence%rowtype;
  v_has_pres boolean := false;
  v_gifts jsonb;
  v_logs jsonb;
begin
  perform public._assert_admin_session(p_token);

  select * into v_cloud from public.player_cloud_saves where account_id = v_acc limit 1;
  v_has_cloud := found;

  select * into v_pres from public.player_presence where account_id = v_acc limit 1;
  v_has_pres := found;

  if not v_has_cloud and not v_has_pres then
    return jsonb_build_object('ok', false, 'error', 'ไม่พบข้อมูลผู้เล่น ID นี้');
  end if;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', g.id,
      'is_global', (g.target_account_id is null),
      'title', g.title,
      'rewards_json', g.rewards_json,
      'claimed', exists (select 1 from public.player_gift_claims cl where cl.gift_id = g.id and cl.account_id = v_acc),
      'created_at', g.created_at
    ) order by g.created_at desc
  ), '[]'::jsonb)
  into v_gifts
  from (
    select * from public.player_gifts
    where target_account_id = v_acc or target_account_id is null
    order by created_at desc
    limit 15
  ) g;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', l.id,
      'action', l.action,
      'detail_json', l.detail_json,
      'created_at', l.created_at
    ) order by l.created_at desc
  ), '[]'::jsonb)
  into v_logs
  from (
    select * from public.admin_audit_logs
    where target_id = v_acc
    order by created_at desc
    limit 15
  ) l;

  return jsonb_build_object(
    'ok', true,
    'account_id', v_acc,
    'account_type', case when v_has_cloud or v_pres.account_type = 'email' then 'email' else 'guest' end,
    'has_cloud_save', v_has_cloud,
    'display_name', coalesce(v_cloud.display_name, v_pres.display_name, 'ผู้อัญเชิญ'),
    'email', coalesce(v_cloud.email, v_pres.email),
    'player_level', greatest(coalesce(v_cloud.player_level, 1), coalesce(v_pres.player_level, 1)),
    'save_version', coalesce(v_cloud.save_version, 0),
    'cleared_stages_count', coalesce(v_pres.cleared_stages_count, 0),
    'owned_heroes_count', coalesce(v_pres.owned_heroes_count, 0),
    'gold', coalesce(v_pres.gold, floor(coalesce((v_cloud.save_json -> 'inventory' ->> 'gold')::numeric, 0))::integer, 0),
    'crystals', coalesce(v_pres.crystals, floor(coalesce((v_cloud.save_json -> 'inventory' ->> 'crystals')::numeric, 0))::integer, 0),
    'is_banned', coalesce(v_cloud.is_banned, false) or coalesce(v_pres.is_banned, false),
    'ban_reason', coalesce(v_cloud.ban_reason, v_pres.ban_reason),
    'banned_until', coalesce(v_cloud.banned_until, v_pres.banned_until),
    'banned_at', coalesce(v_cloud.banned_at, v_pres.banned_at),
    'created_at', least(coalesce(v_cloud.created_at, now()), coalesce(v_pres.first_seen_at, now())),
    'cloud_updated_at', v_cloud.updated_at,
    'last_seen_at', greatest(coalesce(v_cloud.last_seen_at, v_cloud.updated_at, to_timestamp(0)), coalesce(v_pres.last_seen_at, to_timestamp(0))),
    'save_json', case when v_has_cloud then v_cloud.save_json else null end,
    'recent_gifts', v_gifts,
    'recent_logs', v_logs
  );
exception
  when others then
    if sqlerrm = 'UNAUTHORIZED_ADMIN' then
      return jsonb_build_object('ok', false, 'code', 'UNAUTHORIZED_ADMIN', 'error', 'สิทธิ์แอดมินหมดอายุ กรุณาล็อกอินใหม่');
    end if;
    raise;
end;
$$;

grant execute on function public.admin_get_player_detail(text, text) to anon, authenticated;

-- RPC 7.4: แบนชั่วคราว / แบนถาวร / ปลดแบนผู้เล่น (ครอบคลุมทั้ง Cloud & Guest)
create or replace function public.admin_set_player_ban(
  p_token text,
  p_account_id text,
  p_is_banned boolean,
  p_reason text default null,
  p_duration_hours integer default null -- NULL หรือ <= 0 = แบนถาวร
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_acc text := trim(coalesce(p_account_id, ''));
  v_reason text := nullif(left(trim(coalesce(p_reason, '')), 240), '');
  v_until timestamptz := null;
  v_new_token text := encode(gen_random_bytes(24), 'hex');
begin
  perform public._assert_admin_session(p_token);

  if char_length(v_acc) < 6 then
    return jsonb_build_object('ok', false, 'error', 'รหัสผู้เล่นไม่ถูกต้อง');
  end if;

  if p_is_banned then
    if coalesce(p_duration_hours, 0) > 0 then
      v_until := now() + make_interval(hours => p_duration_hours);
    end if;
    if v_reason is null then
      v_reason := 'ละเมิดกฎการใช้งาน (ระงับโดยผู้ดูแลระบบ)';
    end if;

    update public.player_cloud_saves
    set
      is_banned = true,
      ban_reason = v_reason,
      banned_until = v_until,
      banned_at = now(),
      session_token = v_new_token
    where account_id = v_acc;

    update public.player_presence
    set
      is_banned = true,
      ban_reason = v_reason,
      banned_until = v_until,
      banned_at = now()
    where account_id = v_acc;

    perform public._write_admin_audit(
      'ban_player',
      v_acc,
      jsonb_build_object('reason', v_reason, 'duration_hours', p_duration_hours, 'banned_until', v_until)
    );
  else
    update public.player_cloud_saves
    set is_banned = false, ban_reason = null, banned_until = null, banned_at = null
    where account_id = v_acc;

    update public.player_presence
    set is_banned = false, ban_reason = null, banned_until = null, banned_at = null
    where account_id = v_acc;

    perform public._write_admin_audit('unban_player', v_acc, '{}'::jsonb);
  end if;

  return jsonb_build_object(
    'ok', true,
    'account_id', v_acc,
    'is_banned', p_is_banned,
    'ban_reason', v_reason,
    'banned_until', v_until
  );
exception
  when others then
    if sqlerrm = 'UNAUTHORIZED_ADMIN' then
      return jsonb_build_object('ok', false, 'code', 'UNAUTHORIZED_ADMIN', 'error', 'สิทธิ์แอดมินหมดอายุ กรุณาล็อกอินใหม่');
    end if;
    raise;
end;
$$;

grant execute on function public.admin_set_player_ban(text, text, boolean, text, integer) to anon, authenticated;

-- RPC 7.5: เตะผู้เล่นออกจากเซสชันคลาวด์ (Force Logout)
create or replace function public.admin_force_logout_player(
  p_token text,
  p_account_id text
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_acc text := trim(coalesce(p_account_id, ''));
begin
  perform public._assert_admin_session(p_token);

  update public.player_cloud_saves
  set session_token = encode(gen_random_bytes(24), 'hex')
  where account_id = v_acc;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'ผู้เล่นรายนี้ยังไม่ได้ผูกบัญชีคลาวด์');
  end if;

  perform public._write_admin_audit('force_logout_player', v_acc, '{}'::jsonb);
  return jsonb_build_object('ok', true);
exception
  when others then
    if sqlerrm = 'UNAUTHORIZED_ADMIN' then
      return jsonb_build_object('ok', false, 'code', 'UNAUTHORIZED_ADMIN', 'error', 'สิทธิ์แอดมินหมดอายุ กรุณาล็อกอินใหม่');
    end if;
    raise;
end;
$$;

grant execute on function public.admin_force_logout_player(text, text) to anon, authenticated;

-- RPC 7.6: ส่งของขวัญ / ทรัพยากรชดเชย (รายบุคคล หรือ ทุกคนทั้งเซิร์ฟเวอร์)
create or replace function public.admin_send_gift(
  p_token text,
  p_target_account_id text, -- ส่ง NULL หรือ '' เพื่อแจกผู้เล่นทั้งเซิร์ฟเวอร์
  p_title text,
  p_message text,
  p_rewards_json jsonb,
  p_expires_days integer default 30
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_target text := nullif(trim(coalesce(p_target_account_id, '')), '');
  v_title text := left(trim(coalesce(p_title, '')), 120);
  v_msg text := left(trim(coalesce(p_message, '')), 1000);
  v_expires timestamptz := case when coalesce(p_expires_days, 0) > 0 then now() + make_interval(days => p_expires_days) else null end;
  v_id uuid;
begin
  perform public._assert_admin_session(p_token);

  if char_length(v_title) < 1 then
    return jsonb_build_object('ok', false, 'error', 'กรุณาระบุหัวข้อของขวัญชดเชย');
  end if;
  if p_rewards_json is null or jsonb_typeof(p_rewards_json) <> 'object' then
    return jsonb_build_object('ok', false, 'error', 'รูปแบบของรางวัลไม่ถูกต้อง');
  end if;

  insert into public.player_gifts (
    target_account_id, title, message, rewards_json, is_active, expires_at
  ) values (
    v_target, v_title, v_msg, p_rewards_json, true, v_expires
  )
  returning id into v_id;

  perform public._write_admin_audit(
    case when v_target is null then 'send_global_gift' else 'send_player_gift' end,
    coalesce(v_target, 'ALL_PLAYERS'),
    jsonb_build_object('gift_id', v_id, 'title', v_title, 'rewards', p_rewards_json, 'expires_at', v_expires)
  );

  return jsonb_build_object('ok', true, 'gift_id', v_id, 'expires_at', v_expires);
exception
  when others then
    if sqlerrm = 'UNAUTHORIZED_ADMIN' then
      return jsonb_build_object('ok', false, 'code', 'UNAUTHORIZED_ADMIN', 'error', 'สิทธิ์แอดมินหมดอายุ กรุณาล็อกอินใหม่');
    end if;
    raise;
end;
$$;

grant execute on function public.admin_send_gift(text, text, text, text, jsonb, integer) to anon, authenticated;

-- RPC 7.7: ดูรายการของขวัญ/ชดเชยทั้งหมดที่เคยส่ง
create or replace function public.admin_list_gifts(
  p_token text,
  p_limit integer default 40
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_limit integer := greatest(1, least(100, coalesce(p_limit, 40)));
  v_items jsonb;
begin
  perform public._assert_admin_session(p_token);

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', g.id,
      'target_account_id', g.target_account_id,
      'title', g.title,
      'message', g.message,
      'rewards_json', g.rewards_json,
      'is_active', g.is_active,
      'expires_at', g.expires_at,
      'created_at', g.created_at,
      'claim_count', (select count(*)::integer from public.player_gift_claims cl where cl.gift_id = g.id)
    ) order by g.created_at desc
  ), '[]'::jsonb)
  into v_items
  from (
    select * from public.player_gifts
    order by created_at desc
    limit v_limit
  ) g;

  return jsonb_build_object('ok', true, 'items', v_items);
exception
  when others then
    if sqlerrm = 'UNAUTHORIZED_ADMIN' then
      return jsonb_build_object('ok', false, 'code', 'UNAUTHORIZED_ADMIN', 'error', 'สิทธิ์แอดมินหมดอายุ กรุณาล็อกอินใหม่');
    end if;
    raise;
end;
$$;

grant execute on function public.admin_list_gifts(text, integer) to anon, authenticated;

-- RPC 7.8: ยกเลิก/ปิดรับของขวัญชดเชย
create or replace function public.admin_revoke_gift(
  p_token text,
  p_gift_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public._assert_admin_session(p_token);

  update public.player_gifts set is_active = false where id = p_gift_id;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'ไม่พบรายการของขวัญนี้');
  end if;

  perform public._write_admin_audit('revoke_gift', p_gift_id::text, '{}'::jsonb);
  return jsonb_build_object('ok', true);
exception
  when others then
    if sqlerrm = 'UNAUTHORIZED_ADMIN' then
      return jsonb_build_object('ok', false, 'code', 'UNAUTHORIZED_ADMIN', 'error', 'สิทธิ์แอดมินหมดอายุ กรุณาล็อกอินใหม่');
    end if;
    raise;
end;
$$;

grant execute on function public.admin_revoke_gift(text, uuid) to anon, authenticated;

-- RPC 7.9: ดึงรายการประกาศทั้งหมดสำหรับหน้า Admin (รวมที่ปิดใช้งาน/หมดอายุ/รอเวลา)
create or replace function public.admin_list_announcements(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_items jsonb;
begin
  perform public._assert_admin_session(p_token);

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', a.id,
      'title', a.title,
      'subtitle', a.subtitle,
      'body', a.body,
      'category', a.category,
      'image_url', a.image_url,
      'image_link_url', a.image_link_url,
      'banner_theme', a.banner_theme,
      'action_label', a.action_label,
      'action_tab', a.action_tab,
      'priority', a.priority,
      'is_active', a.is_active,
      'show_in_slideshow', a.show_in_slideshow,
      'show_popup_on_login', a.show_popup_on_login,
      'starts_at', a.starts_at,
      'ends_at', a.ends_at,
      'created_at', a.created_at,
      'updated_at', a.updated_at
    ) order by a.priority desc, a.created_at desc
  ), '[]'::jsonb)
  into v_items
  from public.game_announcements a;

  return jsonb_build_object('ok', true, 'items', v_items);
exception
  when others then
    if sqlerrm = 'UNAUTHORIZED_ADMIN' then
      return jsonb_build_object('ok', false, 'code', 'UNAUTHORIZED_ADMIN', 'error', 'สิทธิ์แอดมินหมดอายุ กรุณาล็อกอินใหม่');
    end if;
    raise;
end;
$$;

grant execute on function public.admin_list_announcements(text) to anon, authenticated;

-- RPC 7.10: สร้างหรือแก้ไขประกาศ (รองรับลิงก์บนภาพ + ปุ่มลัดในเกม + ตั้งเวลา)
create or replace function public.admin_upsert_announcement(
  p_token text,
  p_id uuid, -- NULL = สร้างใหม่, มีค่า = แก้ไขของเดิม
  p_title text,
  p_subtitle text,
  p_body text,
  p_category text default 'news',
  p_image_url text default null,
  p_image_link_url text default null,
  p_banner_theme text default 'emerald',
  p_action_label text default null,
  p_action_tab text default null,
  p_priority integer default 100,
  p_is_active boolean default true,
  p_show_in_slideshow boolean default true,
  p_show_popup_on_login boolean default false,
  p_starts_at timestamptz default null,
  p_ends_at timestamptz default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_title text := left(trim(coalesce(p_title, '')), 120);
  v_sub text := left(trim(coalesce(p_subtitle, '')), 240);
  v_cat text := case when p_category in ('event', 'update', 'maintenance', 'news') then p_category else 'news' end;
  v_theme text := case when p_banner_theme in ('emerald', 'amber', 'crimson', 'royal', 'ocean', 'obsidian') then p_banner_theme else 'emerald' end;
  v_img text := nullif(trim(coalesce(p_image_url, '')), '');
  v_img_link text := nullif(trim(coalesce(p_image_link_url, '')), '');
  v_act_label text := nullif(left(trim(coalesce(p_action_label, '')), 60), '');
  v_act_tab text := nullif(left(trim(coalesce(p_action_tab, '')), 40), '');
  v_id uuid;
begin
  perform public._assert_admin_session(p_token);

  if char_length(v_title) < 1 then
    return jsonb_build_object('ok', false, 'error', 'กรุณาระบุหัวข้อประกาศ');
  end if;

  if p_id is null then
    insert into public.game_announcements (
      title, subtitle, body, category, image_url, image_link_url, banner_theme,
      action_label, action_tab, priority, is_active, show_in_slideshow,
      show_popup_on_login, starts_at, ends_at, updated_at
    ) values (
      v_title, v_sub, coalesce(p_body, ''), v_cat, v_img, v_img_link, v_theme,
      v_act_label, v_act_tab, coalesce(p_priority, 100), coalesce(p_is_active, true),
      coalesce(p_show_in_slideshow, true), coalesce(p_show_popup_on_login, false),
      p_starts_at, p_ends_at, now()
    )
    returning id into v_id;

    perform public._write_admin_audit('create_announcement', v_id::text, jsonb_build_object('title', v_title, 'category', v_cat));
  else
    update public.game_announcements
    set
      title = v_title,
      subtitle = v_sub,
      body = coalesce(p_body, ''),
      category = v_cat,
      image_url = v_img,
      image_link_url = v_img_link,
      banner_theme = v_theme,
      action_label = v_act_label,
      action_tab = v_act_tab,
      priority = coalesce(p_priority, 100),
      is_active = coalesce(p_is_active, true),
      show_in_slideshow = coalesce(p_show_in_slideshow, true),
      show_popup_on_login = coalesce(p_show_popup_on_login, false),
      starts_at = p_starts_at,
      ends_at = p_ends_at,
      updated_at = now()
    where id = p_id
    returning id into v_id;

    if v_id is null then
      return jsonb_build_object('ok', false, 'error', 'ไม่พบประกาศที่ต้องการแก้ไข');
    end if;

    perform public._write_admin_audit('update_announcement', v_id::text, jsonb_build_object('title', v_title, 'is_active', p_is_active));
  end if;

  return jsonb_build_object('ok', true, 'id', v_id);
exception
  when others then
    if sqlerrm = 'UNAUTHORIZED_ADMIN' then
      return jsonb_build_object('ok', false, 'code', 'UNAUTHORIZED_ADMIN', 'error', 'สิทธิ์แอดมินหมดอายุ กรุณาล็อกอินใหม่');
    end if;
    raise;
end;
$$;

grant execute on function public.admin_upsert_announcement(
  text, uuid, text, text, text, text, text, text, text, text, text, integer, boolean, boolean, boolean, timestamptz, timestamptz
) to anon, authenticated;

-- RPC 7.11: ลบประกาศ
create or replace function public.admin_delete_announcement(
  p_token text,
  p_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public._assert_admin_session(p_token);

  delete from public.game_announcements where id = p_id;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'ไม่พบประกาศที่ต้องการลบ');
  end if;

  perform public._write_admin_audit('delete_announcement', p_id::text, '{}'::jsonb);
  return jsonb_build_object('ok', true);
exception
  when others then
    if sqlerrm = 'UNAUTHORIZED_ADMIN' then
      return jsonb_build_object('ok', false, 'code', 'UNAUTHORIZED_ADMIN', 'error', 'สิทธิ์แอดมินหมดอายุ กรุณาล็อกอินใหม่');
    end if;
    raise;
end;
$$;

grant execute on function public.admin_delete_announcement(text, uuid) to anon, authenticated;

-- RPC 7.12: ดูประวัติการทำงานของแอดมิน (Audit Logs)
create or replace function public.admin_list_audit_logs(
  p_token text,
  p_limit integer default 50
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_limit integer := greatest(1, least(200, coalesce(p_limit, 50)));
  v_items jsonb;
begin
  perform public._assert_admin_session(p_token);

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', l.id,
      'action', l.action,
      'target_id', l.target_id,
      'detail_json', l.detail_json,
      'created_at', l.created_at
    ) order by l.created_at desc
  ), '[]'::jsonb)
  into v_items
  from (
    select * from public.admin_audit_logs
    order by created_at desc
    limit v_limit
  ) l;

  return jsonb_build_object('ok', true, 'items', v_items);
exception
  when others then
    if sqlerrm = 'UNAUTHORIZED_ADMIN' then
      return jsonb_build_object('ok', false, 'code', 'UNAUTHORIZED_ADMIN', 'error', 'สิทธิ์แอดมินหมดอายุ กรุณาล็อกอินใหม่');
    end if;
    raise;
end;
$$;

grant execute on function public.admin_list_audit_logs(text, integer) to anon, authenticated;

