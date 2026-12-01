# Builds the instrument files for the tests added on 30 November 2026
# (docs/decisions/0006-wellbeing-and-new-ipip-tests.md) from the source pages
# saved in docs/sources/. Item wording is read from those files, never typed,
# so it cannot drift from the published key. Rerunning overwrites the files.
# Run: python -I scripts/instruments/build-new-tests-2026-11-30.py
import html, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'docs/sources'
OUT = ROOT / 'packages/instruments/data'
ACCESSED = '2026-11-30'

IPIP_LICENCE = {
    'text': 'Public domain (IPIP). Permission is granted automatically for any person to use IPIP items for any purpose, commercial or non-commercial.',
    'url': 'https://ipip.ori.org/newPermission.htm',
    'credit': 'International Personality Item Pool, https://ipip.ori.org/',
}
IPIP_INSTRUCTIONS = 'Describe yourself as you generally are now, not as you wish to be in the future. Describe yourself as you honestly see yourself, in relation to other people you know of the same sex as you are, and roughly your same age.'
IPIP_RESPONSE = {'type': 'likert', 'points': 5, 'labels': ['Very Inaccurate', 'Moderately Inaccurate', 'Neither Accurate Nor Inaccurate', 'Moderately Accurate', 'Very Accurate']}
AGREE_7 = {'type': 'likert', 'points': 7, 'labels': ['Strongly disagree', 'Disagree', 'Slightly disagree', 'Neither agree nor disagree', 'Slightly agree', 'Agree', 'Strongly agree']}


def norm(s):
    return re.sub(r'\s+', ' ', s).strip()


def ipip_text(path):
    t = (SRC / 'ipip' / path).read_text(encoding='latin-1')
    # Line breaks inside the HTML source are wrapping, not structure: one item can
    # run over two source lines. Only tags separate items.
    t = re.sub(r'\s+', ' ', t)
    t = html.unescape(re.sub(r'<[^>]+>', '\n', t)).replace('\x96', '-').replace('–', '-')
    return [norm(l) for l in t.splitlines() if norm(l)]


# Each scale heading on a key page carries its alpha ("[.68]" or "[Alpha = .86]"),
# on the heading's line or the next, so the next alpha marks where the next scale starts.
STOP = r'^([A-Z][\w /-]* )?\[(Alpha = )?\.\d+\]$|^Return to'


def ipip_block(path, start, stop_re=STOP):
    """Items under a heading on an IPIP key page: (text, key) in the page's order."""
    lines = ipip_text(path)
    # The heading line names the scale (sometimes after a prefix such as
    # "Sensation-Seeking: "), possibly with its alpha on the same line.
    i = next(k for k, l in enumerate(lines) if re.fullmatch(r'(.*: )?' + re.escape(start) + r'( \[.*\])?', l))
    # Step past the heading and, when it stands on its own line, its alpha.
    j = i + 2 if re.match(STOP, lines[i + 1]) else i + 1
    items, key = [], 0
    for l in lines[j:]:
        if re.match(r'^\+ ?keyed', l):
            key = 1
            continue
        if re.match(r'^- ?keyed', l):
            key = -1
            continue
        if re.match(stop_re, l):
            break
        if key and (l.endswith('.') or l.endswith('."')) and not l.startswith('('):
            items.append((l, key))
    return items


def catpd(name):
    """A CAT-PD static form scale: items in the key page's order, (RK) marking reverse-keyed ones."""
    t = (SRC / 'ipip/newCAT-PD-SFv1.1Keys.htm').read_text(encoding='latin-1')
    t = t[t.find('<body'):]
    s = norm(html.unescape(re.sub(r'<[^>]+>', '|', t)))
    s = re.sub(r'(\| ?)+', '|', s)
    j = s.index('|' + name + ' (')
    seg = s[j + 1:]
    nxt = re.search(r'\|[A-Z][a-zA-Z ]+ \(\d+ items', seg)
    seg = seg[:nxt.start()] if nxt else seg
    n = int(re.search(r'\((\d+) items', seg).group(1))
    cells = [c.strip() for c in seg.split('|')[1:] if c.strip()]
    texts = [c for c in cells if not re.fullmatch(r'\d+', c)]
    items = [(c.replace(' (RK)', ''), -1 if c.endswith('(RK)') else 1) for c in texts]
    if len(items) != n:
        sys.exit(f'CAT-PD {name}: {len(items)} items for {n}')
    return items


