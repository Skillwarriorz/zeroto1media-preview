const https = require('https');

https.get('https://zeroto1media.com/', res => {
  let data = '';
  res.on('data', c => data += c);
  res.on('end', () => {
    console.log('--- ALL CSS STYLESHEETS ENQUEUED ---');
    const links = data.match(/<link[^>]*rel=['"]stylesheet['"][^>]*>/g);
    console.log(links);
    console.log('--- IMAGES IN HTML ---');
    const imgs = data.match(/<img[^>]*src=['"]([^'"]*)['"]/g);
    console.log(imgs);
  });
});
