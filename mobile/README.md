# Onward for Android

A thin Android app around your deployed Onward site, plus a home-screen widget that shows today's progress and the next five tasks.

The app loads your live site (`server.url` in `capacitor.config.json`), so every Onward update shows up without rebuilding the APK. Only the widget and the native shell live here.

## One-time setup

1. Deploy Onward (`npx wrangler deploy`) and note its URL.
2. Put that URL in `capacitor.config.json` as `server.url`.
3. Install Android Studio (it brings the Android SDK and a JDK).
4. In this folder run:

```
npm install
npx cap sync android
npx cap open android
```

5. In Android Studio press Run with your phone plugged in (USB debugging on), or Build > Build APK(s) and install the file.
6. Long-press your home screen > Widgets > Onward > Today.

The widget updates whenever you open Onward or change a task in it. It does not poll in the background, so it shows the state from the last time the app was open.

## Alarms

Reminders set to **Alarm** are scheduled with Android's alarm clock (`AlarmManager.setAlarmClock`), so they ring on the alarm stream even when the app is closed. They are refreshed each time Onward is open, and restored after a reboot. Rebuild and reinstall the APK after pulling this change, then open Onward once and allow notifications. On Android 14+, also allow "Full screen notifications" for Onward in system settings so it can light the lock screen. Snooze is on the notification.
