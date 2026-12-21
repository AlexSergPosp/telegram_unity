function lamp(g, x, direction, scene) {
  const { night, boss, goalAge, time } = scene;
  g.save();
  g.translate(x,106);
  g.scale(direction,1);
  g.fillStyle = '#233344';
  g.fillRect(-2.5,2,5,46);
  g.fillStyle = '#7b8791';
  g.fillRect(-1,3,2,45);
  g.rotate(.12);
  g.beginPath();
  g.roundRect(-14,-8,28,16,2);
  g.fillStyle = '#384451';
  g.fill();
  g.strokeStyle = '#192735';
  g.lineWidth = 1.6;
  g.stroke();
  if (night || boss) {
    g.fillStyle = night ? '#fff8ae14' : '#fffadc12';
    g.beginPath();
    g.moveTo(-13,4);
    g.lineTo(13,4);
    g.lineTo(123,183);
    g.lineTo(8,186);
    g.fill();
  }
  for (let i=0;i<4;i++) {
    for (const y of [-3.5,3.5]) {
      const pulse = (time*2 + i*.36 + (direction>0?0:1)) % 2;
      const scored = goalAge < .8 && Math.abs(goalAge*6 - i) < 1;
      g.fillStyle = scored ? '#fff' : boss && pulse < .72 ? '#ffc65b' : night ? '#fffac0' : '#aabbbd';
      g.beginPath();
      g.arc(i*6.5-9.75,y,2.6,0,Math.PI*2);
      g.fill();
    }
  }
  g.restore();
}

export function drawLights(g,scene) {
  if (scene.night || scene.boss) {
    lamp(g,121,1,scene);
    lamp(g,270,-1,scene);
  }
}
