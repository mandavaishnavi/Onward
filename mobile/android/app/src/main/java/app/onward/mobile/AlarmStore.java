package app.onward.mobile;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

import org.json.JSONObject;

import java.util.Iterator;

/** Keeps the upcoming alarms and registers each one with Android's alarm clock. */
final class AlarmStore {
    static final String PREFS = "onward_alarms";
    static final String ACT_FIRE = "app.onward.mobile.ALARM_FIRE";
    static final String ACT_SNOOZE = "app.onward.mobile.ALARM_SNOOZE";
    static final String SNZ = ":snz";

    private AlarmStore() {}

    static JSONObject load(Context c) {
        try { return new JSONObject(c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("a", "{}")); }
        catch (Exception e) { return new JSONObject(); }
    }

    static void save(Context c, JSONObject o) {
        c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("a", o.toString()).apply();
    }

    static PendingIntent fireIntent(Context c, String key, JSONObject a, int flags) {
        Intent i = new Intent(c, AlarmReceiver.class).setAction(ACT_FIRE).setData(android.net.Uri.parse("onward://alarm/" + android.net.Uri.encode(key)));
        i.putExtra("key", key);
        if (a != null) {
            i.putExtra("title", a.optString("title"));
            i.putExtra("body", a.optString("body"));
            i.putExtra("id", a.optString("id"));
        }
        return PendingIntent.getBroadcast(c, 0, i, flags | PendingIntent.FLAG_IMMUTABLE);
    }

    static void schedule(Context c, String key, JSONObject a) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        long at = a.optLong("at");
        if (am == null || at <= System.currentTimeMillis()) return;
        Intent open = new Intent(c, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent show = PendingIntent.getActivity(c, 0, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        // setAlarmClock is exempt from battery optimisation and needs no special permission.
        am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, show), fireIntent(c, key, a, PendingIntent.FLAG_UPDATE_CURRENT));
    }

    static void cancel(Context c, String key) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent pi = fireIntent(c, key, null, PendingIntent.FLAG_UPDATE_CURRENT);
        if (am != null) am.cancel(pi);
        pi.cancel();
    }

    /** Replaces everything except live snoozes with the given set, and schedules it. */
    static void replace(Context c, JSONObject fresh) {
        JSONObject old = load(c), next = new JSONObject();
        long now = System.currentTimeMillis();
        try {
            for (Iterator<String> it = old.keys(); it.hasNext(); ) {
                String k = it.next();
                JSONObject a = old.getJSONObject(k);
                if (k.endsWith(SNZ) && a.optLong("at") > now) next.put(k, a);
                else if (!fresh.has(k)) cancel(c, k);
            }
            for (Iterator<String> it = fresh.keys(); it.hasNext(); ) {
                String k = it.next();
                next.put(k, fresh.getJSONObject(k));
            }
            for (Iterator<String> it = next.keys(); it.hasNext(); ) {
                String k = it.next();
                schedule(c, k, next.getJSONObject(k));
            }
        } catch (Exception ignored) {}
        save(c, next);
    }

    static void rescheduleAll(Context c) {
        JSONObject all = load(c);
        for (Iterator<String> it = all.keys(); it.hasNext(); ) {
            String k = it.next();
            try { schedule(c, k, all.getJSONObject(k)); } catch (Exception ignored) {}
        }
    }
}
