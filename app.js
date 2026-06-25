// ── STAGES ──
const STAGES = [
  { label:'البذرة',    msg:'كل حاجة كبيرة بتبدأ من بذرة صغيرة… زي حبنا ده.',              btn:'🌱 ارويها' },
  { label:'الشتلة',   msg:'بدأت تكبر… زي ما حبنا بدأ شوية شوية.',                          btn:'🌿 كملي' },
  { label:'الغصون',   msg:'بتتفرع وبتكبر… كل يوم بيضيف حاجة جديدة لبينا.',                btn:'🌳 كملي' },
  { label:'الأوراق',  msg:'الأوراق بدأت تظهر… زي ما ضحكتك بتملي حياتي.',                  btn:'🍃 كملي' },
  { label:'الزهور',   msg:'بدأت تزهر… إنتِ اللي بتخليني أزهر أنا كمان.',                   btn:'🌸 كملي' },
  { label:'القلوب',   msg:'قلوب بدأت تطلع… عشان قلبي كله ليكِ يا ملك.',                    btn:'💗 كملي' },
  { label:'الاكتمال', msg:'الشجرة اكتملت… زي ما حبي ليكِ ملوش حدود. بحبك يا ملك 💗',      btn:'✨ مكتملة' },
];

const TOTAL_STAGES = STAGES.length;

// ── ELEMENTS ──
const treeCanvas = document.getElementById('tree-canvas');
const tc         = treeCanvas.getContext('2d');
const skyCanvas  = document.getElementById('sky');
const sc         = skyCanvas.getContext('2d');
const msgText    = document.getElementById('msg-text');
const stageLabel = document.getElementById('stage-label');
const stageDots  = document.getElementById('stage-dots');
const growBtn    = document.getElementById('grow-btn');

let W, H, CX, BASE_Y;
let stage        = 0;
let animProgress = 0;  // 0→1 animation between stages
let animating    = false;

// ── RESIZE ──
function resize() {
  W = treeCanvas.width = skyCanvas.width = window.innerWidth;
  H = treeCanvas.height= skyCanvas.height= window.innerHeight;
  CX     = W / 2;
  BASE_Y = H * 0.88;
}
resize();
window.addEventListener('resize', resize);

// ── STAGE DOTS ──
function buildDots() {
  stageDots.innerHTML = '';
  for (let i = 0; i < TOTAL_STAGES; i++) {
    const d = document.createElement('div');
    d.className = 'sdot' + (i <= stage ? ' lit' : '');
    stageDots.appendChild(d);
  }
  stageLabel.textContent = STAGES[Math.min(stage, TOTAL_STAGES-1)].label;
}
buildDots();

// ── GROW ──
function grow() {
  if (animating) return;
  if (stage >= TOTAL_STAGES - 1) return;
  stage++;
  animating     = true;
  animProgress  = 0;
  buildDots();
  setMsg(STAGES[stage].msg);
  growBtn.textContent = STAGES[Math.min(stage, TOTAL_STAGES-1)].btn;
  if (stage === TOTAL_STAGES - 1) {
    growBtn.classList.add('full');
    setTimeout(launchHearts, 800);
  }
}

growBtn.addEventListener('click', grow);
treeCanvas.addEventListener('click', grow);
treeCanvas.addEventListener('touchstart', e => { e.preventDefault(); grow(); }, {passive:false});

// ── MSG ──
function setMsg(text) {
  msgText.classList.add('fade');
  setTimeout(() => {
    msgText.textContent = text;
    msgText.classList.remove('fade');
  }, 340);
}

// ── TREE DRAWING ──
// Recursive branch: x,y = start, angle = up(-π/2), len = length, depth, maxDepth, t = progress
function branch(ctx, x, y, angle, len, depth, maxDepth, t) {
  if (depth > maxDepth || len < 3) return;

  const endX = x + Math.cos(angle) * len;
  const endY = y + Math.sin(angle) * len;

  // trunk color transitions from brown to lighter
  const depthRatio = depth / maxDepth;
  const r = Math.round(80  + depthRatio * 60);
  const g = Math.round(45  + depthRatio * 35);
  const b = Math.round(15  + depthRatio * 20);
  const alpha = Math.min(1, t * 1.5);

  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(endX, endY);
  ctx.strokeStyle = `rgba(${r},${g},${b},${alpha})`;
  ctx.lineWidth   = Math.max(0.8, (maxDepth - depth + 1) * 1.4 * (1 - depthRatio * .3));
  ctx.lineCap     = 'round';
  ctx.stroke();

  if (t > .5) {
    const childT = (t - .5) * 2;
    const spread = 0.38 + depthRatio * 0.1;
    const leftA  = angle - spread + Math.sin(depth * 1.3) * .08;
    const rightA = angle + spread - Math.cos(depth * 1.7) * .08;
    const childLen = len * (0.68 + Math.random() * .04);
    branch(ctx, endX, endY, leftA,  childLen, depth + 1, maxDepth, childT);
    branch(ctx, endX, endY, rightA, childLen, depth + 1, maxDepth, childT);
    // middle branch for fuller look on even depths
    if (depth % 2 === 0 && depth < maxDepth - 1) {
      branch(ctx, endX, endY, angle + (Math.random()-.5)*.3, childLen*.85, depth+2, maxDepth, childT*.8);
    }
  }
}

