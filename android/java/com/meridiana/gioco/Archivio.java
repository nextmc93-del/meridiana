package com.meridiana.gioco;

import android.content.Context;
import android.net.Uri;
import android.os.SystemClock;
import android.util.Log;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileNotFoundException;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicLong;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONObject;

/**
 * I file del gioco: quelli dentro l'app, più quelli scaricati con gli aggiornamenti.
 * elenco.json dice versione (n), versione minima dell'app (apk) e impronta di ogni file; un file scaricato si chiama come la sua impronta.
 */
class Archivio {
  static final String SITO = "https://nextmc93-del.github.io/meridiana/";
  private final Context c;
  private final File cartella;
  private final Map<String, String> dentro = new HashMap<>(); // impronta -> file nell'app
  // Le illustrazioni dentro l'app sono in AVIF, più leggere; per il gioco si chiamano sempre .webp, come sul sito
  private final Set<String> leggere = new HashSet<>();
  private final boolean avif;
  private volatile Map<String, String> file = Collections.emptyMap(); // nome -> impronta
  private volatile int n, nPronto, apk, nCorso;
  private volatile boolean cercando;
  private volatile String stato = "fermo";
  private volatile long ultima = -1, totale;
  private final AtomicLong fatti = new AtomicLong();
  private final Object attesa = new Object();

  Archivio(Context c) {
    this.c = c;
    cartella = new File(c.getNoBackupFilesDir(), "gioco");
    cartella.mkdirs();
    avif = capisceAvif(c);
    if (!appValida()) fileApp().delete();
    try {
      JSONObject o = new JSONObject(new String(tutto(c.getAssets().open("gioco/elenco.json")), "UTF-8"));
      for (Map.Entry<String, String> e : mappa(o).entrySet()) dentro.put(e.getValue(), e.getKey());
      String[] l = c.getAssets().list("gioco/carte");
      if (l != null) for (String f : l) if (f.endsWith(".avif")) leggere.add("carte/" + f.substring(0, f.length() - 5) + ".webp");
      usa(o);
    } catch (Exception e) { throw new RuntimeException(e); }
  }

  private static Map<String, String> mappa(JSONObject o) throws Exception {
    JSONObject f = o.getJSONObject("file");
    Map<String, String> m = new HashMap<>();
    for (Iterator<String> i = f.keys(); i.hasNext(); ) { String k = i.next(); m.put(k, f.getString(k)); }
    return m;
  }

  private void usa(JSONObject o) throws Exception { file = mappa(o); n = o.getInt("n"); apk = Math.max(apk, o.optInt("apk")); }

  private boolean presente(String impronta) { return dentro.containsKey(impronta) || new File(cartella, impronta).isFile(); }

  /** Passa all'ultima versione scaricata per intero e butta i file che non servono più. */
  synchronized void applica() {
    try {
      File e = new File(cartella, "elenco.json");
      if (e.isFile()) {
        JSONObject o = new JSONObject(new String(tutto(new FileInputStream(e)), "UTF-8"));
        boolean intero = o.getInt("n") > n;
        if (intero) for (String i : mappa(o).values()) if (!presente(i)) { intero = false; break; }
        if (intero) usa(o); else if (o.getInt("n") < n) e.delete();
      }
    } catch (Exception ignora) { }
    nPronto = 0;
    Log.i("Meridiana", "In uso la versione " + n);
    if (cercando) return;
    Set<String> buoni = new HashSet<>(file.values());
    File[] l = cartella.listFiles();
    if (l != null) for (File f : l) if (!f.getName().equals("elenco.json") && (!buoni.contains(f.getName()) || dentro.containsKey(f.getName()))) f.delete();
  }

  boolean pronto() { return nPronto > n; }
  int apkNuova() { return apk; }

  // La nuova versione dell'app: "" niente, permesso, scarica, installa, conferma, errore
  private volatile String app = "";
  private volatile long appFatti, appTotale;
  File fileApp() { return new File(c.getCacheDir(), "Meridiana.apk"); }
  void statoApp(String s) { app = s; }
  String statoApp() { return "{\"s\":\"" + app + "\",\"fatti\":" + appFatti + ",\"totale\":" + appTotale + "}"; }

