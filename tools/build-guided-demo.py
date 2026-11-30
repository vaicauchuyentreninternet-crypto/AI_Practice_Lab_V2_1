"""Build a standalone offline copy of the actual guided-learning module."""
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[1]
pieces = []
for module in ("guided-content", "guided-engine", "guided"):
    code = (root / f"site/{module}.js").read_text()
    code = re.sub(r"^import .*?;\n", "", code, flags=re.M)
    code = re.sub(r"^export ", "", code, flags=re.M)
    if "</script" in code.lower():
        raise SystemExit("Unsafe inline script boundary")
    pieces.append(code)
css = (root / "site/assets/guided.css").read_text()
page = """<!doctype html><html lang="vi"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Học có hướng dẫn · AI Practice Lab</title>
<style>
:root{color-scheme:light;background:#fbf6f0;color:#2a1722;font-family:system-ui,sans-serif}
*{box-sizing:border-box}body{margin:0}header{background:#431327;color:white;padding:1.1rem max(1rem,calc((100vw - 48rem)/2));font-weight:700}
main{max-width:50rem;margin:auto;padding:1rem 1rem 4rem}h1{font-size:clamp(1.9rem,5vw,3.2rem);line-height:1.15}h2{font-size:1.35rem;margin:0}
p,li,label,legend{line-height:1.55}p{margin:.55rem 0}a{color:#741b43}.panel,.note{padding:clamp(.85rem,3vw,1.4rem);border-radius:.78rem}
.panel{background:#fff;border:1px solid #e6d7db}.note{background:#f1e1e8;border-left:4px solid #9c4063}
.section{margin-block:1.6rem}.stack{display:grid;gap:.65rem}.actions{display:flex;flex-wrap:wrap;gap:.6rem;margin-block:.7rem}
.btn,button{display:inline-block;font:inherit;color:#5b2040;background:#fff;border:1px solid #8f6177;border-radius:.6rem;padding:.55rem .9rem;text-decoration:none;cursor:pointer}
.primary{background:#772147;color:white}.small{font-size:.93rem}.muted{color:#653c52}button:disabled{opacity:.58}
:focus-visible{outline:3px solid #7155a1;outline-offset:3px}input{accent-color:#772147}label{min-height:1.55rem}
""" + css + """</style></head><body><header>AI Practice Lab · Bản học thử</header>
<main id="main" tabindex="-1"></main><script>
""" + "\n".join(pieces) + """
const storageKey='ai-practice-offline-guided-v1';
const storage={load(){try{return JSON.parse(localStorage.getItem(storageKey)||'{}')}catch{return {}}},
  save(progress){localStorage.setItem(storageKey,JSON.stringify(progress));}};
const main=document.getElementById('main');
function render(){guidedPage(main,storage,location.hash.startsWith('#guided/')?location.hash.slice(8):'');main.focus({preventScroll:true});scrollTo(0,0);}
window.addEventListener('hashchange',render);render();
</script></body></html>"""
if len(sys.argv)!=2:
    raise SystemExit("Usage: python tools/build-guided-demo.py /path/to/demo.html")
Path(sys.argv[1]).write_text(page)
