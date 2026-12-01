// Builds a facet page's content (TraitContent) from a short spec, so the
// thirty IPIP-NEO-120 facet pages share one shape: the title, description,
// breadcrumb, parent-domain line, population strip, test button and sibling
// facets come from the spec's name and domain; the copy is written per facet
// in facets-<domain>.ts. Facet names are the authors' own, in sentence case.
import type { Citation, TraitContent } from './content';
import ipip300 from '../data/ipip-neo-300-statements.json';

export type DomainId = 'N' | 'E' | 'O' | 'A' | 'C';

export const DOMAINS: Record<DomainId, { name: string; href: string }> = {
	N: { name: 'Neuroticism', href: '/traits/neuroticism/' },
	E: { name: 'Extraversion', href: '/traits/extraversion/' },
	O: { name: 'Openness to experience', href: '/traits/openness/' },
	A: { name: 'Agreeableness', href: '/traits/agreeableness/' },
	C: { name: 'Conscientiousness', href: '/traits/conscientiousness/' },
};

export interface FacetSpec {
	/** Scale id in the IPIP-NEO-120 data file: N1 to C6. */
	id: string;
	/** The name the site uses for the facet, in sentence case: the authors' own unless publishedName is set. */
	name: string;
	/** The authors' name, when the site uses a plainer one for the page (docs/decisions/0003-published-facet-names.md). */
	publishedName?: string;
	domain: DomainId;
	/** What the facet is, in one paragraph. */
	summary: string;
	high: string;
	low: string;
	/** What it does not mean. A line about the scale's length is added to every facet. */
	notMean: string[];
	/** What each of the four items is getting at, one plain line per item in the data file's order. */
	items: string[];
	predicts: { text: string; cite: Citation }[];
	/** One sentence with one link, shown under the summary. */
	seeAlso?: { before: string; label: string; href: string; after: string }[];
	/** A meta description written for the searches the page gets; a template is used otherwise. */
	description?: string;
	/** A sentence added to the definition, for facets that matter beyond the Big Five. */
	definitionNote?: string;
}

/** An item as the instrument data file lists it. */
export interface FacetItem {
	n: number;
	text: string;
	scale: string;
	key: number;
}

/** URL slug from the facet's name: "Self-consciousness" to "self-consciousness". */
export const facetSlug = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
export const facetPath = (name: string) => `/traits/${facetSlug(name)}/`;

/** Short domain names for title tags, which must stay under 60 characters. */
const TITLE_DOMAIN: Record<DomainId, string> = { N: 'neuroticism', E: 'extraversion', O: 'openness', A: 'agreeableness', C: 'conscientiousness' };

/** The title tag names the parent trait, since searchers ask which trait a facet belongs to. */
export function facetTitle(name: string, domain: DomainId): string {
	const d = TITLE_DOMAIN[domain];
	const options = [`${name}, a facet of ${d}: meaning and scores`, `${name}, a facet of ${d}: what it means`, `${name}: the ${d} facet explained`];
	return options.find((t) => t.length < 60) ?? options[options.length - 1];
}

const SHORT_SCALE = 'Four items make a short scale. A facet score moves more between attempts than the 24-item domain score, and it describes a tendency in ordinary life as the person reports it, not a diagnosis of anything.';

export function facet(spec: FacetSpec, all: FacetSpec[], instrumentItems: FacetItem[]): TraitContent {
	const domain = DOMAINS[spec.domain];
	const lower = spec.name.toLowerCase();
	const domainLower = domain.name.toLowerCase();
	const siblings = all.filter((f) => f.domain === spec.domain && f.id !== spec.id).map((f) => ({ href: facetPath(f.name), title: f.name }));
	const scaleItems = instrumentItems.filter((it) => it.scale === spec.id).sort((a, b) => a.n - b.n);
	if (scaleItems.length !== spec.items.length) throw new Error(`facet ${spec.id}: ${spec.items.length} item lines for ${scaleItems.length} items`);
	const items = scaleItems.map((it, i) => ({ text: it.text.replace(/\.$/, ''), line: spec.items[i], reversed: it.key < 0 }));
	// The other six statements of the facet's ten-item IPIP-NEO-300 scale, worded
	// exactly as the key page gives them (the four above are a subset of the ten).
	const in120 = new Set(scaleItems.map((it) => it.text));
	const longer = (ipip300.facets as Record<string, { text: string; key: number }[]>)[spec.id];
	if (!longer) throw new Error(`facet ${spec.id}: no IPIP-NEO-300 items`);
	const moreItems = longer.filter((it) => !in120.has(it.text)).map((it) => ({ text: it.text.replace(/\.("?)$/, '$1'), reversed: it.key < 0 }));
	const definition = `${spec.name} is one of the six facets of ${domainLower} in the Big Five${spec.publishedName ? `, published by the scale's authors as ${spec.publishedName}` : ''}.${spec.definitionNote ? ` ${spec.definitionNote}` : ''}`;
	return {
		path: facetPath(spec.name),
		title: facetTitle(spec.name, spec.domain),
		description: spec.description ?? `${spec.name} is a facet of ${domainLower} in the Big Five. What high and low scores look like, the statements that measure it, and where people fall.`,
		name: spec.name,
		subtitle: definition,
		breadcrumb: spec.name,
		summary: spec.summary,
		seeAlso: spec.seeAlso,
		notMean: [...spec.notMean, SHORT_SCALE],
		high: spec.high,
		low: spec.low,
		facetsHeading: 'Parent domain',
		facets: [{ name: domain.name, line: `the broad trait this facet belongs to, with five sibling facets.`, href: domain.href }],
		items,
		moreItems,
		predicts: spec.predicts,
		strips: [{ instrument: 'ipip-neo-120', scale: spec.id, group: 'all', label: `IPIP-NEO-120, ${lower}, 4 items`, testHref: '/tests/big-five/', name: spec.name }],
		test: { href: '/tests/big-five/', label: 'Take the Big Five test' },
		siblingsHeading: `The other facets of ${domainLower}`,
		siblings,
	};
}
