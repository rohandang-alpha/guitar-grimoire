"""Scope a stylesheet to one section of the app: every selector gets the section's id in front of it.

  :root / html / body            -> the section itself (so its colour tokens live on the section element)
  :root[data-theme=dark] (etc.)  -> that root selector, then the section (the viewer still sets the theme on <html>)
  @media / @supports             -> scoped inside
  @keyframes / @font-face        -> left as they are
Comments are dropped.
"""
import re

ROOTISH = re.compile(r'^(:root|html|body)((?:\[[^\]]*\]|:[a-z-]+(?:\([^)]*\))?)*)(.*)$')


def split_commas(sel):
    out, depth, cur = [], 0, ''
    for ch in sel:
        if ch in '([':
            depth += 1
        elif ch in ')]':
            depth -= 1
        if ch == ',' and depth == 0:
            out.append(cur)
            cur = ''
        else:
            cur += ch
    out.append(cur)
    return [s.strip() for s in out if s.strip()]


def scope_selector(s, scope):
    m = ROOTISH.match(s)
    if m:
        base, quals, rest = m.groups()
        rest = rest.strip()
        if base == 'body' and not quals:
            return scope + ((' ' + rest) if rest else '')
        head = (base + quals) if quals else ''
        if not head:
            return scope + ((' ' + rest) if rest else '')
        return head + ' ' + scope + ((' ' + rest) if rest else '')
    return scope + ' ' + s


def block_end(css, i):
    """css[i] == '{'; return the index just past the matching '}'."""
    depth = 0
    while i < len(css):
        if css[i] == '{':
            depth += 1
        elif css[i] == '}':
            depth -= 1
            if depth == 0:
                return i + 1
        i += 1
    raise ValueError('unbalanced braces')


def scope_css(css, scope):
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    out, i, n = [], 0, len(css)
    while i < n:
        while i < n and css[i].isspace():
            i += 1
        if i >= n:
            break
        j = i
        while j < n and css[j] not in '{;':
            j += 1
        if j >= n:
            break
        prelude = css[i:j].strip()
        if css[j] == ';':                      # @import, @charset
            out.append(prelude + ';')
            i = j + 1
            continue
        k = block_end(css, j)
        body = css[j + 1:k - 1]
        if prelude.startswith('@'):
            if re.match(r'@(media|supports|container|layer)\b', prelude):
                out.append(prelude + '{' + scope_css(body, scope) + '}')
            else:
                out.append(prelude + '{' + body + '}')
        else:
            sels = [scope_selector(s, scope) for s in split_commas(prelude)]
            out.append(','.join(sels) + '{' + body.strip() + '}')
        i = k
    return '\n'.join(out)


if __name__ == '__main__':
    tests = [
        (':root{--a:1}', '#s{--a:1}'),
        (':root[data-theme=dark]{color-scheme:dark}', ':root[data-theme=dark] #s{color-scheme:dark}'),
        ('body{margin:0}', '#s{margin:0}'),
        ('*{box-sizing:border-box}', '#s *{box-sizing:border-box}'),
        ('h1,h2{x:1}', '#s h1,#s h2{x:1}'),
        ('@media(min-width:9px){.a{x:1}.b,.c{y:2}}', '@media(min-width:9px){#s .a{x:1}\n#s .b,#s .c{y:2}}'),
        ('@keyframes p{0%{a:1}100%{a:2}}', '@keyframes p{0%{a:1}100%{a:2}}'),
        ('.x:is(.a,.b) .y{z:1}', '#s .x:is(.a,.b) .y{z:1}'),
        ('svg .dt.r0 circle{fill:red}', '#s svg .dt.r0 circle{fill:red}'),
    ]
    for src, want in tests:
        got = scope_css(src, '#s')
        assert got == want, (src, got, want)
    print('cssscope ok')
