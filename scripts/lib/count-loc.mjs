// JavaScript LOC counter with no dependencies.
// Rule (stated in REPORT.md): a line counts if, after comments are removed,
// it still has at least one non-whitespace character. Strings, template literals
// and regex literals are respected, so "//" inside a string is not a comment.
// Known limit: a regex literal is detected by a heuristic (previous token), not a parser.

const REGEX_PRECEDERS = new Set('(,=:[!&|?{};+-*%<>~^'.split(''));

export function stripComments(src) {
  let out = '';
  let i = 0;
  let state = 'code';
  let braceDepth = 0;
  const templateDepths = []; // brace depth at each open `${`
  let lastSignificant = '';
  let inClass = false;       // inside [...] of a regex literal

  while (i < src.length) {
    const c = src[i];
    const d = src[i + 1];

    if (state === 'code') {
      if (c === '/' && d === '/') { state = 'line'; i += 2; continue; }
      if (c === '/' && d === '*') { state = 'block'; i += 2; continue; }
      if (c === '/' && (lastSignificant === '' || REGEX_PRECEDERS.has(lastSignificant))) {
        state = 'regex'; inClass = false; out += c; i++; continue;
      }
      if (c === "'") state = 'sq';
      else if (c === '"') state = 'dq';
      else if (c === '`') state = 'tpl';
      else if (c === '{') braceDepth++;
      else if (c === '}') {
        braceDepth--;
        if (templateDepths.length && templateDepths[templateDepths.length - 1] === braceDepth) {
          templateDepths.pop();
          state = 'tpl';
        }
      }
      out += c; i++;
      if (!/\s/.test(c)) lastSignificant = c;
      continue;
    }

    if (state === 'line') {
      if (c === '\n') { out += c; state = 'code'; }
      i++; continue;
    }

    if (state === 'block') {
      if (c === '*' && d === '/') { state = 'code'; i += 2; continue; }
      if (c === '\n') out += c; // keep line structure
      i++; continue;
    }

    if (state === 'regex') {
      out += c; i++;
      if (c === '\\') { out += src[i] ?? ''; i++; }
      else if (c === '[') inClass = true;
      else if (c === ']') inClass = false;
      else if (c === '/' && !inClass) { state = 'code'; lastSignificant = '/'; }
      else if (c === '\n') state = 'code';
      continue;
    }

    // string states: sq, dq, tpl
    out += c; i++;
    if (c === '\\') { out += src[i] ?? ''; i++; continue; }
    if (state === 'sq' && c === "'") { state = 'code'; lastSignificant = "'"; }
    else if (state === 'dq' && c === '"') { state = 'code'; lastSignificant = '"'; }
    else if (state === 'tpl') {
      if (c === '`') { state = 'code'; lastSignificant = '`'; }
      else if (c === '$' && src[i] === '{') {
        out += '{'; i++;
        templateDepths.push(braceDepth); braceDepth++;
        state = 'code';
      }
    } else if ((state === 'sq' || state === 'dq') && c === '\n') state = 'code'; // unterminated
  }
  return out;
}

export function countLoc(src) {
  return stripComments(src).split('\n').filter((line) => line.trim() !== '').length;
}
