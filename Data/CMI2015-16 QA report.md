# CMI 2015-16 extraction - QA report

## Test: Pakistan = Punjab + Sindh + KP + Balochistan + Islamabad

Run on every cell of every table (not a sample). Rows published as '&' groups are compared as groups.

| Table | Cells compared | Exact match | Differs by 1-4 (rounding) | Larger difference |
|---|---|---|---|---|
| 2 | 4,282 | 4,186 | 96 | 0 |
| 3A | 2,187 | 1,916 | 271 | 0 |
| 3B | 1,515 | 1,350 | 165 | 0 |
| 4A | 2,075 | 1,950 | 125 | 0 |
| 4B | 3,235 | 2,902 | 333 | 0 |
| 5 | 1,820 | 1,725 | 95 | 0 |
| 6 | 2,877 | 2,487 | 385 | 5 |
| 7 | 2,772 | 2,583 | 189 | 0 |
| 8 | 1,030 | 973 | 57 | 0 |
| 9 | 2,218 | 1,965 | 253 | 0 |
| 10 | 2,958 | 2,823 | 135 | 0 |
| 11 | 3,149 | 2,972 | 177 | 0 |
| 12 | 2,524 | 2,293 | 231 | 0 |
| 13 | 4,153 | 3,816 | 337 | 0 |
| 14 | 1,874 | 1,640 | 234 | 0 |
| 15 | 1,535 | 1,357 | 178 | 0 |

## Exceptions
- **KP Table 6, column 5 (Payments for transport)**: 5 cells print as `#########` in the source PDF (rows C, 23, 239, 2394, 23941; PDF pp. 526-528). Left blank (yellow, with a cell note). Implied values from Pakistan minus the other four regions: C 3,946,383; 23 1,555,812; 239 1,478,728; 2394 1,437,538; 23941 1,421,780 (derived, not printed).
- Differences of 1-4 in Rs '000 are rounding in the published figures.

## Other checks
- Internal identities hold on all rows of all regions (e.g. 4A gross fixed capital formation and closing assets, 4B totals, 5, 7, 8, 12, 13, 15), confirming column placement.
- Summary table columns tie to Tables 3A, 4A, 5, 10 and 11 except where '&' merged rows differ between tables.
- Table 8 Islamabad contains a few genuine decimal values (PDF p. 664).
