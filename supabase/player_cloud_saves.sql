-- ============================================================================
-- Animalia: Wild Heroes — Email Account & Cross-Device Cloud Save (Supabase)
-- ============================================================================
-- วิธีติดตั้ง (ใช้เวลา ~1 นาที บนโปรเจกต์ Supabase ตัวเดิม):
-- 1. เปิด Supabase -> SQL Editor -> New Query -> วางโค้ดทั้งหมดนี้แล้วกด Run
-- 2. ไม่ต้องตั้งค่า SMTP หรือจำกัดโควต้าส่งอีเมล (ใช้ bcrypt server-side + session token)
-- 3. ผู้เล่นที่ผูกอีเมลสามารถเข้าสู่ระบบและย้ายเครื่องเล่นข้าม มือถือ / iPad / คอม ได้ทันที!
-- ============================================================================

create extension if not exists pgcrypto;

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

-- ล็อกตารางทั้งหมดด้วย RLS (ห้ามอ่าน/เขียนตรงจากภายนอก ต้องผ่านฟังก์ชัน RPC ที่ตรวจรหัสผ่าน/Token เท่านั้น)
alter table public.player_cloud_saves enable row level security;

-- 1) สมัครสมาชิกใหม่ หรือผูกบัญชี Guest -> Email พร้อมอัปโหลดเซฟทันที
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
    account_id, email, password_hash, session_token, display_name, player_level, save_version, save_json, updated_at
  ) values (
    v_acc_id,
    v_email,
    crypt(p_password, gen_salt('bf', 8)),
    v_token,
    v_name,
    v_lv,
    1,
    coalesce(p_save_json, '{}'::jsonb),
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

-- 2) เข้าสู่ระบบด้วยอีเมล + รหัสผ่าน (ย้ายเครื่องได้ 100% ดึง save_json ล่าสุดกลับไป)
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

  -- ออก session_token ใหม่ทุกครั้งที่ล็อกอิน (ป้องกันเครื่องเก่าเขียนทับโดยไม่ได้รับอนุญาต)
  update public.player_cloud_saves
  set session_token = v_new_token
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

-- 3) บันทึกเซฟขึ้นคลาวด์ (Auto-Sync & กดซิงก์เอง)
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
    updated_at = now()
  where account_id = v_row.account_id;

  return jsonb_build_object(
    'ok', true,
    'save_version', v_next_ver,
    'updated_at', now()
  );
end;
$$;

grant execute on function public.cloud_save_progress(text, text, text, jsonb, integer) to anon, authenticated;

-- 4) ดึงเซฟล่าสุดจากคลาวด์ (กรณีเล่นจากเครื่องอื่นแล้วกลับมาเปิดเครื่องเดิม)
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

  if v_row.session_token <> coalesce(p_session_token, '') then
    return jsonb_build_object('ok', false, 'code', 'SESSION_EXPIRED', 'error', 'เซสชันหมดอายุ (มีการเข้าสู่ระบบจากเครื่องอื่น) กรุณาเข้าสู่ระบบใหม่');
  end if;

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

