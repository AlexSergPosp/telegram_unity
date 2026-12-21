import {createServer} from 'node:http';
import {stat} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {relative,resolve,extname,sep,isAbsolute} from 'node:path';
import {spawn} from 'node:child_process';
import {root,discover} from './catalog.mjs';

const types = {
  '.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.css':'text/css',
  '.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg',
  '.webp':'image/webp','.svg':'image/svg+xml','.wasm':'application/wasm','.woff2':'font/woff2',
  '.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg','.mp4':'video/mp4','.avif':'image/avif'
};
const port=Number(process.env.PORT || 5218);
const base='/telegram_unity/';
const server = createServer(async (request,response) => {
  const fail = code => response.writeHead(code).end();
  try {
    if (!['GET','HEAD'].includes(request.method)) return fail(405);
    const path = decodeURIComponent(new URL(request.url,'http://localhost').pathname);
    if (path==='/' || path===base.slice(0,-1)) return response.writeHead(302,{Location:base}).end();
    if (!path.startsWith(base) || /[\\:\0]/.test(path)) return fail(404);
    const name = path.slice(base.length) + (path.endsWith('/')?'index.html':'');
    response.setHeader('Cache-Control','no-store');
    if (name==='catalog.json') {
      response.setHeader('Content-Type','application/json');
      return response.end(JSON.stringify(discover()));
    }
    const file = resolve(root,name);
    const local = relative(root,file);
    if (isAbsolute(local) || !['games','launcher','index.html'].includes(local.split(sep)[0])) return fail(404);
    if (!(await stat(file)).isFile()) return fail(404);
    response.setHeader('Content-Type',types[extname(file)] || 'application/octet-stream');
    if (request.method==='HEAD') return response.end();
    createReadStream(file).on('error',()=>response.destroy()).pipe(response);
  } catch { fail(404); }
});
server.listen(port,'127.0.0.1',()=>{
  const url='http://127.0.0.1:'+port+base;
  console.log(url);
  if (process.platform==='win32' && process.argv.includes('--open')) {
    spawn('explorer.exe',[url],{windowsHide:true,stdio:'ignore'}).unref();
  }
});
