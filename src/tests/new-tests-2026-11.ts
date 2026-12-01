// The tests added on 30 November 2026: a wellbeing group (life satisfaction,
// flourishing, self-compassion in two lengths) and four IPIP tests
// (overthinking, dark traits, relationship insecurity, risk-taking).
// What each uses and why is in docs/decisions/0006-wellbeing-and-new-ipip-tests.md.
import type { FaqPair } from '../lib/schema';
import type { ScaleCopy, TestContent } from './content';

const s = (name: string, low: string, mid: string, high: string, highText: string, lowText: string, traitPath?: string): ScaleCopy => ({ name, means: { low, mid, high }, high: highText, low: lowText, ...(traitPath ? { traitPath } : {}) });

/** The questions every test without norms answers. */
const common = (noNorms: string): FaqPair[] => [
	{ q: 'Why is there no percentile on this test?', a: noNorms },
	{ q: 'Is a high or low score better?', a: 'The site never colours scores as good or bad. Each end of a scale has its own costs and strengths, and the research describes tendencies across large groups, not what any one person will do.' },
	{ q: 'Where do my answers go?', a: 'Nowhere. The test is scored in your browser and the result is kept only on this device. If you choose to share a link, your scores are inside the link itself and nothing is sent to this site.' },
];
const NO_NORMS_IPIP = 'No norm sample is published for these scales on their own, and the site never estimates or invents norms. Your marker is drawn against the possible range instead.';

// ── Wellbeing ──

export const lifeSatisfaction: TestContent = {
	instrument: 'swls',
	path: '/tests/life-satisfaction/',
	title: 'Life satisfaction test: am I happy with my life?',
	description: 'The Satisfaction With Life Scale: five statements, about a minute, scored on your device, with the authors\' own guide to what the score means.',
	question: 'Am I satisfied with my life?',
	subtitle: 'Satisfaction With Life Scale, 5 items, 1 minute',
	breadcrumb: 'Life satisfaction',
	minutes: 1,
	scales: {
		T: s('Life satisfaction',
			'You are less satisfied with your life as a whole than most people who take the scale.',
			'You are broadly satisfied with your life, with some areas you would like to be better.',
			'You are satisfied with your life as a whole and feel it is close to how you want it.',
			'People who score high say their life is close to their ideal, its conditions are excellent and they have the important things they want. It is a judgement of life as a whole, so a high score sits alongside bad days and unfinished business. Diener\'s guide notes that satisfied people are often still striving: growth and challenge can be part of why they are satisfied.',
			'People who score low say their life is some way from their ideal and that they would change a good deal if they could live it again. The score often reflects one or two areas going badly, or a recent event, rather than everything. Life satisfaction does move: Diener\'s guide notes that a dip after a hard event usually recovers with time.'),
	},
	comparison: {
		heading: 'What the authors say a score means',
		intro: 'Ed Diener\'s guide to the scale gives these bands for the total of 5 to 35. They describe how people in each range usually see their lives; they are not percentiles.',
		headers: ['Score', 'Diener\'s description'],
		rows: [
			['30–35', 'Very high: highly satisfied. Life is not perfect, but things are about as good as lives get.'],
			['25–29', 'High: people like their lives and feel things are mostly good.'],
			['20–24', 'Average for economically developed nations: generally satisfied, with some areas people would like to improve.'],
			['15–19', 'Slightly below average: small but real problems in several areas, or one area that is a substantial problem.'],
			['10–14', 'Dissatisfied: a number of areas not going well, or one or two going very badly.'],
			['5–9', 'Extremely dissatisfied: often a reaction to a recent bad event, or to problems in several areas at once.'],
		],
	},
	seeAlso: [{ before: 'Life satisfaction is a judgement about your life; ', label: 'self-esteem', href: '/tests/self-esteem/', after: ' is a judgement about yourself. The two are related but not the same.' }],
	testRetest: 'The scale\'s authors reported coefficient alpha of .87 and a two-month test-retest correlation of .82 (Diener and colleagues, 1985). Life satisfaction is partly a stable outlook and partly a reading of how life is going now, so it moves more over years than a personality trait does.',
	related: [
		{ href: '/tests/flourishing/', title: 'Am I flourishing?', note: 'Eight statements on purpose, relationships and competence.' },
		{ href: '/tests/self-compassion/', title: 'How self-compassionate am I?', note: 'How you treat yourself when things go wrong.' },
		{ href: '/tests/self-esteem/', title: 'How is my self-esteem?', note: 'How you value yourself overall.' },
	],
	faqs: [
		{ q: 'Is this a happiness test?', a: 'In part. Researchers split happiness into how people judge their life as a whole and how often they feel good or bad. This scale measures the first, the judgement. It does not ask how you have felt this week.' },
		{ q: 'Why five statements?', a: 'The scale was built to be short: five statements that all ask the same broad question in different words. Diener\'s page says it takes about a minute, and its reliability is high for its length.' },
		{ q: 'Is the average score the same everywhere?', a: 'No. Diener\'s guide says the average in economically developed nations falls in the 20 to 24 band; averages differ between countries and groups, and the site has no norm table for any of them.' },
		...common('No norm table for this 7-point version could be checked, and the site never estimates or invents norms. The authors\' own bands are shown instead, and your marker is drawn against the possible range of 5 to 35.'),
	],
};

