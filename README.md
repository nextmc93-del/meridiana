# Meridiana

Gioco di carte collezionabili in italiano: duelli contro il computer, modalità storia e sfide a distanza tra due persone.

Il sito è fatto di soli file statici (GitHub Pages) e si installa come app dal browser. Le sfide a distanza usano un collegamento diretto tra i due dispositivi con [PeerJS](https://peerjs.com) (licenza MIT, in `peerjs-LICENSE`).

Testi, regole e illustrazioni: tutti i diritti riservati.

L'app Android (`android/`) contiene tutto il gioco e scarica da sola gli aggiornamenti da questo sito. Si compila con `android/costruisci.sh`; l'APK firmata è `Meridiana.apk`.

Dentro l’app le illustrazioni sono in AVIF (le prepara `android/alleggerisci.py`) e pesano un terzo in meno; sul sito restano in WebP. La compilazione si ferma se l’APK supera 95 MiB, perché GitHub rifiuta i file oltre 100.
