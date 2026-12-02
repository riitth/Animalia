-- ============================================================================
-- Animalia: Wild Heroes — Global Live Game Config (Synced across Vercel & all browsers)
-- ============================================================================
-- วิธีติดตั้ง (รันครั้งเดียวใน Supabase -> SQL Editor ต่อจาก admin_backoffice.sql):
--   วางโค้ดทั้งหมดนี้แล้วกด Run
-- ครอบคลุมค่าตั้งค่าจากหน้า Admin Console:
--   1. campaign_difficulty  (ความยากโหมดเนื้อเรื่อง)
--   2. enhance_rates        (เรทตีบวกเครื่องประดับ)
--   3. egg_hatch_rates      (เรทฟักไข่ 100%)
--   4. shop_price_overrides (ราคาสินค้า & โควตาในร้านค้า)
--   5. custom_item_icons    (ภาพไอคอนไอเท็ม/เครื่องประดับที่อัปโหลดจาก Admin)
--   6. dungeon_config       (ตั้งค่าความยาก โควต้า เพิ่มด่าน 3v3 และของรางวัลโหมดดันเจี้ยน)
-- ============================================================================

create table if not exists public.game_live_config (
  config_key text primary key check (
    config_key in (
      'campaign_difficulty',
      'enhance_rates',
      'egg_hatch_rates',
      'shop_price_overrides',
      'custom_item_icons',
      'dungeon_config'
    )
  ),
  value_json jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- อัปเกรด constraint อัตโนมัติสำหรับโปรเจกต์ที่สร้างตารางไว้แล้วก่อนหน้านี้
alter table public.game_live_config drop constraint if exists game_live_config_config_key_check;
alter table public.game_live_config add constraint game_live_config_config_key_check check (
  config_key in (
    'campaign_difficulty',
    'enhance_rates',
    'egg_hatch_rates',
    'shop_price_overrides',
    'custom_item_icons',
    'dungeon_config'
  )
);

alter table public.game_live_config enable row level security;

-- RPC 1: ดึงค่าตั้งค่าเกมทั้งหมด (Public Read สำหรับผู้เล่นและทุกเบราว์เซอร์ตอนเปิดเกม)
create or replace function public.get_game_live_config()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_configs jsonb;
  v_latest timestamptz;
begin
  select
    coalesce(jsonb_object_agg(config_key, value_json), '{}'::jsonb),
    max(updated_at)
  into v_configs, v_latest
  from public.game_live_config;

  return jsonb_build_object(
    'ok', true,
    'configs', coalesce(v_configs, '{}'::jsonb),
    'updated_at', v_latest
  );
end;
$$;

grant execute on function public.get_game_live_config() to anon, authenticated;

-- RPC 2: บันทึกหรือรีเซ็ตค่าตั้งค่าเกมทีละหมวด (ต้องยืนยัน Admin Session Token เท่านั้น)
create or replace function public.admin_set_game_live_config(
  p_token text,
  p_key text,
  p_value jsonb default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_clean_key text := trim(coalesce(p_key, ''));
begin
  perform public._assert_admin_session(p_token);

  if v_clean_key not in (
    'campaign_difficulty',
    'enhance_rates',
    'egg_hatch_rates',
    'shop_price_overrides',
    'custom_item_icons',
    'dungeon_config'
  ) then
    return jsonb_build_object('ok', false, 'error', 'คีย์การตั้งค่าไม่ถูกต้อง: ' || v_clean_key);
  end if;

  if p_value is null then
    delete from public.game_live_config where config_key = v_clean_key;
    perform public._write_admin_audit('reset_game_live_config', v_clean_key, '{}'::jsonb);
  else
    insert into public.game_live_config (config_key, value_json, updated_at)
    values (v_clean_key, p_value, now())
    on conflict (config_key) do update
      set value_json = excluded.value_json,
          updated_at = now();
    perform public._write_admin_audit('set_game_live_config', v_clean_key, jsonb_build_object('size', char_length(p_value::text)));
  end if;

  return jsonb_build_object(
    'ok', true,
    'config_key', v_clean_key,
    'updated_at', now()
  );
exception
  when others then
    if sqlerrm like '%UNAUTHORIZED_ADMIN%' then
      return jsonb_build_object('ok', false, 'code', 'UNAUTHORIZED_ADMIN', 'error', 'เซสชันแอดมินหมดอายุ กรุณาล็อกอินใหม่');
    end if;
    return jsonb_build_object('ok', false, 'error', sqlerrm);
end;
$$;

grant execute on function public.admin_set_game_live_config(text, text, jsonb) to anon, authenticated;
