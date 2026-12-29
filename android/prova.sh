#!/bin/bash
# Prova sull'emulatore: installa, apre, gioca, aggiorna e fotografa.
F=uscita/prova; mkdir -p $F; foto() { timeout 20 adb exec-out screencap -p > "$F/$1.png"; }
A=com.meridiana.gioco; apri() { adb shell am start -W -n $A/.Gioco | grep -E "Status|TotalTime" >> $F/avvio.txt; }
adb shell settings put secure immersive_mode_confirmations confirmed
adb shell settings put global hide_error_dialogs 1; sleep 20
# 1. aggiornamento: una versione vecchia e riconoscibile (colori invertiti) deve diventare quella del sito
for i in 1 2 3 4 5 6 7 8 9 10; do adb shell ping -c1 -W2 github.com >/dev/null && break; sleep 3; done
adb shell settings put global animator_duration_scale 1; adb install -r vecchia.apk; apri; sleep 3; foto 1-aggiornamento; for i in $(seq 1 30); do sleep 2; foto 1-aggiornamento-$i; adb logcat -d -s Meridiana | grep -q Pronta && break; done; sleep 15; foto 2-aggiornata
adb logcat -d -s Meridiana chromium | tail -40 > $F/aggiornamento.txt; adb uninstall $A
# 2. versione vera: mazzo, tutorial, invito, Indietro
adb install -r prova.apk; adb logcat -c; adb shell settings put global animator_duration_scale 0; apri; sleep 1; foto 3-caricamento; sleep 9
adb shell input swipe 300 1600 300 1600 90; sleep 3; foto 4-mazzo; sleep 7; foto 4-mazzo-dopo; adb shell input tap 572 664; sleep 3; foto 4-ottenuto; adb shell input keyevent 4; sleep 1
adb shell am force-stop $A; timeout 20 adb shell screenrecord --size 540x1200 --time-limit 9 /sdcard/a.mp4 & R=$!; sleep 1; apri; sleep 11; kill $R; timeout 20 adb pull /sdcard/a.mp4 $F/8-apertura.mp4; foto 8-principale; adb shell am force-stop $A; adb shell am start -n $A/.Gioco; for i in 1 2 3 4 5 6 7 8 9; do foto 8-apertura-$i; done
adb shell am start -a android.intent.action.VIEW -d meridiana://sfida/ABCDE; sleep 2; foto 5-invito
adb shell settings put system accelerometer_rotation 0; adb shell settings put system user_rotation 1; sleep 4; foto 6-orizzontale
adb shell settings put system user_rotation 0; sleep 3; adb shell input keyevent 4; sleep 2; foto 7-indietro
adb shell pidof $A >> $F/avvio.txt
adb shell dumpsys package $A | grep -E "versionCode|targetSdk" > $F/pacchetto.txt
adb logcat -d | grep -E "chromium|AndroidRuntime|$A" | grep -v WindowManager | tail -200 > $F/registro.txt
