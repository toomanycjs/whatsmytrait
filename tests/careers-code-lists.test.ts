// The Holland code job lists (docs/decisions/0007-holland-code-job-lists.md):
// the O*NET snapshot is whole, every mapped profile has a title, and each page
// lists what its counts say.
import { describe, expect, it } from 'vitest';
import { CODE_LIST_PAGES, PAIRS } from '../src/careers/code-lists';
import { NCS_PROFILES } from '../src/careers/ncs-titles';
import { ONET_OCCUPATIONS } from '../src/careers/onet-occupations';

describe('O*NET occupations', () => {
	it('has the 923 occupations read on 30 November 2026, by code length', () => {
		expect(ONET_OCCUPATIONS).toHaveLength(923);
		const byLength = [1, 2, 3].map((n) => ONET_OCCUPATIONS.filter((o) => o.code.length === n).length);
		expect(byLength).toEqual([20, 413, 490]);
		expect(new Set(ONET_OCCUPATIONS.map((o) => o.soc)).size).toBe(923);
	});

	it('uses valid interest codes with no repeated letter', () => {
		for (const o of ONET_OCCUPATIONS) {
			expect(o.code).toMatch(/^[RIASEC]{1,3}$/);
			expect(new Set(o.code).size).toBe(o.code.length);
		}
	});

	it('maps only to profiles with a title, and lists only profiles in use', () => {
		const slugs = new Set(NCS_PROFILES.map((p) => p.ncs));
		const used = new Set(ONET_OCCUPATIONS.flatMap((o) => o.ncs));
		for (const s of used) expect(slugs.has(s), s).toBe(true);
		expect(used.size).toBe(slugs.size);
		expect(new Set(NCS_PROFILES.map((p) => p.ncs)).size).toBe(NCS_PROFILES.length);
		for (const p of NCS_PROFILES) expect(p.ncs).toMatch(/^[a-z0-9-]+$/);
	});
});

describe('code list pages', () => {
	it('has six letters and the twelve pairs that start 16 or more occupations', () => {
		expect(CODE_LIST_PAGES).toHaveLength(18);
		const counts = new Map<string, number>();
		for (const o of ONET_OCCUPATIONS) if (o.code.length > 1) counts.set(o.code.slice(0, 2), (counts.get(o.code.slice(0, 2)) ?? 0) + 1);
		const common = [...counts].filter(([, n]) => n >= 16).map(([c]) => c).sort();
		expect(PAIRS.map((p) => p.code).sort()).toEqual(common);
	});

	it('keeps titles under 60 characters', () => {
		for (const p of CODE_LIST_PAGES) expect(p.title.length, p.title).toBeLessThan(60);
	});

	it('lists every occupation whose code starts with the page code, once', () => {
		for (const p of CODE_LIST_PAGES) {
			const occs = ONET_OCCUPATIONS.filter((o) => o.code.startsWith(p.code));
			expect(p.total).toBe(occs.length);
			const listed = new Set(p.groups.flatMap((g) => g.rows.flatMap((r) => r.from.map((o) => o.soc))));
			expect(listed.size).toBe(p.mapped);
			const unmapped = p.groups.reduce((n, g) => n + g.unmapped, 0);
			expect(p.mapped + unmapped).toBe(p.total);
			expect(p.ukJobs).toBeGreaterThan(0);
		}
	});
});
