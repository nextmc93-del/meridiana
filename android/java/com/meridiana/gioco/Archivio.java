package com.meridiana.gioco;

import android.content.Context;
import android.net.Uri;
import android.os.SystemClock;
import android.util.Log;
import android.webkit.WebResourceResponse;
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
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.Map;
import java.util.Set;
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
  private volatile Map<String, String> file = Collections.emptyMap(); // nome -> impronta
  private volatile int n, nPronto, apk;
  private volatile boolean cercando;
  private long ultima = -1;

  Archivio(Context c) {
    this.c = c;
    cartella = new File(c.getNoBackupFilesDir(), "gioco");
    cartella.mkdirs();
    try {
      JSONObject o = new JSONObject(new String(tutto(c.getAssets().open("gioco/elenco.json")), "UTF-8"));
      for (Map.Entry<String, String> e : mappa(o).entrySet()) dentro.put(e.getValue(), e.getKey());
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

  /** Cerca un aggiornamento e lo scarica in sottofondo, al massimo ogni dieci minuti. */
  void cerca(Runnable fatto) { cerca(fatto, 0); }
  private void cerca(Runnable fatto, int prova) {
    long ora = SystemClock.elapsedRealtime();
    if (cercando || ultima >= 0 && ora - ultima < 600000) return;
    cercando = true; ultima = ora;
    new Thread(() -> {
      try {
        byte[] b = rete(SITO + "elenco.json?t=" + System.currentTimeMillis());
        JSONObject o = new JSONObject(new String(b, "UTF-8"));
        apk = Math.max(apk, o.optInt("apk"));
        if (o.getInt("n") > n) {
          for (Map.Entry<String, String> e : mappa(o).entrySet()) if (!presente(e.getValue())) scarica(e.getKey(), e.getValue());
          scrivi(b, "elenco.json");
          nPronto = o.getInt("n");
          Log.i("Meridiana", "Pronta la versione " + nPronto);
        }
        if (pronto() || apk > BuildVersione.NUMERO) fatto.run();
      } catch (Exception e) {
        // Rete assente o instabile: altri tre tentativi, poi alla prossima apertura
        Log.w("Meridiana", "Aggiornamento rimandato: " + e);
        ultima = -1; cercando = false;
        if (prova < 3) { SystemClock.sleep(8000L << prova); cerca(fatto, prova + 1); }
        return;
      }
      cercando = false;
    }).start();
  }

  private void scarica(String nome, String impronta) throws Exception {
    byte[] b = rete(SITO + Uri.encode(nome, "/") + "?h=" + impronta);
    StringBuilder s = new StringBuilder();
    for (byte x : MessageDigest.getInstance("SHA-256").digest(b)) s.append(String.format("%02x", x));
    if (!s.toString().startsWith(impronta)) throw new IOException(nome);
    scrivi(b, impronta);
  }

  private void scrivi(byte[] b, String nome) throws IOException {
    File t = new File(cartella, nome + ".parte");
    try (FileOutputStream f = new FileOutputStream(t)) { f.write(b); f.getFD().sync(); }
    if (!t.renameTo(new File(cartella, nome))) throw new IOException(nome);
  }

  private static byte[] rete(String u) throws IOException {
    HttpURLConnection h = (HttpURLConnection) new URL(u).openConnection();
    h.setConnectTimeout(15000); h.setReadTimeout(30000); h.setUseCaches(false);
    try { if (h.getResponseCode() != 200) throw new IOException(u); return tutto(h.getInputStream()); } finally { h.disconnect(); }
  }

  private static byte[] tutto(InputStream i) throws IOException {
    try (InputStream a = i) {
      ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[65536];
      for (int k; (k = a.read(b)) > 0; ) o.write(b, 0, k);
      return o.toByteArray();
    }
  }

  InputStream apri(String nome) throws IOException {
    String i = file.get(nome);
    if (i == null) throw new FileNotFoundException(nome);
    String d = dentro.get(i);
    return d != null ? c.getAssets().open("gioco/" + d) : new FileInputStream(new File(cartella, i));
  }

  /** Risponde al gioco con i file del telefono; null = indirizzo esterno, ci pensa la rete. */
  WebResourceResponse rispondi(Uri u) {
    if (!u.toString().startsWith(SITO)) return null;
    String nome = u.getPath().substring("/meridiana/".length());
    if (nome.isEmpty()) nome = "index.html";
    Map<String, String> testa = new HashMap<>();
    testa.put("Cache-Control", "no-cache");
    try { return new WebResourceResponse(tipo(nome), testo(nome) ? "utf-8" : null, 200, "OK", testa, apri(nome)); }
    catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Assente", testa, new ByteArrayInputStream(new byte[0])); }
  }

  private static boolean testo(String n) { return n.matches(".*\\.(html|js|css|json|svg|webmanifest)"); }
  private static String tipo(String n) {
    switch (n.substring(n.lastIndexOf('.') + 1)) {
      case "html": return "text/html"; case "js": return "text/javascript"; case "css": return "text/css";
      case "json": case "webmanifest": return "application/json"; case "svg": return "image/svg+xml";
      case "webp": return "image/webp"; case "png": return "image/png"; case "woff2": return "font/woff2";
      case "mp3": return "audio/mpeg"; case "wav": return "audio/wav"; default: return "application/octet-stream";
    }
  }
}