def interleave(groups):
    """Round-robin across scales, so a multi-scale test does not ask one scale's items in a block."""
    out, i = [], 0
    while any(groups.values()):
        for sid, items in groups.items():
            if items:
                out.append((sid, *items.pop(0)))
    return out


def write(inst, rows):
    inst['items'] = [{'n': i + 1, 'text': t, 'scale': s, 'key': k} for i, (s, t, k) in enumerate(rows)]
    texts = [it['text'] for it in inst['items']]
    if len(set(texts)) != len(texts):
        sys.exit(f"{inst['id']}: duplicate item text")
    path = OUT / f"{inst['id']}.json"
    path.write_text(json.dumps(inst, indent='\t', ensure_ascii=False) + '\n', encoding='utf-8')
    print(f"wrote {path.name}: {len(rows)} items")


def numbered(text, count):
    """Numbered statements from a PDF's text: "1. ..." up to the next number."""
    flat = norm(text)
    items = []
    for n in range(1, count + 1):
        m = re.search(rf'(?<![\d.]){n}\. (.+?)(?= {n + 1}\. | Reference| SCORING|$)', flat)
        if not m:
            sys.exit(f'item {n} not found')
        items.append(m.group(1).strip())
    return items


# ── Self-Compassion Scale, 26 items ──
scs_text = (SRC / 'neff/SCS-information.txt').read_text(encoding='utf-8')
scs_text = scs_text[scs_text.index('1. I'):]
scs_items = numbered(scs_text, 26)
SCS_KEY = {'SK': [5, 12, 19, 23, 26], 'SJ': [1, 8, 11, 16, 21], 'CH': [3, 7, 10, 15], 'IS': [4, 13, 18, 25], 'MI': [9, 14, 17, 22], 'OI': [2, 6, 20, 24]}
NEG = {'SJ', 'IS', 'OI'}
scale_of = {n: s for s, ns in SCS_KEY.items() for n in ns}
SCS_SOURCE = {
    'paper': 'Neff, K. D. (2003). Development and validation of a scale to measure self-compassion. Self and Identity, 2(3), 223-250',
    'doi': '10.1080/15298860309027',
    'keyUrl': 'https://self-compassion.org/wp-content/uploads/2021/03/SCS-information.pdf',
    'itemsUrl': 'https://self-compassion.org/wp-content/uploads/2021/03/SCS-information.pdf',
    'accessed': ACCESSED,
}
SCS_RESPONSE = {'type': 'likert', 'points': 5, 'labels': ['Almost never', '2', '3', '4', 'Almost always']}
SCS_INSTRUCTIONS = 'Please read each statement carefully before answering. For each item, indicate how often you behave in the stated manner, using the following 1-5 scale. Please answer according to what really reflects your experience rather than what you think your experience should be.'
scs = {
    'id': 'scs', 'version': 1, 'name': 'Self-Compassion Scale', 'shortName': 'SCS',
    'items_note': 'Items, response scale and scoring key copied from the author\'s information sheet (SCS-information.pdf, saved in docs/sources/neff/), 30 November 2026, in the published order. Scored as the sheet says: the three negative subscales reverse scored, each subscale the mean of its items, and the total the mean of the six subscale means.',
    'source': SCS_SOURCE,
    'licence': {
        'text': 'Free for any use. Kristin Neff\'s permission letter grants permission to use the Self-Compassion Scale for any purpose whatsoever, with a citation of Neff (2003).',
        'url': 'https://self-compassion.org/wp-content/uploads/2021/03/SCS-information.pdf',
        'credit': 'Self-Compassion Scale, Kristin Neff (2003)',
    },
    'instructions': SCS_INSTRUCTIONS,
    'response': SCS_RESPONSE,
    'scales': [
        {'id': 'SC', 'name': 'Self-compassion', 'publishedName': 'Total self-compassion score', 'facets': list(SCS_KEY)},
        {'id': 'SK', 'name': 'Self-kindness', 'publishedName': 'Self-Kindness', 'parent': 'SC'},
        {'id': 'SJ', 'name': 'Less self-judgement', 'publishedName': 'Self-Judgment (reverse scored)', 'parent': 'SC'},
        {'id': 'CH', 'name': 'Common humanity', 'publishedName': 'Common Humanity', 'parent': 'SC'},
        {'id': 'IS', 'name': 'Less isolation', 'publishedName': 'Isolation (reverse scored)', 'parent': 'SC'},
        {'id': 'MI', 'name': 'Mindfulness', 'publishedName': 'Mindfulness', 'parent': 'SC'},
        {'id': 'OI', 'name': 'Less over-identification', 'publishedName': 'Over-identification (reverse scored)', 'parent': 'SC'},
    ],
    'scoring': {'method': 'mean', 'reverse': 'points+1-x', 'domain': 'mean-of-facets'},
    'norms': None,
    'reliability': {'SC': 0.92},
    'reliabilitySource': 'Coefficient alpha for the total from the author\'s information sheet, which reports the development study (Neff, 2003): .92 for the total, .75 to .81 for the six subscales, and three-week test-retest reliability of .93 for the total and .80 to .88 for the subscales.',
}
write(scs, [(scale_of[n], scs_items[n - 1], -1 if scale_of[n] in NEG else 1) for n in range(1, 27)])

