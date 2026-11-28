create table public.queue_reports (
  id uuid primary key default gen_random_uuid(),
  oferta_id text not null,
  categoria text not null check (categoria in ('pouca_gente', 'normal', 'muito_cheia')),
  status_atendimento text not null check (status_atendimento in ('aguardando', 'atendido', 'nao_informado')),
  status_inicial text not null check (status_inicial in ('aguardando', 'atendido', 'nao_informado')),
  tempo_na_unidade text check (tempo_na_unidade in ('menos_de_30_min', '30_a_59_min', '1_a_2_horas', '2_horas_ou_mais')),
  device_hash text not null check (device_hash ~ '^[a-f0-9]{64}$'),
  chave_idempotencia uuid not null,
  simulado boolean not null,
  criado_em timestamptz not null default statement_timestamp(),
  status_atualizado_em timestamptz not null default statement_timestamp(),
  unique (simulado, oferta_id, device_hash, chave_idempotencia)
);

create index queue_reports_offer_time on public.queue_reports (simulado, oferta_id, criado_em, id);
create index queue_reports_device_time on public.queue_reports (simulado, oferta_id, device_hash, criado_em);

alter table public.queue_reports enable row level security;
revoke all on table public.queue_reports from public, anon, authenticated;
grant select, insert, update on table public.queue_reports to service_role;

create function public.geosus_record_queue_report(
  p_oferta_id text,
  p_categoria text,
  p_status text,
  p_tempo text,
  p_device_hash text,
  p_chave uuid,
  p_simulado boolean
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  report public.queue_reports%rowtype;
  instante timestamptz;
begin
  -- Serialize the idempotency and rate-limit checks for the same token and offer.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(
    p_simulado::text || ':' || p_oferta_id || ':' || p_device_hash, 0
  ));
  instante := pg_catalog.clock_timestamp();

  select * into report
  from public.queue_reports
  where simulado = p_simulado and oferta_id = p_oferta_id
    and device_hash = p_device_hash and chave_idempotencia = p_chave;

  if found then
    if report.categoria = p_categoria and report.status_inicial = p_status
      and report.tempo_na_unidade is not distinct from p_tempo then
      return jsonb_build_object('outcome', 'replay', 'report', to_jsonb(report));
    end if;
    return jsonb_build_object('outcome', 'conflict');
  end if;

  if exists (
    select 1 from public.queue_reports
    where simulado = p_simulado and oferta_id = p_oferta_id and device_hash = p_device_hash
      and criado_em > instante - interval '30 minutes'
  ) then
    return jsonb_build_object('outcome', 'rate_limited');
  end if;

  insert into public.queue_reports (
    oferta_id, categoria, status_atendimento, status_inicial, tempo_na_unidade,
    device_hash, chave_idempotencia, simulado, criado_em, status_atualizado_em
  ) values (
    p_oferta_id, p_categoria, p_status, p_status, p_tempo,
    p_device_hash, p_chave, p_simulado, instante, instante
  ) returning * into report;

  return jsonb_build_object('outcome', 'created', 'report', to_jsonb(report));
end;
$function$;

revoke execute on function public.geosus_record_queue_report(text, text, text, text, text, uuid, boolean)
  from public, anon, authenticated;
grant execute on function public.geosus_record_queue_report(text, text, text, text, text, uuid, boolean)
  to service_role;
