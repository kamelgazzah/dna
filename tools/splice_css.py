import re, sys, pathlib
css_p = pathlib.Path(sys.argv[1]); new_home = pathlib.Path(sys.argv[2]).read_text(encoding="utf-8")
s = css_p.read_text(encoding="utf-8")

start = s.index("/* =========================================================\n   Home — hero")
end = s.index("/* =========================================================\n   Inner pages")
s = s[:start] + new_home + s[end:]

# drop old big-footer rules
s = re.sub(r"\.site-footer \{.*?\n\.footer-bottom \{[^\n]*\}\n", "", s, flags=re.S)

# responsive block: remove rules for removed components
old_resp_start = s.index("@media (max-width: 1024px) {")
old_resp_end = s.index("@media (prefers-reduced-motion: reduce)")
s = s[:old_resp_start] + """@media (max-width: 760px) {
  body > article, #main-content > article, body > main:not(.home) { border-radius: 18px; margin: 1rem auto; }
  blockquote { font-size: 1.05rem; }
}

""" + s[old_resp_end:]
css_p.write_text(s, encoding="utf-8", newline="\n")
print("ok", len(s.splitlines()), "lines")
