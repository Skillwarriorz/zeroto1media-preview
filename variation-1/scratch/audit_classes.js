const fs = require('fs');
const path = require('path');

const css = fs.readFileSync('zeroto1media-theme/assets/css/style.css', 'utf8');

const htmlFiles = ['about.html', 'services.html', 'blog.html', 'contact.html', 'index.html'];
const phpFiles = ['page-about.php', 'page-services.php', 'page-blog.php', 'page-contact.php', 'single.php', 'front-page.php'];

const allClassNames = new Set();

htmlFiles.forEach(f => {
  if (fs.existsSync(f)) {
    const content = fs.readFileSync(f, 'utf8');
    const matches = content.match(/class="([^"]*)"/g) || [];
    matches.forEach(m => {
      const cls = m.replace(/class="|"/g, '').split(/\s+/);
      cls.forEach(c => {
        if (c.trim()) allClassNames.add(c.trim());
      });
    });
  }
});

phpFiles.forEach(f => {
  const p = path.join('zeroto1media-theme', f);
  if (fs.existsSync(p)) {
    const content = fs.readFileSync(p, 'utf8');
    const matches = content.match(/class="([^"]*)"/g) || [];
    matches.forEach(m => {
      const cls = m.replace(/class="|"/g, '').split(/\s+/);
      cls.forEach(c => {
        if (c.trim()) allClassNames.add(c.trim());
      });
    });
  }
});

const missing = [];
allClassNames.forEach(c => {
  if (!css.includes('.' + c) && !c.includes('<?php') && !c.includes('echo')) {
    missing.push(c);
  }
});

console.log('TOTAL CLASSES CHECKED:', allClassNames.size);
console.log('MISSING CLASSES COUNT:', missing.length);
console.log('MISSING CLASSES LIST:', missing);