export const flourishing: TestContent = {
	instrument: 'flourishing',
	path: '/tests/flourishing/',
	title: 'Flourishing test: the 8-item Flourishing Scale, free',
	description: 'Eight statements on purpose, relationships, engagement and optimism, from Diener and colleagues\' Flourishing Scale. Scored on your device in a minute.',
	question: 'Am I flourishing?',
	subtitle: 'Flourishing Scale, 8 items, 1 minute',
	breadcrumb: 'Flourishing',
	minutes: 1,
	scales: {
		T: s('Flourishing',
			'You see fewer of these strengths in your life than most people who take the scale.',
			'You see some of these strengths in your life and not others.',
			'You see your life as purposeful, connected and going well in the areas that matter to you.',
			'People who score high say they lead a purposeful and meaningful life, have supportive relationships, are engaged in what they do, feel competent, contribute to other people\'s happiness and are optimistic about the future. The authors describe a high score as a person with many psychological resources and strengths.',
			'People who score low agree less with those statements: purpose, support, engagement or optimism feel thinner than they would like. Because the score adds eight different areas together, a low total can come from a few areas or from all of them, and looking at which statements you disagreed with says more than the total.'),
	},
	seeAlso: [{ before: 'Flourishing asks about the parts of a good life; the ', label: 'life satisfaction test', href: '/tests/life-satisfaction/', after: ' asks how you judge your life as a whole.' }],
	testRetest: 'The authors reported coefficient alpha of .87 in a sample of 689 college students and a one-month test-retest correlation of .71 (Diener and colleagues, 2010). The scale was first published under the name Psychological Well-being.',
	related: [
		{ href: '/tests/life-satisfaction/', title: 'Am I satisfied with my life?', note: 'Five statements, one minute.' },
		{ href: '/tests/character-strengths/', title: 'What are my character strengths?', note: 'Twenty-four strengths, so your signature ones stand out.' },
		{ href: '/tests/optimism/', title: 'Optimism test', note: 'How much you expect things to turn out well.' },
	],
	faqs: [
		{ q: 'What does flourishing mean here?', a: 'The authors use it for doing well across the areas people value: purpose, relationships, engagement, competence, self-respect and optimism. It is broader than feeling happy, and the eight statements each cover one area.' },
		{ q: 'How is it different from life satisfaction?', a: 'Life satisfaction is one overall judgement of your life. Flourishing adds up specific parts of it. The two usually go together, but someone can be satisfied with a quiet life that scores lower on contribution or engagement.' },
		...common('No norm table is published for the scale that the site can use, and the site never estimates or invents norms. Your marker is drawn against the possible range of 8 to 56.'),
	],
};