  /** Scarica l'APK del sito e controlla che sia questa app in una versione più nuova; la firma la verifica Android. */
  synchronized void scaricaApp(Runnable pronta) {
    if (app.equals("scarica") || app.equals("installa")) return;
    app = "scarica"; appFatti = 0;
    new Thread(() -> {
      for (int prova = 0; ; prova++) {
        HttpURLConnection h = null;
        try {
          if (!appValida()) {
            h = (HttpURLConnection) new URL(SITO + "Meridiana.apk?v=" + apk).openConnection();
            h.setConnectTimeout(15000); h.setReadTimeout(30000); h.setUseCaches(false);
            if (h.getResponseCode() != 200) throw new IOException("" + h.getResponseCode());
            appTotale = h.getContentLengthLong(); long t = 0;
            try (InputStream a = h.getInputStream(); FileOutputStream o = new FileOutputStream(fileApp())) {
              byte[] b = new byte[1 << 17];
              for (int k; (k = a.read(b)) > 0; ) { o.write(b, 0, k); appFatti = t += k; }
            }
            if (!appValida()) throw new IOException("APK non valida o ancora vecchia");
          }
          Log.i("Meridiana", "App scaricata: " + fileApp().length() + " byte"); pronta.run(); return;
        } catch (Exception e) {
          Log.w("Meridiana", "App non scaricata: " + e);
          if (prova == 2) { app = "errore"; fileApp().delete(); return; }
          SystemClock.sleep(4000L << prova);
        } finally { if (h != null) h.disconnect(); }
      }
    }).start();
  }
  private boolean appValida() {
    android.content.pm.PackageInfo i = fileApp().isFile() ? c.getPackageManager().getPackageArchiveInfo(fileApp().getPath(), 0) : null;
    return i != null && c.getPackageName().equals(i.packageName) && i.versionCode > BuildVersione.NUMERO;
  }

  int numero() { return n; }

  /** A che punto è l'aggiornamento: fermo, cerca, scarica, riprova, pronta, errore; con i byte scaricati e quelli da scaricare. */
  String stato() {
    return "{\"s\":\"" + (pronto() ? "pronta" : stato) + "\",\"fatti\":" + fatti.get() + ",\"totale\":" + totale + "}";
  }

  /** Cerca un aggiornamento e lo scarica in sottofondo, al massimo ogni dieci minuti se non è chiesto a mano. */
  void cerca(boolean subito, Runnable cambiato, Runnable fatto) {
    long ora = SystemClock.elapsedRealtime();
    synchronized (attesa) {
      if (cercando) { if (subito) attesa.notifyAll(); return; }
      if (pronto() || !subito && ultima >= 0 && ora - ultima < 600000) return;
      cercando = true; ultima = ora; stato = "cerca";
    }
    new Thread(() -> {
      for (int prova = 0; ; prova++) {
        try {
          aggiorna(cambiato);
          stato = "fermo"; cercando = false;
          if (pronto() || apk > BuildVersione.NUMERO) fatto.run();
          return;
        } catch (Exception e) {
          // Rete assente o instabile: altri tre tentativi, poi alla prossima apertura. Quello che è arrivato resta.
          Log.w("Meridiana", "Aggiornamento rimandato: " + e);
          boolean iniziato = !stato.equals("cerca") && !stato.equals("errore");
          stato = iniziato && prova < 3 ? "riprova" : "errore";
          if (prova == 3) { ultima = -1; cercando = false; return; }
          synchronized (attesa) { try { attesa.wait(8000L << prova); } catch (InterruptedException ignora) { } }
        }
      }
    }).start();
  }

  private void aggiorna(Runnable cambiato) throws Exception {
    byte[] b = rete(SITO + "elenco.json?t=" + System.currentTimeMillis(), null);
    JSONObject o = new JSONObject(new String(b, "UTF-8")), peso = o.optJSONObject("peso");
    apk = Math.max(apk, o.optInt("apk"));
    if (o.getInt("n") <= n) return;
    Map<String, String> mancano = new HashMap<>(); // impronta -> nome
    long t = 0;
    for (Map.Entry<String, String> e : mappa(o).entrySet())
      if (!presente(e.getValue()) && mancano.put(e.getValue(), e.getKey()) == null) t += peso == null ? 0 : peso.optLong(e.getKey());
    // Dopo un'interruzione si riparte da dove si era: la percentuale non torna indietro
    if (o.getInt("n") != nCorso || totale < t) { nCorso = o.getInt("n"); totale = t; }
    fatti.set(totale - t); stato = "scarica"; cambiato.run();
    Log.i("Meridiana", "Da scaricare: " + mancano.size() + " file, " + t + " byte");
    ExecutorService mani = Executors.newFixedThreadPool(4);
    try {
      List<Future<?>> l = new ArrayList<>();
      for (Map.Entry<String, String> e : mancano.entrySet()) l.add(mani.submit(() -> { insisti(e.getValue(), e.getKey()); return null; }));
      for (Future<?> f : l) f.get();
    } finally { mani.shutdownNow(); mani.awaitTermination(40, TimeUnit.SECONDS); }
    scrivi(b, "elenco.json");
    nPronto = o.getInt("n");
    Log.i("Meridiana", "Pronta la versione " + nPronto);
  }

