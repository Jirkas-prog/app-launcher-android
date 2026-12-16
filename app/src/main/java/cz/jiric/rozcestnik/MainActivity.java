package cz.jiric.rozcestnik;

import android.app.Activity;
import android.content.ComponentName;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.drawable.Drawable;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.LruCache;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import org.json.JSONTokener;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Collections;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public final class MainActivity extends Activity {
    private static final String ORIGIN = "https://app.local/";
    private static final String INDEX = ORIGIN + "index.html";
    private static final String ICON = ORIGIN + "icon/";
    private static final String MODE = "mode";
    private static final String STATE = "state";
    // Keep a single ID writer while the old and new activities overlap during rotation.
    private static final ExecutorService SCANS = Executors.newSingleThreadExecutor();
    private static final Map<String, String> HEADERS = new HashMap<>();
    static {
        HEADERS.put("Content-Security-Policy", "default-src 'none'; script-src 'self'; "
                + "style-src 'self' 'unsafe-inline'; img-src 'self'; base-uri 'none'; "
                + "object-src 'none'; frame-src 'none'; frame-ancestors 'none'; form-action 'none'");
        HEADERS.put("X-Content-Type-Options", "nosniff");
        HEADERS.put("Cache-Control", "no-store");
        HEADERS.put("Referrer-Policy", "no-referrer");
    }

    private final Handler ui = new Handler(Looper.getMainLooper());
    private volatile Catalog catalog = new Catalog("[]", Collections.emptyMap(), "");
    private volatile boolean closed;
    private volatile String mode = "";
    private WebView web;
    private SharedPreferences settings;
    private boolean started, ready, refreshPending, modePending, backPending;
    private int iconPixels;

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        mode = saved == null ? readMode(getIntent()) : saved.getString(MODE, "");
        settings = getSharedPreferences("preferences", MODE_PRIVATE);
        iconPixels = Math.min(192, Math.round(64 * getResources().getDisplayMetrics().density));
        Window window = getWindow();
        window.clearFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN
                | WindowManager.LayoutParams.FLAG_TRANSLUCENT_STATUS
                | WindowManager.LayoutParams.FLAG_TRANSLUCENT_NAVIGATION);
        window.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
        window.setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        if (Build.VERSION.SDK_INT >= 30) window.setDecorFitsSystemWindows(true);
        setBarColors(true, Color.rgb(27, 35, 44));
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::navigateBack);
        }

        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(27, 35, 44));
        WebSettings options = web.getSettings();
        options.setAllowFileAccess(false);
        options.setAllowContentAccess(false);
        options.setAllowFileAccessFromFileURLs(false);
        options.setAllowUniversalAccessFromFileURLs(false);
        options.setBlockNetworkLoads(true);
        options.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        options.setCacheMode(WebSettings.LOAD_NO_CACHE);
        options.setGeolocationEnabled(false);
        options.setDomStorageEnabled(false);
        options.setJavaScriptCanOpenWindowsAutomatically(false);
        options.setSupportMultipleWindows(false);
        options.setJavaScriptEnabled(true);
        web.setWebViewClient(new LocalContent());
        web.addJavascriptInterface(new Phone(), "Phone");
        setContentView(web);
    }

    private static String readMode(Intent intent) {
        try {
            String m = intent == null ? null : intent.getStringExtra(MODE);
            if ("honey".equals(m) || "list".equals(m) || "grid".equals(m)) return m;
        } catch (RuntimeException ignored) {
            // Ignore malformed extras from other applications.
        }
        return "";
    }

    @Override protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        // Once the page loads, its saved settings own the active view.
        out.putString(MODE, ready ? "" : mode);
    }

    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        mode = readMode(intent);
        modePending = !mode.isEmpty();
        dispatchChanges();
    }

    private void dispatchChanges() {
        if (!ready || closed) return;
        if (refreshPending) {
            refreshPending = false;
            web.evaluateJavascript("window.refreshApps()", null);
        }
        if (modePending) {
            modePending = false;
            web.evaluateJavascript("window.openMode(" + JSONObject.quote(mode) + ")", null);
        }
    }

    @Override protected void onResume() {
        super.onResume();
        SCANS.execute(() -> {
            if (closed) return;
            try {
                Catalog next = scan();
                ui.post(() -> {
                    if (closed) return;
                    boolean changed = !catalog.json.equals(next.json)
                            || !catalog.resources.equals(next.resources);
                    if (changed) catalog = next;
                    if (!started) {
                        started = true;
                        web.loadUrl(INDEX);
                    } else if (changed) {
                        refreshPending = true;
                        dispatchChanges();
                    }
                });
            } catch (RuntimeException | JSONException failure) {
                ui.post(() -> {
                    if (closed) return;
                    if (!started) {
                        started = true;
                        web.loadUrl(INDEX);
                    }
                    message(R.string.error_catalog);
                });
            }
        });
    }

    private static final class Catalog {
        final String json, resources;
        final Map<Integer, ResolveInfo> activities;
        // Each snapshot owns its cache, so an old request cannot replace a new icon.
        final LruCache<Integer, byte[]> icons = new LruCache<Integer, byte[]>(4 * 1024 * 1024) {
            @Override protected int sizeOf(Integer id, byte[] png) { return png.length; }
        };

        Catalog(String json, Map<Integer, ResolveInfo> activities, String resources) {
            this.json = json;
            this.activities = activities;
            this.resources = resources;
        }
    }

    private Catalog scan() throws JSONException {
        PackageManager pm = getPackageManager();
        Intent launcher = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
        TreeMap<String, ResolveInfo> sorted = new TreeMap<>();
        for (ResolveInfo item : pm.queryIntentActivities(launcher, 0)) {
            ActivityInfo a = item.activityInfo;
            if (a == null || !a.exported || getPackageName().equals(a.packageName)) continue;
            if (a.permission != null && checkSelfPermission(a.permission) != PackageManager.PERMISSION_GRANTED) continue;
            String key = new ComponentName(a.packageName, a.name).flattenToString();
            sorted.put(key, item);
        }
        // Component names stay stable when the display name or sort order changes.
        SharedPreferences ids = getSharedPreferences("components", MODE_PRIVATE);
        SharedPreferences.Editor updates = ids.edit();
        int last = ids.getInt("last", 0);
        Map<Integer, ResolveInfo> activities = new HashMap<>();
        JSONArray data = new JSONArray();
        StringBuilder resources = new StringBuilder();
        for (Map.Entry<String, ResolveInfo> entry : sorted.entrySet()) {
            String key = entry.getKey();
            ResolveInfo info = entry.getValue();
            ActivityInfo a = info.activityInfo;
            int id = ids.getInt(key, 0);
            if (id == 0) {
                id = ++last;
                updates.putInt(key, id);
            }
            CharSequence label = info.loadLabel(pm);
            String name = label == null ? "" : label.toString().trim();
            activities.put(id, info);
            data.put(new JSONObject().put("id", id).put("n", name.isEmpty() ? a.packageName : name)
                    .put("p", a.packageName).put("img", ICON + id).put("g", 0)
                    .put("cat", a.applicationInfo.category));
            resources.append(a.applicationInfo.sourceDir).append(':').append(info.getIconResource()).append('\n');
        }
        if (last != ids.getInt("last", 0)) updates.putInt("last", last).apply();
        return new Catalog(data.toString(), activities, resources.toString());
    }

    private byte[] getIcon(int id) {
        Catalog current = catalog;
        ResolveInfo info = current.activities.get(id);
        if (info == null) return null;
        byte[] cached = current.icons.get(id);
        if (cached != null) return cached;
        Drawable icon = info.loadIcon(getPackageManager());
        if (icon == null) return null;
        Bitmap image = Bitmap.createBitmap(iconPixels, iconPixels, Bitmap.Config.ARGB_8888);
        try {
            Canvas canvas = new Canvas(image);
            icon.setBounds(0, 0, iconPixels, iconPixels);
            icon.draw(canvas);
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            if (!image.compress(Bitmap.CompressFormat.PNG, 100, out)) return null;
            byte[] png = out.toByteArray();
            current.icons.put(id, png);
            return png;
        } finally {
            image.recycle();
        }
    }

    private final class LocalContent extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest request) {
            return true;
        }

        @Override public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest request) {
            // Only literal asset names reach AssetManager. Never pass a request path to it.
            String url = request.getUrl().toString();
            if (closed || !"GET".equals(request.getMethod())) return denied();
            try {
                if (request.isForMainFrame()) {
                    if (INDEX.equals(url)) return asset("text/html", "index.html");
                    return denied();
                }
                if ((ORIGIN + "app.js").equals(url)) return asset("application/javascript", "app.js");
                if ((ORIGIN + "styles.css").equals(url)) return asset("text/css", "styles.css");
                if (url.startsWith(ICON) && url.length() <= ICON.length() + 10) {
                    int id = Integer.parseInt(url.substring(ICON.length()));
                    if (id > 0 && url.equals(ICON + id)) {
                        byte[] image = getIcon(id);
                        if (image != null) return new WebResourceResponse("image/png", null, 200,
                                "OK", HEADERS, new ByteArrayInputStream(image));
                    }
                }
            } catch (IOException | RuntimeException ignored) {
                // An app can be uninstalled while its icon is loading.
            }
            return denied();
        }

        private WebResourceResponse asset(String mime, String path) throws IOException {
            InputStream stream = getAssets().open(path);
            return new WebResourceResponse(mime, "UTF-8", 200, "OK", HEADERS, stream);
        }

        private WebResourceResponse denied() {
            return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                    HEADERS, new ByteArrayInputStream(new byte[0]));
        }

        @Override public void onPageFinished(WebView w, String url) {
            if (INDEX.equals(url) && !closed) {
                ready = true;
                dispatchChanges();
            }
        }
    }

    private final class Phone {
        @JavascriptInterface public String catalog() { return catalog.json; }
        @JavascriptInterface public String mode() { return mode; }
        @JavascriptInterface public String readState() { return settings.getString(STATE, ""); }

        @JavascriptInterface public boolean saveState(String json) {
            if (closed || json == null || json.length() > 131072) return false;
            try {
                JSONTokener tokens = new JSONTokener(json);
                Object value = tokens.nextValue();
                if (!(value instanceof JSONObject || value instanceof JSONArray) || tokens.nextClean() != 0) return false;
                settings.edit().putString(STATE, json).apply();
                return true;
            } catch (JSONException ignored) {
                return false;
            }
        }

        @JavascriptInterface public boolean launch(int id) {
            if (closed || !catalog.activities.containsKey(id)) return false;
            return ui.post(() -> {
                if (closed) return;
                ResolveInfo item = catalog.activities.get(id);
                if (item == null) return;
                ActivityInfo a = item.activityInfo;
                try {
                    Intent target = Intent.makeMainActivity(new ComponentName(a.packageName, a.name));
                    target.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED);
                    startActivity(target);
                } catch (RuntimeException ignored) {
                    message(R.string.error_launch);
                }
            });
        }

        @JavascriptInterface public boolean pin(String type) {
            if (closed || !("honey".equals(type) || "list".equals(type)
                    || "grid".equals(type) || "trio".equals(type))) return false;
            try {
                return ModeWidgets.requestPin(MainActivity.this, type);
            } catch (RuntimeException ignored) {
                return false;
            }
        }

        @JavascriptInterface public void setBars(boolean dark, String hex) {
            if (closed || hex == null || !hex.matches("#[0-9a-fA-F]{6}")) return;
            int color = Color.parseColor(hex);
            ui.post(() -> { if (!closed) setBarColors(dark, color); });
        }
    }

    private void setBarColors(boolean dark, int color) {
        Window window = getWindow();
        window.setStatusBarColor(color);
        window.setNavigationBarColor(color);
        window.getDecorView().setSystemUiVisibility(dark ? View.SYSTEM_UI_FLAG_VISIBLE :
                View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
    }

    @Override public void onBackPressed() { navigateBack(); }

    private void navigateBack() {
        if (closed || backPending) return;
        if (!ready) {
            moveTaskToBack(true);
            return;
        }
        backPending = true;
        web.evaluateJavascript("typeof window.goBack === 'function' && window.goBack() === true", result -> {
            backPending = false;
            if (!closed && !"true".equals(result)) moveTaskToBack(true);
        });
    }

    private void message(int stringId) {
        String language = "";
        try {
            language = new JSONObject(settings.getString(STATE, "{}")).optString("lang");
        } catch (JSONException ignored) {
            // Older settings may not be a JSON object.
        }
        String text = getString(stringId);
        if ("en".equals(language) || "cs".equals(language)) {
            Configuration override = new Configuration();
            override.setLocale(Locale.forLanguageTag(language));
            text = createConfigurationContext(override).getString(stringId);
        }
        Toast.makeText(this, text, Toast.LENGTH_SHORT).show();
    }

    @Override protected void onDestroy() {
        closed = true;
        ui.removeCallbacksAndMessages(null);
        if (web != null) {
            web.removeJavascriptInterface("Phone");
            web.stopLoading();
            if (web.getParent() instanceof ViewGroup) ((ViewGroup) web.getParent()).removeView(web);
            web.destroy();
        }
        super.onDestroy();
    }
}