const SC_COPY = {
	high: 'People who score high say that when things go wrong they treat themselves with the kindness they would offer a friend, see their failings as part of being human, and keep painful feelings in proportion rather than being swept away by them. In daily life that shows as admitting a mistake without a spiral of self-criticism, and getting back to work sooner. It is not letting yourself off: self-compassionate people still hold high standards.',
	low: 'People who score low say they are hard on themselves in difficult times: judging their flaws, feeling that others must be coping better, and getting caught up in what has gone wrong. In daily life that shows as a harsh inner voice after a setback and a sense of being alone with it. Many low scorers are kind to everyone except themselves; the scale measures the turn inwards.',
};
const NEFF_RUBRIC = {
	heading: 'The author\'s rough guide',
	intro: 'Kristin Neff says there are no norms that make a score high or low, and that the scale is mainly used to compare groups. As an ad hoc rubric she suggests the bands below for the total, which runs from 1 to 5.',
	headers: ['Total', 'Neff\'s band'] as [string, string],
	rows: [['1.0–2.49', 'Low'], ['2.5–3.5', 'Moderate'], ['3.51–5.0', 'High']] as [string, string][],
};
const SC_FAQS: FaqPair[] = [
	{ q: 'Is self-compassion the same as self-esteem?', a: 'No. Self-esteem is how much you value yourself; self-compassion is how you treat yourself when things go badly. Self-esteem tends to rise and fall with success, and self-compassion is meant to hold when it does not.' },
	{ q: 'Is self-compassion just self-pity or going easy on yourself?', a: 'Not as the scale defines it. Two of its six parts are about seeing your difficulties as shared with other people and keeping them in proportion, which is the opposite of self-pity. Being kind to yourself after a failure is not the same as lowering the bar.' },
];

export const selfCompassion: TestContent = {
	instrument: 'scs',
	path: '/tests/self-compassion/',
	title: 'Self-compassion test: the 26-item Self-Compassion Scale',
	description: 'Kristin Neff\'s Self-Compassion Scale: 26 statements on how you treat yourself in hard times, with a total and six parts, scored on your device in four minutes.',
	question: 'How self-compassionate am I?',
	subtitle: 'Self-Compassion Scale, 26 items, 4 minutes',
	breadcrumb: 'Self-compassion',
	minutes: 4,
	subscaleWord: 'part',
	scales: {
		SC: s('Self-compassion',
			'You tend to be hard on yourself when things go wrong.',
			'You are kind to yourself in some difficult moments and hard on yourself in others.',
			'You tend to treat yourself with kindness and perspective when things go wrong.',
			SC_COPY.high, SC_COPY.low),
	},
	comparison: NEFF_RUBRIC,
	seeAlso: [{ before: 'Short of time? The ', label: 'twelve-item short form', href: '/tests/self-compassion/short/', after: ' gives the total in two minutes, without the six parts.' }],
	testRetest: 'The author\'s information sheet reports coefficient alpha of .92 for the total and .75 to .81 for the six parts, and three-week test-retest correlations of .93 for the total and .80 to .88 for the parts (Neff, 2003). The three parts marked "less" are reverse scored, so a higher score on every strip means more self-compassion.',
	related: [
		{ href: '/tests/self-esteem/', title: 'How is my self-esteem?', note: 'How you value yourself overall, which is a different thing.' },
		{ href: '/guides/self-esteem-vs-confidence/', title: 'Self-esteem, self-efficacy and confidence: the difference', note: 'Three ideas often confused.' },
		{ href: '/tests/life-satisfaction/', title: 'Am I satisfied with my life?', note: 'Five statements, one minute.' },
	],
	faqs: [
		...SC_FAQS,
		{ q: 'What are the six parts?', a: 'Self-kindness, common humanity and mindfulness, and three parts scored the other way round: self-judgement, isolation and over-identification. On this site those three are shown as less self-judgement, less isolation and less over-identification, so a higher score always means more self-compassion. The total is the average of the six.' },
		...common('Kristin Neff says no norms make a score high or low, and the site never estimates or invents norms. Her rough bands are shown instead, and your marker is drawn against the range of 1 to 5.'),
	],
};

