# 0007: job lists by Holland code

Date: 30 November 2026. The first Search Console audit (30 November 2026) found impressions for holland code jobs, holland code careers, types of investigative jobs and research professions, and the brief asked for job list pages for common two- and three-letter codes, linked from `/careers/codes/`.

## Which codes

O*NET OnLine's browse-by-interests pages (https://www.onetonline.org/explore/interests/Realistic/ and the other five) were read again on 30 November 2026: 923 occupations, of which 490 carry a three-letter code, 413 a two-letter code and 20 a single letter, the same totals as on 3 November. Occupations whose code starts with each pair: RC 309, EC 86, CE 66, SI 63, RI 50, IR 47, CR 43, IC 31, CI 30, IS 25, CS 18, SC 16, SR 15, SE 13, RA 12, RS 11, AR 11, SA 11; every other pair starts 7 or fewer. Only 28 occupations start with A.

The owner chose eighteen pages: the six first letters (`/careers/codes/r/` and so on) and every pair that starts 16 or more occupations (RC, EC, CE, SI, RI, IR, CR, IC, CI, IS, CS, SC), at `/careers/codes/<code>/`. Three-letter codes stay on `/careers/codes/`, which now links each of its twenty codes to the matching group on the pair page.

The six letter pages are separate from the type pages (`/careers/investigative/` and the others), by the owner's choice: the type page explains the type and picks twenty jobs; the letter page lists every match, grouped by second letter. Each links to the other.

## Mapping O*NET occupations to UK jobs

The owner chose UK titles only, every one that maps: each page lists National Careers Service job profiles mapped from O*NET occupations whose code starts with the page's letters, with the O*NET occupations shown beside each. Occupations with no matching profile are counted on the page and pointed to O*NET OnLine, not listed.

The mapping is by hand, in `src/careers/onet-occupations.ts`, one line per occupation. An occupation maps to a profile only when the profile describes the same work, or the UK form of it: Anesthesiologists to anaesthetist, the physician specialties (cardiology, neurology, radiology and so on) to hospital doctor, the surgical specialties to surgeon, the postsecondary teaching occupations to higher education lecturer, the metal and plastic machine operators to engineering operative. One occupation maps to two profiles where the UK splits the job (Lawyers to solicitor and barrister; Accountants and Auditors to auditor, management accountant and private practice accountant). Near misses are left unmapped rather than stretched: US bailiffs (court officers) are not UK bailiffs, so they are not mapped; nor are occupations with no UK profile, such as nurse anaesthetists, penetration testers and historians. 590 of the 923 occupations map, to 460 profiles. The National Careers Service explore-careers sitemap (737 profiles listed on the all-careers pages, 736 in the sitemap on 30 November 2026) is the check for every slug, as in 0005; the one listed profile missing from the sitemap (heating and ventilation engineer) is not used.

This differs from 0005 in one way: 0005 left obstetricians, urologists and ophthalmologists off the ISR list because the service has no separate profiles for them. Here they map to hospital doctor or surgeon, since the lists show every match and repeat a profile once per group.

## Licence

The occupation codes are O*NET OnLine content, licensed CC BY 4.0 (saved at `docs/sources/onet/license_onetonline.html`; its data comes from the O*NET 31.0 Database, licence saved at `docs/sources/onet/license_db.html`). The Career Exploration Tools licence in `docs/sources/onet/license_tools.html` (CC BY-ND 4.0) covers the Interest Profiler itself, not occupation data, and says so. Because the UK mapping is a change, the new pages carry O*NET OnLine's credit for modified information, naming What's My Trait and the change, with links to O*NET OnLine and the CC BY 4.0 licence.

The existing careers pages (`/careers/`, `/careers/codes/` and the six type pages) credited their occupation data under the Career Exploration Tools CC BY-ND 4.0 line. On 1 December 2026 they were switched to the same O*NET OnLine CC BY 4.0 credit (`src/components/OnetOnlineCredit.astro`).
