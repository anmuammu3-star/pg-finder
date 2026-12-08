const fs = require('fs');
const path = require('path');
const {
  withAndroidManifest,
  withDangerousMod,
  withMainApplication,
  withProjectBuildGradle,
} = require('@expo/config-plugins');

const WIDGET_PROVIDER_CLASS = 'PGFinderWidgetProvider';
const WIDGET_MODULE_CLASS = 'PGWidgetModule';
const WIDGET_PACKAGE_CLASS = 'PGWidgetPackage';

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function getWidgetProviderKt(packageName) {
  return `package ${packageName}

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews

class ${WIDGET_PROVIDER_CLASS} : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId)
        }
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        if (intent.action == AppWidgetManager.ACTION_APPWIDGET_UPDATE) {
            val manager = AppWidgetManager.getInstance(context)
            val ids = manager.getAppWidgetIds(
                ComponentName(context, ${WIDGET_PROVIDER_CLASS}::class.java)
            )
            onUpdate(context, manager, ids)
        }
    }

    companion object {
        const val PREFS_NAME = "PGFinderWidgetPrefs"
        const val KEY_QUOTE = "quote"
        const val KEY_AUTHOR = "author"
        const val KEY_PG_TITLE = "topPgTitle"
        const val KEY_PG_META = "topPgMeta"
        const val KEY_MATCH_BADGE = "matchBadge"

        fun updateAppWidget(
            context: Context,
            appWidgetManager: AppWidgetManager,
            appWidgetId: Int
        ) {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val quote = prefs.getString(
                KEY_QUOTE,
                "A calm space builds a clear mind. Protect your mornings and your focus will compound."
            ) ?: ""
            val author = prefs.getString(KEY_AUTHOR, "PG Finder Daily") ?: "PG Finder Daily"
            val pgTitle = prefs.getString(KEY_PG_TITLE, "Emerald Haven Residency") ?: "PG Finder"
            val pgMeta = prefs.getString(KEY_PG_META, "Koramangala • From ₹9,500/mo") ?: "Tap to explore nearby PGs"
            val badge = prefs.getString(KEY_MATCH_BADGE, "Smart Match") ?: "Smart Match"

            val views = RemoteViews(context.packageName, R.layout.pg_finder_widget)
            views.setTextViewText(R.id.widget_quote_text, "\\"$quote\\"")
            views.setTextViewText(R.id.widget_quote_author, "— $author")
            views.setTextViewText(R.id.widget_pg_title, pgTitle)
            views.setTextViewText(R.id.widget_pg_meta, pgMeta)
            views.setTextViewText(R.id.widget_match_badge, badge)

            val launchIntent = context.packageManager.getLaunchIntentForPackage(context.packageName)
                ?: Intent(context, MainActivity::class.java)
            launchIntent.flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            val pendingIntent = PendingIntent.getActivity(
                context,
                0,
                launchIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_root, pendingIntent)

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
    }
}
`;
}

function getWidgetModuleKt(packageName) {
  return `package ${packageName}

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class ${WIDGET_MODULE_CLASS}(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "${WIDGET_MODULE_CLASS}"

    @ReactMethod
    fun updateWidgetData(
        quote: String,
        author: String,
        topPgTitle: String,
        topPgMeta: String,
        matchBadge: String,
        promise: Promise
    ) {
        try {
            val prefs = reactContext.getSharedPreferences(
                ${WIDGET_PROVIDER_CLASS}.PREFS_NAME,
                Context.MODE_PRIVATE
            )
            prefs.edit()
                .putString(${WIDGET_PROVIDER_CLASS}.KEY_QUOTE, quote)
                .putString(${WIDGET_PROVIDER_CLASS}.KEY_AUTHOR, author)
                .putString(${WIDGET_PROVIDER_CLASS}.KEY_PG_TITLE, topPgTitle)
                .putString(${WIDGET_PROVIDER_CLASS}.KEY_PG_META, topPgMeta)
                .putString(${WIDGET_PROVIDER_CLASS}.KEY_MATCH_BADGE, matchBadge)
                .apply()

            val manager = AppWidgetManager.getInstance(reactContext)
            val component = ComponentName(reactContext, ${WIDGET_PROVIDER_CLASS}::class.java)
            val ids = manager.getAppWidgetIds(component)
            for (id in ids) {
                ${WIDGET_PROVIDER_CLASS}.updateAppWidget(reactContext, manager, id)
            }
            promise.resolve(ids.size)
        } catch (e: Exception) {
            promise.reject("WIDGET_UPDATE_ERROR", e.message, e)
        }
    }
}
`;
}

