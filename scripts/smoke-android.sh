#!/usr/bin/env bash
# Installs the published APK on a running emulator, opens it and walks past the first screen.
set -eu
adb install public/downloads/chalkdesk.apk
adb logcat -c
adb shell am start -W -n com.chalkdesk.app/.MainActivity
see() { for _ in $(seq 1 20); do adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1 || true; adb shell cat /sdcard/u.xml > u.xml 2>/dev/null || true; grep -q "$1" u.xml && return 0; sleep 3; done; echo "::error::never saw: $1. On screen: $(grep -oE '(text|content-desc)="[^"]+"' u.xml | cut -d'"' -f2 | tr '\n' '|' | cut -c1-900) Errors: $(adb logcat -d | grep -E "Capacitor/Console|AndroidRuntime|Capacitor.*(E|rror)" | tail -5 | tr '\n' '|' | cut -c1-900)"; adb exec-out screencap -p > smoke.png; adb logcat -d | tail -200; return 1; }
see "Parent-teacher meeting"
adb exec-out screencap -p > smoke.png
tap() {
  read -r X Y < <(python3 - "$1" <<'P'
import re, sys
b = re.search(r'text="' + re.escape(sys.argv[1]) + r'"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', open('u.xml').read())
a = list(map(int, b.groups())); print((a[0] + a[2]) // 2, (a[1] + a[3]) // 2)
P
)
  adb shell input tap "$X" "$Y"
}
tap "Parent-teacher meeting"
see "Write message"
# No access code is set, so a reply from the live server proves the installed app can reach it.
tap "Write message"
see "access code is not right\|not set up yet"
adb exec-out screencap -p > smoke.png
adb shell input keyevent BACK
see "What do you need to write"
tap "Marks"
see "Add a class"
tap "Settings"
see "Larger text"
adb shell input swipe 500 1500 500 200 300
adb shell input swipe 500 1500 500 200 300
sleep 2
see "Save backup"
tap "Save backup"
# Files leave the app through Android's share sheet.
see "chalkdesk-backup"
adb exec-out screencap -p > smoke.png
adb shell pidof com.chalkdesk.app
