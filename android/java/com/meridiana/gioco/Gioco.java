package com.meridiana.gioco;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageInstaller;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.view.DisplayCutout;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ImageView;
import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.io.OutputStream;

/** Il gioco a schermo intero: i file stanno nel telefono, la rete serve solo per aggiornamenti e sfide a distanza. */
public class Gioco extends Activity {
  private FrameLayout base;
  private WebView w;
  private View copertina;
  private Archivio archivio;
  private static Archivio unico;
  private long inizio;
  private final FrameLayout.LayoutParams margini = new FrameLayout.LayoutParams(-1, -1);

  @Override protected void onCreate(Bundle stato) {
    super.onCreate(stato);
    if (Build.VERSION.SDK_INT >= 28) {
      WindowManager.LayoutParams p = getWindow().getAttributes();
      p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
      getWindow().setAttributes(p);
    }
    // Uno solo per tutta l'app: se Android ricrea la schermata, un aggiornamento in corso prosegue
    if (unico == null) unico = new Archivio(getApplicationContext());
    archivio = unico;
    archivio.applica();
    base = new FrameLayout(this);
    base.setBackgroundColor(0xff1b0a14);
    setContentView(base);
    if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
    // Il gioco resta fuori dalla fotocamera e sopra la tastiera; la schermata di caricamento copre tutto
    if (Build.VERSION.SDK_INT >= 28) base.setOnApplyWindowInsetsListener((v, i) -> {
      DisplayCutout t = i.getDisplayCutout();
      int tastiera = Build.VERSION.SDK_INT >= 30 ? i.getInsets(WindowInsets.Type.ime()).bottom : 0;
      margini.setMargins(t == null ? 0 : t.getSafeInsetLeft(), t == null ? 0 : t.getSafeInsetTop(), t == null ? 0 : t.getSafeInsetRight(), Math.max(tastiera, t == null ? 0 : t.getSafeInsetBottom()));
      if (w != null) w.setLayoutParams(margini);
      return Build.VERSION.SDK_INT >= 30 ? WindowInsets.CONSUMED : i.consumeDisplayCutout();
    });
    if (Build.VERSION.SDK_INT >= 33) registerReceiver(esito, new IntentFilter(ESITO), Context.RECEIVER_NOT_EXPORTED); else registerReceiver(esito, new IntentFilter(ESITO));
    creaVista(getIntent());
    schermoIntero();
  }

  private void creaVista(Intent da) {
    w = new WebView(this);
    w.setBackgroundColor(0xff1b0a14);
    w.setOverScrollMode(View.OVER_SCROLL_NEVER);
    w.setVerticalScrollBarEnabled(false);
    WebSettings s = w.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setTextZoom(100);
    w.setWebViewClient(new Cliente());
    w.addJavascriptInterface(new Ponte(), "MeridianaApp");
    base.addView(w, 0, margini);
    copri();
    w.loadUrl(Archivio.SITO);
    ricevi(da);
  }

  /** Schermata di caricamento, finché il gioco non dice di essere pronto. */
  private void copri() {
    if (copertina != null) return;
    inizio = System.currentTimeMillis();
    FrameLayout c = new FrameLayout(this);
    c.setClickable(true);
    ImageView sfondo = new ImageView(this), logo = new ImageView(this);
    sfondo.setScaleType(ImageView.ScaleType.CENTER_CROP);
    try (InputStream a = archivio.apri("sfondo.webp"); InputStream b = archivio.apri("grafica/logo.webp")) {
      sfondo.setImageBitmap(BitmapFactory.decodeStream(a));
      logo.setImageBitmap(BitmapFactory.decodeStream(b));
    } catch (Exception e) { c.setBackgroundColor(0xff1b0a14); }
    sfondo.setColorFilter(0x661b0a14);
    c.addView(sfondo, new FrameLayout.LayoutParams(-1, -1));
    int l = Math.min(getResources().getDisplayMetrics().widthPixels, getResources().getDisplayMetrics().heightPixels) * 3 / 4;
    c.addView(logo, new FrameLayout.LayoutParams(l, l * 655 / 1000, Gravity.CENTER));
    logo.setAlpha(0f); logo.setScaleX(.9f); logo.setScaleY(.9f);
    logo.animate().alpha(1f).scaleX(1f).scaleY(1f).setDuration(700);
    base.addView(c, new FrameLayout.LayoutParams(-1, -1));
    copertina = c;
    base.postDelayed(this::scopri, 12000);
  }

  private void scopri() {
    final View c = copertina;
    if (c == null) return;
    copertina = null;
    c.animate().alpha(0f).setDuration(450).setStartDelay(Math.max(0, 1500 - (System.currentTimeMillis() - inizio))).withStartAction(() -> dillo("meridianaScoperta")).withEndAction(() -> base.removeView(c));
  }

  /** Inviti e progressi arrivati dal sito: meridiana://sfida/CODICE, meridiana://progressi/TESTO */
  private String arrivo;
  private void ricevi(Intent i) {
    Uri u = i == null ? null : i.getData();
    if (u == null || !"meridiana".equals(u.getScheme()) || (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;
    if ("aggiorna".equals(u.getHost())) { installa(); return; }
    arrivo = u.toString();
    dillo("meridianaArrivo");
  }

  private void cerca(boolean subito) {
    archivio.cerca(subito, () -> runOnUiThread(() -> dillo("meridianaStato")), () -> runOnUiThread(() -> dillo("meridianaNuova")));
  }

  /** Aggiorna l'app stessa: scarica la nuova APK, poi la consegna ad Android, che la installa sopra questa. */
  private static final String ESITO = "com.meridiana.gioco.ESITO";
  private boolean aspettaPermesso;
  private void installa() {
    if (Build.VERSION.SDK_INT >= 26 && !getPackageManager().canRequestPackageInstalls()) {
      aspettaPermesso = true; archivio.statoApp("permesso");
      fuori(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName())));
      return;
    }
    archivio.scaricaApp(() -> new Thread(this::consegna).start());
  }