// Draw blossoms/hearts at branch tips
let blossomSeeds = [];
function generateBlossoms(n) {
  blossomSeeds = [];
  for (let i = 0; i < n; i++) {
    blossomSeeds.push({
      ox: (Math.random() - .5) * W * .5,
      oy: -(Math.random() * H * .48 + H * .1),
      size: 5 + Math.random() * 8,
      color: Math.random() > .5 ? 'rose' : 'gold',
      isHeart: Math.random() > .5,
      phase: Math.random() * Math.PI * 2,
    });
  }
}
generateBlossoms(30);

function drawBlossom(ctx, x, y, size, color, isHeart, t, phase) {
  const alpha = Math.min(1, t * 2) * (Math.sin(phase + Date.now()*.001) * .15 + .85);
  if (isHeart) {
    // tiny heart
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size*.07, size*.07);
    const c = color === 'rose' ? `rgba(240,170,196,${alpha})` : `rgba(232,208,130,${alpha})`;
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-7,-7,-14,0,-7,7);
    ctx.bezierCurveTo(0,14,7,7,14,0);
    ctx.bezierCurveTo(14,-7,7,-7,0,0);
    ctx.fill();
    ctx.restore();
  } else {
    // circle petal
    const c = color === 'rose' ? `rgba(240,170,196,${alpha*.8})` : `rgba(232,208,130,${alpha*.8})`;
    const g = ctx.createRadialGradient(x,y,0,x,y,size);
    g.addColorStop(0, color==='rose'?`rgba(255,200,220,${alpha})`:`rgba(255,235,140,${alpha})`);
    g.addColorStop(1, `rgba(0,0,0,0)`);
    ctx.beginPath(); ctx.arc(x,y,size,0,Math.PI*2);
    ctx.fillStyle=g; ctx.fill();
  }
}

// ── STAGE → TREE PARAMS ──
function stageParams(s) {
  return {
    trunkLen:  40 + s * 28,
    maxDepth:  1 + Math.floor(s * .9),
    blossoms:  s >= 4,
    hearts:    s >= 5,
    leafCount: s >= 3 ? (s - 2) * 8 : 0,
  };
}

// ── DRAW TREE ──
function drawTree(s, progress) {
  tc.clearRect(0, 0, W, H);

  if (s === 0 && progress < 0.3) {
    // just a sprout dot
    const a = progress / .3;
    const gr = tc.createRadialGradient(CX, BASE_Y, 0, CX, BASE_Y, 18*a);
    gr.addColorStop(0, `rgba(80,120,40,${a})`);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    tc.beginPath(); tc.arc(CX, BASE_Y, 18*a, 0, Math.PI*2);
    tc.fillStyle=gr; tc.fill();
    return;
  }

  const p  = stageParams(s);
  const t  = Math.min(1, progress * 1.8);

  // ground glow
  const gg = tc.createRadialGradient(CX, BASE_Y, 0, CX, BASE_Y, 80 + s * 20);
  gg.addColorStop(0, `rgba(60,90,20,${.18 + s*.03})`);
  gg.addColorStop(1, 'rgba(0,0,0,0)');
  tc.beginPath(); tc.arc(CX, BASE_Y, 80 + s * 20, 0, Math.PI*2);
  tc.fillStyle = gg; tc.fill();

  // draw branches
  tc.save();
  // fixed random seed trick: reset random before each draw
  branch(tc, CX, BASE_Y, -Math.PI/2, p.trunkLen, 0, p.maxDepth, t);
  tc.restore();

  // blossoms & hearts
  if (p.blossoms) {
    const bt = Math.max(0, (progress - .5) * 2);
    blossomSeeds.forEach(b => {
      drawBlossom(tc, CX + b.ox, BASE_Y + b.oy, b.size, b.color, p.hearts && b.isHeart, bt, b.phase);
    });
  }
}

// ── ANIMATION LOOP ──
let lastTime = 0;
function loop(ts) {
  const dt = (ts - lastTime) / 1000;
  lastTime  = ts;

  if (animating) {
    animProgress += dt * .8;
    if (animProgress >= 1) { animProgress = 1; animating = false; }
  }

  // draw sky bg
  sc.clearRect(0, 0, W, H);

  // bg stars
  if (!bgStars.length) buildBgStars();
  bgStars.forEach(s => {
    s.a += s.da;
    if (s.a < .06 || s.a > .88) s.da *= -1;
    sc.beginPath(); sc.arc(s.x, s.y, s.r, 0, Math.PI*2);
    sc.fillStyle = `rgba(240,232,220,${s.a*.5})`;
    sc.fill();
  });

  drawTree(stage, animProgress === 1 ? 1 : (animating ? animProgress : 1));

  requestAnimationFrame(loop);
}

// ── BG STARS ──
let bgStars = [];
function buildBgStars() {
  bgStars = Array.from({length:180},()=>({
    x:Math.random()*W, y:Math.random()*H*.75,
    r:Math.random()*.55+.12,
    a:Math.random(), da:(Math.random()-.5)*.005
  }));
}
buildBgStars();

// init
growBtn.textContent = STAGES[0].btn;
requestAnimationFrame(loop);

// ── HEARTS ──
function launchHearts() {
  const s=['💗','🌸','✨','🌳','💗'];
  for(let i=0;i<26;i++){
    setTimeout(()=>{
      const h=document.createElement('div');
      h.className='float-p';
      h.textContent=s[Math.floor(Math.random()*s.length)];
      h.style.cssText+=`left:${10+Math.random()*80}vw;font-size:${.8+Math.random()*1.2}rem;animation-duration:${2.5+Math.random()*2.5}s;`;
      document.body.appendChild(h);
      setTimeout(()=>h.remove(),5500);
    },i*140);
  }
}
