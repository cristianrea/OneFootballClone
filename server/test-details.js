const https = require('https');
function fetchGivenUrl(url) { return new Promise((resolve) => { https.get(url, (res) => { let data = ''; res.on('data', chunk => data += chunk); res.on('end', () => resolve(JSON.parse(data))); }); }); }
async function run() {
  const sb = await fetchGivenUrl('https://site.api.espn.com/apis/site/v2/sports/soccer/esp.1/scoreboard?dates=20260321');
  if(sb && sb.events && sb.events[0]) {
    const comp = sb.events[0].competitions[0];
    console.log('Has details?', !!comp.details);
    if(comp.details) console.log(comp.details.slice(0, 2));
  }
}
run();
