#!/bin/bash
# Prova sull'emulatore: installa, apre, tocca e fotografa.
F=uscita/prova; mkdir -p $F; foto() { adb exec-out screencap -p > "$F/$1.png"; }
A=com.meridiana.gioco
adb logcat -c; adb install -r prova.apk
adb shell am start -W -n $A/.Gioco > $F/avvio.txt; sleep 1; foto 1-caricamento; sleep 14; foto 2-pronta
adb shell input swipe 500 1800 500 900 300; sleep 2; foto 3-scorsa
# invito e tasto Indietro
adb shell am start -W -a android.intent.action.VIEW -d meridiana://sfida/ABCDE >> $F/avvio.txt; sleep 3; foto 4-invito
adb shell input keyevent 4; sleep 2; foto 5-indietro
# senza rete
adb shell am force-stop $A; adb shell cmd connectivity airplane-mode enable; adb shell am start -W -n $A/.Gioco >> $F/avvio.txt; sleep 12; foto 6-senza-rete
adb shell cmd connectivity airplane-mode disable
adb shell settings put system accelerometer_rotation 0; adb shell settings put system user_rotation 1; sleep 4; foto 7-orizzontale
adb shell dumpsys package $A | grep -E "versionCode|targetSdk" > $F/pacchetto.txt
adb logcat -d | grep -E "chromium|AndroidRuntime|$A|MeridianaApp" | tail -200 > $F/registro.txt
