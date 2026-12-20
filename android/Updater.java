package org.humanatlas.zh.study;

import android.app.Activity;
import android.app.AlertDialog;
import android.app.ProgressDialog;
import android.content.*;
import android.content.pm.*;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.widget.Toast;
import java.io.*;
import java.util.*;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import javax.net.ssl.HttpsURLConnection;

/** The interactive WebView stays offline. Only this native path has network access. */
final class Updater {
    private static final int ALLOW=8081;
    private final Activity owner;
    private final PackageManager pm;
    private final ExecutorService io=Executors.newSingleThreadExecutor();
    private final PackageInfo installed;
    private volatile boolean cancelled,closed;
    private boolean resumed,busy,manual,returning;
    private volatile HttpsURLConnection connection;
    private AlertDialog dialog;
    private UpdateFeed offer,ready;
    private static int flags(){
        return Build.VERSION.SDK_INT>=28?PackageManager.GET_SIGNING_CERTIFICATES:PackageManager.GET_SIGNATURES;
    }
    private static long code(PackageInfo p){return Build.VERSION.SDK_INT>=28?p.getLongVersionCode():p.versionCode;}
    private static Signature[] signatures(PackageInfo p){
        return Build.VERSION.SDK_INT>=28?p.signingInfo.getApkContentsSigners():p.signatures;
    }
    Updater(Activity activity){
        owner=activity;
        pm=owner.getPackageManager();
        try{installed=pm.getPackageInfo(owner.getPackageName(),flags());}
        catch(PackageManager.NameNotFoundException impossible){throw new IllegalStateException(impossible);}
    }
    private void toast(String msg){Toast.makeText(owner,msg,Toast.LENGTH_LONG).show();}
    private void post(Runnable action){
        owner.runOnUiThread(()->{if(!closed&&!owner.isFinishing()&&!owner.isDestroyed())action.run();});
    }
    void start(){
        if(returning){returning=false;return;}
        if(!busy&&offer==null&&ready==null&&(dialog==null||!dialog.isShowing()))check(false);
    }
    void resume(){
        resumed=true;
        if(ready!=null && (dialog==null||!dialog.isShowing()))install();
        else if(offer!=null)showOffer();
    }
    void pause(){resumed=false;}
    void close(){
        closed=true;
        cancel();
        io.shutdownNow();
        if(dialog!=null)dialog.dismiss();
    }
    void check(boolean requested){
        if(requested){manual=true;toast("正在检查更新…");}
        if(busy)return;
        busy=true;
        io.execute(()->{
            try{
                UpdateFeed feed=UpdateFeed.check(owner.getPackageName());
                if(!feed.newerThan(code(installed)))UpdateProvider.apk(owner).delete();
                post(()->{
                    busy=false;
                    if(feed.newerThan(code(installed))){offer=feed;if(resumed)showOffer();}
                    else if(manual)toast("当前已是最新版 "+installed.versionName);
                    manual=false;
                });
            }catch(Exception ex){
                post(()->{busy=false;if(manual)toast("暂时无法检查更新，请稍后再试");manual=false;});
            }
        });
    }
    private void showOffer(){
        UpdateFeed feed=offer;
        offer=null;
        String size=String.format(Locale.CHINA,"%.1f MB",feed.size/1000000.0);
        dialog=new AlertDialog.Builder(owner)
            .setTitle("发现新版本 "+feed.name)
            .setMessage("当前版本 "+installed.versionName+"   ·   下载 "+size+"\n\n"+feed.notes+
                        "\n\n下载后将由系统确认安装，原图谱可继续离线使用。")
            .setNegativeButton("稍后再说",null)
            .setPositiveButton("立即更新",(d,w)->download(feed)).show();
    }
    private void cancel(){
        cancelled=true;
        HttpsURLConnection current=connection;
        if(current!=null)new Thread(current::disconnect,"atlas-cancel").start();
    }
    private void verifyArchive(File file,UpdateFeed feed){
        PackageInfo p=pm.getPackageArchiveInfo(file.getAbsolutePath(),flags());
        if(p==null||!installed.packageName.equals(p.packageName)||code(p)!=feed.code||
           !feed.name.equals(p.versionName)||!feed.newerThan(code(installed))||
           p.applicationInfo==null||p.applicationInfo.minSdkVersion>Build.VERSION.SDK_INT)
            throw new SecurityException("incompatible archive");
        Signature[] signer=signatures(p);
        if(signer==null||signer.length==0||!Arrays.equals(signer,signatures(installed)))
            throw new SecurityException("different signer");
    }
    private boolean cached(File file,UpdateFeed feed){
        if(file.length()!=feed.size)return false;
        try(InputStream in=new FileInputStream(file)){
            feed.copyVerified(in,null,n->{});
            verifyArchive(file,feed);
            return true;
        }catch(Exception bad){return false;}
    }
    private void download(UpdateFeed feed){
        if(busy||closed)return;
        busy=true;
        cancelled=false;
        ProgressDialog progress=new ProgressDialog(owner);
        progress.setTitle("正在更新至 "+feed.name);
        progress.setMessage("下载后会校验文件和应用签名");
        progress.setProgressStyle(ProgressDialog.STYLE_HORIZONTAL);
        progress.setMax(100);
        progress.setCanceledOnTouchOutside(false);
        progress.setOnCancelListener(d->cancel());
        progress.setButton(DialogInterface.BUTTON_NEGATIVE,"取消",(d,w)->cancel());
        dialog=progress;
        progress.show();
        io.execute(()->{
            File file=UpdateProvider.apk(owner),temp=null;
            try{
                if(!cached(file,feed)){
                    temp=File.createTempFile("atlas-download-",".apk",owner.getCacheDir());
                    HttpsURLConnection c=UpdateFeed.open(feed.url,true);
                    connection=c;
                    try(InputStream in=c.getInputStream();FileOutputStream out=new FileOutputStream(temp)){
                        feed.copyVerified(in,out,n->{
                            if(cancelled||closed)throw new InterruptedIOException();
                            post(()->progress.setProgress(n));
                        });
                    }finally{c.disconnect();connection=null;}
                    if(cancelled||closed)throw new InterruptedIOException();
                    verifyArchive(temp,feed);
                    if(!temp.renameTo(file))throw new IOException("save failed");
                }
                post(()->{
                    busy=false;progress.dismiss();
                    if(!cancelled){ready=feed;if(resumed)install();}
                });
            }catch(Exception ex){
                post(()->{
                    busy=false;progress.dismiss();
                    if(cancelled)return;
                    if(!resumed){offer=feed;return;}
                    dialog=new AlertDialog.Builder(owner).setTitle("更新未完成")
                        .setMessage(ex instanceof SecurityException?"文件校验、版本或签名不匹配，已阻止安装。":
                            "请检查网络或剩余空间，原图谱仍可使用。")
                        .setPositiveButton("重试",(d,w)->download(feed))
                        .setNegativeButton("取消",null).show();
                });
            }finally{if(temp!=null)temp.delete();}
        });
    }
    private void install(){
        if(!pm.canRequestPackageInstalls()){
            dialog=new AlertDialog.Builder(owner).setTitle("允许安装更新")
                .setMessage("请在系统设置中允许「人体图谱·研习」安装应用。返回后将继续安装已校验的更新。")
                .setNegativeButton("稍后",(d,w)->ready=null)
                .setOnCancelListener(d->ready=null)
                .setPositiveButton("打开设置",(d,w)->{
                    try{
                        returning=true;
                        owner.startActivityForResult(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                            Uri.parse("package:"+owner.getPackageName())),ALLOW);
                    }catch(RuntimeException e){returning=false;ready=null;toast("请在系统设置中允许安装来自此来源的应用");}
                }).show();
            return;
        }
        ready=null;
        Intent intent=new Intent(Intent.ACTION_VIEW)
            .setDataAndType(UpdateProvider.uri(owner),UpdateProvider.MIME)
            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        try{ returning=true;owner.startActivity(intent); }
        catch(RuntimeException e){returning=false;toast("无法打开安装程序，请检查系统安装设置");}
    }
    void result(int request){
        if(request!=ALLOW||ready==null)return;
        if(!pm.canRequestPackageInstalls()){ready=null;toast("未获得安装权限，可稍后在关于图谱中重新检查");}
        // onResume continues only after an explicit approval.
    }
}
