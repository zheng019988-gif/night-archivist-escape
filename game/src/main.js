// The Night Archivist: click the room, chain three locks, escape.
// Mouse and keyboard both play: digits feed the keypad, H asks for a hint,
// Esc closes a panel, 1/2/3 turn the door dials when they are open.
import { drawRoom, HOTSPOTS, INV_SLOTS, HINT_BTN, KEYPAD_KEYS, DIAL_BTNS, CLOSE_BTN, AGAIN_BTN, W, H } from './room.js';
import { newGameState, hintFor, tryDrawerCode, dialsSolved, progress, DIAL_SYMBOLS } from './puzzles.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
let state = newGameState();
let hover = null;

// Screenshot staging: ?shot=keypad|dials|escaped|room poses a real game state.
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'keypad') { state.overlay = 'keypad'; state.keypadEntry = '19'; }
if (shot === 'dials') {
  state.drawerOpen = true; state.cabinetOpen = true; state.powerOn = true;
  state.inventory = ['brass-key', 'note']; state.overlay = 'dials';
  state.message = 'Power hums through the door. Three dials, waiting for the rug’s order.';
}
if (shot === 'escaped') {
  state.drawerOpen = true; state.cabinetOpen = true; state.powerOn = true;
  state.inventory = ['brass-key', 'note']; state.dials = [0, 2, 1];
  state.escaped = true; state.escapedAt = state.startedAt + 187000; state.moves = 14;
  state.message = 'The bolt sings, the door swings wide — moonlight, and you are out.';
}
if (shot === 'room') {
  state.drawerOpen = true; state.inventory = ['brass-key'];
  state.message = 'The drawer gave up a brass key. The glass cabinet is watching it.';
}

function say(msg) { state.message = msg; status.textContent = msg; }
function give(item, msg) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
  progress(state); sfx.pick(); say(msg);
}
function deny(msg) { state.shake = 1; sfx.denied(); say(msg); }

function clickHotspot(id) {
  sfx.click();
  if (id === 'plaque' || id === 'clock' || id === 'painting' || id === 'window' || id === 'rug') {
    state.overlay = id; sfx.paper();
    if (id === 'plaque') say('EST. 19… the last two digits were scratched away.');
    if (id === 'clock') say('Stopped at 7:42. Forty-two, frozen in brass and glass.');
    if (id === 'rug') say('Gold thread, left to right: moon, wave, star.');
    return;
  }
  if (id === 'books') { state.overlay = 'book'; sfx.paper(); say('A margin note, in a borrowed hand.'); return; }
  if (id === 'desk') {
    if (!state.drawerOpen) { state.overlay = 'keypad'; say('A four-digit keypad. Plaque first, then the clock.'); return; }
    if (!state.inventory.includes('brass-key')) { give('brass-key', 'A brass key, still warm from the lamp. And a note beside it.'); return; }
    if (!state.inventory.includes('note')) { give('note', 'The archivist’s note. Click it in your inventory to read.'); return; }
    say('The drawer is empty now, except for dust and satisfaction.'); return;
  }
  if (id === 'cabinet') {
    if (!state.cabinetOpen) {
      if (state.selected === 'brass-key') {
        state.cabinetOpen = true; state.selected = null; progress(state); sfx.unlock();
        say('The brass key turns like it remembers you. Cabinet open — a fuse inside.');
      } else deny('Locked glass. A brass keyhole, small and smug. Select a key first, if you have one.');
      return;
    }
    if (!state.inventory.includes('fuse')) { give('fuse', 'A fuse, heavy as a promise. The box beside the door wants it.'); return; }
    say('Jars of ink, jars of patience. Nothing else you need.'); return;
  }
  if (id === 'fusebox') {
    if (state.powerOn) { say('Power hums. The door dials are awake.'); return; }
    if (state.selected === 'fuse') {
      state.powerOn = true; state.selected = null;
      state.inventory = state.inventory.filter(i => i !== 'fuse');
      progress(state); sfx.power(); setTimeout(() => sfx.unlock(), 350);
      say('The fuse seats with a thunk. Somewhere, the door dials light up.');
    } else deny('An empty fuse socket, dark as a held breath. It needs a fuse — select one first.');
    return;
  }
  if (id === 'door') {
    if (!state.powerOn) { state.overlay = 'dials'; deny('Three symbol dials, all dead. No power, no mercy.'); return; }
    state.overlay = 'dials'; say('Moon, wave, star — if the rug told the truth. Turn the dials.');
  }
}

