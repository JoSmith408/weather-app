const axios = require('axios');

async function test() {
  try {
    const res = await axios.get('https://api.open-meteo.com/v1/forecast?latitude=51.5074&longitude=-0.1278&current_weather=true');
    console.log('Status:', res.status);
    console.log('Current weather:', res.data.current_weather);
  } catch (err) {
    console.error('Request failed:', err.message);
  }
}

if (require.main === module) test();
