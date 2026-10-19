import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const appSource = await readFile('app.js', 'utf8');
const exportLine = "window.ValeFightManager = { reset: () => resetCareer(), getState: () => structuredClone(state) };";
const debugLine = "window.ValeFightManager = { reset: () => resetCareer(), getState: () => structuredClone(state), __debug: { state: () => state, startCareer, careerArchive, careerRecord, recordCareerMilestone, archiveCurrentSeason } };";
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
state.draft.managerName = 'QA Manager';
state.draft.academyName = 'QA Vale';
state.draft.focus = 'mma';
debug.startCareer();
assert.equal(debug.careerArchive().milestones[0].title, 'Carreira iniciada', 'A criação da carreira deve abrir o passaporte.');
state.week = 5;
debug.recordCareerMilestone('Marco de QA', 'A carreira registrou uma decisão verificável.', 'gold');
debug.archiveCurrentSeason();
const archive = debug.careerArchive();
assert.equal(archive.archives.length, 1, 'O encerramento deve preservar uma temporada.');
assert.equal(archive.archives[0].season, 1, 'O primeiro arquivo deve representar a temporada 1.');
assert.equal(archive.currentSeason, 2, 'Uma nova temporada deve começar após o arquivamento.');
assert.equal(archive.archives[0].record, '3-0-0', 'O passaporte deve registrar o cartel do elenco.');
assert.equal(debug.careerRecord().wins, 3, 'O agregado da carreira deve refletir o cartel do atleta fundador.');
console.log(`Arquivo de carreira passou: T${archive.archives[0].season}, ${archive.archives[0].record}, ${archive.milestones.length} marcos persistentes.`);
