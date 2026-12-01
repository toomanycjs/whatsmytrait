# 0006: self-compassion, life satisfaction, flourishing, and four new IPIP tests

Date: 30 November 2026. The owner's instruction, in chat, to add these tests. Reviewed against the absolute rules in `CLAUDE.md` before building; what was changed or left out is recorded here.

## New instrument families

The rules allow only the IPIP, the TIPI, the Rosenberg scale and the O*NET Interest Profiler without a written decision. This is that decision for three more, each free to use on the authors' own terms (saved in `docs/sources/neff/` and `docs/sources/diener/`):

- **Self-Compassion Scale (Neff, 2003), 26 items, and its short form (Raes, Pommier, Neff and Van Gucht, 2011), 12 items.** Kristin Neff's permission letters grant use "for any purpose whatsoever" with a citation. Scored as the author's current scoring key says: the three negative subscales reverse scored, each subscale a mean, the total the mean of the six subscale means. The short form shows the total only, because the author says its two-item subscales are unreliable. There are no norms; the author gives an ad hoc rubric (1 to 2.49 low, 2.5 to 3.5 moderate, 3.51 to 5 high), which the pages quote as the author's rubric, not as norms.
- **Satisfaction With Life Scale (Diener, Emmons, Larsen and Griffin, 1985).** Free to use with credit to the four authors. The original 7-point form is used, with Diener's own guide to understanding scores shown as a table. The 5-point version with US norms (Kobau and colleagues, 2010) is not used: no copy of that paper's tables was reachable, and the site never estimates norms from a mean and standard deviation. If the owner obtains the tables, the 5-point version can be added with percentiles.
- **Flourishing Scale (Diener and colleagues, 2010).** Free to use with credit. No norms.

Left out: the **Scale of Positive and Negative Experience (SPANE)**. It asks how often you felt afraid, sad, angry and so on over the past four weeks. That is a report of recent feelings, a state, and the site measures traits; a frequency count of sadness and fear also sits close to a mood screener. The wellbeing group is the life satisfaction, flourishing and self-compassion tests instead.

## IPIP scales from the CAT-PD

Three tests use IPIP scales from the CAT-PD static form (Simms and colleagues, 2011), which the IPIP lists as public domain like every IPIP scale. The CAT-PD was built to measure maladaptive personality traits, so these rules apply to the dark traits and relationship insecurity tests:

- The scales are presented as everyday traits that everyone has to some degree, described in plain words. No page calls them pathological, and none is a "psychopath test" or a "narcissist test".
- The reliability shown is the alpha in the IPIP key page's community sample (N = 1,269).
- The source paper's title names personality disorder; it appears only in the sources box, and `scripts/check.mjs` allows that exact citation.

Left out: **Romantic disinterest**, which the owner suggested for the relationship test. Four of its six items are about sex, and the site's teachers and students page invites school use. It can be added on a later owner decision.

## What was used for each test

- **Am I an overthinker?** The IPIP index's "Rumination" label points to an HPI scale the key page calls Impression Management (6 items, alpha .68). Four of its items are about dwelling on the past; two are not ("Withhold information from others", "Am preoccupied with myself"). Items cannot be dropped, so the test pairs it, as "Dwelling on the past", with the ten-item IPIP-NEO worry facet (N1, alpha .83) for the forward-looking side of overthinking. Two strips, no total, because no reliability is published for the two together. The low alpha is stated on the page.
- **Dark traits.** CAT-PD manipulativeness (6 items, .88), grandiosity (7, .85) and callousness (7, .85), the nearest public-domain scales to the three dark triad traits. The JPI-based Machiavellianism scale was not used: its items are mostly about influencing people ("Have a natural talent for influencing people") and one is about attention, so it measures social skill more than manipulation.
- **Relationship insecurity.** CAT-PD relationship insecurity (7 items, .84). The HPI "Good attachment" scale (alpha .55, items unrelated to attachment) and the CPI "Security" scale (self-esteem and mood items) were not used.
- **Am I a risk taker?** The three IPIP scales for Hoyle and colleagues' (2002) kinds of thrill-seeking: dangerous (10 items, .86), impulsive (10, .84) and calculated (10, .78), the strongest of the options listed under risk-taking, and three kinds read better than one number. The CAT-PD risk-taking scale (5 items) and the JPI scale (.78) were not used.
