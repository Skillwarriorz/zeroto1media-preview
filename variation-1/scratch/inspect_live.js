const https = require('https');

https.get('https://zeroto1media.com', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('STATUS:', res.statusCode);
    const matches = data.match(/<section[^>]*class="([^"]*)"/g);
    console.log('SECTIONS FOUND:', matches);
    const h1Match = data.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
    console.log('H1:', h1Match ? h1Match[1].replace(/\s+/g, ' ').trim() : 'NONE');
    const heroImg = data.match(/src="([^"]*(?:hero|pipeline|dashboard)[^"]*)"/);
    console.log('HERO IMG:', heroImg ? heroImg[1] : 'NONE');
    console.log('FAVICON:', data.match(/rel="icon"[^>]*href="([^"]*)"/)?.[1]);
  });
}).on('error', err => console.error(err));
