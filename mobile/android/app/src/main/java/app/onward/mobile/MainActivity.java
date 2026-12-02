package app.onward.mobile;

import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(OnwardWidgetPlugin.class);
        registerPlugin(OnwardAlarmPlugin.class);
        super.onCreate(savedInstanceState);
        // Opened by an alarm: show over the lock screen and light the screen.
        if (getIntent() != null && getIntent().hasExtra("alarmId")) {
            lightScreen();
            OnwardAlarmPlugin.remember(getIntent());
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        if (intent != null && intent.hasExtra("alarmId")) {
            lightScreen();
        }
        super.onNewIntent(intent);
    }

    private void lightScreen() {
        if (Build.VERSION.SDK_INT >= 27) {
            setShowWhenLocked(true);
            setTurnScreenOn(true);
        }
    }
}
