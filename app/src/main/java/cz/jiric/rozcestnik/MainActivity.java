package cz.jiric.rozcestnik;

import android.app.Activity;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageInfo;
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
import android.os.SystemClock;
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
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.ProgressBar;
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
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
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
    private volatile Catalog catalog = new Catalog("[]", Collections.emptyMap(), Collections.emptyMap());
    private volatile boolean closed;
    private volatile String mode = "";
    private WebView web;
    private ProgressBar loading;
    private SharedPreferences settings, palette;
    private boolean pageReady, catalogReady, started, ready, startupFailed, resumed;
    private boolean refreshPending, modePending, backPending;
    private final Runnable startupTimeout = this::showStartupFailure;
    // Only the main thread changes scheduling state. Scans and PNG rendering stay off it.
    private final Map<String, Long> replacing = new HashMap<>();
    private final Set<String> changedPackages = new HashSet<>();
    private boolean observing, registered, scanning, requested, retry, checkAllIcons;
    private long revision, runningRevision, due;
    private final Runnable scanTask = this::beginScan;
    private final LruCache<String, byte[]> icons = new LruCache<String, byte[]>(6 * 1024 * 1024) {
        @Override protected int sizeOf(String url, byte[] png) { return png.length; }
    };

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        mode = saved == null ? readMode(getIntent()) : saved.getString(MODE, "");
        settings = getSharedPreferences("preferences", MODE_PRIVATE);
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

        // Let the package query run on SCANS while the UI thread constructs Chromium.
        observeChanges();
        submitScan();
        // Change the cache version if either color sampler or its 32 px input changes.
        palette = getSharedPreferences("icon-colors-v1", MODE_PRIVATE);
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
        web.loadUrl(INDEX);
        ui.postDelayed(this::showLoading, 350);
    }

    private void showLoading() {
        if (closed || ready || startupFailed) return;
        loading = new ProgressBar(this);
        loading.setContentDescription(localizedText(R.string.loading_catalog));
        loading.setIndeterminateTintList(android.content.res.ColorStateList.valueOf(Color.rgb(188, 245, 116)));
        addContentView(loading, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT,
                ViewGroup.LayoutParams.WRAP_CONTENT, android.view.Gravity.CENTER));
    }

    private void showStartupFailure() {
        if (closed || ready || startupFailed) return;
        startupFailed = true;
        ui.removeCallbacks(startupTimeout);
        ui.removeCallbacks(scanTask);
        if (loading != null) loading.setVisibility(View.GONE);
        web.setVisibility(View.INVISIBLE);
        Button retryButton = new Button(this);
        retryButton.setAllCaps(false);
        retryButton.setText(localizedText(R.string.retry_start));
        retryButton.setOnClickListener(v -> {
            v.setEnabled(false);
            recreate();
        });
        addContentView(retryButton, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT,
                ViewGroup.LayoutParams.WRAP_CONTENT, android.view.Gravity.CENTER));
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
        if (ready && !closed && mode.isEmpty() && intent != null
                && Intent.ACTION_MAIN.equals(intent.getAction())) {
            web.evaluateJavascript("window.centerHoney()", null);
        }
    }

    private void startIfReady() {
        // Both notifications run on the UI thread. A retry or a newer package
        // event must finish before the first list becomes interactive.
        if (closed || !resumed || startupFailed || started || !pageReady || !catalogReady
                || scanning || requested) return;
        started = true;
        modePending = false;
        try {
            web.evaluateJavascript("window.startApp(" + JSONObject.quote(mode) + ")", result -> {
                if (closed || startupFailed) return;
                if (!"true".equals(result)) {
                    showStartupFailure();
                    return;
                }
                ready = true;
                ui.removeCallbacks(startupTimeout);
                if (loading != null) loading.setVisibility(View.GONE);
                dispatchChanges();
            });
        } catch (RuntimeException unavailable) {
            showStartupFailure();
        }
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

    private final BroadcastReceiver changes = new BroadcastReceiver() {
        @Override public void onReceive(Context context, Intent event) {
            if (!observing || closed) return;
            String action = event.getAction();
            if (event.getData() != null && "package".equals(event.getScheme())) {
                String pkg = event.getData().getSchemeSpecificPart();
                if (pkg == null || pkg.isEmpty() || getPackageName().equals(pkg)) return;
                changedPackages.add(pkg);
                if (Intent.ACTION_PACKAGE_REMOVED.equals(action)
                        && event.getBooleanExtra(Intent.EXTRA_REPLACING, false)) {
                    // A replacement is not an uninstall. Allow a bounded grace period
                    // in case this sender never delivers the corresponding ADDED.
                    replacing.put(pkg, SystemClock.uptimeMillis() + 3000);
                } else if (!Intent.ACTION_PACKAGE_CHANGED.equals(action)) {
                    replacing.remove(pkg);
                }
            } else {
                checkAllIcons = true;
            }
            requestScan(280);
        }
    };

    private void listen(IntentFilter filter) {
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(changes, filter, Context.RECEIVER_NOT_EXPORTED);
        else registerReceiver(changes, filter);
        registered = true;
    }

    @Override protected void onStart() {
        super.onStart();
        observeChanges();
    }

    private void observeChanges() {
        observing = true;
        if (registered) return;
        IntentFilter packages = new IntentFilter();
        packages.addDataScheme("package");
        packages.addAction(Intent.ACTION_PACKAGE_ADDED);
        packages.addAction(Intent.ACTION_PACKAGE_REMOVED);
        packages.addAction(Intent.ACTION_PACKAGE_REPLACED);
        packages.addAction(Intent.ACTION_PACKAGE_CHANGED);
        IntentFilter environment = new IntentFilter();
        environment.addAction(Intent.ACTION_LOCALE_CHANGED);
        environment.addAction(Intent.ACTION_CONFIGURATION_CHANGED);
        environment.addAction(Intent.ACTION_EXTERNAL_APPLICATIONS_AVAILABLE);
        environment.addAction(Intent.ACTION_EXTERNAL_APPLICATIONS_UNAVAILABLE);
        environment.addAction(Intent.ACTION_PACKAGES_SUSPENDED);
        environment.addAction(Intent.ACTION_PACKAGES_UNSUSPENDED);
        try {
            listen(packages);
            listen(environment);
        } catch (IllegalArgumentException | SecurityException ignored) {
            // Some OEMs restrict dynamic receivers. Resume still reconciles the catalog.
        }
    }

    @Override protected void onResume() {
        super.onResume();
        resumed = true;
        if (startupFailed) return;
        if (!ready) ui.postDelayed(startupTimeout, 20000);
        // The worker and page may both have completed before the first resume.
        if (catalogReady && !started) startIfReady();
        else if (!requested && (!scanning || revision != runningRevision)) requestScan(0);
    }

    @Override protected void onPause() {
        resumed = false;
        ui.removeCallbacks(startupTimeout);
        super.onPause();
    }

    @Override public void onConfigurationChanged(Configuration configuration) {
        super.onConfigurationChanged(configuration);
        if (observing) {
            checkAllIcons = true;
            requestScan(280);
        }
    }

    @Override protected void onStop() {
        observing = false;
        catalogReady = false;
        revision++;
        requested = false;
        ui.removeCallbacks(scanTask);
        stopObserving();
        super.onStop();
    }

    private void stopObserving() {
        if (!registered) return;
        unregisterReceiver(changes);
        registered = false;
    }

    private void requestScan(long delay) {
        if (closed || !observing || startupFailed) return;
        retry = false;
        revision++;
        requested = true;
        due = SystemClock.uptimeMillis() + delay;
        armScan();
    }

    private void armScan() {
        ui.removeCallbacks(scanTask);
        if (!requested || scanning || !observing || closed) return;
        long when = due;
        for (long deadline : replacing.values()) when = Math.max(when, deadline);
        ui.postAtTime(scanTask, when);
    }

    private void beginScan() {
        if (!observing || closed || scanning || !requested) return;
        submitScan();
    }

    private void submitScan() {
        replacing.clear();
        scanning = true;
        requested = false;
        runningRevision = revision;
        boolean secondTry = retry;
        boolean checkAll = checkAllIcons;
        Set<String> changed = new HashSet<>(changedPackages);
        Configuration config = new Configuration(getResources().getConfiguration());
        int pixels = Math.max(1, Math.min(192, Math.round(64 * getResources().getDisplayMetrics().density)));
        String environment = config.getLocales().toLanguageTags() + ":" + config.uiMode + ":"
                + config.densityDpi + ":" + config.getLayoutDirection() + ":" + pixels;
        SCANS.execute(() -> {
            if (closed) return;
            try {
                Catalog next = scan(environment, pixels, changed, checkAll, secondTry);
                ui.post(() -> finishScan(next));
            } catch (RuntimeException | JSONException | PackageManager.NameNotFoundException failure) {
                ui.post(() -> finishScan(null));
            }
        });
    }

    private void finishScan(Catalog next) {
        scanning = false;
        if (closed || !observing || startupFailed) return;
        if (runningRevision != revision) {
            // A newer event arrived mid-query. Never publish an intermediate list.
            armScan();
            return;
        }
        if (next == null && !retry) {
            // A disappearing package may invalidate a lookup. Retry only once.
            retry = true;
            requested = true;
            due = SystemClock.uptimeMillis() + 650;
            armScan();
            return;
        }
        boolean changed = next != null && !catalog.json.equals(next.json);
        if (next != null) {
            catalog = next;
            changedPackages.clear();
            checkAllIcons = false;
        } else if (!started) {
            // A failed query is not an empty catalog. Keep the saved layout intact.
            showStartupFailure();
            return;
        } else {
            message(R.string.error_catalog);
        }
        if (!started) {
            catalogReady = true;
            startIfReady();
        } else if (changed) {
            refreshPending = true;
            dispatchChanges();
        }
    }

    private static final class Catalog {
        final String json;
        final Map<Integer, ResolveInfo> activities;
        final Map<Integer, IconRef> images;

        Catalog(String json, Map<Integer, ResolveInfo> activities, Map<Integer, IconRef> images) {
            this.json = json;
            this.activities = activities;
            this.images = images;
        }
    }

    private static final class IconRef {
        final String source, url;
        final int pixels;
        volatile String content;
        volatile boolean fallback;

        IconRef(int id, int pixels, String source, String content) {
            this.pixels = pixels;
            this.source = source;
            this.content = content;
            String input = content == null ? source : source + ":" + content;
            url = ICON + id + "?v=" + fingerprint(input.getBytes(StandardCharsets.UTF_8));
        }
    }

    private static String fingerprint(byte[] data) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(data);
            char[] hex = "0123456789abcdef".toCharArray();
            char[] result = new char[32];
            for (int i = 0; i < 16; i++) {
                result[2*i] = hex[(digest[i] & 255) >>> 4];
                result[2*i+1] = hex[digest[i] & 15];
            }
            return new String(result);
        } catch (NoSuchAlgorithmException impossible) {
            throw new IllegalStateException(impossible);
        }
    }

    private Catalog scan(String environment, int pixels, Set<String> changed, boolean checkAll, boolean secondTry)
            throws JSONException, PackageManager.NameNotFoundException {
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
        Map<Integer, IconRef> images = new HashMap<>();
        Map<String, String> versions = new HashMap<>();
        JSONArray data = new JSONArray();
        for (Map.Entry<String, ResolveInfo> entry : sorted.entrySet()) {
            if (closed) return null;
            String key = entry.getKey();
            ResolveInfo info = entry.getValue();
            ActivityInfo a = info.activityInfo;
            String version = versions.get(a.packageName);
            if (version == null) {
                try {
                    PackageInfo pkg = pm.getPackageInfo(a.packageName, 0);
                    long code = Build.VERSION.SDK_INT >= 28 ? pkg.getLongVersionCode() : pkg.versionCode;
                    version = pkg.firstInstallTime + ":" + pkg.lastUpdateTime + ":" + code;
                    versions.put(a.packageName, version);
                } catch (PackageManager.NameNotFoundException missing) {
                    if (!secondTry) throw missing;
                    continue;
                }
            }
            int id = ids.getInt(key, 0);
            if (id == 0) {
                id = ++last;
                updates.putInt(key, id);
            }
            String name;
            try {
                CharSequence label = info.loadLabel(pm);
                name = label == null ? "" : label.toString().trim();
            } catch (RuntimeException unavailable) {
                name = "";
            }
            activities.put(id, info);
            String source = environment + ":" + version + ":" + info.getIconResource() + ":"
                    + a.icon + ":" + a.applicationInfo.icon;
            IconRef image = resolveIcon(id, info, source, pixels, checkAll || changed.contains(a.packageName));
            images.put(id, image);
            data.put(new JSONObject().put("id", id).put("n", name.isEmpty() ? a.packageName : name)
                    .put("p", a.packageName).put("img", image.url));
        }
        if (last != ids.getInt("last", 0)) updates.putInt("last", last).apply();
        return new Catalog(data.toString(), activities, images);
    }

    private IconRef resolveIcon(int id, ResolveInfo info, String source, int pixels, boolean check) {
        IconRef old = catalog.images.get(id);
        if (old == null || !old.source.equals(source)) return new IconRef(id, pixels, source, null);
        // Package overlays can change the pixels while keeping the same resource ID.
        // Only re-render previously requested icons touched by the event.
        if (!check && !old.fallback) return old;
        synchronized (old) {
            if (old.content == null && !old.fallback) return old;
            byte[] png = renderIcon(info, pixels);
            if (png == null) return old;
            String content = fingerprint(png);
            if (content.equals(old.content)) {
                old.fallback = false;
                return old;
            }
            IconRef replacement = new IconRef(id, pixels, source, content);
            icons.put(replacement.url, png);
            return replacement;
        }
    }

    private byte[] getIcon(int id, String url) {
        Catalog current = catalog;
        IconRef ref = current.images.get(id);
        if (ref == null || !ref.url.equals(url)) return null;
        byte[] png = ref.content == null ? null : icons.get(url);
        if (png != null) return png;
        synchronized (ref) {
            png = ref.content == null ? null : icons.get(url);
            if (png == null) {
                ResolveInfo item = current.activities.get(id);
                png = renderIcon(item, ref.pixels);
                if (png == null) {
                    // Retry at the next reconciliation, without an icon polling loop.
                    ref.fallback = true;
                    png = renderIcon(null, ref.pixels);
                }
                if (png == null || catalog.images.get(id) != ref || closed) return null;
                String actual = fingerprint(png);
                if (ref.content != null && !ref.content.equals(actual)) {
                    // The PNG was evicted and the package changed before its broadcast.
                    // Never serve different image bytes under an already observed URL.
                    if (!ref.fallback) ui.post(() -> {
                        if (!closed && observing && catalog.images.get(id) == ref) {
                            changedPackages.add(item.activityInfo.packageName);
                            requestScan(280);
                        }
                    });
                    return null;
                }
                ref.content = actual;
                icons.put(url, png);
            }
            return png;
        }
    }

    private byte[] renderIcon(ResolveInfo info, int pixels) {
        try {
            PackageManager pm = getPackageManager();
            Drawable drawable = info == null ? pm.getDefaultActivityIcon() : info.loadIcon(pm);
            if (drawable == null) return null;
            Bitmap image = Bitmap.createBitmap(pixels, pixels, Bitmap.Config.ARGB_8888);
            try {
                drawable.setBounds(0, 0, pixels, pixels);
                drawable.draw(new Canvas(image));
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                return image.compress(Bitmap.CompressFormat.PNG, 100, out) ? out.toByteArray() : null;
            } finally {
                image.recycle();
            }
        } catch (RuntimeException unavailable) {
            // One invalid icon must not invalidate the entire app list.
            return null;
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
                if (url.startsWith(ICON) && url.length() <= ICON.length() + 10 + 3 + 32) {
                    int query = url.indexOf("?v=", ICON.length());
                    if (query > ICON.length() && query + 35 == url.length()) {
                        int id = Integer.parseInt(url.substring(ICON.length(), query));
                        byte[] image = getIcon(id, url);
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
    }

    private final class Phone {
        @JavascriptInterface public void pageReady() {
            ui.post(() -> {
                if (closed) return;
                pageReady = true;
                startIfReady();
            });
        }

        @JavascriptInterface public String catalog() { return catalog.json; }
        @JavascriptInterface public String mode() { return mode; }
        @JavascriptInterface public String readState() { return settings.getString(STATE, ""); }

        // Image URLs can survive a theme change. Only reuse colors after getIcon
        // has fingerprinted the actual PNG served to this page.
        @JavascriptInterface public String readPalette() {
            if (closed) return "{}";
            Catalog current = catalog;
            try {
                Map<String, ?> saved = palette.getAll();
                if (saved.isEmpty()) return "{}";
                JSONObject result = new JSONObject();
                Set<String> obsolete = new HashSet<>(saved.keySet());
                boolean complete = true;
                for (IconRef ref : current.images.values()) {
                    String hash = ref.content;
                    if (hash == null || ref.fallback) {
                        complete = false;
                        continue;
                    }
                    obsolete.remove(hash);
                    Object value = saved.get(hash);
                    if (value instanceof String && ((String) value).length() <= 512) {
                        result.put(ref.url, value);
                    }
                }
                if (complete && !obsolete.isEmpty() && current == catalog && !closed) {
                    SharedPreferences.Editor edit = palette.edit();
                    for (String hash : obsolete) edit.remove(hash);
                    edit.apply();
                }
                return result.toString();
            } catch (JSONException | RuntimeException ignored) {
                return "{}";
            }
        }

        @JavascriptInterface public void savePalette(String json) {
            if (closed || json == null || json.length() > 1024 * 1024) return;
            Catalog current = catalog;
            SCANS.execute(() -> {
                try {
                    JSONObject rows = new JSONObject(json);
                    SharedPreferences.Editor edit = palette.edit();
                    for (IconRef ref : current.images.values()) {
                        String hash = ref.content;
                        if (hash == null || ref.fallback) continue;
                        JSONArray color = rows.optJSONArray(ref.url);
                        if (color == null || color.length() != 10) continue;
                        boolean numeric = true;
                        for (int i = 0; i < color.length(); i++) {
                            if (!(color.opt(i) instanceof Number)) numeric = false;
                        }
                        if (numeric) edit.putString(hash, color.toString());
                    }
                    if (current == catalog) edit.apply();
                } catch (JSONException | RuntimeException ignored) {
                    // This cache is optional and separate from user preferences.
                }
            });
        }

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
                    requestScan(280);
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

    private String localizedText(int stringId) {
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
        return text;
    }

    private void message(int stringId) {
        Toast.makeText(this, localizedText(stringId), Toast.LENGTH_SHORT).show();
    }

    @Override protected void onDestroy() {
        closed = true;
        stopObserving();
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
