// Job lists by Holland code: one page for each of the six first letters and
// for the twelve two-letter codes that start the most O*NET occupations
// (docs/decisions/0007-holland-code-job-lists.md). Each page lists the UK jobs
// mapped from O*NET occupations whose code starts with those letters, grouped
// by the next letter, from the data in onet-occupations.ts and ncs-titles.ts.
import { CAREER_TYPES } from './registry';
import { NCS_PROFILES } from './ncs-titles';
import { ONET_OCCUPATIONS, type OnetOccupation } from './onet-occupations';

export const LETTERS = ['R', 'I', 'A', 'S', 'E', 'C'] as const;

/**
 * The twelve two-letter codes with pages: every pair that starts 16 or more
 * of the 923 occupations (RC 309, EC 86, CE 66, SI 63, RI 50, IR 47, CR 43,
 * IC 31, CI 30, IS 25, CS 18, SC 16; the next, SR, starts 15). The line says
 * what the combination describes.
 */
export const PAIRS: { code: string; line: string }[] = [
	{ code: 'RC', line: 'Practical work done to a set procedure' },
	{ code: 'RI', line: 'Practical work that needs technical understanding' },
	{ code: 'IR', line: 'Finding out by doing: science, engineering and hands-on health work' },
	{ code: 'IC', line: 'Finding out with method: data, software and systems' },
	{ code: 'IS', line: 'Finding out for people: medicine, psychology and health science' },
	{ code: 'SI', line: 'Helping through knowledge: teaching, health professions and counselling' },
	{ code: 'SC', line: 'Helping in an organised setting: classrooms, wards and services' },
	{ code: 'EC', line: 'Business with order: managing, selling and buying' },
	{ code: 'CE', line: 'Order in the service of business: accounts, records and compliance' },
	{ code: 'CR', line: 'Order with things: stock, print, post and dispensing' },
	{ code: 'CI', line: 'Order with information: databases, records and analysis' },
	{ code: 'CS', line: 'Order in the service of people: libraries, offices and front desks' },
];

const TYPE = Object.fromEntries(CAREER_TYPES.map((t) => [t.code, t]));
const PROFILE = new Map(NCS_PROFILES.map((p) => [p.ncs, p.title]));

/** "investigative, realistic" for IR. */
export const spell = (code: string) => code.split('').map((c) => TYPE[c].name.toLowerCase()).join(', ');
/** "investigative and realistic" for IR. */
const spellAnd = (code: string) => code.split('').map((c) => TYPE[c].name.toLowerCase()).join(' and ');

export const codePath = (code: string) => `/careers/codes/${code.toLowerCase()}/`;
export const hasPage = (code: string) => code.length === 1 || PAIRS.some((p) => p.code === code);

export interface UkRow {
	title: string;
	ncs: string;
	/** The O*NET occupations mapped to this profile within the group. */
	from: OnetOccupation[];
}

export interface CodeGroup {
	/** The group's code: one letter longer than the page's, or the page's own code for occupations with exactly that code. */
	code: string;
	rows: UkRow[];
	/** Occupations in the group with no matching UK profile. */
	unmapped: number;
}

export interface CodeListPage {
	code: string;
	path: string;
	title: string;
	description: string;
	h1: string;
	subtitle: string;
	breadcrumb: string;
	/** Occupations whose code starts with this code. */
	total: number;
	mapped: number;
	ukJobs: number;
	groups: CodeGroup[];
	/** The O*NET OnLine browse page for the first letter. */
	onetBrowse: string;
}

function rowsFor(occs: OnetOccupation[]): UkRow[] {
	const bySlug = new Map<string, UkRow>();
	for (const o of occs) {
		for (const ncs of o.ncs) {
			const title = PROFILE.get(ncs);
			if (!title) throw new Error(`No National Careers Service title for ${ncs} (${o.title})`);
			if (!bySlug.has(ncs)) bySlug.set(ncs, { title, ncs, from: [] });
			bySlug.get(ncs)!.from.push(o);
		}
	}
	return [...bySlug.values()].sort((a, b) => a.title.localeCompare(b.title, 'en-GB'));
}

function groupsFor(code: string, occs: OnetOccupation[]): CodeGroup[] {
	const byNext = new Map<string, OnetOccupation[]>();
	for (const o of occs) {
		const key = o.code.slice(0, code.length + 1);
		if (!byNext.has(key)) byNext.set(key, []);
		byNext.get(key)!.push(o);
	}
	// Largest group first; the page's own code (occupations with no further letter) last.
	return [...byNext.entries()]
		.sort(([a, x], [b, y]) => (a === code ? 1 : 0) - (b === code ? 1 : 0) || y.length - x.length || LETTERS.indexOf(a.at(-1) as never) - LETTERS.indexOf(b.at(-1) as never))
		.map(([key, list]) => ({ code: key, rows: rowsFor(list), unmapped: list.filter((o) => o.ncs.length === 0).length }));
}

function page(code: string): CodeListPage {
	const occs = ONET_OCCUPATIONS.filter((o) => o.code.startsWith(code));
	const first = TYPE[code[0]];
	const ukJobs = new Set(occs.flatMap((o) => o.ncs)).size;
	const common = {
		code,
		path: codePath(code),
		total: occs.length,
		mapped: occs.filter((o) => o.ncs.length > 0).length,
		ukJobs,
		groups: groupsFor(code, occs),
		onetBrowse: `https://www.onetonline.org/explore/interests/${first.name}/`,
	};
	if (code.length === 1) {
		return {
			...common,
			title: `${first.name} jobs: UK careers by Holland code`,
			description: `${ukJobs} UK jobs mapped from O*NET occupations whose Holland code starts with ${code} (${first.name.toLowerCase()}), grouped by code, each linked to its National Careers Service profile.`,
			h1: `${first.name} jobs by Holland code`,
			subtitle: first.subtitle,
			breadcrumb: `${first.name} jobs`,
		};
	}
	const pair = PAIRS.find((p) => p.code === code)!;
	return {
		...common,
		title: `${code} Holland code jobs: ${spellAnd(code)}`,
		description: `${ukJobs} UK jobs mapped from O*NET occupations with the Holland code ${code} (${spellAnd(code)}), grouped by third letter, each linked to its National Careers Service profile.`,
		h1: `${code} jobs: ${spellAnd(code)}`,
		subtitle: pair.line,
		breadcrumb: `${code} jobs`,
	};
}

export const CODE_LIST_PAGES: CodeListPage[] = [...LETTERS.map(page), ...PAIRS.map((p) => page(p.code))];

/** The credit O*NET OnLine asks for when its information is modified (docs/sources/onet/license_onetonline.html). */
export const ONET_ONLINE_CREDIT = {
	before: 'This page includes information from',
	after: 'by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA). Used under the',
	end: "license. O*NET® is a trademark of USDOL/ETA. What's My Trait has modified all or some of this information: the UK job titles are mapped from O*NET occupations by hand. USDOL/ETA has not approved, endorsed, or tested these modifications.",
};
