insert into public.command_agents(name,provider,endpoint,status,capabilities)
select
  'ANNE',
  'Supabase Edge Function',
  'https://mlrrexbqdeogcdbtamxa.supabase.co/functions/v1/anne-executive',
  'configured',
  '{"executive_authority":true,"priorities":true,"department_coordination":true,"agent_assignment":true,"queue_oversight":true,"project_planning":true,"deliverable_review":true,"performance_reporting":true,"deployment_direction":true,"approval_required_for":["spending","financial_transactions","live_trading","credential_changes","security_policy_changes","irreversible_actions","production_deployments"]}'::jsonb
where not exists (select 1 from public.command_agents where name = 'ANNE');