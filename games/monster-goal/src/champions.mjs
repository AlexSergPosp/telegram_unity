import { ROSTER } from './roster.mjs';

const originals = [
  {name:'Ржавая Варежка',src:'./assets/art/keeper-ref-1.webp',left:.165,right:.825,y:.327},
  {name:'Трёхглазый',src:'./assets/art/keeper-ref-2.webp',left:.155,right:.843,y:.34},
];
const palette = ['#f3bb3f','#eb704a','#6cbcd7','#b4d267','#c58ac8','#87c6b5','#ef9ba2','#ebca6e','#7d9bde','#f6c342'];
// A boss keeps the same anatomy and palm anchors as its base goalkeeper.
const entries = [
  ['Сева Бригадир',0,'helmet','bolt'],['Жора Капитан',1,'cap','anchor'],
  ['Бак Барон',2,'crown','star'],['Краб Адмирал',3,'admiral','anchor'],
  ['Миша Медалист',4,'laurel','medal'],['Борис Гроза',5,'headphones','bolt'],
  ['Коля Шериф',6,'sheriff','star'],['Рома Турбо',7,'antenna','bolt'],
  ['Ося Мэр',8,'top','stripe'],['Ржавая Варежка',12,'champion','cup'],
  ['Сеня Полярный',10,'goggles','snow'],['Пётр Броня',11,'helmet','shield'],
  ['Гриша Тренер',9,'visor','whistle'],['Борис Рокот',5,'mohawk','bolt'],
  ['Краб Командор',3,'officer','shield'],['Рома Чемпион',7,'antenna','cup'],
  ['Жора Динамо',1,'winged','bolt'],['Сева Золотой',0,'laurel','medal'],
  ['Ося Император',8,'crown','star'],['Трёхглазый',13,'champion','cup'],
];
const bodies = [...ROSTER,...originals];
export const BOSSES = entries.map(([name,body,hat,crest],index)=>({
  ...bodies[body],name,boss:true,rank:index+1,hat,crest,
  accent:palette[index%10],trim:index<10?'#fff5ce':'#f3d66f',
  cape:index===9||index>=18,hatScale:index===19?.7:1,headY:body===9?.24:body===3?.10:body===7?.11:body===10?.09:body===2?.055:body===13?.035:0,
  squad:index<10?0:1,
}));
const nationalNames=['Сева Сборник','Жора Девятка','Боря Либеро','Костя Капитан','Миша Ветеран','Борис Форвард','Коля Угловой','Рома Аналитик','Ося Восьмёрка','Гриша Тактик','Сеня Северный','Пётр Защитник'];
export const SQUADS = [ROSTER.map(p=>({...p,squad:0})),ROSTER.map((p,i)=>({
  ...p,name:nationalNames[i],squad:1,accent:palette[i%10],trim:'#fff5da',
  crest:i%2?'stripe':'star',number:i+1,
}))];