function pressKey(label) {
  if (label === 'C') { state.keypadEntry = ''; sfx.click(); return; }
  if (label === '⏎') { submitCode(); return; }
  if (state.keypadEntry.length < 4) { state.keypadEntry += label; sfx.key(Number(label)); }
  if (state.keypadEntry.length === 4) setTimeout(submitCode, 220);
}
function submitCode() {
  if (state.keypadEntry.length < 4) { deny('Four digits. The keypad blinks, unimpressed.'); return; }
  if (tryDrawerCode(state)) {
    state.overlay = null; progress(state); sfx.unlock();
    say('1942. The drawer sighs open — a brass key and a note inside. Click the drawer.');
  } else deny('Wrong code. The keypad buzzes like an annoyed bee. Plaque, then clock.');
}
function turnDial(i) {
  if (!state.powerOn) { deny('Dead dials. Feed the fuse box first.'); return; }
  state.dials[i] = (state.dials[i] + 1) % DIAL_SYMBOLS.length;
  sfx.dial(); progress(state);
  say(`Dial ${i + 1}: ${DIAL_SYMBOLS[state.dials[i]]}.`);
  if (dialsSolved(state)) {
    state.overlay = null; state.escaped = true; state.escapedAt = Date.now();
    sfx.door(); say('Moon, wave, star. The bolt sings, the door swings wide — you are out.');
  }
}

function toLogical(e) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / W, r.height / H);
  const ox = (r.width - W * scale) / 2, oy = (r.height - H * scale) / 2;
  return { x: (e.clientX - r.left - ox) / scale, y: (e.clientY - r.top - oy) / scale };
}
const inside = (p, b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;

canvas.addEventListener('pointermove', (e) => {
  const p = toLogical(e);
  const hs = HOTSPOTS.find(h => inside(p, h));
  hover = hs ? hs.id : null;
});
canvas.addEventListener('pointerdown', (e) => {
  const p = toLogical(e);
  if (state.escaped) {
    if (inside(p, AGAIN_BTN)) { state = newGameState(); say(state.message); }
    return;
  }
  if (state.overlay) {
    if (inside(p, CLOSE_BTN)) { state.overlay = null; sfx.click(); return; }
    if (state.overlay === 'keypad') { const k = KEYPAD_KEYS.find(k => inside(p, k)); if (k) pressKey(k.label); return; }
    if (state.overlay === 'dials') { const b = DIAL_BTNS.find(b => inside(p, b)); if (b) turnDial(b.i); return; }
    state.overlay = null; return;
  }
  if (inside(p, HINT_BTN)) { state.hintsUsed++; sfx.paper(); say(hintFor(state)); return; }
  const slot = INV_SLOTS.findIndex(sl => inside(p, sl));
  if (slot >= 0 && state.inventory[slot]) {
    const item = state.inventory[slot];
    if (item === 'note') { state.overlay = 'note'; sfx.paper(); return; }
    state.selected = state.selected === item ? null : item;
    sfx.click();
    say(state.selected ? `${item === 'brass-key' ? 'Brass key' : 'Fuse'} selected. Now click where it belongs.` : 'Put away.');
    return;
  }
  const hs = HOTSPOTS.find(h => inside(p, h));
  if (hs) clickHotspot(hs.id);
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { state.overlay = null; return; }
  if (e.key.toLowerCase() === 'h' && !state.overlay) { state.hintsUsed++; say(hintFor(state)); return; }
  if (state.overlay === 'keypad') {
    if (/^[0-9]$/.test(e.key)) pressKey(e.key);
    if (e.key === 'Enter') submitCode();
    if (e.key === 'Backspace') state.keypadEntry = state.keypadEntry.slice(0, -1);
  }
  if (state.overlay === 'dials' && ['1', '2', '3'].includes(e.key)) turnDial(Number(e.key) - 1);
});

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
}
addEventListener('resize', resize); resize();

function frame(now) {
  const t = now / 1000;
  if (state.shake > 0) state.shake = Math.max(0, state.shake - 0.04);
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0b0e16'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  drawRoom(ctx, state, hover, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
say(state.message);
