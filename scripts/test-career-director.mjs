import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const appSource = await readFile('app.js', 'utf8');
const exportLine = "window.ValeFightManager = { reset: () => resetCareer(), getState: () => structuredClone(state) };";
const debugLine = "window.ValeFightManager = { reset: () => resetCareer(), getState: () => state, __debug: { state: () => state, startCareer, careerDirector, activeCareerDirective, selectCareerDirective, evaluateCareerDirective, careerDirectorProgress, careerDirectorModifiers } };";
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
state.draft.managerName = 'QA Director';
state.draft.academyName = 'QA Vale';
state.draft.focus = 'mma';
debug.startCareer();

debug.selectCareerDirective('audience-first');
assert.equal(debug.activeCareerDirective().id, 'audience-first', 'A direção deve ativar a missão escolhida.');
assert.equal(debug.careerDirectorModifiers().mediaFans, 1.4, 'A missão de audiência deve alterar o ganho de mídia.');
const baselineFans = state.careerDirector.baseline.fans;
const cashBefore = state.cash;
state.fans = baselineFans + 1100;
assert.equal(debug.evaluateCareerDirective(), 'complete', 'A meta concluída deve liberar a recompensa.');
assert.equal(state.careerDirector.status, 'complete', 'O ciclo deve ser encerrado após a recompensa.');
assert.ok(state.cash >= cashBefore + 65000, 'A recompensa financeira deve entrar no caixa.');

debug.selectCareerDirective('title-route');
assert.equal(debug.careerDirectorModifiers().fightRating, 1.5, 'A rota do título deve favorecer a leitura de luta.');
state.week = state.careerDirector.dueWeek;
assert.equal(debug.evaluateCareerDirective(), 'expired', 'Uma meta não concluída deve encerrar no prazo determinado.');
assert.equal(state.careerDirector.history.length, 2, 'O histórico deve preservar ciclos concluídos e expirados.');
console.log(`Direção de carreira passou: ${state.careerDirector.history.map((entry) => entry.status).join(', ')}.`);
