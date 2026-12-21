// Vertical tour poster. Landmarks share the outline, lighting and scale of the pitch.
export function paintAtlas(canvas,cleared) {
  const g=canvas.getContext('2d');
  g.setTransform(3,0,0,3,0,0);
  g.lineJoin=g.lineCap='round';
  const ink='#22233c',cream='#fff7d6';
  const path=(d,fill,stroke=ink,l=1.8)=>{
    const p=new Path2D(d);
    if(fill){g.fillStyle=fill;g.fill(p);}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=l;g.stroke(p);}
  };
  function oval(x,y,a,b,c,edge=ink,line=1.8){
    g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fillStyle=c;g.fill();
    if(edge){g.strokeStyle=edge;g.lineWidth=line;g.stroke();}
  }
  const rect=(x,y,w,h,c,edge=ink)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c,edge);
  function flag(x,y,c){
    path('M'+x+' '+y+'v-18',null);
    path('M'+x+' '+(y-18)+'l13 4-13 5Z',c);
  }
  const sky=g.createLinearGradient(0,0,0,340);
  ['#252556','#4b62a6','#8ad9e7','#f2e5a3'].forEach((c,i)=>sky.addColorStop(i/3,c));
  rect(0,0,320,356,sky,null);
  for(let i=1;i<48;i++){
    const x=(57*i)%323,y=(29*i)%132;
    oval(x,y,(i%4)*.3+.45,(i%4)*.3+.45,cream,null);
  }
  for(const [x,y] of [[106,35],[282,93],[12,81],[215,18]]){
    path('M'+x+' '+y+'l2 5 4 1-4 1-2 6-1-6-5-1 5-1Z',cream,null);
  }
  // A planet with a split ring, and a football orbit.
  g.save();g.translate(58,43);g.rotate(-.33);
  oval(0,0,45,9,'#f4c965');
  oval(0,0,28,28,'#de91ae');
  path('M-23 -13Q0 -3 26 -11L28 -3Q6 4 -27 -4Z','#f9c1b1',null);
  path('M-43 -1Q-28 9 43 -1C31 12 -36 13 -43 -1Z','#ffdf8c');
  oval(8,14,6,3,'#a55380',null);oval(-11,-17,5,3,'#ffdbba',null);
  g.restore();
  for(const [x,y] of [[43,145],[143,156],[306,139],[186,187]]){
    g.save(); g.translate(x,y);
    path('M-48 0Q-48 -11 -31 -9C-32 -28 -9 -27 -5 -15C9 -41 35 -24 30 -10Q49 -9 48 0Z','#e6fafa',null);
    g.restore();
  }
  oval(259,126,34,34,'#48a2d8');
  path('M232 106L249 96 261 99 258 107 266 112 260 121 249 124 249 134 239 125 237 119 227 117Z','#92d269');
  path('M278 102L285 112 283 126 277 128 273 142 265 147 262 136 255 131 263 123 270 122 271 112Z','#a7d86b');
  path('M232 140Q257 161 286 140',null,'#266fa5',3);
  path('M0 192L35 155 80 187 127 173 171 198 225 162 245 178 282 146 320 177V256H0Z','#7295ae');
  path('M258 169L282 146 305 165 286 159 282 165 274 158Z',cream,null);
  for(let i=0;i<14;i++){
    const x=i*25-3, y=185+(19*i)%37;
    rect(x,y,22,61,'#8395b0','#526784');
    for(let n=0;n<3;n++)rect(x+5+n*5,y+4,2,11,'#d3eeec',null);
  }
  path('M0 232Q48 193 157 234Q263 202 320 243V356H0Z','#80bc67');
  path('M0 277Q96 218 235 266L320 235V356H0Z','#aad868');
  path('M0 309Q119 269 300 324L320 325V356H0Z','#6aac55',null);
  // The dashed route connects the two playable grounds and continues into orbit.
  const road='M264 313C89 327 244 265 80 245C-18 222 113 179 206 172Q322 161 263 107C217 70 65 102 58 47';
  path(road,null,'#354367',9);path(road,null,cleared?'#ffd752':'#ffeedd',5);
  g.setLineDash([4,8]);path(road,null,'#92654c',2);g.setLineDash([]);
  // The stadium.
  oval(61,242,53,10,'#60994a',null);
  for(const x of [19,92]){
    rect(x,181,4,40,'#dce2ed');rect(x-8,176,21,12,'#4a6175');
    for(let j=0;j<3;j++)oval(x-4+j*6,182,2.5,3,'#fff8ac',null);
  }
  flag(53,201,'#f35c52');
  path('M10 213L18 237Q60 253 103 237L111 213Z','#b1cbd4');
  oval(60.5,213,50.5,17,'#fef8dd');oval(60.5,213,42,12,'#cf5b55');
  oval(60.5,218,33,6,'#83bc57');
  for(let i=0;i<6;i++)rect(25+i*13,231+Math.sin(i*.64)*4,7,7,'#456286');
  // Backyard and tiny football pitch.
  oval(261,327,57,15,'#599743',null);
  for(const x of [214,300]){
    rect(x,292,5,25,'#ac7352');
    oval(x+2,286,13,19,'#4c9951');oval(x+2,277,11,11,'#72be52');
  }
  rect(233,274,54,37,'#fad492');
  path('M225 278L259 253 296 278Z','#c75746');
  rect(254,288,12,23,'#925a43');
  for(const x of [239,270])rect(x,285,10,11,'#bceaf9');
  path('M223 307L294 307 313 331 200 331Z','#73ad42');
  path('M226 311L291 311 302 326 212 326Z M258 311V326',null,cream,1.5);
  oval(258,319,10,5,'#73ad42',cream,1.4);
  flag(295,306,'#ffd04b');
  if(cleared){
    for(let i=0;i<19;i++){
      const x=(i*97)%319, y=179+(i*51)%174;
      path('M'+x+' '+y+'l2 5',null,i%2?'#ffe369':'#f97256',3);
    }
  }
}
