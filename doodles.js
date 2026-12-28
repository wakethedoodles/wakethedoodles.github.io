// Single source of truth for the book and the companion.
// Units: 1 unit = 0.01 inch. The stage (the area between the corner squares) is 720 x 900.
export const STAGE = { w: 720, h: 900, marker: 62 };

const e = (x, y, rx, ry = rx) => `<ellipse class="k" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`;
const p = d => `<path class="k" d="${d}"/>`;            // outlined, paper-filled shape
const l = d => `<path class="n" d="${d}"/>`;            // open line
const s = (x, y, r) => `<circle class="b" cx="${x}" cy="${y}" r="${r}"/>`; // solid dot
const g = d => `<path class="g" d="${d}"/>`;            // pale dotted idea line (ignored by the app)
const ge = (x, y, rx, ry = rx) => `<ellipse class="g" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`;
const f = n => Math.round(n * 10) / 10;

export function ring(cx, cy, rx, ry, n, amp, sharp = true, a0 = 0) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = a0 + i / n * 2 * Math.PI, b = a0 + (i + 1) / n * 2 * Math.PI, m = (a + b) / 2;
    const x = f(cx + rx * Math.cos(a)), y = f(cy + ry * Math.sin(a)), x2 = f(cx + rx * Math.cos(b)), y2 = f(cy + ry * Math.sin(b));
    const mx = f(cx + (rx + amp) * Math.cos(m)), my = f(cy + (ry + amp) * Math.sin(m));
    if (!i) d += `M${x} ${y}`;
    d += sharp ? `L${mx} ${my}L${x2} ${y2}` : `Q${mx} ${my} ${x2} ${y2}`;
  }
  return d + 'Z';
}
const star = (x, y, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + f(x + q * Math.cos(a)) + ' ' + f(y + q * Math.sin(a)); } return d + 'Z'; };
const arm = (x, y, k, up = 0) => `M${x} ${y - 18}Q${x + k * 60} ${y - 25 - up * .4} ${x + k * 105} ${y + 40 - up}Q${x + k * 135} ${y + 62 - up} ${x + k * 108} ${y + 82 - up}Q${x + k * 80} ${y + 90 - up} ${x + k * 74} ${y + 58 - up}Q${x + k * 45} ${y + 14 - up * .3} ${x} ${y + 24}Z`;
const leg = (x, y, h, k) => `M${x - k * 24} ${y}L${x - k * 24} ${y + h + 10}Q${x - k * 24} ${y + h + 26} ${x - k * 8} ${y + h + 26}L${x + k * 46} ${y + h + 26}Q${x + k * 66} ${y + h + 6} ${x + k * 42} ${y + h - 8}Q${x + k * 26} ${y + h - 14} ${x + k * 24} ${y + h - 30}L${x + k * 24} ${y}Z`;
const smile = (x, y, w, h = 14) => l(`M${x - w} ${y}Q${x} ${y + h * 2} ${x + w} ${y}`);
const wheel = (x, y, r) => e(x, y, r) + e(x, y, r * .35);
const rect = (x, y, w, h, r = 14) => `M${x + r} ${y}L${x + w - r} ${y}Q${x + w} ${y} ${x + w} ${y + r}L${x + w} ${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}L${x + r} ${y + h}Q${x} ${y + h} ${x} ${y + h - r}L${x} ${y + r}Q${x} ${y} ${x + r} ${y}Z`;

export const WORLDS = [
  { key: 'attic', name: 'The Monster Attic', rig: 'dance', line: 'Dusty, dark and full of snoring.', scene: 'Draw what is hiding in the attic: boxes, cobwebs, a lamp, somebody’s lost sock.',
    colors: ['#3b2a63', '#7a4fa3', '#f6b73c'], art: g('M60 700L660 700') + g('M360 90L90 330L90 700') + g('M360 90L630 330L630 700') + p(rect(300, 230, 120, 120, 60)) + l('M360 230L360 350M300 290L420 290') },
  { key: 'sea', name: 'The Snoozy Sea', rig: 'swim', line: 'Shhh. Even the bubbles are asleep.', scene: 'Fill the sea: weeds, shells, a sunken ship, a treasure chest with something silly in it.',
    colors: ['#06587d', '#0fa3b1', '#ffd166'], art: l('M20 150Q80 110 140 150T260 150T380 150T500 150T620 150T700 150') + g('M30 780Q180 720 340 780T690 770') + g('M140 770Q100 690 145 620T140 500') + g('M570 760Q620 690 570 610T585 480') },
  { key: 'sky', name: 'The Drowsy Sky', rig: 'fly', line: 'Up here, the pillows float.', scene: 'Draw clouds, a kite, a hot-air balloon, or a house that has drifted off.',
    colors: ['#4aa8e0', '#bfe6fb', '#ff7a59'], art: p('M190 330Q140 330 140 285Q140 245 185 245Q200 195 255 205Q300 165 340 215Q395 210 395 265Q395 330 340 330Z') + g('M420 560Q370 560 370 515Q370 475 415 475Q430 425 485 435Q530 395 570 445Q625 440 625 495Q625 560 570 560Z') },
  { key: 'road', name: 'Nap-Time Road', rig: 'roll', line: 'All parked. Nobody beep.', scene: 'Draw a town along the road: shops, trees, traffic lights, a very long queue of ducks.',
    colors: ['#f2a03d', '#fde4b0', '#2f6f5e'], art: l('M20 700L700 700M20 810L700 810') + `<path class="n" stroke-dasharray="50 40" d="M40 755L690 755"/>` + g('M90 700L90 420L250 420L250 700') + g('M330 700L330 300L480 300L480 700') + g('M560 700L560 480L650 480L650 700') },
  { key: 'space', name: 'Sleepy Space', rig: 'blast', line: 'So quiet you can hear the moon yawn.', scene: 'Draw planets with rings, comets, and a sign that tells aliens where to park.',
    colors: ['#131743', '#3c3f8f', '#ffd84d'], art: e(500, 250, 85) + e(470, 225, 14) + e(530, 275, 20) + e(520, 210, 8) + g(star(160, 200, 40)) + g(star(280, 420, 26)) + ge(220, 640, 100) + g('M90 670Q220 740 350 610') },
  { key: 'garden', name: 'The Dozy Garden', rig: 'sway', line: 'Rooted to the spot and dreaming of rain.', scene: 'Draw the garden: a fence, a pond, a snail who is late for something.',
    colors: ['#3f8f4f', '#cfe8a9', '#ff6f91'], art: l('M20 640Q180 600 360 640T700 640') + g('M60 640L60 480L90 445L120 480L120 640') + g('M160 630L160 480L190 445L220 480L220 630') + ge(500, 760, 130, 50) + e(590, 170, 60) },
  { key: 'pond', name: 'Hush-Hush Pond', rig: 'hop', line: 'One splash and they will all be up.', scene: 'Draw the pond: lily pads, reeds, dragonflies, a tiny boat.',
    colors: ['#2b8c86', '#a8e0c8', '#ffcf56'], art: l('M30 470Q360 380 690 470') + e(210, 640, 95, 34) + l('M210 640L290 622') + ge(470, 720, 120, 40) + g('M110 440L110 250M150 430L150 210M560 420L560 230') },
  { key: 'jungle', name: 'The Jungle of Zzz', rig: 'slither', line: 'Long, long doodles having long, long naps.', scene: 'Draw the jungle: vines, giant leaves, two eyes in the dark.',
    colors: ['#1f6b3a', '#8ccf6b', '#ff9f1c'], art: l('M150 60Q190 250 130 430') + p('M130 430Q50 440 60 540Q140 530 130 430Z') + g('M560 60Q500 260 580 470') + g('M580 470Q670 480 660 590Q560 580 580 470Z') + g('M30 780Q200 700 360 780T700 770') },
];

