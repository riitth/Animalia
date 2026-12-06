-- ============================================================================
-- Animalia: Wild Heroes — Password Recovery (Recovery Code), Change Password
-- & Admin Backoffice Password Reset (Supabase SQL Migration)
-- ============================================================================
-- วิธีติดตั้ง:
--   เปิด Supabase -> SQL Editor -> New Query -> วางโค้ดทั้งหมดนี้แล้วกด Run
--   ปลอดภัยและรันซ้ำได้ (Idempotent) ไม่กระทบข้อมูลผู้เล่นเดิม
-- ============================================================================

create extension if not exists pgcrypto;

-- 1) เพิ่มคอลัมน์เก็บรหัสกู้คืนแบบแฮช bcrypt บนตาราง player_cloud_saves
alter table public.player_cloud_saves
  add column if not exists recovery_code_hash text;

-- 2) บันทึก/สร้างรหัสกู้คืนใหม่สำหรับบัญชีที่ล็อกอินอยู่ (ตรวจ account_id + session_token)
create or replace function public.cloud_set_recovery_code(
  p_account_id text,
  p_session_token text,
  p_recovery_code text
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_code text := upper(regexp_replace(trim(coalesce(p_recovery_code, '')), '\s+', '', 'g'));
  v_row public.player_cloud_saves%rowtype;
begin
  if char_length(v_code) < 8 then
    return jsonb_build_object('ok', false, 'error', 'รูปแบบรหัสกู้คืนไม่ถูกต้อง');
  end if;

  select * into v_row
  from public.player_cloud_saves
  where account_id = trim(coalesce(p_account_id, ''))
    and session_token = trim(coalesce(p_session_token, ''))
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง');
  end if;

  update public.player_cloud_saves
  set recovery_code_hash = crypt(v_code, gen_salt('bf', 8)),
      updated_at = now()
  where account_id = v_row.account_id;

  return jsonb_build_object('ok', true);
end;
$$;

grant execute on function public.cloud_set_recovery_code(text, text, text) to anon, authenticated;

-- 3) เปลี่ยนรหัสผ่านด้วยตนเองเมื่อล็อกอินอยู่ (ตรวจ session_token + รหัสผ่านเดิม)
create or replace function public.cloud_change_password(
  p_account_id text,
  p_session_token text,
  p_old_password text,
  p_new_password text
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_row public.player_cloud_saves%rowtype;
  v_new_token text := encode(gen_random_bytes(24), 'hex');
begin
  if char_length(coalesce(p_new_password, '')) < 4 then
    return jsonb_build_object('ok', false, 'error', 'รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 4 ตัวอักษร');
  end if;

  select * into v_row
  from public.player_cloud_saves
  where account_id = trim(coalesce(p_account_id, ''))
    and session_token = trim(coalesce(p_session_token, ''))
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง');
  end if;

  if v_row.password_hash <> crypt(coalesce(p_old_password, ''), v_row.password_hash) then
    return jsonb_build_object('ok', false, 'error', 'รหัสผ่านเดิมไม่ถูกต้อง');
  end if;

  update public.player_cloud_saves
  set password_hash = crypt(p_new_password, gen_salt('bf', 8)),
      session_token = v_new_token,
      updated_at = now()
  where account_id = v_row.account_id;

  return jsonb_build_object(
    'ok', true,
    'session_token', v_new_token
  );
end;
$$;

grant execute on function public.cloud_change_password(text, text, text, text) to anon, authenticated;

-- 4) ลืมรหัสผ่าน -> รีเซ็ตรหัสผ่านใหม่ด้วย อีเมล + รหัสกู้คืน (Recovery Code)
create or replace function public.cloud_reset_password_with_recovery(
  p_email text,
  p_recovery_code text,
  p_new_password text
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_code text := upper(regexp_replace(trim(coalesce(p_recovery_code, '')), '\s+', '', 'g'));
  v_row public.player_cloud_saves%rowtype;
  v_new_token text := encode(gen_random_bytes(24), 'hex');
begin
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$' then
    return jsonb_build_object('ok', false, 'error', 'รูปแบบอีเมลไม่ถูกต้อง');
  end if;

  if char_length(v_code) < 8 then
    return jsonb_build_object('ok', false, 'error', 'กรุณากรอกรหัสกู้คืนให้ครบถ้วน');
  end if;

  if char_length(coalesce(p_new_password, '')) < 4 then
    return jsonb_build_object('ok', false, 'error', 'รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 4 ตัวอักษร');
  end if;

  select * into v_row
  from public.player_cloud_saves
  where lower(email) = v_email
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'ไม่พบบัญชีอีเมลนี้ในระบบคลาวด์');
  end if;

  if v_row.recovery_code_hash is null or v_row.recovery_code_hash = '' then
    return jsonb_build_object('ok', false, 'error', 'บัญชีนี้ยังไม่ได้สร้างรหัสกู้คืน กรุณาติดต่อผู้ดูแลระบบเพื่อรีเซ็ตรหัสผ่าน');
  end if;

  if v_row.recovery_code_hash <> crypt(v_code, v_row.recovery_code_hash) then
    return jsonb_build_object('ok', false, 'error', 'รหัสกู้คืนไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง');
  end if;

  update public.player_cloud_saves
  set password_hash = crypt(p_new_password, gen_salt('bf', 8)),
      session_token = v_new_token,
      updated_at = now()
  where account_id = v_row.account_id;

  return jsonb_build_object(
    'ok', true,
    'account_id', v_row.account_id,
    'email', v_row.email,
    'display_name', v_row.display_name
  );
end;
$$;

grant execute on function public.cloud_reset_password_with_recovery(text, text, text) to anon, authenticated;

-- 5) Admin Backoffice: รีเซ็ตรหัสผ่านให้ผู้เล่นพร้อมบังคับล้างเซสชันเก่าและบันทึก Audit Log
create or replace function public.admin_reset_player_password(
  p_token text,
  p_account_id text,
  p_new_password text,
  p_reason text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_acc_id text := trim(coalesce(p_account_id, ''));
  v_reason text := left(trim(coalesce(p_reason, '')), 200);
  v_row public.player_cloud_saves%rowtype;
  v_new_token text := encode(gen_random_bytes(24), 'hex');
begin
  perform public._assert_admin_session(p_token);

  if char_length(coalesce(p_new_password, '')) < 4 then
    return jsonb_build_object('ok', false, 'error', 'รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 4 ตัวอักษร');
  end if;

  select * into v_row
  from public.player_cloud_saves
  where account_id = v_acc_id
  limit 1;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'ไม่พบบัญชีผู้เล่นนี้ในระบบ');
  end if;

  update public.player_cloud_saves
  set password_hash = crypt(p_new_password, gen_salt('bf', 8)),
      session_token = v_new_token,
      updated_at = now()
  where account_id = v_row.account_id;

  perform public._write_admin_audit(
    'reset_password',
    v_row.account_id,
    jsonb_build_object(
      'email', v_row.email,
      'display_name', v_row.display_name,
      'reason', v_reason
    )
  );

  return jsonb_build_object(
    'ok', true,
    'account_id', v_row.account_id,
    'email', v_row.email,
    'display_name', v_row.display_name
  );
exception
  when others then
    if sqlerrm = 'UNAUTHORIZED_ADMIN' then
      return jsonb_build_object('ok', false, 'code', 'UNAUTHORIZED_ADMIN', 'error', 'สิทธิ์แอดมินหมดอายุ กรุณาล็อกอินใหม่');
    end if;
    raise;
end;
$$;

grant execute on function public.admin_reset_player_password(text, text, text, text) to anon, authenticated;
