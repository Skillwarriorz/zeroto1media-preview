const https = require('https');

const pages = ['/', '/about/', '/services/', '/blog/', '/contact/'];

pages.forEach(p => {
  https.get('https://zeroto1media.com' + p, (res) => {
    console.log(p + ' -> Status: ' + res.statusCode);
  }).on('error', e => console.log(p + ' -> Error: ' + e.message));
});
