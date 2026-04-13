const http = require('http');

const params = {
  keyword: "MiniMax API Claude Code 配置 coding plan"
};

const requestBody = JSON.stringify(params);

const req = http.request(
  {
    host: '127.0.0.1',
    port: Number(process.env.AUTH_GATEWAY_PORT || '19000'),
    path: '/proxy/prosearch/search',
    method: 'POST',
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(requestBody),
    },
  },
  (res) => {
    let data = '';
    res.setEncoding('utf8');
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => { console.log(data); });
  }
);

req.on('error', (err) => {
  console.log(JSON.stringify({ success: false, message: err.message }));
});

req.write(requestBody);
req.end();
