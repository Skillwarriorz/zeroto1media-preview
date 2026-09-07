const https = require('https');

https.get('https://zeroto1media.com/', res => {
  let data = '';
  res.on('data', c => data += c);
  res.on('end', () => {
    console.log('STATUS:', res.statusCode);
    const cssLinks = data.match(/href="[^"]*themes[^"]*"/g);
    console.log('THEME CSS LINKS:', cssLinks);
    const bodyClass = data.match(/<body[^>]*class="([^"]*)"/);
    console.log('BODY CLASS:', bodyClass ? bodyClass[1] : 'NONE');
    const h1 = data.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
    console.log('H1 CONTENT:', h1 ? h1[1].trim() : 'NONE');
  });
});
