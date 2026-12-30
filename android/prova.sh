#!/bin/bash
# Prova sull'emulatore: installa, apre, gioca, aggiorna e fotografa.
F=uscita/prova; mkdir -p $F; foto() { timeout 20 adb exec-out screencap -p > "$F/$1.png"; }
A=com.meridiana.gioco; apri() { adb shell am start -W -n $A/.Gioco | grep -E "Status|TotalTime" >> $F/avvio.txt; }
adb shell settings put secure immersive_mode_confirmations confirmed
adb shell settings put global hide_error_dialogs 1; adb shell wm size 540x1200; adb shell wm density 210; sleep 20
if [ -z "${SOLO_APP:-}" ]; then
# 1. aggiornamento: una versione vecchia e riconoscibile (colori invertiti) deve diventare quella del sito
for i in 1 2 3 4 5 6 7 8 9 10; do adb shell ping -c1 -W2 github.com >/dev/null && break; sleep 3; done
adb shell settings put global animator_duration_scale 1; adb install -r vecchia.apk; apri; sleep 3; foto 1-aggiornamento; for i in $(seq 1 30); do sleep 2; foto 1-aggiornamento-$i; adb logcat -d -s Meridiana | grep -q Pronta && break; done; sleep 15; foto 2-aggiornata
adb logcat -d -s Meridiana chromium | tail -40 > $F/aggiornamento.txt; adb uninstall $A
# 2. versione vera: mazzo, tutorial, invito, Indietro
adb install -r prova.apk; adb logcat -c; adb shell settings put global animator_duration_scale 0; apri; sleep 1; foto 3-caricamento; sleep 9
adb shell input tap 150 800; sleep 3; foto 4-mazzo; sleep 7; foto 4-mazzo-dopo; adb shell input keyevent 4; sleep 1
adb shell am start -a android.intent.action.VIEW -d meridiana://sfida/ABCDE; sleep 2; foto 5-invito
adb shell settings put system accelerometer_rotation 0; adb shell settings put system user_rotation 1; sleep 4; foto 6-orizzontale
adb shell settings put system user_rotation 0; sleep 3; adb shell input keyevent 4; sleep 2; foto 7-indietro
adb shell pidof $A >> $F/avvio.txt
adb shell dumpsys package $A | grep -E "versionCode|targetSdk" > $F/pacchetto.txt
adb logcat -d | grep -E "chromium|AndroidRuntime|$A" | grep -v WindowManager | tail -200 > $F/registro.txt
# 3. apertura con una partita già iniziata, animazioni del telefono spente; schermo piccolo perché qui la grafica la fa il processore
adb shell am force-stop $A; sleep 2; apri; sleep 8
adb shell input tap 150 800; sleep 3; adb shell input tap 286 332; sleep 4; foto 8-ottenuto
adb shell am force-stop $A; sleep 1; adb shell am start -n $A/.Gioco; for i in $(seq 1 30); do foto 8-apertura-$i; sleep .2; done
timeout 20 adb logcat -d | grep -E "chromium|AndroidRuntime|$A" | grep -v WindowManager | tail -100 > $F/registro-2.txt
fi
# 4. l'app che aggiorna se stessa. Prima lo scaricamento dal sito (la firma di prova è diversa: Android deve rifiutarla), poi l'installazione di una versione firmata uguale
adb uninstall $A; adb logcat -c; adb install -r mini-1.apk; adb shell appops set $A REQUEST_INSTALL_PACKAGES allow; apri; sleep 12
adb shell am start -a android.intent.action.VIEW -d meridiana://aggiorna; for i in $(seq 1 25); do sleep 2; adb logcat -d -s Meridiana | grep -q "Installazione: esito" && break; done; foto 9-rifiutata
adb logcat -d | grep -E "Illustrazione|Tipo image" | tail -4 > $F/app.txt; adb logcat -d -s Meridiana | tail -8 >> $F/app.txt; adb uninstall $A; adb install -r mini-3.apk; adb shell appops set $A REQUEST_INSTALL_PACKAGES allow; apri; sleep 12; adb logcat -c
adb root; sleep 3; adb push mini-99.apk /data/data/$A/cache/Meridiana.apk; U=$(adb shell stat -c %u /data/data/$A | tr -d '\r'); adb shell "chown $U:$U /data/data/$A/cache/Meridiana.apk; restorecon /data/data/$A/cache/Meridiana.apk"
adb shell dumpsys package $A | grep versionCode >> $F/app.txt; adb shell am start -a android.intent.action.VIEW -d meridiana://aggiorna; sleep 15; foto 9-installa
adb logcat -d | grep -E "Meridiana|AndroidRuntime" | tail -8 >> $F/app.txt; adb shell dumpsys package $A | grep versionCode >> $F/app.txt
