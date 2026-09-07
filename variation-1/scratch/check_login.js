const https = require('https');

https.get('https://zeroto1media.com/wp-login.php', (res) => {
  console.log('WP-LOGIN STATUS:', res.statusCode);
  let data = '';
  res.on('data', c => data += c);
  res.on('end', () => console.log('WP-LOGIN BODY:', data.substring(0, 300)));
}).on('error', e => console.error(e));
