import {readdirSync, existsSync, readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {card, validSlug} from '../launcher/catalog.mjs';

export const root = fileURLToPath(new URL('..',import.meta.url));

export function discover(folder = resolve(root,'games'), strict = false) {
  const entries = [];
  for (const item of readdirSync(folder,{withFileTypes:true})) {
    if (!item.isDirectory() || item.name.startsWith('.')) continue;
    const id = item.name;
    if (!validSlug(id) || !existsSync(resolve(folder,id,'index.html'))) {
      if (strict) throw Error('Проверь имя папки games/'+id+' и наличие index.html');
      continue;
    }
    const path = resolve(folder,id,'card.json');
    const meta = existsSync(path);
    if (strict && meta) {
      const info = JSON.parse(readFileSync(path,'utf8'));
      if (info.cover && (!card(id,info).cover || !existsSync(resolve(folder,id,info.cover)))) {
        throw Error('Проверь обложку '+id);
      }
    }
    entries.push({id,meta});
  }
  return entries;
}
if (resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const entries = discover(undefined,true);
  if (!entries.length) throw Error('Добавь хотя бы одну игру');
  console.log(entries);
}
