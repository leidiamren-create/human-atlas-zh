async function _S(response,expected){
  if(!response.ok)throw Error('模型下载失败，请检查网络后重试。');
  const input=await response.arrayBuffer();
  const packed=typeof DecompressionStream==='function'
    ?new Uint8Array(await new Response(new Blob([input]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
    :window.fflate.gunzipSync(new Uint8Array(input));
  if(packed.length!==expected)throw Error('模型不完整，请重新载入。');
  const output=new Uint8Array(expected),n=expected/4;
  for(let i=0;i<n;i++){
    output[i*4]=packed[i];
    output[i*4+1]=packed[n+i];
    output[i*4+2]=packed[2*n+i];
    output[i*4+3]=packed[3*n+i];
  }
  return output.buffer;
}
