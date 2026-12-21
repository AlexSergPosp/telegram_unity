export const validSlug = id => typeof id === 'string' && /^[a-z0-9][a-z0-9_-]*$/.test(id);

export function card(id, meta = {}) {
  if (!validSlug(id)) throw Error('Неверное имя папки игры');
  const folder = './games/' + id + '/';
  const name = id.replace(/[-_]+/g, ' ');
  const title = name.charAt(0).toUpperCase() + name.slice(1);
  const label = (v, fallback) => typeof v === 'string' && v.trim() || fallback;
  return {
    id, url:folder + 'index.html',
    title:label(meta?.title, title),
    genre:label(meta?.genre, ''),
    description:label(meta?.description, ''),
    cover:typeof meta?.cover === 'string' && /^[a-z0-9_-]+\.(webp|png|jpe?g)$/i.test(meta.cover) ? folder + meta.cover : '',
    order:Number.isFinite(meta?.order) ? meta.order : 100
  };
}

export function sortCards(items) {
  return items.sort((a,b) => a.order-b.order || a.title.localeCompare(b.title, 'ru'));
}
