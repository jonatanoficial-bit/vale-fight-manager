import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const appSource = await readFile('app.js', 'utf8');
const exportLine = "window.ValeFightManager = { reset: () => resetCareer(), getState: () => structuredClone(state) };";
const debugLine = "window.ValeFightManager = { reset: () => resetCareer(), getState: () => structuredClone(state), __debug: { state: () => state, startCareer, selectEventVenue, eventEstimate, selectExpansionMarket, investExpansionMarket, marketBenefits, openMarketEvents } };";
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
let state = debug.state();
state.draft.managerName = 'QA Manager';
state.draft.academyName = 'QA Vale';
state.draft.focus = 'mma';
debug.startCareer();
state.reputation = 28;
state.fans = 3500;
debug.selectExpansionMarket('campinas');
const cashBefore = state.cash;
debug.investExpansionMarket('campinas');
assert.equal(state.expansion.franchises.campinas.level, 1, 'A nova franquia deve persistir no nível 1.');
assert.ok(state.cash < cashBefore, 'O investimento de expansão deve reduzir o caixa.');
assert.equal(debug.marketBenefits('campinas').audience, 610, 'A base deve liberar alcance adicional no mercado.');

debug.selectEventVenue('pavilhao-norte');
const estimate = debug.eventEstimate();
assert.equal(estimate.market.id, 'campinas', 'A projeção do evento deve reconhecer a praça da franquia.');
assert.equal(estimate.marketBonus.level, 1, 'A projeção deve consumir o nível da base aberta.');
assert.ok(estimate.marketBonus.media > 0 && estimate.marketBonus.discount > 0, 'A franquia deve alterar mídia e eficiência operacional.');

debug.openMarketEvents('campinas');
assert.equal(state.view, 'events', 'A expansão deve permitir seguir diretamente para a produção do mercado selecionado.');
assert.equal(state.eventPlanner.venueId, 'pavilhao-norte', 'A produção deve abrir com a arena da praça escolhida.');
console.log(`Rede de expansão passou: Campinas nível ${state.expansion.franchises.campinas.level}, +${estimate.marketBonus.audience} alcance e ${Math.round(estimate.marketBonus.media * 100)}% mídia.`);
