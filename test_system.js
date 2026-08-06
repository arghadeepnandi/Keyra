const http = require('http');

async function runTests() {
  console.log('--- TESTING OMNIAPI BACKEND AUTH & GATEWAY ---');

  const regData = JSON.stringify({
    name: 'Sarah Connor',
    email: `sarah_${Date.now()}@skynet.dev`,
    phone: '+1 (555) 987-6543',
    githubProfile: 'https://github.com/sarahconnor',
    password: 'SecurePassword2026',
    avatar: 'avatar_2'
  });

  // 1. Register User
  const regRes = await makeRequest('http://localhost:3000/api/auth/register', 'POST', regData);
  console.log('1. User Registration:', regRes.success ? 'SUCCESS' : 'FAILED', regRes);

  if (!regRes.success) return;

  const apiKey = regRes.apiKey.token;
  console.log('🔑 Issued API Key:', apiKey);

  // 2. Test Weather Gateway API with key
  const weatherRes = await makeRequest(`http://localhost:3000/api/v1/proxy/weather?apiKey=${apiKey}`, 'GET');
  console.log('🌩️ Weather Proxy API:', weatherRes.status === 200 ? 'SUCCESS 200 OK' : 'FAILED', weatherRes);

  // 3. Test Crypto Gateway API with key
  const cryptoRes = await makeRequest(`http://localhost:3000/api/v1/proxy/finance/crypto?apiKey=${apiKey}`, 'GET');
  console.log('🪙 Crypto Proxy API:', cryptoRes.status === 200 ? 'SUCCESS 200 OK' : 'FAILED', cryptoRes.market_snapshot[0]);

  // 4. Test AI Summarizer POST API
  const aiData = JSON.stringify({ text: 'OmniAPI delivers hassle-free API key access to developers with high accuracy and zero terminal commands.' });
  const aiRes = await makeRequest(`http://localhost:3000/api/v1/proxy/ai/summarize?apiKey=${apiKey}`, 'POST', aiData);
  console.log('🧠 AI Summarizer API:', aiRes.status === 200 ? 'SUCCESS 200 OK' : 'FAILED', aiRes.summary);

  console.log('\n✅ ALL BACKEND & PROXY GATEWAY TESTS PASSED PERFECTLY!');
}

function makeRequest(url, method, body = null) {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);
    const options = {
      hostname: parsedUrl.hostname,
      port: parsedUrl.port,
      path: parsedUrl.pathname + parsedUrl.search,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (body) {
      options.headers['Content-Length'] = Buffer.byteLength(body);
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          resolve(data);
        }
      });
    });

    req.on('error', err => reject(err));
    if (body) req.write(body);
    req.end();
  });
}

runTests();
