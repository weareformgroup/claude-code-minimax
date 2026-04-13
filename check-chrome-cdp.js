const http = require('http');

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch(e) { reject(e); }
      });
    }).on('error', reject);
  });
}

async function main() {
  console.log('🔍 检查 Chrome CDP 端口...\n');
  
  try {
    // 获取 Chrome 版本信息
    const info = await fetchJson('http://127.0.0.1:9222/json/version');
    console.log('✅ Chrome CDP 已启用');
    console.log('   Browser:', info.Browser);
    console.log('   WebSocket:', info.webSocketDebuggerUrl.substring(0, 50) + '...');
    
    // 列出所有标签页
    const tabs = await fetchJson('http://127.0.0.1:9222/json/list');
    
    console.log('\n📋 打开的标签页:');
    tabs.forEach((tab, i) => {
      const title = (tab.title || '无标题').substring(0, 50);
      console.log(`  ${i+1}. ${title}`);
      console.log(`     ${tab.url}`);
    });
    
    // 找 GitHub 标签
    const githubTab = tabs.find(t => t.url && t.url.includes('github.com'));
    if (githubTab) {
      console.log('\n✅ 找到 GitHub 标签');
      console.log('   URL:', githubTab.url);
      console.log('   ID:', githubTab.id);
      console.log('\n⚠️ 需要通过 CDP WebSocket 连接并获取页面 Cookie/Token');
      console.log('   这需要 ws 模块和更复杂的实现');
    } else {
      console.log('\n⚠️ 未在 Chrome 中找到 GitHub 标签页');
      console.log('   请在 Chrome 中打开 github.com 并登录 weareformgroup 账号');
    }
    
  } catch(e) {
    console.log('❌ 无法连接 Chrome CDP');
    console.log('   错误:', e.message);
    console.log('\n💡 Chrome 需要用以下命令启动:');
    console.log('   "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" --remote-debugging-port=9222');
    console.log('\n   或者打开 Chrome，在地址栏访问: chrome://inspect');
    console.log('   然后点击 "Configure" 添加 localhost:9222');
  }
}

main();
