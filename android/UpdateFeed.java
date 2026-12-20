package org.humanatlas.zh.study;

import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;
import javax.net.ssl.HttpsURLConnection;

/** The feed can specify a version, but cannot choose an arbitrary executable URL. */
final class UpdateFeed {
    static final String REPO="leidiamren-create/human-atlas-zh";
    static final String RAW="https://raw.githubusercontent.com/"+REPO+"/android-updates/latest.properties";
    static final String API="https://api.github.com/repos/"+REPO+"/contents/latest.properties?ref=android-updates";
    static final String RELEASES="https://github.com/"+REPO+"/releases/";
    static final int MAX_META=8192;
    final int code;
    final long size;
    final String name, notes, sha, url;

    UpdateFeed(byte[] data, String packageName) throws IOException {
        if(data.length>MAX_META)throw new IOException("metadata too large");
        Properties p=new Properties();
        p.load(new InputStreamReader(new ByteArrayInputStream(data),StandardCharsets.UTF_8));
        name=p.getProperty("versionName","");
        notes=p.getProperty("notes","");
        sha=p.getProperty("sha256","");
        try {
            code=Integer.parseInt(p.getProperty("versionCode",""));
            size=Long.parseLong(p.getProperty("bytes",""));
        } catch(NumberFormatException bad){throw new IOException("invalid numbers",bad);}
        if(!packageName.equals(p.getProperty("packageName")) ||
           !name.matches("[0-9]{1,5}([.][0-9]{1,5}){2}") || !sha.matches("[a-f0-9]{64}") ||
           code<1 || size<1 || size>256L*1024*1024 || notes.length()>1200)
            throw new IOException("invalid release");
        url=RELEASES+"download/v"+name+"-android/HumanAtlas-ZH-"+name+".apk";
    }
    boolean newerThan(long installed){return code>installed;}

    private static boolean allowed(URL url){
        String h=url.getHost().toLowerCase(Locale.ROOT);
        return url.getProtocol().equals("https") && url.getUserInfo()==null &&
            (url.getPort()==-1 || url.getPort()==443) &&
            (h.equals("github.com") || h.equals("raw.githubusercontent.com") ||
             h.equals("api.github.com") || h.equals("release-assets.githubusercontent.com") ||
             h.equals("objects.githubusercontent.com") || h.equals("github-releases.githubusercontent.com"));
    }
    static HttpsURLConnection open(String address,boolean apk) throws IOException {
        URL next=new URL(address);
        for(int i=0;i<6;i++){
            if(!allowed(next))throw new IOException("untrusted location");
            HttpsURLConnection con=(HttpsURLConnection)next.openConnection();
            boolean success=false;
            try {
                con.setConnectTimeout(apk?15000:5000);
                con.setReadTimeout(apk?35000:6000);
                con.setInstanceFollowRedirects(false);
                con.setUseCaches(false);
                con.setRequestProperty("User-Agent","HumanAtlas-ZH-Android");
                con.setRequestProperty("Accept-Encoding","identity");
                con.setRequestProperty("Cache-Control","no-cache");
                if(address.equals(API))con.setRequestProperty("Accept","application/vnd.github.raw+json");
                int status=con.getResponseCode();
                if(status==200){success=true;return con;}
                String location=con.getHeaderField("Location");
                if(status<300||status>=400||location==null)throw new IOException("HTTP "+status);
                next=new URL(next,location);
            } finally {if(!success)con.disconnect();}
        }
        throw new IOException("redirect limit");
    }
    static UpdateFeed check(String packageName) throws IOException {
        for(String endpoint:new String[]{RAW,API}){
            try {
                HttpsURLConnection con=open(endpoint,false);
                try(InputStream in=con.getInputStream();ByteArrayOutputStream data=new ByteArrayOutputStream()){
                    byte[] buf=new byte[2048];
                    for(int n;(n=in.read(buf))!=-1;){
                        if(data.size()+n>MAX_META)throw new IOException("metadata too large");
                        data.write(buf,0,n);
                    }
                    return new UpdateFeed(data.toByteArray(),packageName);
                } finally {con.disconnect();}
            } catch(IOException|IllegalArgumentException ignored){}
        }
        throw new IOException("update service unavailable");
    }
    interface Progress { void report(int value) throws IOException; }
    void copyVerified(InputStream in,OutputStream out,Progress progress) throws Exception {
        MessageDigest digest=MessageDigest.getInstance("SHA-256");
        byte[] buf=new byte[65536];
        long count=0;
        int previous=-1;
        for(int n;(n=in.read(buf))!=-1;){
            count+=n;
            if(count>size)throw new IOException("excess bytes");
            digest.update(buf,0,n);
            if(out!=null)out.write(buf,0,n);
            int percent=(int)(count*100/size);
            if(percent!=previous){progress.report(percent);previous=percent;}
        }
        if(count!=size)throw new EOFException("incomplete download");
        StringBuilder actual=new StringBuilder();
        for(byte b:digest.digest())actual.append(String.format(Locale.ROOT,"%02x",b&255));
        if(!sha.equals(actual.toString()))throw new SecurityException("wrong file digest");
    }
}
