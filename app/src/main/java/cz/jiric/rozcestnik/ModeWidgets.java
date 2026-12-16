package cz.jiric.rozcestnik;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;

/** Stateless shortcuts. All icons and labels are also present before the first update. */
public abstract class ModeWidgets extends AppWidgetProvider {
    private final int layout;

    private ModeWidgets(int layout) {
        this.layout = layout;
    }

    public static final class Honey extends ModeWidgets {
        public Honey() { super(R.layout.w_honey); }
    }

    public static final class Alphabet extends ModeWidgets {
        public Alphabet() { super(R.layout.w_list); }
    }

    public static final class Tiles extends ModeWidgets {
        public Tiles() { super(R.layout.w_grid); }
    }

    public static final class Trio extends ModeWidgets {
        public Trio() { super(R.layout.w_trio); }
    }

    /** Call from a visible activity on an explicit user action. The launcher confirms the pin. */
    public static boolean requestPin(Context context, String mode) {
        Class<? extends ModeWidgets> provider;
        if ("honey".equals(mode)) provider = Honey.class;
        else if ("list".equals(mode)) provider = Alphabet.class;
        else if ("grid".equals(mode)) provider = Tiles.class;
        else if ("trio".equals(mode)) provider = Trio.class;
        else return false;
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        if (manager == null || !manager.isRequestPinAppWidgetSupported()) return false;
        try {
            return manager.requestPinAppWidget(new ComponentName(context, provider), null, null);
        } catch (IllegalStateException | SecurityException unavailable) {
            return false;
        }
    }

    @Override public final void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        RemoteViews views = new RemoteViews(context.getPackageName(), layout);
        if (layout == R.layout.w_honey || layout == R.layout.w_trio) {
            bind(context, views, R.id.w_honey, "honey", 1);
        }
        if (layout == R.layout.w_list || layout == R.layout.w_trio) {
            bind(context, views, R.id.w_list, "list", 2);
        }
        if (layout == R.layout.w_grid || layout == R.layout.w_trio) {
            bind(context, views, R.id.w_grid, "grid", 3);
        }
        manager.updateAppWidget(ids, views);
    }

    private void bind(Context context, RemoteViews views, int id, String mode, int code) {
        Intent open = new Intent(context, MainActivity.class)
                .putExtra("mode", mode)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP
                        | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        // Intent identity ignores extras. Keep each action distinct, even across widget types.
        int request = (layout == R.layout.w_trio ? 7400 : 7300) + code;
        PendingIntent tap = PendingIntent.getActivity(context, request, open,
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        views.setOnClickPendingIntent(id, tap);
    }
}
