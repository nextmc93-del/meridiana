#!/bin/bash
# Compila l'app Android (senza firma): costruisci.sh <cartella del sito> <uscita.apk>. Serve ANDROID_HOME.
set -euo pipefail
qui=$(cd "$(dirname "$0")" && pwd); sito=$(cd "$1" && pwd); uscita=$(realpath -m "$2"); N=${VERSIONE:-$(cat "$qui/versione")}
T=$(ls -d "$ANDROID_HOME"/build-tools/35* | tail -1); P=$ANDROID_HOME/platforms/android-35/android.jar
t=$(mktemp -d); mkdir -p "$t/assets/gioco" "$t/classi" "$t/dex" "$t/gen/com/meridiana/gioco"
python3 - "$sito" "$t/assets/gioco" <<'P'
import json, pathlib, shutil, sys
s, d = map(pathlib.Path, sys.argv[1:])
for f in [*json.loads((s / 'elenco.json').read_text())['file'], 'elenco.json']:
    (d / f).parent.mkdir(parents=True, exist_ok=True); shutil.copyfile(s / f, d / f)
P
echo "package com.meridiana.gioco; class BuildVersione { static final int NUMERO = $N; }" > "$t/gen/com/meridiana/gioco/BuildVersione.java"
"$T/aapt2" compile --dir "$qui/res" -o "$t/res.zip"
"$T/aapt2" link -I "$P" --manifest "$qui/AndroidManifest.xml" -A "$t/assets" --min-sdk-version 24 --target-sdk-version 35 --version-code "$N" --version-name "1.$N" -0 webp -0 mp3 -0 png -0 woff2 -o "$t/base.apk" "$t/res.zip"
javac -nowarn -source 11 -target 11 -encoding utf-8 -cp "$P" -d "$t/classi" "$qui"/java/com/meridiana/gioco/*.java "$t"/gen/com/meridiana/gioco/*.java
"$T/d8" --release --min-api 24 --lib "$P" --output "$t/dex" $(find "$t/classi" -name '*.class')
(cd "$t/dex" && zip -q "$t/base.apk" classes.dex)
"$T/zipalign" -f -p 4 "$t/base.apk" "$uscita"; rm -rf "$t"; ls -la "$uscita"