export const selfCompassionShort: TestContent = {
	instrument: 'scs-sf',
	path: '/tests/self-compassion/short/',
	title: 'Self-compassion test, short form: 12 items, 2 minutes',
	description: 'The 12-item short form of the Self-Compassion Scale: how you treat yourself when things go wrong, as one total, scored on your device in two minutes.',
	question: 'Self-compassion in two minutes',
	subtitle: 'Self-Compassion Scale Short Form, 12 items, 2 minutes',
	breadcrumb: 'Self-compassion, short form',
	minutes: 2,
	scales: {
		T: s('Self-compassion',
			'You tend to be hard on yourself when things go wrong.',
			'You are kind to yourself in some difficult moments and hard on yourself in others.',
			'You tend to treat yourself with kindness and perspective when things go wrong.',
			SC_COPY.high, SC_COPY.low),
	},
	comparison: NEFF_RUBRIC,
	seeAlso: [{ before: 'The short form gives the total only, because two statements per part are too few to score the parts reliably. The ', label: 'full 26-item scale', href: '/tests/self-compassion/', after: ' scores all six.' }],
	testRetest: 'The author\'s information sheet reports coefficient alpha of .86 or above in all three development samples and a correlation of .97 or above with the full scale (Raes and colleagues, 2011). No test-retest figure is given for the short form.',
	related: [
		{ href: '/tests/self-compassion/', title: 'How self-compassionate am I?', note: 'The full 26 statements, with six parts.' },
		{ href: '/tests/self-esteem/', title: 'How is my self-esteem?', note: 'How you value yourself overall.' },
		{ href: '/tests/life-satisfaction/', title: 'Am I satisfied with my life?', note: 'Five statements, one minute.' },
	],
	faqs: [
		...SC_FAQS,
		{ q: 'Should I take the short or the full version?', a: 'For one overall score, the short form agrees with the full scale almost perfectly. If you want to see which parts of self-compassion come easily and which do not, take the full 26 statements.' },
		...common('Kristin Neff says no norms make a score high or low, and the site never estimates or invents norms. Her rough bands are shown instead, and your marker is drawn against the range of 1 to 5.'),
	],
};

// ── IPIP ──

export const overthinking: TestContent = {
	instrument: 'ipip-overthinking',
	path: '/tests/overthinking/',
	title: 'Am I an overthinker? A free overthinking test',
	description: 'Two public-domain IPIP scales for the two sides of overthinking: dwelling on the past and worrying about what is coming. Sixteen statements, two minutes.',
	question: 'Am I an overthinker?',
	subtitle: 'IPIP dwelling and worry scales, 16 items, 2 minutes',
	breadcrumb: 'Overthinking',
	minutes: 2,
	scales: {
		DW: s('Dwelling on the past',
			'You tend to let setbacks and past mistakes go fairly quickly.',
			'You go back over the past about as much as most people.',
			'You tend to go back over past mistakes and setbacks.',
			'People who score high say they spend time thinking about past mistakes, dwell on the past, feel crushed by setbacks and often express doubts. In daily life that shows as replaying a conversation long after it ended and finding it hard to put a disappointment down. The scale also includes two statements about keeping things to yourself and being preoccupied with yourself, which pull the score in a slightly different direction.',
			'People who score low say they do not spend much time on past mistakes or setbacks. In daily life that shows as moving on from a bad day without much replaying. A low score is not carelessness: people can learn from a mistake without going over it again and again.'),
		WO: s('Worry',
			'You tend not to worry much about what might go wrong.',
			'You worry about as much as most people.',
			'You tend to worry and expect the worst.',
			'People who score high say they worry about things, fear the worst, get stressed out easily and get caught up in their problems. In daily life that shows as running through what could go wrong before an event, and finding it hard to switch off. It is the first facet of neuroticism in the Big Five.',
			'People who score low say they are relaxed most of the time, are not easily bothered by things and do not worry about what has already happened. In daily life that shows as calm before uncertain events. Low worriers sometimes underprepare; high worriers sometimes overprepare.',
			'/traits/worry/'),
	},
	seeAlso: [{ before: 'Worry is one of six facets of neuroticism, the Big Five trait measured the other way up by the ', label: 'emotional stability test', href: '/tests/emotional-stability/', after: '.' }],
	testRetest: 'The IPIP key pages give coefficient alpha of .68 for the dwelling scale and .83 for the worry scale, with no test-retest figures. Read the dwelling score as a rough guide: .68 is lower than most scales on this site.',
	related: [
		{ href: '/traits/worry/', title: 'Worry, a facet of neuroticism', note: 'What the facet is and what the research finds.' },
		{ href: '/tests/emotional-stability/', title: 'How emotionally stable am I?', note: 'How steady your moods are.' },
		{ href: '/tests/self-compassion/', title: 'How self-compassionate am I?', note: 'Includes how far you get carried away by feelings.' },
	],
	faqs: [
		{ q: 'What is overthinking?', a: 'An everyday word, not a scientific one. Researchers usually split it into rumination, going back over what has happened, and worry, running through what might happen. This test gives a score for each, so you can see which kind you do more of.' },
		{ q: 'Why are there two scores and no total?', a: 'The two scales were published separately, and no reliability figure exists for them added together. Two strips also say more: someone can dwell on the past without worrying about the future, or the other way round.' },
		...common(NO_NORMS_IPIP),
	],
};

