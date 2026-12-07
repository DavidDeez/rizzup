// Supabase Edge Function: send-quota-reminders
// Deploy with: supabase functions deploy send-quota-reminders
// Schedule via Supabase Cron every hour (checks each user's local 8am-11pm 4-hour slots).
// Required Secrets in Supabase Edge Functions:
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const REMINDER_HOURS = new Set([8, 12, 16, 20]);

Deno.serve(async () => {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const vapidPublic = Deno.env.get('VAPID_PUBLIC_KEY');
  const vapidPrivate = Deno.env.get('VAPID_PRIVATE_KEY');
  const vapidSubject = Deno.env.get('VAPID_SUBJECT') || 'mailto:davidolukayode2@gmail.com';

  if (!vapidPublic || !vapidPrivate) {
    return new Response(JSON.stringify({ error: 'VAPID keys not configured' }), { status: 500 });
  }

  webpush.setVapidDetails(vapidSubject, vapidPublic, vapidPrivate);
  const supabase = createClient(supabaseUrl, serviceKey);

  const { data: subs, error } = await supabase
    .from('push_subscriptions')
    .select('id, user_id, endpoint, p256dh, auth, timezone_offset');

  if (error || !subs) {
    return new Response(JSON.stringify({ error: error?.message || 'No subscriptions' }), {
      status: 500,
    });
  }

  const nowUtc = new Date();
  let sentCount = 0;

  for (const sub of subs) {
    // Convert UTC to user's local time using stored timezone_offset (minutes)
    const userLocal = new Date(nowUtc.getTime() - (sub.timezone_offset || 0) * 60_000);
    const localHour = userLocal.getUTCHours();
    if (!REMINDER_HOURS.has(localHour)) continue;

    const todayKey = userLocal.toISOString().slice(0, 10);

    // Check user's daily quota and today's completed count
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('settings')
      .eq('user_id', sub.user_id)
      .maybeSingle();

    const quota = Number(profile?.settings?.dailyQuota) || 2;
    const notifEnabled = profile?.settings?.notificationsEnabled !== false;
    if (!notifEnabled) continue;

    const { count } = await supabase
      .from('approaches')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', sub.user_id)
      .eq('local_date', todayKey);

    const done = count || 0;
    if (done >= quota) continue;

    const remaining = quota - done;
    const payload = JSON.stringify({
      title: 'RIZZUP Daily Quota',
      body: `${done}/${quota} approaches done today. ${remaining} left to keep your streak alive.`,
      url: '/',
    });

    try {
      await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: { p256dh: sub.p256dh, auth: sub.auth },
        },
        payload
      );
      sentCount += 1;
    } catch (pushErr: unknown) {
      const status = (pushErr as { statusCode?: number })?.statusCode;
      if (status === 404 || status === 410) {
        // Clean up expired subscription
        await supabase.from('push_subscriptions').delete().eq('id', sub.id);
      }
    }
  }

  return new Response(JSON.stringify({ ok: true, sent: sentCount }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
