import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const appSource = await readFile('app.js', 'utf8');
const exportLine = "window.ValeFightManager = { reset: () => resetCareer(), getState: () => structuredClone(state) };";
const debugLine = "window.ValeFightManager = { reset: () => resetCareer(), getState: () => structuredClone(state), __debug: { state: () => state, startCareer, bookFight, startFight, setBroadcastAudio, setBroadcastVolume, setBroadcastCamera, toggleBroadcastSetting, broadcastNarration } };";
assert.ok(appSource.includes(exportLine), 'A API pública esperada não foi encontrada.');

const node = () => ({ innerHTML: '', className: '', append() {}, remove() {}, addEventListener() {}, querySelectorAll: () => [], querySelector: () => null });
const app = node();
const toastRegion = node();
const storage = new Map();
const document = { querySelector: (selector) => selector === '#app' ? app : selector === '#toast-region' ? toastRegion : null, querySelectorAll: () => [], createElement: node, body: { insertAdjacentHTML() {} } };
const window = { setTimeout: () => 1, clearTimeout() {}, setInterval: () => 1, clearInterval() {} };
const context = vm.createContext({ window, document, localStorage: { getItem: (key) => storage.get(key) || null, setItem: (key, value) => storage.set(key, String(value)), removeItem: (key) => storage.delete(key) }, structuredClone, Intl, console, Math, Date });
vm.runInContext(appSource.replace(exportLine, debugLine), context, { filename: 'app.js' });

const { __debug: debug } = context.window.ValeFightManager;
const state = debug.state();
state.draft.managerName = 'QA Broadcast';
state.draft.academyName = 'QA Vale';
state.draft.focus = 'mma';
debug.startCareer();
debug.bookFight();
state.fight.status = 'ready';

debug.setBroadcastAudio();
debug.setBroadcastVolume(.52);
debug.setBroadcastCamera('cinema');
debug.toggleBroadcastSetting('captions');
debug.toggleBroadcastSetting('reducedMotion');
assert.equal(state.broadcast.audioEnabled, true, 'O som deve ser ativado apenas por ação explícita.');
assert.equal(state.broadcast.volume, .52, 'O volume escolhido deve persistir.');
assert.equal(state.broadcast.camera, 'cinema', 'A câmera escolhida deve persistir.');
assert.equal(state.broadcast.captions, false, 'As legendas devem ser alternáveis.');
assert.equal(state.broadcast.reducedMotion, true, 'A redução de movimento deve ser alternável.');

debug.startFight();
assert.equal(state.fight.status, 'active', 'O motor de Fight Night deve continuar iniciando com a direção audiovisual ativa.');
assert.equal(debug.broadcastNarration(state.fight), 'LEGENDAS DA TRANSMISSÃO DESATIVADAS', 'O feed deve respeitar a preferência de legendas.');
console.log(`Direção de transmissão passou: ${state.broadcast.camera}, volume ${state.broadcast.volume}, movimento reduzido ${state.broadcast.reducedMotion}.`);