function getWidgetPackageKt(packageName) {
  return `package ${packageName}

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class ${WIDGET_PACKAGE_CLASS} : ReactPackage {
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> {
        return listOf(${WIDGET_MODULE_CLASS}(reactContext))
    }

    override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> {
        return emptyList()
    }
}
`;
}

const WIDGET_INFO_XML = `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:minWidth="250dp"
    android:minHeight="110dp"
    android:targetCellWidth="4"
    android:targetCellHeight="2"
    android:updatePeriodMillis="1800000"
    android:initialLayout="@layout/pg_finder_widget"
    android:resizeMode="horizontal|vertical"
    android:widgetCategory="home_screen" />
`;

const WIDGET_BG_XML = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#134632" />
    <corners android:radius="20dp" />
    <stroke
        android:width="1dp"
        android:color="#24664B" />
</shape>
`;

const WIDGET_BADGE_BG_XML = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#216247" />
    <corners android:radius="999dp" />
</shape>
`;

const WIDGET_LAYOUT_XML = `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/widget_bg"
    android:orientation="vertical"
    android:padding="14dp">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:gravity="center_vertical"
        android:orientation="horizontal">

        <TextView
            android:layout_width="0dp"
            android:layout_height="wrap_content"
            android:layout_weight="1"
            android:letterSpacing="0.08"
            android:text="PG FINDER"
            android:textColor="#A7D4BE"
            android:textSize="11sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/widget_match_badge"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:background="@drawable/widget_badge_bg"
            android:paddingLeft="10dp"
            android:paddingTop="3dp"
            android:paddingRight="10dp"
            android:paddingBottom="3dp"
            android:text="Smart Match"
            android:textColor="#FFFFFF"
            android:textSize="11sp"
            android:textStyle="bold" />
    </LinearLayout>

    <TextView
        android:id="@+id/widget_quote_text"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="8dp"
        android:ellipsize="end"
        android:maxLines="2"
        android:text="A calm space builds a clear mind."
        android:textColor="#FFFFFF"
        android:textSize="13sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/widget_quote_author"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="2dp"
        android:ellipsize="end"
        android:maxLines="1"
        android:text="— PG Finder Daily"
        android:textColor="#B8DCD0"
        android:textSize="11sp" />

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="1dp"
        android:layout_marginTop="8dp"
        android:layout_marginBottom="8dp"
        android:background="#25674C" />

    <TextView
        android:id="@+id/widget_pg_title"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:ellipsize="end"
        android:maxLines="1"
        android:text="Emerald Haven Residency"
        android:textColor="#FFFFFF"
        android:textSize="13sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/widget_pg_meta"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="2dp"
        android:ellipsize="end"
        android:maxLines="1"
        android:text="Koramangala • From ₹9,500/mo"
        android:textColor="#C5E2D4"
        android:textSize="11sp" />

</LinearLayout>
`;

