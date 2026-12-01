// The IPIP-NEO-300 statements shown on the facet pages: ten per facet, each
// worded exactly as the saved key page gives it, and the IPIP-NEO-120's four
// per facet among them with the same keying.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = join(__dirname, '..');
const data = JSON.parse(readFileSync(join(root, 'src/data/ipip-neo-300-statements.json'), 'utf8')) as { facets: Record<string, { text: string; key: number }[]> };
const ipip120 = JSON.parse(readFileSync(join(root, 'packages/instruments/data/ipip-neo-120.json'), 'utf8')) as { items: { text: string; scale: string; key: number }[] };
const key = readFileSync(join(root, 'docs/sources/ipip/newNEOFacetsKey.htm'), 'latin1').replace(/&quot;/g, '"').replace(/\s+/g, ' ');

describe('IPIP-NEO-300 statements', () => {
	it('has thirty facets of ten items', () => {
		expect(Object.keys(data.facets)).toHaveLength(30);
		for (const items of Object.values(data.facets)) expect(items).toHaveLength(10);
	});
	it('words every item exactly as the key page does', () => {
		for (const items of Object.values(data.facets)) for (const it of items) expect(key).toContain(it.text);
	});
	it('contains every IPIP-NEO-120 item under the same facet and key', () => {
		for (const it of ipip120.items) expect(data.facets[it.scale]).toContainEqual({ text: it.text, key: it.key });
	});
});