// Each doodle: eyes [x,y,r], landmarks L for its rig, art, and its left-hand page.
const D = [
// ---------- attic : dance ----------
{ name: 'Grumble', kind: 'a fuzzy monster', eyes: [[300, 330, 30], [420, 330, 30]], L: { cx: 360, sh: 380, hip: 540, hw: 170 },
  art: g(arm(195, 400, -1)) + g(arm(525, 400, 1)) + g(leg(290, 520, 150, -1)) + g(leg(430, 520, 150, 1)) + g('M250 225Q190 170 215 105Q265 140 310 205Z') + g('M470 225Q530 170 505 105Q455 140 410 205Z') + p(ring(360, 370, 160, 175, 26, 24)) + l('M290 430Q360 480 430 430') + p('M320 445L332 475L346 454Z') + p('M400 445L388 475L374 454Z'),
  story: 'Grumble went to bed cross and forgot why. Now all that is left is the snoring.', ask: 'Give Grumble arms, legs and a proper pair of horns.', tips: ['horns', 'spots', 'boots'] },
{ name: 'Bolt', kind: 'a robot', eyes: [[305, 250, 26], [415, 250, 26]], L: { cx: 360, sh: 400, hip: 610, hw: 130 },
  art: g(arm(235, 440, -1)) + g(arm(485, 440, 1)) + g(leg(300, 600, 110, -1)) + g(leg(420, 600, 110, 1)) + p('M335 345L385 345L385 395L335 395Z') + p(rect(235, 170, 250, 180, 24)) + p(rect(230, 390, 260, 220, 18)) + l('M360 170L360 125') + e(360, 108, 17) + l('M310 310L410 310M335 300L335 320M360 300L360 320M385 300L385 320') + g(rect(270, 430, 180, 90, 8)) + ge(290, 565, 18) + ge(360, 565, 18) + ge(430, 565, 18),
  story: 'Bolt plugged itself in for five minutes. That was in March.', ask: 'Draw the arms and legs, then fill the tummy with buttons.', tips: ['gear', 'spring', 'button'] },
{ name: 'Brrr', kind: 'a yeti', eyes: [[322, 290, 22], [398, 290, 22]], L: { cx: 360, sh: 400, hip: 640, hw: 185 },
  art: g(leg(285, 640, 90, -1)) + g(leg(435, 640, 90, 1)) + g('M190 400Q90 430 85 570Q110 610 150 580Q160 500 215 470Z') + g('M530 400Q630 430 635 570Q610 610 570 580Q560 500 505 470Z') + p('M360 150Q500 150 520 330Q560 520 530 640L500 620L475 655L440 625L400 660L360 628L320 660L280 625L245 655L220 620L190 640Q160 520 200 330Q220 150 360 150Z') + p('M360 225Q450 225 445 310Q440 385 360 385Q280 385 275 310Q270 225 360 225Z') + smile(360, 340, 28, 9) + g('M250 420Q360 480 470 420L470 460Q360 520 250 460Z'),
  story: 'Brrr says the attic is far too warm. Brrr is still wearing all of the fur.', ask: 'Knit Brrr a scarf. Add big arms and even bigger feet.', tips: ['scarf', 'icecream', 'boots'] },
{ name: 'Zib and Zob', kind: 'an alien with two opinions', eyes: [[250, 235, 34], [470, 235, 34]], L: { cx: 360, sh: 430, hip: 640, hw: 125 },
  art: g(arm(245, 470, -1, 60)) + g(arm(475, 470, 1, 60)) + g(leg(310, 640, 90, -1)) + g(leg(410, 640, 90, 1)) + p('M245 640Q220 480 300 420Q265 380 262 290L300 290Q305 360 345 385L375 385Q415 360 420 290L458 290Q455 380 420 420Q500 480 475 640Z') + e(250, 235, 66, 60) + e(470, 235, 66, 60) + smile(360, 470, 40) + g(ring(360, 570, 50, 40, 8, 14, false)),
  story: 'One head wanted to sleep. The other head wanted a story. They are still deciding.', ask: 'Give each head its own hairdo. Then add arms and legs to share.', tips: ['curl', 'bow', 'star'] },
{ name: 'Captain Snore', kind: 'a pirate', eyes: [[320, 330, 24], [405, 330, 24]], L: { cx: 360, sh: 440, hip: 630, hw: 120 },
  art: g(arm(245, 480, -1)) + g(arm(475, 480, 1)) + g(leg(310, 630, 95, -1)) + g('M405 630L435 630L428 750L412 750Z') + p('M270 430L450 430Q500 520 480 630L240 630Q220 520 270 430Z') + e(360, 335, 112, 108) + p('M200 275Q230 160 360 150Q490 160 520 275Q360 215 200 275Z') + smile(360, 385, 30) + g(star(360, 215, 22)) + g('M255 380Q300 470 360 470Q420 470 465 380Q430 410 360 408Q290 410 255 380Z') + g('M236 560L484 560L484 590L236 590Z'),
  story: 'The Captain sailed all seven seas, then found a comfy chair.', ask: 'Draw a beard, a belt and something shiny to hold.', tips: ['moustache', 'key', 'hat'] },
// ---------- sea : swim (head on the left) ----------
{ name: 'Bubbles', kind: 'a round fish', eyes: [[245, 400, 30]], L: { head: 130, tail: 640 },
  art: g('M490 440Q560 380 640 320Q610 440 640 570Q560 510 490 460Z') + g('M290 305Q350 210 450 265Q450 290 440 325Z') + g('M330 570Q360 640 420 640Q420 590 410 555Z') + p('M130 440Q200 290 340 295Q470 305 520 445Q470 590 340 595Q200 590 130 440Z') + l('M300 330Q345 440 300 560') + l('M133 455Q165 462 178 485') + g('M350 380Q375 400 350 425M410 380Q435 400 410 425M380 450Q405 470 380 495M440 440Q465 460 440 485'),
  story: 'Bubbles counts bubbles to fall asleep. Bubbles also makes the bubbles. It never ends.', ask: 'Draw a splendid tail and cover the body in scales.', tips: ['scales', 'bubble', 'stripes'] },
{ name: 'Mr Chomp', kind: 'a polite shark', eyes: [[205, 390, 20]], L: { head: 70, tail: 660 },
  art: g('M330 330L400 190Q440 260 440 335Z') + g('M350 520L380 640Q430 590 440 510Z') + g('M570 420L665 270Q640 420 665 560L570 455Z') + p('M70 430Q190 320 360 325Q500 335 590 430Q500 530 360 535Q210 545 130 490L190 470Z') + p('M130 490L190 470L200 488L186 505Z') + l('M285 400Q275 430 290 460M310 400Q300 430 315 460M335 400Q325 430 340 460') + g('M150 482L158 500L168 477L178 497'),
  story: 'Mr Chomp always says please, thank you and good night.', ask: 'He needs a fin, a tail and very clean teeth.', tips: ['teeth', 'bow', 'fish'] },
{ name: 'Old Wobble', kind: 'a whale', eyes: [[205, 470, 20]], L: { head: 90, tail: 650 },
  art: g('M560 430Q590 340 650 290Q665 350 640 390Q665 385 690 420Q640 470 570 470Z') + g('M250 300Q240 220 190 200M250 300Q252 210 250 170M250 300Q262 220 310 200') + g('M320 590Q340 690 420 680Q420 620 400 580Z') + p('M90 450Q100 300 280 300Q450 305 580 430Q590 460 575 480Q470 610 280 610Q100 610 90 450Z') + l('M92 480Q180 540 330 520Q460 505 560 495') + l('M170 535L190 602M230 540L250 609M290 535L310 610M350 527L372 603'),
  story: 'When Old Wobble rolls over in bed, someone far away gets a wave.', ask: 'Draw the tail and a tremendous spout.', tips: ['drop', 'hat', 'fish'] },
{ name: 'Tick-Tock', kind: 'a turtle in no hurry', eyes: [[165, 400, 20]], L: { head: 90, tail: 620 },
  art: g('M270 530Q220 620 180 640Q250 670 330 550Z') + g('M450 530Q500 610 560 630Q490 670 400 550Z') + g('M560 480L625 500L560 515Z') + p('M250 470Q190 480 140 455Q85 430 105 385Q135 335 200 355Q250 380 270 420Z') + p('M230 520Q240 290 405 285Q565 290 580 520Q405 570 230 520Z') + l('M232 495Q405 545 578 495') + smile(135, 432, 16, 6) + g(ring(405, 400, 55, 50, 6, 1)) + g('M405 345L405 290M455 425L550 450M355 425L262 450'),
  story: 'Tick-Tock set off for bed on Monday. It is now Thursday. Nearly there.', ask: 'Design the shell. Every turtle has a different one.', tips: ['star', 'heart', 'zigzag'] },
{ name: 'Sir Pointy', kind: 'a narwhal', eyes: [[230, 440, 22]], L: { head: 130, tail: 650 },
  art: g('M165 385L60 195L215 345Z') + g('M560 450Q600 370 665 340Q650 420 665 470Q650 540 660 580Q590 550 560 490Z') + g('M330 565Q340 640 410 650Q420 600 400 555Z') + p('M135 460Q140 320 310 320Q470 330 580 465Q470 590 310 590Q145 590 135 460Z') + smile(185, 505, 24, 8) + g('M130 320L185 350M105 275L170 300') + ge(350, 390, 14) + ge(400, 420, 18) + ge(340, 450, 10) + ge(450, 455, 12),
  story: 'Sir Pointy may not sleep on his front. There was an incident with a pillow.', ask: 'Draw a magnificent twisty horn, then a tail.', tips: ['crown', 'spots', 'flag'] },
// ---------- sky : fly (front view) ----------
{ name: 'Flitter', kind: 'a butterfly', eyes: [[338, 285, 17], [383, 285, 17]], L: { cx: 360, bw: 34 },
  art: g('M330 380Q250 190 110 200Q50 300 140 400Q220 440 330 420Z') + g('M390 380Q470 190 610 200Q670 300 580 400Q500 440 390 420Z') + g('M330 440Q190 450 160 560Q190 670 280 620Q330 560 335 480Z') + g('M390 440Q530 450 560 560Q530 670 440 620Q390 560 385 480Z') + p('M360 340Q400 345 395 460Q390 590 360 620Q330 590 325 460Q320 345 360 340Z') + e(360, 290, 58, 54) + smile(360, 312, 14, 6) + l('M335 242Q320 190 285 180M385 242Q400 190 435 180') + s(283, 180, 8) + s(437, 180, 8) + l('M327 420L393 420M325 470L395 470M332 530L388 530'),
  story: 'Flitter used to be a caterpillar. It was a very good nap.', ask: 'Draw four wings. Make the left ones match the right ones, or don’t!', tips: ['spots', 'heart', 'zigzag'] },
{ name: 'Professor Hoo', kind: 'an owl', eyes: [[305, 300, 42], [415, 300, 42]], L: { cx: 360, bw: 120 },
  art: g('M225 380Q110 380 70 560Q130 540 150 590Q190 560 210 600Q240 560 245 520Z') + g('M495 380Q610 380 650 560Q590 540 570 590Q530 560 510 600Q480 560 475 520Z') + p('M225 210L265 235Q360 190 455 235L495 210Q520 330 500 440Q490 630 360 650Q230 630 220 440Q200 330 225 210Z') + e(305, 300, 58) + e(415, 300, 58) + p('M345 345L375 345L360 385Z') + g('M280 450Q300 475 320 450Q340 475 360 450Q380 475 400 450Q420 475 440 450M290 505Q310 530 330 505Q350 530 370 505Q390 530 410 505M310 560Q330 585 350 560Q370 585 390 560') + l('M320 645L310 685M320 645L332 685M400 645L390 685M400 645L412 685'),
  story: 'The Professor works nights, so please whisper until at least teatime.', ask: 'Add wide wings and lots of feathers. Perhaps some glasses?', tips: ['glasses', 'feather', 'hat'] },
{ name: 'Upside', kind: 'a bat who has turned over', eyes: [[325, 330, 25], [395, 330, 25]], L: { cx: 360, bw: 85 },
  art: g('M275 370Q190 240 55 270Q100 330 80 400Q130 380 160 440Q200 400 280 450Z') + g('M445 370Q530 240 665 270Q620 330 640 400Q590 380 560 440Q520 400 440 450Z') + p('M275 290L255 190L325 250Q360 240 395 250L465 190L445 290Q470 370 445 450Q420 520 360 520Q300 520 275 450Q250 370 275 290Z') + smile(360, 385, 32) + p('M340 397L346 415L354 400Z') + p('M380 397L374 415L366 400Z') + l('M335 517L330 555M385 517L390 555') + g('M300 450Q360 480 420 450'),
  story: 'Upside sleeps the wrong way up and says it is everybody else who is wrong.', ask: 'Draw two swooping wings with pointy edges.', tips: ['moon', 'stripes', 'bow'] },
{ name: 'Bumble', kind: 'a very round bee', eyes: [[320, 330, 26], [400, 330, 26]], L: { cx: 360, bw: 130 },
  art: g('M270 260Q160 90 90 180Q60 290 235 340Z') + g('M450 260Q560 90 630 180Q660 290 485 340Z') + g('M345 590L360 650L375 590Z') + p('M360 235Q505 240 505 420Q500 590 360 595Q220 590 215 420Q215 240 360 235Z') + smile(360, 385, 26, 9) + l('M325 240Q310 185 275 180M395 240Q410 185 445 180') + s(273, 180, 9) + s(447, 180, 9) + l('M217 440Q360 480 503 440') + g('M228 495Q360 535 492 495M255 545Q360 575 465 545'),
  story: 'Bumble fell asleep in a tulip and woke up in a vase.', ask: 'Bees need stripes. Wings would help too.', tips: ['stripes', 'flower', 'crown'] },
{ name: 'Puff', kind: 'a dragon, size small', eyes: [[322, 270, 22], [398, 270, 22]], L: { cx: 360, bw: 95 },
  art: g('M270 440Q190 260 70 260Q110 330 75 400Q130 400 130 470Q180 450 275 510Z') + g('M450 440Q530 260 650 260Q610 330 645 400Q590 400 590 470Q540 450 445 510Z') + g('M440 640Q560 690 590 600L625 610L600 560L560 590L575 597Q530 640 450 590Z') + p('M290 400L430 400Q490 520 450 640Q360 690 270 640Q230 520 290 400Z') + p('M360 180Q465 180 465 275Q460 345 430 385Q360 430 290 385Q260 345 255 275Q255 180 360 180Z') + l('M290 188L272 130L318 180M430 188L448 130L402 180') + s(343, 345, 5) + s(377, 345, 5) + smile(360, 370, 30, 7) + l('M300 470Q360 485 420 470M292 520Q360 538 428 520M292 570Q360 590 428 570') + l('M300 655L290 700L335 700L330 664M420 655L430 700L385 700L390 664'),
  story: 'Puff can breathe fire, but mostly breathes on toast.', ask: 'Give Puff wings and a long curly tail.', tips: ['fire', 'spikes', 'wings'] },
// ---------- road : roll ----------
{ name: 'Beep', kind: 'a little car', eyes: [[330, 390, 24], [410, 390, 24]], L: { wheels: [[220, 590, 62], [500, 590, 62]] },
  art: g('M560 520L640 500L640 540L570 545Z') + g('M330 320L330 250L390 270L330 290') + p('M90 590L90 490Q95 450 170 445L235 330Q250 320 290 320L450 320Q480 320 500 345L560 440Q630 450 630 500L630 590Z') + p('M255 435L300 345L440 345Q460 345 470 360L510 435Z') + wheel(220, 590, 62) + wheel(500, 590, 62) + smile(370, 510, 40) + g(star(150, 510, 24)) + ge(590, 500, 18),
  story: 'Beep dreams about roundabouts. Round and round and round and round.', ask: 'Paint the car. Racing stripes make it go faster in dreams.', tips: ['stripes', 'star', 'flag'] },
{ name: 'Big Dozer', kind: 'a bus full of snoring', eyes: [[540, 400, 22], [600, 400, 22]], L: { wheels: [[200, 620, 55], [520, 620, 55]] },
  art: p('M60 620L60 300Q60 260 100 260L610 260Q655 260 660 320L665 620Z') + p(rect(505, 340, 135, 120, 14)) + p(rect(95, 330, 90, 90, 10)) + p(rect(205, 330, 90, 90, 10)) + p(rect(315, 330, 90, 90, 10)) + l('M60 480L664 480') + wheel(200, 620, 55) + wheel(520, 620, 55) + smile(600, 530, 26, 9) + ge(140, 385, 24) + ge(250, 385, 24) + ge(360, 385, 24) + g(rect(130, 200, 150, 58, 10)) + g(rect(310, 215, 90, 44, 10)),
  story: 'Every passenger missed their stop, including the driver.', ask: 'Who is asleep on the bus? Draw a passenger in every window.', tips: ['curl', 'hat', 'glasses'] },
{ name: 'Stomper', kind: 'a monster truck', eyes: [[395, 300, 22], [460, 300, 22]], L: { wheels: [[200, 590, 110], [520, 590, 110]] },
  art: g('M110 340L110 230L135 230L135 340M150 340L150 250L175 250L175 340') + g('M500 420Q560 370 640 400Q600 410 600 430') + p('M80 470L80 350L320 350L360 250Q365 235 385 235L500 235Q515 235 520 250L545 350Q640 360 645 410L645 470Z') + p('M365 345L390 262L495 262L515 345Z') + p('M150 470L570 470L570 510L150 510Z') + e(200, 590, 110) + e(200, 590, 48) + e(520, 590, 110) + e(520, 590, 48) + smile(570, 425, 30, 8) + g(ring(200, 590, 110, 110, 14, 18)) + g(ring(520, 590, 110, 110, 14, 18)),
  story: 'Stomper squashes cars all day and cuddles a teddy all night.', ask: 'Add flames, mud and enormous tyre treads.', tips: ['fire', 'zigzag', 'teeth'] },
{ name: 'Mr Drip', kind: 'an ice-cream van', eyes: [[525, 390, 20], [580, 390, 20]], L: { wheels: [[200, 630, 52], [510, 630, 52]] },
  art: g('M230 265L275 265L255 330Z') + g('M205 265Q200 195 252 190Q305 195 300 265Z') + p('M70 630L70 350Q70 325 95 325L470 325L590 330Q620 335 640 440Q665 450 665 490L665 630Z') + p('M490 350L575 352Q595 355 612 440L490 440Z') + p('M120 420L420 420L420 520L120 520Z') + p('M105 375L435 375L450 420L90 420Z') + l('M160 375L150 420M220 375L213 420M280 375L278 420M340 375L345 420') + wheel(200, 630, 52) + wheel(510, 630, 52) + smile(595, 520, 28, 9) + g('M180 515L195 470L210 515ZM260 515L275 470L290 515ZM340 515L355 470L370 515Z'),
  story: 'Mr Drip is having a lie-down in the shade, for obvious reasons.', ask: 'Put a giant ice cream on the roof. What flavour is it?', tips: ['icecream', 'spots', 'heart'] },
{ name: 'Mudge', kind: 'a tractor', eyes: [[495, 400, 20], [550, 400, 20]], L: { wheels: [[230, 560, 130], [540, 630, 62]] },
  art: g('M470 350L470 250L500 250L500 350') + g('M485 230Q460 200 490 180Q470 150 505 135') + g('M100 500L55 500L55 460L95 460Z') + p('M180 470L200 250L390 250L400 355L590 355Q620 360 620 400L620 610L330 610Z') + p('M225 290L360 290L368 400L215 400Z') + e(230, 560, 130) + e(230, 560, 55) + wheel(540, 630, 62) + smile(525, 460, 32, 9) + l('M455 510L600 510M455 535L600 535') + g('M230 430L230 505M230 615L230 690M100 560L175 560M285 560L360 560'),
  story: 'Mudge ploughed one very wiggly field and called it art.', ask: 'Draw a farmer in the cab and mud absolutely everywhere.', tips: ['worm', 'leaf', 'hat'] },
// ---------- space : blast ----------
{ name: 'Whoosh', kind: 'a rocket', eyes: [[330, 340, 22], [390, 340, 22]], L: { nozzle: [360, 640, 60] },
  art: g('M255 480Q160 540 160 660L262 600Z') + g('M465 480Q560 540 560 660L458 600Z') + p('M305 600L415 600L430 645L290 645Z') + p('M360 100Q480 230 475 420Q472 530 440 605L280 605Q248 530 245 420Q240 230 360 100Z') + e(360, 340, 78) + smile(360, 372, 18, 7) + l('M290 210L430 210') + g('M250 460L470 460M255 500L465 500') + g(star(360, 550, 28)),
  story: 'Whoosh was counting down for launch and got as far as four.', ask: 'Draw the fins and decorate the rocket. The flames come later!', tips: ['star', 'stripes', 'flag'] },
{ name: 'Wibble', kind: 'a flying saucer', eyes: [[325, 320, 20], [395, 320, 20]], L: { nozzle: [360, 540, 120] },
  art: g('M350 215L350 150M370 215L390 145') + g('M220 520L180 610M500 520L540 610') + p('M240 400Q235 215 360 210Q485 215 480 400Z') + p('M300 400Q290 270 360 265Q430 270 420 400Z') + smile(360, 355, 18, 7) + p('M80 455Q110 385 360 385Q610 385 640 455Q600 545 360 545Q120 545 80 455Z') + ge(160, 460, 22) + ge(260, 475, 22) + ge(360, 480, 22) + ge(460, 475, 22) + ge(560, 460, 22),
  story: 'Wibble came to study Earth. The report just says “good beds”.', ask: 'Add blinking lights and landing legs.', tips: ['star', 'button', 'moon'] },
{ name: 'Major Whiskers', kind: 'a space cat', eyes: [[318, 300, 24], [402, 300, 24]], L: { nozzle: [360, 690, 80] },
  art: g('M230 470Q140 490 130 590Q160 620 195 595Q205 550 245 540Z') + g('M490 470Q580 490 590 590Q560 620 525 595Q515 550 475 540Z') + g('M480 640Q600 650 590 520Q580 490 560 510Q565 600 470 600Z') + p('M250 450L470 450Q510 560 480 680L385 680L360 640L335 680L240 680Q210 560 250 450Z') + e(360, 300, 165, 160) + p('M265 250L255 175L315 210Q360 198 405 210L465 175L455 250Q475 390 360 392Q245 390 265 250Z') + p('M350 328L370 328L360 340Z') + l('M360 340L360 350Q345 364 332 352M360 350Q375 364 388 352M285 335L240 325M285 348L240 355M435 335L480 325M435 348L480 355') + g(rect(305, 500, 110, 70, 8)),
  story: 'One small nap for a cat. Followed by eleven more.', ask: 'Finish the space suit: arms, a tail and a badge.', tips: ['fish', 'star', 'button'] },
{ name: 'Teapot One', kind: 'a teapot that got into space', eyes: [[320, 390, 24], [400, 390, 24]], L: { nozzle: [360, 590, 90] },
  art: g('M205 420Q110 420 90 300L130 290Q150 360 215 360Z') + g('M510 350Q630 320 630 430Q620 530 500 510L505 475Q585 490 590 430Q585 370 515 390Z') + p('M360 270Q525 275 525 430Q520 560 440 590L280 590Q200 560 195 430Q195 275 360 270Z') + p('M280 280Q300 225 360 225Q420 225 440 280Q360 300 280 280Z') + e(360, 210, 18) + smile(360, 450, 32) + g(ring(290, 520, 22, 22, 6, 18, false)) + g(ring(430, 520, 22, 22, 6, 18, false)),
  story: 'Nobody knows how it got up there. The tea is still warm.', ask: 'Draw the spout and handle, then give it a pattern.', tips: ['flower', 'heart', 'wings'] },
{ name: 'Comet Carl', kind: 'a space rock with a tail', eyes: [[300, 480, 28], [385, 480, 28]], L: { nozzle: [360, 650, 110] },
  art: g('M250 380Q230 230 170 110Q290 200 330 340Z') + g('M340 340Q350 200 350 80Q430 210 420 350Z') + g('M430 360Q490 240 560 160Q550 300 490 410Z') + p(ring(345, 510, 145, 135, 11, 14, false)) + smile(345, 545, 32) + e(250, 570, 15) + e(430, 580, 20) + e(400, 420, 11) + ge(300, 605, 14),
  story: 'Carl passes Earth every seventy-six years and has never once been awake for it.', ask: 'Draw a tail that streams out behind him. Use every colour.', tips: ['fire', 'star', 'spots'] },
// ---------- garden : sway ----------
{ name: 'Petal', kind: 'a flower', eyes: [[325, 270, 22], [395, 270, 22]], L: { top: 120, base: 790 },
  art: g(ring(360, 285, 92, 92, 9, 150, false)) + g('M350 600Q250 500 180 560Q220 650 350 650Z') + g('M370 560Q470 460 540 520Q500 610 370 610Z') + p('M350 380L370 380L374 790L346 790Z') + e(360, 285, 92) + smile(360, 310, 28),
  story: 'Petal closes at night, like a shop.', ask: 'Draw big petals all the way round, then some leaves.', tips: ['flower', 'spots', 'worm'] },
{ name: 'Prickle', kind: 'a cactus who loves hugs', eyes: [[325, 330, 24], [395, 330, 24]], L: { top: 150, base: 640 },
  art: g('M265 460Q160 470 160 380Q160 345 185 345Q210 345 210 385Q212 415 265 410Z') + g('M455 420Q560 430 560 330Q560 295 535 295Q510 295 510 340Q508 372 455 368Z') + g(ring(360, 150, 26, 22, 6, 22, false)) + p('M265 640L265 270Q265 175 360 175Q455 175 455 270L455 640Z') + p('M225 640L495 640L470 790L250 790Z') + p('M210 610L510 610L510 660L210 660Z') + smile(360, 375, 26) + l('M300 230L290 215M420 230L430 215M300 450L288 440M420 480L432 470M340 530L330 518M400 560L412 550'),
  story: 'Prickle would like a hug. Prickle understands why not.', ask: 'Add arms, prickles and a pattern on the pot.', tips: ['spikes', 'flower', 'zigzag'] },
{ name: 'Grandpa Oak', kind: 'a tree with stories', eyes: [[325, 520, 20], [395, 520, 20]], L: { top: 100, base: 780 },
  art: g(ring(360, 260, 215, 145, 11, 45, false)) + g('M290 430L200 350M430 430L520 350') + p('M285 780Q300 640 285 420L330 380L360 410L392 375L435 420Q420 640 435 780Q400 760 360 780Q320 760 285 780Z') + smile(360, 580, 26) + l('M350 545Q340 560 358 565') + ge(230, 260, 16) + ge(330, 200, 16) + ge(450, 240, 16) + ge(400, 310, 16),
  story: 'Every ring inside Grandpa Oak is one birthday. He has stopped counting the candles.', ask: 'Give him a huge leafy hairdo. Who lives up there?', tips: ['leaf', 'feather', 'glasses'] },
{ name: 'Button', kind: 'a mushroom', eyes: [[325, 570, 22], [395, 570, 22]], L: { top: 200, base: 780 },
  art: g('M190 460Q180 250 360 215Q540 250 530 460') + p('M295 470L425 470Q425 640 465 760Q360 800 255 760Q295 640 295 470Z') + p('M150 460Q360 400 570 460Q590 500 555 505Q360 450 165 505Q130 500 150 460Z') + smile(360, 620, 26) + ge(290, 330, 28) + ge(400, 290, 22) + ge(440, 380, 30) + ge(350, 400, 16),
  story: 'Button popped up overnight and went straight back to bed.', ask: 'Draw a tall cap and cover it in spots.', tips: ['spots', 'door', 'worm'] },
{ name: 'Crunch', kind: 'a carrot, mostly underground', eyes: [[320, 430, 24], [400, 430, 24]], L: { top: 100, base: 800 },
  art: g('M345 320Q230 240 220 110Q330 150 355 310Z') + g('M365 320Q490 240 500 110Q390 150 368 310Z') + g('M350 310Q310 190 360 90Q410 190 370 310Z') + p('M225 390Q230 320 360 318Q490 320 495 390Q480 620 360 800Q240 620 225 390Z') + smile(360, 485, 30) + l('M262 560L310 565M458 540L415 548M300 660L340 662M420 640L390 645') + g('M240 500Q180 520 150 590M480 500Q540 520 570 590'),
  story: 'Crunch heard a rabbit once and has pretended to be a radish ever since.', ask: 'Draw wild leafy hair and two root arms.', tips: ['leaf', 'moustache', 'worm'] },
// ---------- pond : hop ----------
{ name: 'Ribbit', kind: 'a frog', eyes: [[275, 300, 32], [445, 300, 32]], L: { cx: 360, ground: 690 },
  art: g('M215 520Q100 480 110 620Q120 680 240 690L260 640Z') + g('M505 520Q620 480 610 620Q600 680 480 690L460 640Z') + g('M280 620L270 690L330 690L320 630M440 620L450 690L390 690L400 630') + e(275, 300, 56) + e(445, 300, 56) + p('M360 310Q520 315 535 440Q540 640 360 645Q180 640 185 440Q200 315 360 310Z') + `<path d="M222 312Q275 360 328 312L328 330L222 330Z" fill="#fff"/><path d="M392 312Q445 360 498 312L498 330L392 330Z" fill="#fff"/>` + e(275, 300, 44) + e(445, 300, 44) + l('M240 430Q360 510 480 430') + s(345, 385, 5) + s(375, 385, 5) + ge(290, 560, 18) + ge(360, 590, 14) + ge(430, 550, 20),
  story: 'Ribbit talks in his sleep. You can guess what he says.', ask: 'Draw jumping legs and give Ribbit some spots.', tips: ['spots', 'crown', 'boots'] },
{ name: 'Flopsy', kind: 'a rabbit with a plan', eyes: [[320, 380, 23], [400, 380, 23]], L: { cx: 360, ground: 740 },
  art: g('M295 290Q210 180 235 80Q300 90 335 275Z') + g('M425 290Q510 180 485 80Q420 90 385 275Z') + g('M260 690Q210 740 290 745L340 745L330 700Z') + g('M460 690Q510 740 430 745L380 745L390 700Z') + p('M290 470L430 470Q520 580 470 700Q360 740 250 700Q200 580 290 470Z') + e(360, 385, 120, 112) + p('M348 412L372 412L360 426Z') + l('M360 426L360 440Q340 456 325 442M360 440Q380 456 395 442') + p('M350 449L370 449L369 470L351 470Z') + g('M270 540Q220 560 230 620M450 540Q500 560 490 620') + ge(360, 610, 60, 70),
  story: 'The plan involves a carrot. The carrot does not know about the plan.', ask: 'Draw the ears. How long is too long? Longer.', tips: ['carrot', 'bow', 'glasses'] },
{ name: 'Gloop', kind: 'a slime', eyes: [[310, 480, 30], [410, 480, 30]], L: { cx: 360, ground: 700 },
  art: g('M330 300Q320 200 360 170Q400 200 390 300') + ge(230, 260, 26) + ge(500, 230, 18) + p('M360 290Q500 300 540 480Q560 600 620 650Q640 700 580 700L140 700Q80 700 100 650Q160 600 180 480Q220 300 360 290Z') + smile(360, 550, 44) + ge(240, 600, 24) + ge(330, 640, 14) + ge(480, 610, 28) + l('M250 390Q270 350 305 335'),
  story: 'Gloop does not lie down. Gloop just becomes lower.', ask: 'What is floating inside Gloop? Draw everything it swallowed.', tips: ['key', 'button', 'fish'] },
{ name: 'Boing', kind: 'a kangaroo on the go', eyes: [[325, 260, 20], [395, 260, 20]], L: { cx: 360, ground: 740 },
  art: g('M470 640Q600 690 660 580Q670 560 645 560Q590 630 480 560Z') + g('M270 690Q190 700 190 740L340 740L340 690Z') + g('M450 690Q530 700 530 740L380 740L380 690Z') + g('M280 440Q210 470 215 530Q240 545 255 520Q260 490 300 480Z') + g('M440 440Q510 470 505 530Q480 545 465 520Q460 490 420 480Z') + p('M305 200Q240 160 255 90Q320 110 338 185Z') + p('M415 200Q480 160 465 90Q400 110 382 185Z') + p('M310 370L410 370Q510 520 460 700Q360 730 260 700Q210 520 310 370Z') + p('M360 175Q450 180 445 270Q430 380 360 385Q290 380 275 270Q270 180 360 175Z') + e(360, 325, 22, 15) + smile(360, 350, 16, 5) + l('M275 560Q360 600 445 560') + g('M310 575Q305 490 360 485Q415 490 410 575'),
  story: 'Boing keeps snacks, keys and one baby in the front pocket.', ask: 'Who is in the pocket? Draw them, then add a big tail.', tips: ['curl', 'key', 'boots'] },
{ name: 'Peep', kind: 'a chick who is nearly out', eyes: [[320, 370, 24], [400, 370, 24]], L: { cx: 360, ground: 730 },
  art: g('M340 260Q310 200 330 150M360 255Q360 190 365 130M380 260Q410 200 395 150') + g('M230 420Q130 400 120 480Q170 530 235 500Z') + g('M490 420Q590 400 600 480Q550 530 485 500Z') + p('M360 250Q500 255 495 430Q490 560 360 565Q230 560 225 430Q220 255 360 250Z') + p('M335 405L385 405L360 440Z') + p('M190 520L235 480L280 530L325 480L365 530L410 480L455 530L495 480L530 520Q545 720 360 730Q175 720 190 520Z') + g('M230 610L280 580L330 620L380 585L430 620L490 590') + ge(280, 670, 14) + ge(440, 670, 14),
  story: 'Peep hatched halfway, saw what time it was, and stopped.', ask: 'Draw fluffy feathers, small wings and a patterned egg.', tips: ['feather', 'zigzag', 'hat'] },
// ---------- jungle : slither (head on the left) ----------
{ name: 'Ssssid', kind: 'a snake', eyes: [[140, 370, 20], [195, 370, 20]], L: { head: 80, tail: 680 },
  art: g('M85 425L40 440M85 425L45 410') + g('M480 430Q560 400 600 450Q640 500 690 440Q650 560 580 525Q540 480 490 510Z') + p('M225 370Q300 340 360 390Q420 440 485 425L495 512Q400 540 320 475Q270 440 220 455Z') + p('M165 320Q245 320 245 400Q240 465 165 465Q85 460 80 405Q85 320 165 320Z') + smile(155, 420, 32, 9) + g('M290 375L275 440M340 385L325 465M400 415L385 505M450 430L445 520'),
  story: 'Ssssid is so long that his tail fell asleep an hour before his head.', ask: 'Finish the tail and give him a pattern from nose to tip.', tips: ['stripes', 'zigzag', 'hat'] },
{ name: 'Munch', kind: 'a caterpillar', eyes: [[135, 410, 22], [195, 410, 22]], L: { head: 80, tail: 670 },
  art: g('M125 340Q110 270 80 260M205 340Q220 270 250 260') + ge(490, 480, 70) + ge(600, 470, 62) + g('M290 545L285 600M330 550L330 605M400 560L395 615M440 555L445 610M490 550L490 605') + e(395, 485, 78) + e(290, 470, 80) + e(165, 425, 92) + smile(165, 465, 32),
  story: 'Munch ate one leaf. Then the other leaf. Then the tree.', ask: 'Add more body, and shoes for every single foot.', tips: ['boots', 'leaf', 'spots'] },
{ name: 'Snap', kind: 'a crocodile', eyes: [[265, 340, 24]], L: { head: 50, tail: 690 },
  art: g('M290 370L310 325L335 372L360 325L385 375L410 330L435 380L460 340L485 392') + g('M490 400Q600 400 690 330Q660 500 490 510Z') + g('M320 520L310 590L370 590L365 525M440 520L435 590L495 590L485 512') + e(265, 345, 42) + p('M55 430Q60 395 130 395L230 375Q300 350 400 370Q470 380 500 400L500 510Q400 540 300 530L220 500L70 480Q50 470 55 430Z') + `<path d="M226 372Q265 395 304 364L304 384L226 390Z" fill="#fff"/>` + e(265, 340, 34) + l('M62 455Q150 440 230 465') + p('M90 452L98 472L108 450Z') + p('M130 448L138 470L148 447Z') + p('M170 450L178 472L188 453Z') + s(80, 412, 5) + ge(380, 440, 16) + ge(440, 460, 16) + ge(330, 450, 14),
  story: 'Snap brushes all eighty teeth before bed. It takes until morning.', ask: 'Draw a spiky back and a long swishy tail.', tips: ['spikes', 'teeth', 'scales'] },
{ name: 'Slinky', kind: 'the longest sausage dog', eyes: [[165, 370, 22]], L: { head: 60, tail: 680 },
  art: g('M185 330Q290 320 270 470Q220 500 200 430Z') + g('M590 430Q640 400 670 310Q700 360 660 440Q630 480 590 480Z') + g('M280 540L275 620L325 620L322 545M500 545L498 620L548 620L545 540') + p('M215 420Q400 400 570 415Q620 440 600 540Q420 560 260 545Q210 520 215 420Z') + p('M65 420Q70 390 125 380Q140 310 200 315Q265 330 255 420Q240 480 170 470L95 465Q65 455 65 420Z') + e(75, 412, 16, 13) + l('M95 445Q130 455 160 440') + g('M340 412L340 550M400 408L400 553M460 408L460 552'),
  story: 'When Slinky wags at one end, the other end finds out by post.', ask: 'Slinky feels cold. Draw a very long woolly jumper.', tips: ['stripes', 'heart', 'scarf'] },
{ name: 'Madame Lu', kind: 'a parade dragon', eyes: [[140, 380, 24], [205, 380, 24]], L: { head: 60, tail: 690 },
  art: g('M110 300Q80 230 40 230M225 300Q260 230 300 240') + g('M260 350L290 300L320 365L355 320L380 390L420 350L440 420L480 390L495 450') + g('M490 450Q580 440 620 380L690 350Q680 440 640 480Q580 540 500 535Z') + p('M250 370Q340 360 400 420Q450 460 500 450L505 535Q420 550 350 490Q300 450 250 470Z') + p('M170 300Q265 300 268 390Q265 440 235 470L90 475Q65 440 72 390Q80 300 170 300Z') + l('M85 450Q165 425 255 450') + p('M110 443L118 462L128 440Z') + p('M205 441L213 462L223 445Z') + s(150, 418, 5) + s(185, 418, 5) + g('M85 480Q60 540 90 580M235 480Q260 540 230 580'),
  story: 'Madame Lu danced through town until midnight and is not available before noon.', ask: 'Give her whiskers, spikes and the grandest tail in the book.', tips: ['spikes', 'star', 'fire'] },
];