  private void consegna() {
    try {
      archivio.statoApp("installa");
      File f = archivio.fileApp();
      PackageInstaller p = getPackageManager().getPackageInstaller();
      for (PackageInstaller.SessionInfo i : p.getMySessions()) try { p.abandonSession(i.getSessionId()); } catch (Exception ignora) { }
      PackageInstaller.SessionParams q = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
      q.setAppPackageName(getPackageName()); q.setSize(f.length());
      if (Build.VERSION.SDK_INT >= 31) q.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
      int id = p.createSession(q);
      try (PackageInstaller.Session s = p.openSession(id)) {
        try (InputStream a = new FileInputStream(f); OutputStream b = s.openWrite("Meridiana.apk", 0, f.length())) {
          byte[] t = new byte[1 << 17];
          for (int k; (k = a.read(t)) > 0; ) b.write(t, 0, k);
          s.fsync(b);
        }
        s.commit(PendingIntent.getBroadcast(this, 1, new Intent(ESITO).setPackage(getPackageName()), PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0)).getIntentSender());
      }
    } catch (Exception e) { android.util.Log.w("Meridiana", "Installazione: " + e); archivio.statoApp("errore"); }
  }

  private final BroadcastReceiver esito = new BroadcastReceiver() {
    @Override public void onReceive(Context c, Intent i) {
      int s = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
      android.util.Log.i("Meridiana", "Installazione: esito " + s + " " + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE));
      if (s == PackageInstaller.STATUS_PENDING_USER_ACTION) { archivio.statoApp("conferma"); Intent d = i.getParcelableExtra(Intent.EXTRA_INTENT); if (d != null) fuori(d); }
      else if (s == PackageInstaller.STATUS_FAILURE_ABORTED) archivio.statoApp("");
      else if (s != PackageInstaller.STATUS_SUCCESS) archivio.statoApp("errore");
    }
  };

  private void dillo(String f) { w.evaluateJavascript("window." + f + "&&" + f + "()", null); }

  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); ricevi(i); }

  private void schermoIntero() {
    if (Build.VERSION.SDK_INT >= 30) {
      WindowInsetsController c = getWindow().getInsetsController();
      if (c == null) return;
      c.hide(WindowInsets.Type.systemBars());
      c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
    } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
  }

  @Override public void onWindowFocusChanged(boolean si) { super.onWindowFocusChanged(si); if (si) schermoIntero(); }
  @Override protected void onResume() { super.onResume(); w.onResume(); cerca(false);
    if (aspettaPermesso) { aspettaPermesso = false; if (Build.VERSION.SDK_INT < 26 || getPackageManager().canRequestPackageInstalls()) installa(); else archivio.statoApp(""); }
  }
  @Override protected void onPause() { w.onPause(); super.onPause(); }
  @Override protected void onDestroy() { unregisterReceiver(esito); base.removeAllViews(); w.destroy(); super.onDestroy(); }

  @Override public void onBackPressed() {
    w.evaluateJavascript("!!(window.meridianaIndietro&&meridianaIndietro())", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
  }

  private void fuori(Intent i) { try { startActivity(i); } catch (ActivityNotFoundException e) { /* nessuna app adatta */ } }

  private class Cliente extends WebViewClient {
    @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return archivio.rispondi(r.getUrl()); }
    @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
      if (r.getUrl().toString().startsWith(Archivio.SITO)) return false;
      if ("https".equals(r.getUrl().getScheme())) fuori(new Intent(Intent.ACTION_VIEW, r.getUrl()));
      return true;
    }
    @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
      base.removeView(v); v.destroy(); creaVista(null); return true;
    }
  }

  /** Quello che il gioco può chiedere al telefono. */
  private class Ponte {
    @JavascriptInterface public int versione() { return BuildVersione.NUMERO; }
    @JavascriptInterface public void pronta() { runOnUiThread(Gioco.this::scopri); }
    @JavascriptInterface public String arrivo() { String a = arrivo; arrivo = null; return a == null ? "" : a; }
    @JavascriptInterface public boolean nuova() { return archivio.pronto(); }
    @JavascriptInterface public int numero() { return archivio.numero(); }
    @JavascriptInterface public String stato() { return archivio.stato(); }
    @JavascriptInterface public void cerca() { Gioco.this.cerca(true); }
    @JavascriptInterface public int apkNuova() { return archivio.apkNuova(); }
    @JavascriptInterface public void installa() { runOnUiThread(Gioco.this::installa); }
    @JavascriptInterface public String statoApp() { return archivio.statoApp(); }
    @JavascriptInterface public void applica() { runOnUiThread(() -> { copri(); archivio.applica(); w.clearCache(true); w.reload(); }); }
    @JavascriptInterface public void apri(String u) { if (u.startsWith("https://")) fuori(new Intent(Intent.ACTION_VIEW, Uri.parse(u))); }
    @JavascriptInterface public void condividi(String t) { fuori(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, t), null)); }
    @JavascriptInterface public void copia(String t) { runOnUiThread(() -> ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Meridiana", t))); }
    @JavascriptInterface public void sveglio(boolean si) {
      runOnUiThread(() -> { if (si) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); });
    }
  }
}
