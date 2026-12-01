# Builds src/data/ipip-neo-300-statements.json from the IPIP key page saved in
# docs/sources/ipip/newNEOFacetsKey.htm (the ten-item scales for the 30 facets,
# the IPIP-NEO-300). Item wording is copied exactly; nothing is paraphrased.
# The facet pages show these as "statements you may have seen".
# Run: python -I scripts/instruments/ipip-neo-300-statements.py
import html, json, re, sys
from pathlib import Path

root = Path(__file__).resolve().parents[2]
src = root / 'docs/sources/ipip/newNEOFacetsKey.htm'
out = root / 'src/data/ipip-neo-300-statements.json'

text = src.read_text(encoding='latin-1')
text = re.sub(r'<[^>]+>', ' ', text)
text = html.unescape(text).replace('\x96', '-').replace('–', '-')
lines = [re.sub(r'\s+', ' ', l).strip() for l in text.splitlines()]
lines = [l for l in lines if l]
# Rejoin headings split over two lines ("N4: SELF-CONSCIOUSNESS" then "(.80)").
facets, cur, key = {}, None, 0
for l in lines:
    m = re.match(r'^([NEOAC][1-6]):', l)
    if m:
        cur, key = m.group(1), 0
        facets[cur] = []
        continue
    if cur is None:
        continue
    if re.match(r'^\+ ?keyed', l):
        key = 1
        continue
    if re.match(r'^- ?keyed', l):
        key = -1
        continue
    if key and (l.endswith('.') or l.endswith('."')) and not l.startswith('('):
        facets[cur].append({'text': l, 'key': key})

bad = {k: len(v) for k, v in facets.items() if len(v) != 10}
if len(facets) != 30 or bad:
    sys.exit(f'expected 30 facets of 10 items, got {len(facets)} facets; wrong counts: {bad}')
out.write_text(json.dumps({
    '_source': 'https://ipip.ori.org/newNEOFacetsKey.htm, saved as docs/sources/ipip/newNEOFacetsKey.htm. Built by scripts/instruments/ipip-neo-300-statements.py; do not edit by hand.',
    'facets': facets,
}, indent='\t', ensure_ascii=False) + '\n', encoding='utf-8')
print(f'wrote {out}: {sum(len(v) for v in facets.values())} items')