export const DOODLES = D.map((d, i) => ({ id: i + 1, world: Math.floor(i / 5), rig: WORLDS[Math.floor(i / 5)].rig, ...d }));
export const SCENE_ID = w => 41 + w;     // pages 41..48 are the eight places
export const FREE_ID = 49;               // "invent your own"

export function closedEye([x, y, r]) {
  const a = r * .8;
  let d = `M${f(x - a)} ${f(y - 1)}Q${x} ${f(y + r * .85)} ${f(x + a)} ${f(y - 1)}`;
  for (const t of [-.5, 0, .5]) d += `M${f(x + a * t)} ${f(y + r * .38 * (1 - t * t))}L${f(x + a * t * 1.35)} ${f(y + r * .82 * (1 - t * t * .5))}`;
  return `<path class="n" d="${d}"/>`;
}
export const artOf = d => d.art + d.eyes.map(closedEye).join('');

// "Invent your own" (page 49): only two sleepy eyes are printed.
export const FREE = { id: FREE_ID, world: 0, rig: 'dance', name: 'Your very own doodle', kind: 'something nobody has seen before', eyes: [[310, 380, 28], [410, 380, 28]], L: { cx: 360, sh: 420, hip: 600, hw: 130, bw: 90, head: 80, tail: 650, ground: 740, top: 120, base: 780 }, art: '' };
export const byId = id => id === FREE_ID ? FREE : DOODLES[id - 1];

// A stand-in for a child's finished drawing: the pale idea lines, gone over in crayon.
// Used by the demo on the home screen, the cover and the tests.
export function finishedSVG(d, seed = 0, eyes = true) {
  const cr = ['#ff6b4a', '#2f9e8f', '#f4b41a', '#7b5cd6', '#e8518d', '#3b8fe0'];
  let n = seed;
  const guides = [...d.art.matchAll(/<(path|ellipse) class="g"([^>]*)\/>/g)].map(m => {
    const c = cr[n++ % cr.length], closed = m[1] === 'ellipse' || /Z"/.test(m[2]);
    return `<${m[1]}${m[2]} fill="${closed ? c : 'none'}" fill-opacity=".55" stroke="${c}" stroke-width="8"/>`;
  });
  let k = 0;
  const art = d.art.replace(/<(path|ellipse) class="g"([^>]*)\/>/g, () => guides[k++]);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 900" width="720" height="900"><style>.k{fill:#fff;stroke:#111;stroke-width:6}.n{fill:none;stroke:#111;stroke-width:6}.b{fill:#111}*{stroke-linecap:round;stroke-linejoin:round}</style>${art}${eyes ? d.eyes.map(closedEye).join('') : ''}</svg>`;
}