export const darkTraits: TestContent = {
	instrument: 'ipip-dark-traits',
	path: '/tests/dark-traits/',
	title: 'Dark traits test: the dark triad in everyday terms',
	description: 'Three public-domain IPIP scales close to the dark triad: manipulativeness, grandiosity and callousness. Twenty statements, scored on your device.',
	question: 'Do I have dark triad traits?',
	subtitle: 'IPIP manipulativeness, grandiosity and callousness scales, 20 items, 2 minutes',
	breadcrumb: 'Dark traits',
	minutes: 2,
	scales: {
		MA: s('Manipulativeness',
			'You describe yourself as straight in your dealings with people.',
			'You admit to using people for your own ends now and then, like most people.',
			'You admit to using, tricking or deceiving people to get what you want.',
			'People who score high say they take advantage of others, cheat to get ahead, trick people into doing things for them and deceive people. In daily life that shows as a strategic view of relationships and comfort with bending the truth. It is the scale closest to Machiavellianism in the dark triad.',
			'People who score low say they do not use or deceive people and describe themselves as honest. In daily life that shows as straight dealing, even when an edge is available. Most people score towards this end; the scale spreads people out mainly at the top.'),
		GR: s('Grandiosity',
			'You do not see yourself as above other people.',
			'You think well of yourself in some ways, like most people.',
			'You see yourself as special and above the rules that apply to others.',
			'People who score high say they deserve to be treated as special, should get special privileges, are better than others and are always right. In daily life that shows as impatience with queues and rules, and expecting deference. It is the scale closest to narcissism in the dark triad.',
			'People who score low say they do not expect to be treated as special or see others as beneath them. In daily life that shows as being happy to wait their turn. A low score is not low self-esteem: thinking well of yourself and thinking yourself above others are different things.'),
		CA: s('Callousness',
			'You describe yourself as caring about how others feel.',
			'You care about others\' feelings about as much as most people.',
			'You describe yourself as indifferent to how your actions affect others.',
			'People who score high say they are not caring or sympathetic, do not care how their actions affect others and are indifferent to others\' feelings. In daily life that shows as cool detachment when someone is upset. It is the scale closest to the cold side of psychopathy in the dark triad.',
			'People who score low say they care about others and are affected by how others feel. In daily life that shows as noticing when someone is upset and taking it into account. Most people score towards this end.'),
	},
	seeAlso: [{ before: 'The everyday opposite of these traits is agreeableness, and especially its ', label: 'morality and modesty facets', href: '/traits/morality/', after: ', which the Big Five tests measure against norms.' }],
	testRetest: 'The IPIP key page gives coefficient alpha in a community sample of 1,269 adults of .88 for manipulativeness and .85 for grandiosity and callousness, with no test-retest figures.',
	related: [
		{ href: '/tests/hexaco/', title: 'The HEXACO personality test', note: 'Its honesty-humility trait is the research opposite of the dark triad.' },
		{ href: '/traits/agreeableness/', title: 'Agreeableness explained', note: 'The Big Five trait these scales sit furthest from.' },
		{ href: '/guides/low-agreeableness-meaning/', title: 'Low agreeableness: what it means, signs and examples', note: 'Blunt is not the same as callous.' },
	],
	faqs: [
		{ q: 'What is the dark triad?', a: 'A research term for three traits that often go together: Machiavellianism (manipulating people), narcissism (feeling superior and entitled) and psychopathy (coldness and impulsiveness). Everyone has some of each. This test uses the three public-domain scales closest to them, not the dark triad questionnaires themselves.' },
		{ q: 'Is this a psychopath or narcissist test?', a: 'No. It measures three everyday traits on a continuum, and a high score describes how you rate yourself, not a type of person. The site never labels people and never diagnoses anything.' },
		{ q: 'Would someone high on these traits answer honestly?', a: 'Often, yes. People high on these traits tend to see nothing wrong in them and report them frankly. Even so, a self-report can be shaded, and a score is your own description of yourself.' },
		...common(NO_NORMS_IPIP),
	],
};

