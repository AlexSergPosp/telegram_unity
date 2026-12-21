import {inlineAudio} from './audio-inline.mjs';

// Short recorded cues are part of the application, so a first tap needs no network.
export function makeLoader(context) {
  const buffers=new Map();
  const full=new Map();
  function load(path) {
    let encoded=inlineAudio[path];
    const key=encoded && encoded.length<100 ? encoded : path;
    encoded=inlineAudio[key];
    if(!buffers.has(key)) {
      const bytes=encoded ? Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer : null;
      buffers.set(key,bytes ? context.decodeAudioData(bytes).catch(()=>null) : Promise.resolve(null));
    }
    return buffers.get(key);
  }
  load.full=path=>{
    if(!full.has(path)) {
      const request=fetch('./assets/audio/'+path,{signal:globalThis.AbortSignal?.timeout?.(120000),priority:'low'})
        .then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()})
        .then(bytes=>context.decodeAudioData(bytes)).catch(()=>{full.delete(path);return null});
      full.set(path,request);
    }
    return full.get(path);
  };
  return load;
}