# ── Self-Compassion Scale short form, 12 items ──
sf_text = (SRC / 'neff/SCS-SF-information.txt').read_text(encoding='utf-8')
sf_text = sf_text[sf_text.index('1. When I fail'):]
sf_items = numbered(sf_text, 12)
SF_NEG = {11, 12, 4, 8, 1, 9}
scs_sf = {
    'id': 'scs-sf', 'version': 1, 'name': 'Self-Compassion Scale Short Form', 'shortName': 'SCS-SF',
    'items_note': 'Items, response scale and scoring key copied from the author\'s information sheet (SCS-SF-information.pdf, saved in docs/sources/neff/), 30 November 2026, in the published order. The total is the mean of all twelve items after the six negative items are reverse scored, which equals the mean of the six two-item subscale means. Subscales are not shown: the sheet says they are unreliable in the short form.',
    'source': {
        'paper': 'Raes, F., Pommier, E., Neff, K. D., & Van Gucht, D. (2011). Construction and factorial validation of a short form of the Self-Compassion Scale. Clinical Psychology & Psychotherapy, 18(3), 250-255',
        'doi': '10.1002/cpp.702',
        'keyUrl': 'https://self-compassion.org/wp-content/uploads/2021/03/SCS-SF-information.pdf',
        'itemsUrl': 'https://self-compassion.org/wp-content/uploads/2021/03/SCS-SF-information.pdf',
        'accessed': ACCESSED,
    },
    'licence': {
        'text': 'Free for any use. Kristin Neff\'s permission letter grants permission to use the Self-Compassion Scale Short Form for any purpose whatsoever, with a citation of Raes and colleagues (2011).',
        'url': 'https://self-compassion.org/wp-content/uploads/2021/03/SCS-SF-information.pdf',
        'credit': 'Self-Compassion Scale Short Form, Raes, Pommier, Neff and Van Gucht (2011)',
    },
    'instructions': 'Please read each statement carefully before answering. Indicate how often you behave in the stated manner, using the following scale:',
    'response': SCS_RESPONSE,
    'scales': [{'id': 'T', 'name': 'Self-compassion', 'publishedName': 'Total self-compassion score'}],
    'scoring': {'method': 'mean', 'reverse': 'points+1-x'},
    'norms': None,
    'reliability': {'T': 0.86},
    'reliabilitySource': 'The author\'s information sheet gives Cronbach\'s alpha of .86 or above in all three development samples (Raes and colleagues, 2011), and a correlation of .97 or above with the 26-item scale.',
}
write(scs_sf, [('T', sf_items[n - 1], -1 if n in SF_NEG else 1) for n in range(1, 13)])

# ── Satisfaction With Life Scale ──
swls_lines = [l.strip() for l in (SRC / 'diener/SWLS_English.txt').read_text(encoding='utf-8').splitlines()]
swls_items = [l.lstrip('_ ').strip() for l in swls_lines if l.startswith('____')]
if len(swls_items) != 5:
    sys.exit('SWLS: expected 5 items')
