"""Inline libs, data, css and js into one standalone HTML file: CMI_Dashboard.html"""
import os
H = os.path.dirname(os.path.abspath(__file__))
r = lambda p: open(os.path.join(H, p), encoding="utf-8").read()
t = r("src/template.html")
app = "\n".join(r("src/" + f) for f in ["core.js", "charts.js", "pages1.js", "pages2.js", "main.js"])
for k, v in {"/*STYLES*/": r("src/styles.css"), "/*D3*/": r("lib/d3.min.js"), "/*SANKEY*/": r("lib/d3-sankey.min.js"),
             "/*DATA*/": r("data.js"), "/*APP*/": app}.items():
    t = t.replace(k, v.replace("</script", "<\\/script"))
out = os.path.join(H, "CMI_Dashboard.html")
open(out, "w", encoding="utf-8").write(t)
print("wrote", out, round(len(t) / 1e6, 2), "MB")
