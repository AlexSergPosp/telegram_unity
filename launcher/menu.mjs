import {validSlug, card, sortCards} from './catalog.mjs';

const el = id => document.getElementById(id);
const library = el('library');
const player = el('player');
const screen = el('screen');
let telegram;
let nativeBack = false;
let selected;
let timer;
let scroll = 0;

function syncBack() {
  el('bar').hidden = nativeBack;
  if (nativeBack) {
    if (selected) telegram.BackButton.show();
    else telegram.BackButton.hide();
  }
}

function connect() {
  const app = window.Telegram?.WebApp;
  if (!app || app === telegram) return;
  telegram = app;
  app.ready();
  app.expand();
  if (app.isVersionAtLeast('6.1')) {
    app.setHeaderColor('#181835');
    app.BackButton.onClick(leave);
    nativeBack = true;
  }
  if (app.isVersionAtLeast('7.7')) app.disableVerticalSwipes();
  syncBack();
}
addEventListener('telegram-ready',connect);
connect();

function closePlayer() {
  clearTimeout(timer);
  screen.replaceChildren();
  player.hidden = true;
  library.hidden = false;
  document.title = 'Игротека';
  selected?.focus({preventScroll:true});
  window.scrollTo(0,scroll);
  selected = null;
  syncBack();
}

function leave() {
  if (!selected) return;
  if (history.state?.playing) history.back();
  else closePlayer();
}
el('back').onclick = leave;
addEventListener('popstate', () => { if (selected) closePlayer(); });
addEventListener('keydown', event => { if(event.key === 'Escape') leave(); });

function play(game, button) {
  if (selected) return;
  scroll = scrollY;
  selected = button;
  history.pushState({playing:game.id},'');
  library.hidden = true;
  player.hidden = false;
  document.title = game.title;
  el('bar').querySelector('strong').textContent = game.title;
  syncBack();
  const frame = document.createElement('iframe');
  frame.title = game.title;
  frame.allow = 'autoplay; fullscreen; gamepad';
  frame.src = game.url;
  const loading = el('loading');
  loading.style.pointerEvents = '';
  loading.hidden = false;
  loading.textContent = 'Загружаем «'+game.title+'»…';
  timer = setTimeout(() => {
    loading.textContent = 'Загрузка затянулась. Вернись в меню и попробуй ещё раз.';
    loading.style.pointerEvents = "none";
    setTimeout(()=>{ if(frame.isConnected) loading.hidden = true; },3500);
  },45000);
  frame.addEventListener('load', () => {
    if (!frame.isConnected) return;
    clearTimeout(timer);
    loading.hidden = true;
    frame.focus();
  },{once:true});
  screen.append(frame);
}

function render(game) {
  const button = el('game').content.firstElementChild.cloneNode(true);
  button.querySelector('strong').textContent = game.title;
  button.querySelector('small').textContent = game.genre;
  button.querySelector('.desc').textContent = game.description;
  button.setAttribute('aria-label','Играть — '+game.title);
  const image = button.querySelector('img');
  if (game.cover) {
    image.onerror = () => image.remove();
    image.src = game.cover;
  } else image.remove();
  button.onclick = () => play(game,button);
  return button;
}

async function json(url) {
  const response = await fetch(url,{cache:'no-cache',signal:AbortSignal.timeout(10000)});
  if (!response.ok) throw Error('HTTP '+response.status);
  return response.json();
}

async function listGames() {
  el('retry').hidden = true;
  el('status').textContent = 'Загружаем игры…';
  try {
    const entries = await json('./catalog.json');
    const games = await Promise.all(entries.filter(g => validSlug(g?.id)).map(async ({id,meta}) => {
      const info = meta ? await json('./games/'+id+'/card.json').catch(()=>null) : null;
      return card(id,info);
    }));
    el('list').replaceChildren(...sortCards(games).map(render));
    el('status').hidden = games.length>0;
    if (!games.length) el('status').textContent = 'Пока нет доступных игр.';
  } catch {
    el('status').textContent = 'Не удалось загрузить список игр.';
    el('retry').hidden = false;
  }
}
el('retry').onclick = listGames;
listGames();
