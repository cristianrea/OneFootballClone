const https = require('https');

function fetchGivenUrl(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } 
        catch (e) { resolve(data); } // Return text if not JSON
      });
    }).on('error', reject);
  });
}

async function run() {
  console.log('Testing ESPN undocumented API for scraping...');
  try {
    const data = await fetchGivenUrl('https://site.api.espn.com/apis/site/v2/sports/soccer/esp.1/scoreboard');
    if (data.events && data.events.length > 0) {
      console.log('✅ SUCCESS! Received events:', data.events.length);
      const match = data.events[0];
      console.log('Sample Match Name:', match.name);
      console.log('Has Competitors?', match.competitions[0].competitors.length === 2);
    } else {
      console.log('❌ Failed or blocked:', data);
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

run();
