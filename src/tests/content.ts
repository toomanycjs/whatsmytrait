// The shape of a test page's content file (src/tests/<slug>.ts): everything
// the test template needs beyond the instrument file. Copy, not data: the
// instrument's items, keys, norms and reliability come from the data file.

import type { FaqPair } from '../lib/schema';

export interface ScaleCopy {
	/** Name on the page, if it differs from the instrument's scale name. */
	name?: string;
	/** The italic what-this-means sentence, by band of the person's percentile (or raw thirds without norms). */
	means: { low: string; mid: string; high: string };
	/** 80 to 120 words on what a high score looks like. */
	high: string;
	/** 80 to 120 words on what a low score looks like. */
	low: string;
	/** The trait page that explains this scale, once it exists. */
	traitPath?: string;
	/** Link text for traitPath, when it is not a page about this scale itself ("More about <name>" otherwise). */
	traitLink?: string;
}

export interface TestContent {
	/** The instrument data file id. */
	instrument: string;
	/** Site path of this page, with slashes. */
	path: string;
	/** Title tag, under 60 characters, written for the search. */
	title: string;
	/** Meta description: one plain sentence with the item count and time. */
	description: string;
	/** The H1, named for the question. */
	question: string;
	/** One-line subtitle naming the instrument and its length. */
	subtitle: string;
	/** Name of this page in breadcrumbs and links. */
	breadcrumb: string;
	/** The norms group to compare against by default. */
	normsGroup?: string;
	/** Minutes the test takes, as the subtitle and the catalogue state it; defaults to one per ten items. */
	minutes?: number;
	/** Names shown for scales that have no copy of their own (facets), where the site's name differs from the data file's. */
	scaleNames?: Record<string, string>;
	/** Scales shown on the results page, in order. Facets are drawn under their domain automatically. */
	scales: Record<string, ScaleCopy>;
	/**
	 * "The statements, explained": one plain line per item, keyed by item
	 * number, on what the statement asks (15 to 25 words, not what agreeing
	 * says about the person). The statement and its scoring direction come
	 * from the instrument file.
	 */
	statements?: Record<number, string>;
	/** A two-column table shown after Understanding your scores, such as how the scales map onto another model. */
	comparison?: { heading: string; intro: string; headers: [string, string]; rows: [string, string][] };
	/** What the narrower scales under each domain are called: "facet" unless set. */
	subscaleWord?: string;
	/** Sentences with one link each, shown under the opening paragraph. */
	seeAlso?: { before: string; label: string; href: string; after: string }[];
	/** A short note on test-retest reliability, or that none is published. */
	testRetest: string;
	/** Three hand-picked links. */
	related: { href: string; title: string; note?: string }[];
	faqs: FaqPair[];
}
