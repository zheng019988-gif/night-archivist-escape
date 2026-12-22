// The three chained locks of the archive room and the inventory they feed.
// Lock 1: desk drawer keypad. The founding plaque reads 19, the stopped
//         clock reads :42 — the archivist's code is 1942.
// Lock 2: glass cabinet, opened with the brass key from the drawer.
//         Inside: a fuse and a note about the door dials.
// Lock 3: the door's three symbol dials, dead until the fuse restores
//         power. The rug, read left to right, shows moon, wave, star.
export const DRAWER_CODE = '1942';
export const DIAL_SYMBOLS = ['moon', 'star', 'wave', 'key', 'eye', 'sun'];
export const DIAL_SOLUTION = ['moon', 'wave', 'star'];

export function newGameState() {
  return {
    startedAt: Date.now(),
    lastProgressAt: Date.now(),
    overlay: null,            // 'keypad' | 'dials' | 'note' | 'plaque' | 'clock' | 'book' | null
    message: 'The archive door clicked shut behind you. Three locks. One quiet room. Find a way out.',
    inventory: [],            // 'brass-key' | 'fuse' | 'note'
    selected: null,
    drawerOpen: false,
    cabinetOpen: false,
    powerOn: false,
    escaped: false,
    keypadEntry: '',
    dials: [1, 4, 0],         // indices into DIAL_SYMBOLS, deliberately wrong
    hintsUsed: 0,
    moves: 0,
    shake: 0,
    flash: 0,
  };
}

export function progress(state) {
  state.lastProgressAt = Date.now();
  state.moves++;
}

export function hintFor(state) {
  if (!state.drawerOpen) return 'Hint: the plaque gives two digits, the stopped clock gives two more. The drawer keypad wants all four.';
  if (!state.inventory.includes('brass-key')) return 'Hint: something small and brass is waiting in the open drawer.';
  if (!state.cabinetOpen) return 'Hint: select the brass key in your inventory, then click the glass cabinet.';
  if (!state.powerOn) return 'Hint: select the fuse, then click the fuse box beside the door.';
  if (!state.escaped) return 'Hint: the rug pattern reads left to right — moon, wave, star. Set the door dials in that order.';
  return 'You are already free.';
}

export function tryDrawerCode(state) {
  if (state.keypadEntry === DRAWER_CODE) {
    state.drawerOpen = true; state.keypadEntry = '';
    return true;
  }
  state.keypadEntry = '';
  return false;
}

export function dialsSolved(state) {
  return state.dials.every((d, i) => DIAL_SYMBOLS[d] === DIAL_SOLUTION[i]);
}

export function elapsedSeconds(state) {
  return Math.floor(((state.escapedAt || Date.now()) - state.startedAt) / 1000);
}