  /** Un file che non arriva si richiede altre due volte, senza fermare gli altri. */
  private void insisti(String nome, String impronta) throws Exception {
    for (int i = 0; ; i++) {
      try { scarica(nome, impronta); return; }
      catch (IOException e) { if (i == 2) throw e; Thread.sleep(700L << i); }
    }
  }

  private void scarica(String nome, String impronta) throws Exception {
    AtomicLong miei = new AtomicLong();
    byte[] b;
    try { b = rete(SITO + Uri.encode(nome, "/") + "?h=" + impronta, miei); }
    catch (IOException e) { fatti.addAndGet(-miei.get()); throw e; }
    StringBuilder s = new StringBuilder();
    for (byte x : MessageDigest.getInstance("SHA-256").digest(b)) s.append(String.format("%02x", x));
    if (!s.toString().startsWith(impronta)) { fatti.addAndGet(-b.length); throw new IOException(nome); }
    scrivi(b, impronta);
  }

  private void scrivi(byte[] b, String nome) throws IOException {
    File t = new File(cartella, nome + ".parte");
    try (FileOutputStream f = new FileOutputStream(t)) { f.write(b); f.getFD().sync(); }
    if (!t.renameTo(new File(cartella, nome))) throw new IOException(nome);
  }

  private byte[] rete(String u, AtomicLong conto) throws IOException {
    HttpURLConnection h = (HttpURLConnection) new URL(u).openConnection();
    h.setConnectTimeout(15000); h.setReadTimeout(30000); h.setUseCaches(false);
    try { if (h.getResponseCode() != 200) throw new IOException(u); return tutto(h.getInputStream(), conto); } finally { h.disconnect(); }
  }

  private byte[] tutto(InputStream i) throws IOException { return tutto(i, null); }
  private byte[] tutto(InputStream i, AtomicLong conto) throws IOException {
    try (InputStream a = i) {
      ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[65536];
      for (int k; (k = a.read(b)) > 0; ) { o.write(b, 0, k); if (conto != null) { conto.addAndGet(k); fatti.addAndGet(k); } }
      return o.toByteArray();
    }
  }

  /** Una WebView vecchia non legge gli AVIF: per lei quelle illustrazioni arrivano dal sito. */
  private static boolean capisceAvif(Context c) {
    try {
      Matcher m = Pattern.compile("Chrome/(\\d+)").matcher(WebSettings.getDefaultUserAgent(c));
      return m.find() && Integer.parseInt(m.group(1)) >= 90;
    } catch (RuntimeException e) { return false; }
  }

  /** Il file nell'app che corrisponde al nome, oppure null se è tra quelli scaricati. */
  private String interno(String nome) throws IOException {
    String i = file.get(nome);
    if (i == null) throw new FileNotFoundException(nome);
    return dentro.get(i);
  }

  InputStream apri(String nome) throws IOException {
    String d = interno(nome);
    if (d == null) return new FileInputStream(new File(cartella, file.get(nome)));
    return c.getAssets().open("gioco/" + (leggere.contains(d) ? d.substring(0, d.length() - 5) + ".avif" : d));
  }

  /** Risponde al gioco con i file del telefono; null = indirizzo esterno, ci pensa la rete. */
  WebResourceResponse rispondi(Uri u) {
    if (!u.toString().startsWith(SITO)) return null;
    String nome = u.getPath().substring("/meridiana/".length());
    if (nome.isEmpty()) nome = "index.html";
    Map<String, String> testa = new HashMap<>();
    testa.put("Cache-Control", "no-cache");
    try {
      String d = interno(nome); boolean leggera = d != null && leggere.contains(d);
      if (leggera && !avif) return null;
      return new WebResourceResponse(leggera ? "image/avif" : tipo(nome), testo(nome) ? "utf-8" : null, 200, "OK", testa, apri(nome));
    } catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Assente", testa, new ByteArrayInputStream(new byte[0])); }
  }

  private static boolean testo(String n) { return n.matches(".*\\.(html|js|css|json|svg|webmanifest)"); }
  private static String tipo(String n) {
    switch (n.substring(n.lastIndexOf('.') + 1)) {
      case "html": return "text/html"; case "js": return "text/javascript"; case "css": return "text/css";
      case "json": case "webmanifest": return "application/json"; case "svg": return "image/svg+xml";
      case "webp": return "image/webp"; case "png": return "image/png"; case "woff2": return "font/woff2";
      case "mp3": return "audio/mpeg"; case "wav": return "audio/wav"; case "flac": return "audio/flac"; default: return "application/octet-stream";
    }
  }
}