const withPGWidget = (config) => {
  const packageName = config.android?.package || 'com.pgfinder.app';

  config = withAndroidManifest(config, (mod) => {
    const app = mod.modResults.manifest.application?.[0];
    if (!app) return mod;

    // Ensure Google Maps API_KEY meta-data is always present so native MapView never throws IllegalStateException
    app['meta-data'] = app['meta-data'] || [];
    const mapsKeyName = 'com.google.android.geo.API_KEY';
    const hasMapsMeta = app['meta-data'].some(
      (m) => m.$?.['android:name'] === mapsKeyName
    );
    if (!hasMapsMeta) {
      app['meta-data'].push({
        $: {
          'android:name': mapsKeyName,
          'android:value':
            process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() ||
            'PGFINDER_NO_MAPS_KEY',
        },
      });
    }

    app.receiver = app.receiver || [];
    const receiverName = `.${WIDGET_PROVIDER_CLASS}`;
    const alreadyExists = app.receiver.some(
      (r) => r.$?.['android:name'] === receiverName
    );
    if (!alreadyExists) {
      app.receiver.push({
        $: {
          'android:name': receiverName,
          'android:exported': 'true',
          'android:label': 'PG Finder Daily & Match',
        },
        'intent-filter': [
          {
            action: [
              {
                $: {
                  'android:name': 'android.appwidget.action.APPWIDGET_UPDATE',
                },
              },
            ],
          },
        ],
        'meta-data': [
          {
            $: {
              'android:name': 'android.appwidget.provider',
              'android:resource': '@xml/pg_widget_info',
            },
          },
        ],
      });
    }
    return mod;
  });

  config = withMainApplication(config, (mod) => {
    let contents = mod.modResults.contents;
    if (!contents.includes(WIDGET_PACKAGE_CLASS)) {
      if (contents.includes('PackageList(this).packages.apply {')) {
        contents = contents.replace(
          'PackageList(this).packages.apply {',
          `PackageList(this).packages.apply {\n              add(${WIDGET_PACKAGE_CLASS}())`
        );
      } else if (contents.includes('val packages = PackageList(this).packages')) {
        contents = contents.replace(
          'val packages = PackageList(this).packages',
          `val packages = PackageList(this).packages\n      packages.add(${WIDGET_PACKAGE_CLASS}())`
        );
      }
      mod.modResults.contents = contents;
    }
    return mod;
  });

  config = withDangerousMod(config, [
    'android',
    async (mod) => {
      const projectRoot = mod.modRequest.platformProjectRoot;
      const packagePath = path.join(
        projectRoot,
        'app/src/main/java',
        ...packageName.split('.')
      );
      const resRoot = path.join(projectRoot, 'app/src/main/res');

      ensureDir(packagePath);
      ensureDir(path.join(resRoot, 'xml'));
      ensureDir(path.join(resRoot, 'drawable'));
      ensureDir(path.join(resRoot, 'layout'));

      fs.writeFileSync(
        path.join(packagePath, `${WIDGET_PROVIDER_CLASS}.kt`),
        getWidgetProviderKt(packageName),
        'utf8'
      );
      fs.writeFileSync(
        path.join(packagePath, `${WIDGET_MODULE_CLASS}.kt`),
        getWidgetModuleKt(packageName),
        'utf8'
      );
      fs.writeFileSync(
        path.join(packagePath, `${WIDGET_PACKAGE_CLASS}.kt`),
        getWidgetPackageKt(packageName),
        'utf8'
      );
      fs.writeFileSync(
        path.join(resRoot, 'xml/pg_widget_info.xml'),
        WIDGET_INFO_XML,
        'utf8'
      );
      fs.writeFileSync(
        path.join(resRoot, 'drawable/widget_bg.xml'),
        WIDGET_BG_XML,
        'utf8'
      );
      fs.writeFileSync(
        path.join(resRoot, 'drawable/widget_badge_bg.xml'),
        WIDGET_BADGE_BG_XML,
        'utf8'
      );
      fs.writeFileSync(
        path.join(resRoot, 'layout/pg_finder_widget.xml'),
        WIDGET_LAYOUT_XML,
        'utf8'
      );

      // Ensure Room / WorkManager keep rules exist in proguard-rules.pro
      const proguardPath = path.join(projectRoot, 'app/proguard-rules.pro');
      const extraRules = `
# AndroidX Room & WorkManager (used by expo-notifications)
-keep class * extends androidx.room.RoomDatabase { *; }
-dontwarn androidx.room.**
-keep class androidx.work.** { *; }
-keep class androidx.startup.** { *; }
-keep class ${packageName}.PGFinderWidgetProvider { *; }
-keep class ${packageName}.PGWidgetModule { *; }
-keep class ${packageName}.PGWidgetPackage { *; }
`;
      if (fs.existsSync(proguardPath)) {
        const current = fs.readFileSync(proguardPath, 'utf8');
        if (!current.includes('androidx.room.RoomDatabase')) {
          fs.writeFileSync(proguardPath, current + extraRules, 'utf8');
        }
      }

      return mod;
    },
  ]);

  config = withProjectBuildGradle(config, (mod) => {
    let contents = mod.modResults.contents;
    if (!contents.includes('--driver-mode=g++')) {
      const hook = `if (System.getProperty("os.name").toLowerCase().contains("windows")) {
  subprojects { sub ->
    def configureWindowsNdk = {
      if (sub.hasProperty("android")) {
        if (sub.android.hasProperty("defaultConfig")) {
          sub.android.defaultConfig.externalNativeBuild.cmake.arguments(
            "-DCMAKE_SHARED_LINKER_FLAGS=--driver-mode=g++",
            "-DCMAKE_MODULE_LINKER_FLAGS=--driver-mode=g++",
            "-DCMAKE_OBJECT_PATH_MAX=250"
          )
        }
        if (sub.android.hasProperty("externalNativeBuild")) {
          def shortName = sub.name.replaceAll(/[^a-zA-Z0-9]/, "").take(6)
          sub.android.externalNativeBuild.cmake.buildStagingDirectory = new File(rootDir.parentFile, "b/\${shortName}")
        }
      }
    }
    sub.plugins.withId("com.android.library") { configureWindowsNdk() }
    sub.plugins.withId("com.android.application") { configureWindowsNdk() }
  }
}

`;
      contents = contents.replace(
        'apply plugin: "expo-root-project"',
        `${hook}apply plugin: "expo-root-project"`
      );
      mod.modResults.contents = contents;
    }
    return mod;
  });

  return config;
};

module.exports = withPGWidget;
