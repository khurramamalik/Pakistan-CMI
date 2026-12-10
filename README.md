# CMI 2015-16 Dashboard

Open `CMI_Dashboard.html` (standalone, works offline) in any modern browser.

Rebuild: `python -I build_data.py` (reads ../Data, writes data.js) then `python -I bundle.py`.

Pages: Overview · Provincial Shares · Flows & Ratios (Sankey) · Insights · Product Complexity.
Every page: 2/3/4/5-digit buttons, cascading sector drill-down, CSV download (main table).

Concordance chain: HS2012 6-digit -> ISIC Rev.3 (supplied concordance) -> ISIC Rev.4 (UN ISIC 3.1->4
correspondence, ISIC31_ISIC4.txt, downloaded from unstats.un.org) -> CMI 4-digit class. CMI codes are
ISIC Rev.4 (division 10 = food), so a direct Rev.3 code match would score only 26 of 110 classes; the bridge scores 108.
