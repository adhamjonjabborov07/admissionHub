# UniPath Official Data Progress Log

Ranking list reference: QS World University Rankings 2026 (`https://www.topuniversities.com/world-university-rankings`).
All admission requirements, tuition, fees, deadlines, and programs are sourced exclusively from official university websites, Official Admissions Portals, or Common Data Sets. Aggregators (Wikipedia, Scribd, unirank, blogs, QS subject tables) are excluded. Any unconfirmed value is stored as `null`.

## Phase A — QS Top 25 (26 institutions including ties) + Initial 20 Universities
- Date: 2026-12-02
- Scope: Ranks #1–#25 (26 universities; Tsinghua #17 and TUM #22 merged with existing initial seed by slug) + remaining 18 initial seeded universities (total 44 files).
- Method: Automated HTML fetch (`scripts/fetch-official-phase.ts`) + official-domain search verification; missing fields set to `null` (`NULL` / `UNVERIFIED`).
- Status: JSONs generated & Zod-validated; running `validate:data`, `db:seed`, `data:report`, and `data:links`.

## Phase B — QS Ranks 27–50 (Completed)
- Date: 2026-12-02
- Scope: Ranks #27–#50 (24 universities; SNU #38 and Yonsei #50 updated & merged by slug; total 66 files).
- Notes: Verified official data from McGill, PSL, UofT, Fudan, KCL, ANU, CUHK, Edinburgh, Manchester, Monash, UTokyo, Columbia, SNU, UBC, IP Paris, Northwestern, UQ, HKUST, UMich, UCLA, TU Delft, SJTU, Zhejiang, and Yonsei (with null where official pages do not publish numbers/USD). Fixed broken links in Nazarbayev University and Webster Tashkent.

## Phase C — QS Ranks 51–100 (Completed)
- Date: 2026-12-02
- Scope: Ranks #51–#100 (50 universities added; total 116 universities combining QS Top 100 + initial 16 unranked local/international institutions).
- Method: Official HTML fetches (`scripts/fetch-official-phase.ts`) + official-domain search verification; missing/unconfirmed fields kept as `null`.
- Verification Summary (2026-12-02):
  - `npm run validate:data`: 116 JSON files validated cleanly (`db:seed` loaded all 116 universities).
  - `npm run data:report`: 0 Fully Verified (`<= 4 nulls`), 111 Partly Verified, 5 Unverified (`central-asian-university`, `new-uzbekistan-university`, `nuuz`, `tuit`, `turin-tashkent`).
  - `npm run data:links` (222 unique URLs): OK=204, WAF/403/429=17 (including `topuniversities.com`, `columbia.edu`, `durham.ac.uk`, `imperial.ac.uk`, `jhu.edu`, `princeton.edu`, `umich.edu`, `unimelb.edu.au`, `ox.ac.uk`), Broken=1 (`TIMEOUT` on `https://www.utoronto.ca` from automated Node/curl client on this host).


## December 2026 source refresh

- Queried the official admissions or university page listed for each of the 116 entries. Where the original link redirected, timed out or returned a block, looked for an official admissions page or a university-published source. A reachable page confirms the link. Verification of tuition, deadlines and requirements still depends on the source for each field.
- [QS World University Rankings 2027](https://www.topuniversities.com/world-university-rankings/2027) replaces the previous ranking for 101 existing catalog entries. The [National University of Uzbekistan](https://www.topuniversities.com/universities/national-university-uzbekistan-named-after-mirzo-ulugbek) is shown with its 801–850 band. The catalog also includes regional universities and several institutions outside the 2027 top 100.
- Added verified admissions guidance for Central Asian University, New Uzbekistan University, the National University of Uzbekistan, TUIT and Turin Polytechnic University in Tashkent. The records retain the intake year stated by each source. The notes explain qualification rules that depend on the program.
- The 2027 summer catalog uses links from the program organizers. It defaults to programs open to international students and labels the MITES citizenship requirement separately.
