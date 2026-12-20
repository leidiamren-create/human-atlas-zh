package org.humanatlas.zh.study;

import java.io.*;
import java.nio.file.*;
import java.nio.charset.StandardCharsets;
import javax.net.ssl.HttpsURLConnection;

public class UpdateFeedTest {
    interface Operation {void run() throws Exception;}
    static void rejects(Operation op)throws Exception {
        try{op.run();throw new AssertionError("accepted invalid input");}
        catch(IOException|SecurityException expected){}
    }
    public static void main(String[] args)throws Exception {
        String id="org.humanatlas.zh.study";
        byte[] data=Files.readAllBytes(Paths.get(args[0]));
        UpdateFeed f=new UpdateFeed(data,id);
        if(!f.newerThan(f.code-1)||f.newerThan(f.code)||f.newerThan(f.code+1)||
           !f.url.endsWith("/"+Paths.get(args[1]).getFileName())||f.notes.isEmpty())
            throw new AssertionError("bad version or download link");
        rejects(()->new UpdateFeed(data,"different.package"));
        rejects(()->new UpdateFeed(new byte[8193],id));
        rejects(()->new UpdateFeed(new String(data,StandardCharsets.UTF_8)
            .replace(f.name,"../path").getBytes(StandardCharsets.UTF_8),id));
        rejects(()->UpdateFeed.open("https://example.com/file",true));
        rejects(()->UpdateFeed.open("http://github.com/file",true));
        rejects(()->f.copyVerified(new ByteArrayInputStream(new byte[0]),null,n->{}));
        try(InputStream in=new FileInputStream(args[1])) {
            int[] value={-1};
            f.copyVerified(in,null,n->{if(n<=value[0])throw new AssertionError();value[0]=n;});
            if(value[0]!=100)throw new AssertionError();
        }
        try(InputStream in=new BufferedInputStream(new FileInputStream(args[1]))){
            int changed=in.read()^1;
            InputStream corrupt=new SequenceInputStream(new ByteArrayInputStream(new byte[]{(byte)changed}),in);
            rejects(()->f.copyVerified(corrupt,null,n->{}));
        }
        System.out.println("PASS version "+f.name+" ("+f.code+"), URL, progress, digest, bad package, truncation and tampering");
        if(args.length>2){
            UpdateFeed live=UpdateFeed.check(id);
            if(!live.sha.equals(f.sha)||live.code!=f.code||!live.url.equals(f.url))throw new AssertionError();
            System.out.println("PASS live metadata "+live.notes);
            HttpsURLConnection c=UpdateFeed.open(live.url,true);
            try(InputStream in=c.getInputStream()){live.copyVerified(in,null,n->{});}
            finally{c.disconnect();}
            System.out.println("PASS live download "+live.sha);
        }
    }
}