swls = {
    'id': 'swls', 'version': 1, 'name': 'Satisfaction With Life Scale', 'shortName': 'SWLS',
    'items_note': 'Items, instructions and the 1 to 7 response scale copied from the English form on Ed Diener\'s page (SWLS_English.doc, saved with a text extract in docs/sources/diener/), 30 November 2026. The form lists the options from 7 down to 1; the site shows them from 1 up to 7, with the same numbers and labels.',
    'source': {
        'paper': 'Diener, E., Emmons, R. A., Larsen, R. J., & Griffin, S. (1985). The Satisfaction With Life Scale. Journal of Personality Assessment, 49(1), 71-75',
        'doi': '10.1207/s15327752jpa4901_13',
        'keyUrl': 'https://labs.psychology.illinois.edu/~ediener/SWLS.html',
        'itemsUrl': 'https://labs.psychology.illinois.edu/~ediener/Documents/SWLS_English.doc',
        'accessed': ACCESSED,
    },
    'licence': {
        'text': 'Free to use without permission or charge, as long as credit is given to the authors of the scale, Ed Diener, Robert A. Emmons, Randy J. Larsen and Sharon Griffin, as noted in the 1985 article.',
        'url': 'https://labs.psychology.illinois.edu/~ediener/SWLS.html',
        'credit': 'Satisfaction With Life Scale, Ed Diener, Robert A. Emmons, Randy J. Larsen and Sharon Griffin (1985)',
    },
    'instructions': 'Below are five statements that you may agree or disagree with. Using the 1 - 7 scale below, indicate your agreement with each item by placing the appropriate number on the line preceding that item. Please be open and honest in your responding.',
    'response': AGREE_7,
    'scales': [{'id': 'T', 'name': 'Life satisfaction', 'publishedName': 'Satisfaction With Life Scale total'}],
    'scoring': {'method': 'sum', 'reverse': 'points+1-x'},
    'norms': None,
    'reliability': {'T': 0.87},
    'reliabilitySource': 'Coefficient alpha of .87 and two-month test-retest reliability of .82 from Diener, Emmons, Larsen and Griffin (1985), as reported by later reviews of the scale; the 1985 paper itself was not reachable to check.',
}
write(swls, [('T', t, 1) for t in swls_items])

# ── Flourishing Scale ──
fs_text = (SRC / 'diener/FS.txt').read_text(encoding='utf-8')
fs_block = fs_text[fs_text.index('____'):fs_text.index('Scoring:')]
fs_items = [norm(x) for x in fs_block.split('____') if norm(x)]
if len(fs_items) != 8:
    sys.exit(f'FS: expected 8 items, got {len(fs_items)}')
fs = {
    'id': 'flourishing', 'version': 1, 'name': 'Flourishing Scale', 'shortName': 'FS',
    'items_note': 'Items, instructions and the 1 to 7 response scale copied from FS.pdf on Ed Diener\'s page (saved with a text extract in docs/sources/diener/), 30 November 2026. The form lists the options from 7 down to 1; the site shows them from 1 up to 7, with the same numbers and labels. The statements have no full stops in the form, and none are added.',
    'source': {
        'paper': 'Diener, E., Wirtz, D., Tov, W., Kim-Prieto, C., Choi, D., Oishi, S., & Biswas-Diener, R. (2010). New well-being measures: Short scales to assess flourishing and positive and negative feelings. Social Indicators Research, 97(2), 143-156',
        'doi': '10.1007/s11205-009-9493-y',
        'keyUrl': 'https://labs.psychology.illinois.edu/~ediener/FS.html',
        'itemsUrl': 'https://labs.psychology.illinois.edu/~ediener/Documents/FS.pdf',
        'accessed': ACCESSED,
    },
    'licence': {
        'text': 'Copyright Ed Diener and Robert Biswas-Diener, 2009. Free to use without permission or charge, as long as credit is given to the authors (Diener, Wirtz, Tov, Kim-Prieto, Choi, Oishi and Biswas-Diener).',
        'url': 'https://labs.psychology.illinois.edu/~ediener/FS.html',
        'credit': 'Flourishing Scale, Diener, Wirtz, Tov, Kim-Prieto, Choi, Oishi and Biswas-Diener (2010)',
    },
    'instructions': 'Below are 8 statements with which you may agree or disagree. Using the 1–7 scale below, indicate your agreement with each item by indicating that response for each statement.',
    'response': AGREE_7,
    'scales': [{'id': 'T', 'name': 'Flourishing', 'publishedName': 'Flourishing Scale total'}],
    'scoring': {'method': 'sum', 'reverse': 'points+1-x'},
    'norms': None,
    'reliability': {'T': 0.87},
    'reliabilitySource': 'Coefficient alpha of .87 in the development sample of 689 college students, with one-month test-retest reliability of .71 (Diener and colleagues, 2010), as reported by later reviews of the scale.',
}
write(fs, [('T', t, 1) for t in fs_items])

