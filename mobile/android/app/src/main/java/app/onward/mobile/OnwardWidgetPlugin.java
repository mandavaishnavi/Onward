package app.onward.mobile;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Receives a small JSON summary of today from the web app and refreshes the home-screen widget. */
@CapacitorPlugin(name = "OnwardWidget")
public class OnwardWidgetPlugin extends Plugin {
    @PluginMethod
    public void set(PluginCall call) {
        String json = call.getString("json", "{}");
        Context ctx = getContext();
        ctx.getSharedPreferences(OnwardWidgetProvider.PREFS, Context.MODE_PRIVATE).edit().putString("data", json).apply();
        Intent i = new Intent(ctx, OnwardWidgetProvider.class);
        i.setAction(AppWidgetManager.ACTION_APPWIDGET_UPDATE);
        int[] ids = AppWidgetManager.getInstance(ctx).getAppWidgetIds(new ComponentName(ctx, OnwardWidgetProvider.class));
        i.putExtra(AppWidgetManager.EXTRA_APPWIDGET_IDS, ids);
        ctx.sendBroadcast(i);
        call.resolve(new JSObject());
    }
}
