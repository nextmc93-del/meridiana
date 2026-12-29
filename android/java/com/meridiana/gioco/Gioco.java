package com.meridiana.gioco;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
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
import java.io.InputStream;

/** Il gioco a schermo intero: i file stanno nel telefono, la rete serve solo per aggiornamenti e sfide a distanza. */
public class Gioco extends Activity {
  private FrameLayout base;
  private WebView w;
  private View copertina;
  private Archivio archivio;
  private long inizio;
  private final FrameLayout.LayoutParams margini = new FrameLayout.LayoutParams(-1, -1);

  @Override protected void onCreate(Bundle stato) {
    super.onCreate(stato);
    if (Build.VERSION.SDK_INT >= 28) {
      WindowManager.LayoutParams p = getWindow().getAttributes();
      p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
      getWindow().setAttributes(p);
    }
    archivio = new Archivio(this);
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
    arrivo = u.toString();
    dillo("meridianaArrivo");
  }

  private void cerca(boolean subito) {
    archivio.cerca(subito, () -> runOnUiThread(() -> dillo("meridianaStato")), () -> runOnUiThread(() -> dillo("meridianaNuova")));
  }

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
  @Override protected void onResume() { super.onResume(); w.onResume(); cerca(false); }
  @Override protected void onPause() { w.onPause(); super.onPause(); }
  @Override protected void onDestroy() { base.removeAllViews(); w.destroy(); super.onDestroy(); }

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
    @JavascriptInterface public void applica() { runOnUiThread(() -> { copri(); archivio.applica(); w.clearCache(true); w.reload(); }); }
    @JavascriptInterface public void apri(String u) { if (u.startsWith("https://")) fuori(new Intent(Intent.ACTION_VIEW, Uri.parse(u))); }
    @JavascriptInterface public void condividi(String t) { fuori(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, t), null)); }
    @JavascriptInterface public void copia(String t) { runOnUiThread(() -> ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Meridiana", t))); }
    @JavascriptInterface public void sveglio(boolean si) {
      runOnUiThread(() -> { if (si) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); });
    }
  }
}
