"""Insert a 'Read also' Medium card at the end of the story pages (search_* / salar_*)."""
import re, sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import articles_data as ART

ROOT = pathlib.Path(sys.argv[1])
TARGET = {"search": "origins", "salar": "salars"}
for p in sorted(ROOT.glob("*.html")):
    m = re.match(r"^(search|salar)_(en|fr|ar|cn|tur)\.html$", p.name)
    if not m:
        continue
    s = p.read_text(encoding="utf-8")
    if 'class="read-also"' in s:
        print("already", p.name); continue
    tag = "article" if "<article" in s else "main"
    a_start = s.find("<" + tag)
    a_end = s.find("</" + tag + ">", a_start)
    assert a_start != -1 and a_end != -1, p.name
    block = s[a_start:a_end]
    foot = block.rfind("<footer")
    insert_at = a_start + foot if foot != -1 else a_end
    # keep the indentation of the line we insert before
    line_start = s.rfind("\n", 0, insert_at) + 1
    s = s[:line_start] + ART.read_also(TARGET[m.group(1)], m.group(2)) + "\n\n" + s[line_start:]
    p.write_text(s, encoding="utf-8", newline="\n")
    print("read-also", p.name)
