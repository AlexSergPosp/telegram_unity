const ink = '#29383c';
export const VENUES = [
 ['Двор у дома','Школьный двор','За гаражами','У сквера','У вокзала','На набережной','Районный парк','Под мостом','Спортплощадка','Финал двора'],
 ['Южный порт','Степной край','Старая крепость','У подножия гор','Город огней','Озёрный край','Северная арена','Парк чемпионов','Большой стадион','Столица'],
];
const grass = [
 ['#80b950','#82b24e','#8bac4e','#7fae55','#80b457','#76ad60','#77ad55','#79aa62','#6fa963','#68a35c'],
 ['#499574','#8ba15b','#749864','#6e9e77','#388377','#5a9e81','#689c87','#499573','#438967','#3d8d6f'],
];
export function scenery(zone) {
 const world = zone>100 ? 1 : 0;
 const stage = Math.min(9,Math.floor(((zone-1)%100)/10));
 return {world,stage,night:world===1&&(stage===4||stage===8||stage===9), turf:grass[world][stage], venue:VENUES[world][stage]};
}
function path(g,d,fill,line=1.7) {
 const p = new Path2D(d);if(fill){g.fillStyle=fill;g.fill(p);}
 if(line){g.strokeStyle=ink;g.lineWidth=line;g.stroke(p);}
}
function rect(g,x,y,w,h,fill,line=1.7){path(g,`M${x} ${y}h${w}v${h}h-${w}Z`,fill,line);}
function oval(g,x,y,rx,ry,fill){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=fill;g.fill();}
function flag(g,x,y,color,time) {
 path(g,`M${x} 157V107`,null);
 const wave=Math.sin(time*1.5+x)*2;
 path(g,`M${x} 108q14 ${-5+wave} 27 1v16q-13 ${-7-wave} -27 0Z`,color,1.2);
}
function windows(g,x,y,count,color){for(let i=0;i<count;i++)rect(g,x+i*10,y,5,9,color,0);}
function skyline(g,stage,night){
 for(let i=0;i<9;i++){
 const x=i*44-9,h=20+(i*17+stage*11)%43;
 rect(g,x,155-h,32,h,night?'#465979':'#8eb1b3',0);
 windows(g,x+6,160-h,2,night?'#ddca91':'#c7dfd0');
 }
}
function trees(g,x,y,count){for(let i=0;i<count;i++){
 rect(g,x+i*23,y-22,4,29,'#776952');
 oval(g,x+2+i*23,y-28,16,23,'#567e61');oval(g,x+5+i*23,y-35,12,18,'#73946a');
}}
function water(g,time,y,color){
 rect(g,0,y,360,190-y,color,0);
 for(let i=0;i<16;i++)rect(g,(i*47+time*.8)%390-20,y+4+(i*7)%23,15+(i%3)*5,1.3,'#d4dfca',0);
}
function landmark(g,s) {
 const {stage,world,time,night}=s;
 if(world===0){
 if(stage===1){rect(g,4,113,76,51,'#d7b17b');rect(g,0,108,84,8,'#7c5860');windows(g,12,124,6,'#c0dbd4');}
 if(stage===2){for(let i=0;i<3;i++){rect(g,i*45,137,43,42,'#9a9fa0');path(g,`M${i*45-3} 138l24 -13l25 13Z`,'#805d59');rect(g,i*45+6,148,30,28,'#7b8f87');}}
 if(stage===3||stage===6){trees(g,2,158,4);trees(g,280,158,4);rect(g,0,169,99,6,'#bd976b');}
 if(stage===4){rect(g,0,113,85,52,'#c6b58b');path(g,'M-3 115L43 96L88 115Z','#77665c');oval(g,42,127,10,10,'#fff2ce');path(g,'M42 119V127L48 130',null);}
 if(stage===5){water(g,time,151,'#81b6b6');path(g,'M0 150Q180 123 360 150V155Q180 130 0 155Z','#8a968f');for(let x=0;x<360;x+=42)rect(g,x,147,4,36,'#9ba59b');}
 if(stage===7){rect(g,0,101,360,18,'#657d80');path(g,'M0 121H360M34 100V146M318 100V147',null,4);for(const x of [24,319])rect(g,x,117,17,62,'#9da99c');}
 if(stage===8||stage===9){for(const x of [3,300]){rect(g,x,144,56,30,'#8b9c84');for(let i=0;i<3;i++)rect(g,x,146+i*9,56,3,'#c8b78b');}flag(g,17,109,'#7c95b9',time);flag(g,339,109,'#e0bc75',time);}
 }else{
 if(stage===0){water(g,time,151,'#779fae');path(g,'M8 155V112H57V148M8 113L32 102L57 113M33 104V159',null,3);path(g,'M293 159L307 117L335 159Z','#dcc393');rect(g,290,160,55,5,'#836559');}
 if(stage===1){path(g,'M0 151Q60 94 119 146Q170 111 220 152Q296 91 360 141V182H0Z','#b9b478',0);rect(g,28,107,6,56,'#887958');path(g,'M31 115L14 100M31 115L50 95M31 115L46 134M31 115L12 132',null,3);}
 if(stage===2){for(let x=0;x<360;x+=65){rect(g,x,127,48,42,'#a6a491');for(let j=0;j<4;j++)rect(g,x+j*13,122,7,12,'#a6a491');}path(g,'M152 165V141Q180 119 208 141V165Z','#7a887b');}
 if(stage===3){path(g,'M-12 163L66 81L108 139L169 84L245 149L306 87L378 163Z','#98aca8');path(g,'M42 110L66 81L88 111L72 105L61 112L56 103Z M148 110L169 84L195 116L174 107L165 113Z M287 112L306 87L326 111L309 105Z','#e8e9db',0);}
 if(stage===4){skyline(g,stage,true);for(let x=12;x<360;x+=53)rect(g,x,125+(x%20),20,5,x%2?'#b58fbc':'#d5c781',0);}
 if(stage===5){water(g,time,137,'#82b5b6');trees(g,-8,154,5);trees(g,281,150,5);}
 if(stage===6){path(g,'M0 152L54 104L101 151L169 117L228 149L299 106L360 146V176H0Z','#bbccc7',0);trees(g,2,154,3);trees(g,285,156,3);}
 if(stage===7){trees(g,1,157,5);trees(g,265,157,5);path(g,'M146 150V117Q180 83 214 117V150H205V119Q180 93 155 119V150Z','#c3b482');}
 if(stage>=8){path(g,'M-9 115Q180 59 370 115L356 130Q180 87 4 131Z',night?'#5b6684':'#8eaea7');path(g,'M-8 113Q180 59 369 113',null,3);for(const x of [27,327]){rect(g,x,117,6,39,'#aab8ad');}}
 if(stage===9){rect(g,145,105,70,48,'#a3a5a4');rect(g,175,82,10,24,'#b5b89e');path(g,'M180 73L183 81L191 82L185 88L186 96L180 91L173 96L175 88L169 82L177 81Z','#e2cd84');windows(g,153,117,6,'#e2d9a1');}
 }
}
export function drawVenue(g,s){
 const {world,stage,night,time}=s;
 g.save();g.lineJoin=g.lineCap='round';
 if(world){
 rect(g,0,0,360,220,night?'#667795':'#a2cbd2',0);
 oval(g,302,96,15,15,night?'#e6dfbd':'#f0dfa6');
 skyline(g,stage,night);
 landmark(g,s);
 // Curved terraces keep the centre quiet behind the goalkeeper's face.
 path(g,'M-10 158Q180 126 370 158V191H-10Z',night?'#586a7b':'#839f98');
 for(let row=0;row<3;row++){
 const y=154+row*10;
 path(g,`M0 ${y+7}Q180 ${y-12} 360 ${y+7}`,null,2);
 for(let x=5;x<360;x+=13){
 const dy=8*((x-180)/180)**2;
 oval(g,x,y+dy,2.2,3.7,['#c4b299','#b9c8bc','#7b8f90'][(Math.floor(x/13)+row+stage)%3]);
 }
 }
 for(const x of [8,332])flag(g,x,108,stage%2?'#bca173':'#7397ac',time);
 }else landmark(g,s);
 g.restore();
}
