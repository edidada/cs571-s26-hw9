#!/usr/bin/env bash
set -euo pipefail
# The original entry is exported before this temporary validation entry is used.
node -e "const fs=require('fs');const p=JSON.parse(fs.readFileSync('package.json'));p.main='validation/entry.js';fs.writeFileSync('package.json',JSON.stringify(p));"
export EXPO_PUBLIC_CS571_BADGER_ID=fixture-only
export CI=1
npx expo start --go --localhost --port 8081 > output/android/metro.log 2>&1 &
metro_pid=$!
trap 'kill "$metro_pid" 2>/dev/null || true; adb logcat -d > output/android/logcat.txt; git checkout -- package.json' EXIT
for attempt in {1..90}; do
  if curl --fail --silent http://127.0.0.1:8081/status | grep -q packager-status:running; then break; fi
  sleep 2
done
curl --fail --silent http://127.0.0.1:8081/status | grep -q packager-status:running
adb install /tmp/expo-go.apk
adb reverse tcp:8081 tcp:8081
adb shell am start -W -a android.intent.action.VIEW -d exp://127.0.0.1:8081
sleep 3
adb shell am start -W -a android.intent.action.VIEW -d exp://127.0.0.1:8081
(for part in 1 2 3; do adb shell screenrecord --size 540x960 --time-limit 180 /sdcard/hw9-demo-$part.mp4; done) &
record_pid=$!
python validation/android.py 2>&1 | tee output/android/checks.log
kill "$record_pid" 2>/dev/null || true
adb shell pkill -INT screenrecord || true
sleep 2
adb logcat -d > output/android/logcat.txt
python validation/check-events.py
for part in 1 2 3; do adb pull /sdcard/hw9-demo-$part.mp4 output/android/hw9-demo-$part.mp4 || true; done