export const relationshipInsecurity: TestContent = {
	instrument: 'ipip-relationship-insecurity',
	path: '/tests/relationship-insecurity/',
	title: 'Relationship insecurity test: how secure do you feel?',
	description: 'Seven public-domain IPIP statements on worry about being left, betrayed or rejected by partners and friends. Scored on your device in about a minute.',
	question: 'How secure do I feel in relationships?',
	subtitle: 'IPIP relationship insecurity scale, 7 items, 1 minute',
	breadcrumb: 'Relationship insecurity',
	minutes: 1,
	scales: {
		T: s('Relationship insecurity',
			'You tend to feel secure in your relationships.',
			'You feel secure in some relationships and less so in others.',
			'You tend to worry about being left, betrayed or rejected.',
			'People who score high say they worry that their partner will leave them, expect friends and partners to betray or abandon them, get jealous easily and fear rejection. In daily life that shows as reading a late reply as a bad sign and needing reassurance. It describes a pattern of feeling, and feelings like these often come from experience.',
			'People who score low say they feel secure in their relationships and trust their partners to be faithful. In daily life that shows as giving people the benefit of the doubt and not needing much reassurance. A low score describes how secure you feel, not how good your relationships are.'),
	},
	seeAlso: [{ before: 'Trust in people generally is a separate trait, measured by the ', label: 'trust test', href: '/tests/trust/', after: '.' }],
	testRetest: 'The IPIP key page gives coefficient alpha of .84 in a community sample of 1,269 adults, with no test-retest figure.',
	related: [
		{ href: '/tests/trust/', title: 'How trusting am I?', note: 'Assuming people mean well, a facet of agreeableness.' },
		{ href: '/tests/self-esteem/', title: 'How is my self-esteem?', note: 'How you value yourself overall.' },
		{ href: '/tests/emotional-stability/', title: 'How emotionally stable am I?', note: 'How steady your moods are.' },
	],
	faqs: [
		{ q: 'Is this an attachment style test?', a: 'Not exactly. Attachment research describes worry about being abandoned as one of two dimensions of insecure attachment. This scale measures something close to that worry; it does not sort you into an attachment style, and the attachment questionnaires themselves are not free to reproduce.' },
		{ q: 'Does it only apply to romantic relationships?', a: 'No. Some statements are about partners and some about friends, so the score covers close relationships in general.' },
		...common('No norm sample is published for this scale on its own, and the site never estimates or invents norms. Your marker is drawn against the possible range instead.'),
	],
};