# ── Am I an overthinker? ──
dwell = ipip_block('newHPIKeys.htm', 'Impression Management')
n300 = json.loads((ROOT / 'src/data/ipip-neo-300-statements.json').read_text(encoding='utf-8'))['facets']['N1']
worry = [(it['text'], it['key']) for it in n300]
over = {
    'id': 'ipip-overthinking', 'version': 1, 'name': 'Overthinking: dwelling and worry',
    'items_note': 'Two IPIP scales, items interleaved. Dwelling on the past: the six items of the IPIP scale the HPI key page lists as Impression Management, which the IPIP index of scale labels files under Rumination (newHPIKeys.htm, saved in docs/sources/ipip/, 30 November 2026). Worry: the ten items of the IPIP-NEO N1 facet scale (newNEOFacetsKey.htm), as the facet pages also show them.',
    'source': {
        'paper': 'Goldberg, L. R. (1999). A broad-bandwidth, public-domain, personality inventory measuring the lower-level facets of several five-factor models. In I. Mervielde, I. Deary, F. De Fruyt, & F. Ostendorf (Eds.), Personality psychology in Europe, Vol. 7 (pp. 7-28). Tilburg University Press',
        'keyUrl': 'https://ipip.ori.org/newHPIKeys.htm',
        'itemsUrl': 'https://ipip.ori.org/newNEOFacetsKey.htm',
        'scoringUrl': 'https://ipip.ori.org/newScoringInstructions.htm',
        'accessed': ACCESSED,
    },
    'licence': IPIP_LICENCE,
    'instructions': IPIP_INSTRUCTIONS,
    'response': IPIP_RESPONSE,
    'scales': [
        {'id': 'DW', 'name': 'Dwelling on the past', 'publishedName': 'Impression Management (IPIP scale for an HPI homogeneous item composite; indexed under Rumination)'},
        {'id': 'WO', 'name': 'Worry', 'publishedName': 'N1 (IPIP-NEO facet)'},
    ],
    'scoring': {'method': 'sum', 'reverse': 'points+1-x'},
    'norms': None,
    'reliability': {'DW': 0.68, 'WO': 0.83},
    'reliabilitySource': 'Coefficient alpha as given on the IPIP key pages, https://ipip.ori.org/newHPIKeys.htm and https://ipip.ori.org/newNEOFacetsKey.htm, accessed 30 November 2026.',
}
write(over, interleave({'DW': list(dwell), 'WO': list(worry)}))

# ── Dark traits ──
CATPD_SOURCE = {
    'paper': 'Simms, L. J., Goldberg, L. R., Roberts, J. E., Watson, D., Welte, J., & Rotterman, J. H. (2011). Computerized adaptive assessment of personality disorder: Introducing the CAT-PD project. Journal of Personality Assessment, 93(4), 380-389',
    'doi': '10.1080/00223891.2011.577475',
    'keyUrl': 'https://ipip.ori.org/newCAT-PD-SFv1.1Keys.htm',
    'scoringUrl': 'https://ipip.ori.org/newScoringInstructions.htm',
    'accessed': ACCESSED,
}
CATPD_REL = 'Coefficient alpha in the community sample (N = 1,269) as given on the IPIP key page for the CAT-PD static form, https://ipip.ori.org/newCAT-PD-SFv1.1Keys.htm, accessed 30 November 2026.'
dark = {
    'id': 'ipip-dark-traits', 'version': 1, 'name': 'Dark traits: manipulativeness, grandiosity and callousness',
    'items_note': 'Three IPIP scales from the CAT-PD static form, version 1.1 (newCAT-PD-SFv1.1Keys.htm, saved in docs/sources/ipip/, 30 November 2026), items interleaved, (RK) items reverse keyed. Answered on the standard IPIP accuracy scale.',
    'source': CATPD_SOURCE,
    'licence': IPIP_LICENCE,
    'instructions': IPIP_INSTRUCTIONS,
    'response': IPIP_RESPONSE,
    'scales': [
        {'id': 'MA', 'name': 'Manipulativeness', 'publishedName': 'Manipulativeness (CAT-PD)'},
        {'id': 'GR', 'name': 'Grandiosity', 'publishedName': 'Grandiosity (CAT-PD)'},
        {'id': 'CA', 'name': 'Callousness', 'publishedName': 'Callousness (CAT-PD)'},
    ],
    'scoring': {'method': 'sum', 'reverse': 'points+1-x'},
    'norms': None,
    'reliability': {'MA': 0.88, 'GR': 0.85, 'CA': 0.85},
    'reliabilitySource': CATPD_REL,
}
write(dark, interleave({'MA': catpd('Manipulativeness'), 'GR': catpd('Grandiosity'), 'CA': catpd('Callousness')}))

