const fs = require('fs');
const path = require('path');

function checkPHP(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  let braces = 0;
  let parens = 0;
  let inString = false;
  let strChar = '';
  let inPhp = false;

  const lines = content.split('\n');
  for (let l = 0; l < lines.length; l++) {
    const line = lines[l];
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      const prev = i > 0 ? line[i - 1] : '';

      if (line.substr(i, 5) === '<?php') {
        inPhp = true;
        i += 4;
        continue;
      }
      if (line.substr(i, 2) === '?>') {
        inPhp = false;
        i += 1;
        continue;
      }

      if (inPhp) {
        // Line comment
        if (!inString && line.substr(i, 2) === '//') {
          break; // rest of line is comment
        }
        if (!inString && line.substr(i, 2) === '/*') {
          // block comment
          const endIdx = content.indexOf('*/', content.indexOf(line) + i);
          // skip
        }

        if (inString) {
          if (c === strChar && prev !== '\\') {
            inString = false;
          }
        } else {
          if (c === "'" || c === '"') {
            inString = true;
            strChar = c;
          } else if (c === '{') {
            braces++;
          } else if (c === '}') {
            braces--;
          } else if (c === '(') {
            parens++;
          } else if (c === ')') {
            parens--;
          }
        }
      }
    }
  }

  console.log(path.basename(filePath) + ': braces=' + braces + ', parens=' + parens);
}

function walk(dir) {
  fs.readdirSync(dir).forEach(f => {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory() && f !== '.git') {
      walk(p);
    } else if (f.endsWith('.php')) {
      checkPHP(p);
    }
  });
}

walk('zeroto1media-theme');
