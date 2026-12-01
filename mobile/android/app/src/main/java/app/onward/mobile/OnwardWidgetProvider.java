package app.onward.mobile;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

/** Home-screen widget: progress for today and the next few things to do. Tap anywhere to open Onward. */
public class OnwardWidgetProvider extends AppWidgetProvider {
    static final String PREFS = "onward_widget";
    private static final int[] ROWS = {R.id.w_t1, R.id.w_t2, R.id.w_t3, R.id.w_t4, R.id.w_t5};

    @Override
    public void onUpdate(Context ctx, AppWidgetManager mgr, int[] ids) {
        String raw = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("data", "{}");
        int done = 0, total = 0;
        JSONArray tasks = new JSONArray();
        try {
            JSONObject o = new JSONObject(raw);
            done = o.optInt("done", 0);
            total = o.optInt("total", 0);
            tasks = o.optJSONArray("tasks") == null ? tasks : o.optJSONArray("tasks");
        } catch (Exception ignored) { }

        Intent open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(ctx, 0, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        for (int id : ids) {
            RemoteViews v = new RemoteViews(ctx.getPackageName(), R.layout.widget_today);
            v.setTextViewText(R.id.w_head, total == 0 ? "Today" : "Today · " + done + " of " + total);
            v.setProgressBar(R.id.w_bar, Math.max(total, 1), done, false);
            for (int i = 0; i < ROWS.length; i++) {
                if (i < tasks.length()) {
                    v.setViewVisibility(ROWS[i], View.VISIBLE);
                    v.setTextViewText(ROWS[i], "○  " + tasks.optString(i));
                } else {
                    v.setViewVisibility(ROWS[i], View.GONE);
                }
            }
            v.setViewVisibility(R.id.w_empty, tasks.length() == 0 ? View.VISIBLE : View.GONE);
            v.setTextViewText(R.id.w_empty, total > 0 && done >= total ? "All done today. Nice." : "Nothing left to do. Enjoy it.");
            v.setOnClickPendingIntent(R.id.w_root, pi);
            mgr.updateAppWidget(id, v);
        }
    }
}
