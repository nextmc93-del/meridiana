#!/bin/bash
# Prova sull'emulatore: installa, apre, gioca, aggiorna e fotografa.
F=uscita/prova; mkdir -p $F; foto() { adb exec-out screencap -p > "$F/$1.png"; }
A=com.meridiana.gioco; apri() { adb shell am start -W -n $A/.Gioco | grep -E "Status|TotalTime" >> $F/avvio.txt; }
adb shell settings put secure immersive_mode_confirmations confirmed
# 1. aggiornamento: una versione vecchia e riconoscibile (colori invertiti) deve diventare quella del sito
adb install -r vecchia.apk; apri; sleep 6; foto 1-vecchia; sleep 24; foto 2-aggiornata; adb uninstall $A
# 2. versione vera: mazzo, tutorial, invito, Indietro
adb install -r prova.apk; adb logcat -c; apri; sleep 1; foto 3-caricamento; sleep 9
adb shell input tap 300 1150; sleep 3; foto 4-mazzo
adb shell am start -a android.intent.action.VIEW -d meridiana://sfida/ABCDE; sleep 2; foto 5-invito
adb shell settings put system accelerometer_rotation 0; adb shell settings put system user_rotation 1; sleep 4; foto 6-orizzontale
adb shell settings put system user_rotation 0; sleep 3; adb shell input keyevent 4; sleep 2; foto 7-indietro
adb shell pidof $A >> $F/avvio.txt
adb shell dumpsys package $A | grep -E "versionCode|targetSdk" > $F/pacchetto.txt
adb logcat -d | grep -E "chromium|AndroidRuntime|$A" | grep -v WindowManager | tail -200 > $F/registro.txt
