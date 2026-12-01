// The tests added on 30 November 2026 (docs/decisions/0006-wellbeing-and-new-ipip-tests.md):
// every item worded exactly as the saved source gives it, and the
// Self-Compassion Scale scored as its author's key says.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadInstrument } from '../packages/instruments/src/load';
import { score } from '../packages/instruments/src/score';

const root = join(__dirname, '..');
const load = (id: string) => loadInstrument(JSON.parse(readFileSync(join(root, 'packages/instruments/data', `${id}.json`), 'utf8')));
const flat = (s: string) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const text = (path: string, enc: BufferEncoding = 'utf8') => flat(readFileSync(join(root, 'docs/sources', path), enc));

const SOURCES: Record<string, string[]> = {
	scs: ['neff/SCS-information.txt'],
	'scs-sf': ['neff/SCS-SF-information.txt'],
	swls: ['diener/SWLS_English.txt'],
	flourishing: ['diener/FS.txt'],
	'ipip-overthinking': ['ipip/newHPIKeys.htm', 'ipip/newNEOFacetsKey.htm'],
	'ipip-dark-traits': ['ipip/newCAT-PD-SFv1.1Keys.htm'],
	'ipip-relationship-insecurity': ['ipip/newCAT-PD-SFv1.1Keys.htm'],
	'ipip-risk-taking': ['ipip/newSingleConstructsKey.htm'],
};

describe('items are worded exactly as the saved source', () => {
	for (const [id, files] of Object.entries(SOURCES)) {
		it(id, () => {
			const source = files.map((f) => text(f, f.endsWith('.htm') ? 'latin1' : 'utf8')).join(' ');
			for (const item of load(id).items) expect(source).toContain(item.text);
		});
	}
});

describe('Self-Compassion Scale scoring', () => {
	const scs = load('scs');
	it('takes the total as the mean of the six subscale means, not of all 26 items', () => {
		// Every positive item answered 5 and every negative item answered 1:
		// all items score 5 after reversing, so every mean is 5.
		const all = Object.fromEntries(scs.items.map((it) => [it.n, it.key === 1 ? 5 : 1]));
		expect(score(scs, all).scales.SC.raw).toBe(5);
		// Self-kindness (5 items) all 5, everything else 1 after reversing: the
		// item mean would be 25 + 21 = 46 / 26, but the subscale-mean total is (5 + 1 * 5) / 6.
		const skHigh = Object.fromEntries(scs.items.map((it) => [it.n, it.scale === 'SK' ? 5 : it.key === 1 ? 1 : 5]));
		const r = score(scs, skHigh).scales;
		expect(r.SK.raw).toBe(5);
		expect(r.SJ.raw).toBe(1);
		expect(r.SC.raw).toBeCloseTo(10 / 6, 10);
	});
	it('short form: the item mean equals the mean of its two-item subscale means', () => {
		const sf = load('scs-sf');
		const responses = Object.fromEntries(sf.items.map((it) => [it.n, ((it.n * 7) % 5) + 1]));
		const r = score(sf, responses).scales.T.raw;
		const SUB = [[2, 6], [11, 12], [5, 10], [4, 8], [3, 7], [1, 9]];
		const v = (n: number) => { const it = sf.items.find((x) => x.n === n)!; const x = responses[n]; return it.key === 1 ? x : 6 - x; };
		expect(r).toBeCloseTo(SUB.map(([a, b]) => (v(a) + v(b)) / 2).reduce((a, b) => a + b, 0) / 6, 10);
	});
});
