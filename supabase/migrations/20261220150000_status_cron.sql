-- Enregistrement du statut toutes les 5 minutes par pg_cron + pg_net (status.zerolimit.agency).
-- Le jeton est lu dans Vault (secret « status_cron_secret », créé hors dépôt avec vault.create_secret) ;
-- il doit être identique à la variable STATUS_CRON_SECRET de Vercel (production). Aucun secret dans ce fichier.
select cron.schedule(
  'status-record',
  '*/5 * * * *',
  $$
  select net.http_post(
    url := 'https://zerolimit.agency/api/status/record',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'status_cron_secret' limit 1)
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
  $$
);
