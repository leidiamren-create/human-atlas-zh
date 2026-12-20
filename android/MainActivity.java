package org.humanatlas.zh.study;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import android.view.WindowInsets;
import android.view.View;
import java.io.*;
import java.util.*;

public final class MainActivity extends Activity {
    private WebView web;
    private Updater updater;
    private static final String HOST = "appassets.androidplatform.net";

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        updater = new Updater(this);
        web = new WebView(this);
        setContentView(web);
        if (android.os.Build.VERSION.SDK_INT >= 35) {
            ((View)web.getParent()).setOnApplyWindowInsetsListener((v,insets) -> {
                android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                v.setPadding(bars.left,bars.top,bars.right,bars.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri uri = r.getUrl();
                if ("https".equals(uri.getScheme()) && HOST.equals(uri.getHost())) {
                    if ("/check-update".equals(uri.getPath())) {
                        if (r.isForMainFrame() && r.hasGesture()) updater.check(true);
                        return true;
                    }
                    return false;
                }
                if (r.hasGesture() && "https".equals(uri.getScheme())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW,uri)); }
                    catch (android.content.ActivityNotFoundException ignored) {}
                }
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri uri = r.getUrl();
                String path = uri.getPath();
                if ("https".equals(uri.getScheme()) && HOST.equals(uri.getHost()) &&
                    path != null && path.matches("/[A-Za-z0-9_./-]+") && !path.contains("..")) {
                    String mime = path.endsWith(".js") ? "text/javascript" : path.endsWith(".html") ? "text/html" :
                        path.endsWith(".css") ? "text/css" : path.endsWith(".svg") ? "image/svg+xml" :
                        path.endsWith(".json") ? "application/json" : "application/octet-stream";
                    try {
                        return new WebResourceResponse(mime, path.endsWith(".bin") ? null : "UTF-8",
                            getAssets().open("web"+path));
                    } catch (IOException ignored) {}
                }
                return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
            }
        });
        web.loadUrl("https://"+HOST+"/index.html");
    }
    @Override public void onBackPressed() {
        web.evaluateJavascript("window.studyBack ? window.studyBack() : false", value -> {
            if (!"true".equals(value)) super.onBackPressed();
        });
    }
    @Override protected void onActivityResult(int request,int result,Intent data) {
        super.onActivityResult(request,result,data);
        updater.result(request);
    }
    @Override protected void onStart() { super.onStart(); updater.start(); }
    @Override protected void onPause() { updater.pause(); web.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); updater.resume(); }
    @Override protected void onDestroy() { updater.close(); web.destroy(); super.onDestroy(); }
}