export const riskTaker: TestContent = {
	instrument: 'ipip-risk-taking',
	path: '/tests/risk-taker/',
	title: 'Am I a risk taker? Three kinds of thrill-seeking',
	description: 'Thirty public-domain IPIP statements on three kinds of thrill-seeking: dangerous, impulsive and calculated. Scored on your device in three minutes.',
	question: 'Am I a risk taker?',
	subtitle: 'IPIP thrill-seeking scales, 30 items, 3 minutes',
	breadcrumb: 'Risk taker',
	minutes: 3,
	scales: {
		DT: s('Dangerous thrill-seeking',
			'You tend to keep well away from physical danger.',
			'You enjoy some physical thrills and avoid others.',
			'You tend to seek out danger and frightening experiences for the thrill.',
			'People who score high say they love dangerous situations, like frightening things, would try bungee jumping or a free fall and prefer fear to boredom. In daily life that shows as extreme sports, fast rides and a pull towards the edge. It is the scale most about physical danger for its own sake.',
			'People who score low say they would fear a rough part of town and would never go hang gliding or bungee jumping. In daily life that shows as choosing safety when the thrill is the only reward. It is not timidity in general: low scorers may take plenty of other kinds of risk.',
			'/traits/excitement-seeking/'),
		IT: s('Impulsive thrill-seeking',
			'You tend to think before you act on a whim.',
			'You act on impulse now and then, like most people.',
			'You tend to act on a whim and do wild, unexpected things.',
			'People who score high say they do crazy things, act wild, act on a whim, are easily talked into silly things and are unpredictable. In daily life that shows as spontaneous plans, surprises and stories. It is the kind of risk-taking that comes from acting first.',
			'People who score low agree less with those statements: they plan more and surprise people less. In daily life that shows as being the steady one in a group. The scale has no reversed statements, so a low score means fewer impulsive habits rather than a stated dislike of them.'),
		CT: s('Calculated thrill-seeking',
			'You tend to avoid risks that you could take on.',
			'You take some considered risks and avoid others.',
			'You tend to face risk with confidence and seek out the new and unknown.',
			'People who score high say they face danger confidently, are willing to take risks, would love to explore strange places and are open to new experiences. In daily life that shows as travel off the beaten track and taking on a challenge after weighing it up. It overlaps with adventurousness in the Big Five.',
			'People who score low say they are afraid of heights, would never ride rapids in a canoe and stay inside when the weather is bad. In daily life that shows as preferring the known and comfortable. Caution has its own rewards, and it is not the same as low ambition.',
			'/traits/adventurousness/'),
	},
	seeAlso: [{ before: 'Thrill-seeking sits close to two facets of the Big Five, ', label: 'excitement-seeking', href: '/traits/excitement-seeking/', after: ' in extraversion and adventurousness in openness.' }],
	testRetest: 'The IPIP key page gives coefficient alpha of .86 for dangerous, .84 for impulsive and .78 for calculated thrill-seeking, from the Eugene-Springfield Community Sample, with no test-retest figures. The three scales correlate moderately with each other.',
	related: [
		{ href: '/traits/excitement-seeking/', title: 'Excitement-seeking, a facet of extraversion', note: 'Love of thrills and busy, loud places.' },
		{ href: '/traits/adventurousness/', title: 'Adventurousness, a facet of openness', note: 'Trying new things and places.' },
		{ href: '/tests/courage/', title: 'How courageous am I?', note: 'Taking a stand and facing discomfort, which is a different thing.' },
	],
	faqs: [
		{ q: 'Is risk-taking the same as sensation-seeking?', a: 'They overlap. Sensation-seeking is wanting new and intense experiences and being willing to take risks for them. The three scales here follow Hoyle and colleagues\' (2002) work on sensation-seeking and split it into dangerous, impulsive and calculated thrill-seeking.' },
		{ q: 'Does this measure financial risk-taking?', a: 'No. The statements are about physical thrills, impulsive behaviour and adventure. Risk with money is a different tendency and is not measured here.' },
		...common(NO_NORMS_IPIP),
	],
};
