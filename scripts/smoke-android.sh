#!/usr/bin/env bash
# Installs the published APK on a running emulator, opens it, walks through every tab and shares a backup file.
set -eu
adb install public/downloads/chalkdesk.apk
adb logcat -c
adb shell am start -W -n com.chalkdesk.app/.MainActivity
see() { for _ in $(seq 1 20); do adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1 || true; adb shell cat /sdcard/u.xml > u.xml 2>/dev/null || true; grep -q "$1" u.xml && return 0; sleep 3; done; echo "::error::never saw: $1. On screen: $(grep -oE '(text|content-desc)="[^"]+"' u.xml | cut -d'"' -f2 | tr '\n' '|' | cut -c1-900) Bounds: ${X:-} ${Y:-} of $(adb shell wm size | tr -d '\r') Crash: $(adb logcat -d -b crash | grep -vE "^-" | cut -c32-190 | head -14 | tr '\n' '|')"; adb exec-out screencap -p > smoke.png; adb logcat -d | tail -200; return 1; }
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
tap "Classes"
see "Add a class"
tap "Papers"
see "Pick a topic first"
tap "Settings"
see "Larger text"
# Scroll from the middle of the screen: from the edge it would be Android's home gesture.
read -r W H < <(adb shell wm size | tail -1 | grep -oE '[0-9]+x[0-9]+' | tr x ' ')
for _ in 1 2 3 4; do adb shell input swipe $((W / 2)) $((H * 6 / 10)) $((W / 2)) $((H * 3 / 10)) 400; sleep 1; done
see "Save backup"
tap "Save backup"
# Files leave the app through Android's share sheet.
see "chalkdesk-backup"
adb exec-out screencap -p > smoke.png
adb shell pidof com.chalkdesk.app
