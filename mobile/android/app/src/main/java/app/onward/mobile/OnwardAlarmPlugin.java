package app.onward.mobile;

import android.Manifest;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import org.json.JSONObject;

/** Lets the web app hand its upcoming "alarm" reminders to Android's alarm clock. */
@CapacitorPlugin(name = "OnwardAlarm", permissions = {
        @Permission(alias = "notifications", strings = {Manifest.permission.POST_NOTIFICATIONS})
})
public class OnwardAlarmPlugin extends Plugin {
    private static String pendingId = null;

    static void remember(Intent i) {
        if (i != null && i.hasExtra("alarmId")) pendingId = i.getStringExtra("alarmId");
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        remember(intent);
        if (pendingId != null) notifyListeners("alarmOpen", new JSObject().put("id", pendingId), true);
    }

    /** json: {"<key>": {"at": ms, "title": "...", "body": "...", "id": "<record id>"}} */
    @PluginMethod
    public void set(PluginCall call) {
        try {
            AlarmStore.replace(getContext(), new JSONObject(call.getString("json", "{}")));
            call.resolve(status());
        } catch (Exception e) {
            call.reject(String.valueOf(e.getMessage()));
        }
    }

    @PluginMethod
    public void launch(PluginCall call) {
        JSObject r = new JSObject();
        r.put("id", pendingId == null ? "" : pendingId);
        pendingId = null;
        call.resolve(r);
    }

    @PluginMethod
    public void check(PluginCall call) {
        call.resolve(status());
    }

    @PluginMethod
    public void request(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("notifications") != PermissionState.GRANTED) {
            requestPermissionForAlias("notifications", call, "afterPerm");
        } else {
            call.resolve(status());
        }
    }

    @PermissionCallback
    private void afterPerm(PluginCall call) {
        call.resolve(status());
    }

    private JSObject status() {
        Context c = getContext();
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        boolean notif = nm != null && nm.areNotificationsEnabled();
        boolean full = true;
        if (Build.VERSION.SDK_INT >= 34 && nm != null) full = nm.canUseFullScreenIntent();
        return new JSObject().put("notifications", notif).put("fullScreen", full);
    }
}
