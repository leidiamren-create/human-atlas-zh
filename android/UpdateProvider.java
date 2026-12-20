package org.humanatlas.zh.study;

import android.content.*;
import android.database.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;

/** Only the verified APK can be opened. No filesystem path is accepted from a caller. */
public final class UpdateProvider extends ContentProvider {
    static final String MIME="application/vnd.android.package-archive";
    static File apk(Context c){return new File(c.getCacheDir(),"verified-update.apk");}
    static Uri uri(Context c){return Uri.parse("content://"+c.getPackageName()+".updates/update.apk");}
    public boolean onCreate(){return true;}
    public String getType(Uri u){return uri(getContext()).equals(u)?MIME:null;}
    public ParcelFileDescriptor openFile(Uri u,String mode) throws FileNotFoundException {
        if(!"r".equals(mode)||!uri(getContext()).equals(u))throw new FileNotFoundException();
        return ParcelFileDescriptor.open(apk(getContext()),ParcelFileDescriptor.MODE_READ_ONLY);
    }
    public Cursor query(Uri u,String[] columns,String where,String[] args,String sort){
        if(!uri(getContext()).equals(u))return null;
        if(columns==null)columns=new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE};
        MatrixCursor result=new MatrixCursor(columns);
        MatrixCursor.RowBuilder row=result.newRow();
        for(String col:columns){
            if(OpenableColumns.DISPLAY_NAME.equals(col))row.add("HumanAtlas-ZH.apk");
            else if(OpenableColumns.SIZE.equals(col))row.add(apk(getContext()).length());
            else row.add(null);
        }
        return result;
    }
    public Uri insert(Uri u,ContentValues v){throw new UnsupportedOperationException();}
    public int delete(Uri u,String q,String[] args){throw new UnsupportedOperationException();}
    public int update(Uri u,ContentValues v,String q,String[] args){throw new UnsupportedOperationException();}
}
