package app.onward.mobile;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;

import androidx.core.app.NotificationCompat;

import org.json.JSONObject;

/** Fires when an alarm is due: rings on the alarm volume, lights the lock screen, offers Snooze. */
public class AlarmReceiver extends BroadcastReceiver {
    static final String CHANNEL = "onward_alarm_v1";
    private static final long SNOOZE_MS = 10 * 60 * 1000L;

    @Override
    public void onReceive(Context c, Intent in) {
        String key = in.getStringExtra("key");
        if (key == null) return;
        int nid = key.hashCode();
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);

        if (AlarmStore.ACT_SNOOZE.equals(in.getAction())) {
            if (nm != null) nm.cancel(nid);
            try {
                JSONObject a = new JSONObject().put("at", System.currentTimeMillis() + SNOOZE_MS)
                        .put("title", in.getStringExtra("title")).put("body", in.getStringExtra("body")).put("id", in.getStringExtra("id"));
                String sk = key.endsWith(AlarmStore.SNZ) ? key : key + AlarmStore.SNZ;
                JSONObject all = AlarmStore.load(c);
                all.put(sk, a);
                AlarmStore.save(c, all);
                AlarmStore.schedule(c, sk, a);
            } catch (Exception ignored) {}
            return;
        }

        String title = in.getStringExtra("title"), body = in.getStringExtra("body"), id = in.getStringExtra("id");
        JSONObject all = AlarmStore.load(c);
        all.remove(key);
        AlarmStore.save(c, all);
        if (nm == null) return;

        Uri sound = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
        if (sound == null) sound = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
        if (Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel(CHANNEL) == null) {
            NotificationChannel ch = new NotificationChannel(CHANNEL, "Alarms", NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription("Reminders you set to ring as an alarm");
            ch.setSound(sound, new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            ch.enableVibration(true);
            ch.setVibrationPattern(new long[]{0, 800, 300, 800, 300, 1200});
            ch.setBypassDnd(true);
            ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            nm.createNotificationChannel(ch);
        }

        Intent open = new Intent(c, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP)
                .putExtra("alarmId", id == null ? "" : id).putExtra("alarmKey", key);
        int fl = PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT;
        PendingIntent show = PendingIntent.getActivity(c, nid, open, fl);

        Intent snz = new Intent(c, AlarmReceiver.class).setAction(AlarmStore.ACT_SNOOZE)
                .setData(Uri.parse("onward://snooze/" + Uri.encode(key)))
                .putExtra("key", key).putExtra("title", title).putExtra("body", body).putExtra("id", id);
        PendingIntent snooze = PendingIntent.getBroadcast(c, nid, snz, fl);

        Notification n = new NotificationCompat.Builder(c, CHANNEL)
                .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
                .setContentTitle(title == null || title.isEmpty() ? "Onward" : title)
                .setContentText(body == null || body.isEmpty() ? "Alarm" : body)
                .setCategory(NotificationCompat.CATEGORY_ALARM)
                .setPriority(NotificationCompat.PRIORITY_MAX)
                .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
                .setSound(sound, android.media.AudioManager.STREAM_ALARM)
                .setVibrate(new long[]{0, 800, 300, 800, 300, 1200})
                .setContentIntent(show)
                .setFullScreenIntent(show, true)
                .addAction(0, "Snooze 10 min", snooze)
                .setAutoCancel(true)
                .setTimeoutAfter(5 * 60 * 1000L)
                .build();
        n.flags |= Notification.FLAG_INSISTENT; // keep ringing until it is dealt with
        nm.notify(nid, n);
    }
}