# ── Relationship insecurity ──
ri = {
    'id': 'ipip-relationship-insecurity', 'version': 1, 'name': 'Relationship insecurity',
    'items_note': 'The IPIP relationship insecurity scale from the CAT-PD static form, version 1.1 (newCAT-PD-SFv1.1Keys.htm, saved in docs/sources/ipip/, 30 November 2026), in the key page\'s order, (RK) items reverse keyed. Answered on the standard IPIP accuracy scale.',
    'source': CATPD_SOURCE,
    'licence': IPIP_LICENCE,
    'instructions': IPIP_INSTRUCTIONS,
    'response': IPIP_RESPONSE,
    'scales': [{'id': 'T', 'name': 'Relationship insecurity', 'publishedName': 'Relationship Insecurity (CAT-PD)'}],
    'scoring': {'method': 'sum', 'reverse': 'points+1-x'},
    'norms': None,
    'reliability': {'T': 0.84},
    'reliabilitySource': CATPD_REL,
}
write(ri, [('T', t, k) for t, k in catpd('Relationship Insecurity')])

# ── Am I a risk taker? ──

risk = {
    'id': 'ipip-risk-taking', 'version': 1, 'name': 'Thrill-seeking: dangerous, impulsive and calculated',
    'items_note': 'The three IPIP sensation-seeking facet scales after Hoyle and colleagues (2002), from the single constructs key page (newSingleConstructsKey.htm, saved in docs/sources/ipip/, re-checked 30 November 2026), items interleaved.',
    'source': {
        'paper': 'Hoyle, R. H., Stephenson, M. T., Palmgreen, P., Lorch, E. P., & Donohew, R. L. (2002). Reliability and validity of a brief measure of sensation seeking. Personality and Individual Differences, 32(3), 401-414',
        'doi': '10.1016/S0191-8869(01)00032-0',
        'keyUrl': 'https://ipip.ori.org/newSingleConstructsKey.htm',
        'scoringUrl': 'https://ipip.ori.org/newScoringInstructions.htm',
        'accessed': ACCESSED,
    },
    'licence': IPIP_LICENCE,
    'instructions': IPIP_INSTRUCTIONS,
    'response': IPIP_RESPONSE,
    'scales': [
        {'id': 'DT', 'name': 'Dangerous thrill-seeking', 'publishedName': 'Sensation-Seeking: Dangerous thrill-seeking'},
        {'id': 'IT', 'name': 'Impulsive thrill-seeking', 'publishedName': 'Sensation-Seeking: Impulsive thrill-seeking'},
        {'id': 'CT', 'name': 'Calculated thrill-seeking', 'publishedName': 'Sensation-Seeking: Calculated thrill-seeking'},
    ],
    'scoring': {'method': 'sum', 'reverse': 'points+1-x'},
    'norms': None,
    'reliability': {'DT': 0.86, 'IT': 0.84, 'CT': 0.78},
    'reliabilitySource': 'Coefficient alpha as given on the IPIP key page, https://ipip.ori.org/newSingleConstructsKey.htm, from the Eugene-Springfield Community Sample, accessed 30 November 2026.',
}
write(risk, interleave({
    'DT': ipip_block('newSingleConstructsKey.htm', 'Dangerous thrill-seeking'),
    'IT': ipip_block('newSingleConstructsKey.htm', 'Impulsive thrill-seeking'),
    'CT': ipip_block('newSingleConstructsKey.htm', 'Calculated thrill-seeking'),
}))
