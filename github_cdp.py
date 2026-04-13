import sys
sys.path.insert(0, 'C:/Program Files/QClaw/resources/openclaw/config/skills/browser-cdp/scripts')

import subprocess
import importlib

# Auto-install websockets if missing
if importlib.util.find_spec('websockets') is None:
    subprocess.check_call([sys.executable, '-m', 'pip', 'install', 'websockets', '-q'])

from browser_launcher import BrowserLauncher, BrowserNeedsCDPError
from cdp_client import CDPClient
from page_snapshot import PageSnapshot
from browser_actions import BrowserActions

print("🚀 启动 Chrome CDP 连接...")
launcher = BrowserLauncher()

try:
    cdp_url = launcher.launch(browser='chrome', reuse_profile=True)
    print(f"✅ CDP URL: {cdp_url}")
except BrowserNeedsCDPError as e:
    print(f"⚠️ {e}")
    sys.exit(1)

client = CDPClient(cdp_url)
client.connect()
print("✅ 已连接到 Chrome")

# 检查已有标签页
print("📋 检查已有标签页...")
tabs = client.list_tabs()
github_tab = None
for t in tabs:
    if 'github.com' in t['url']:
        github_tab = t
        print(f"   找到 GitHub 标签: {t['url']}")
        break

snapshot = PageSnapshot(client)
actions = BrowserActions(client, snapshot)

if github_tab:
    client.attach(github_tab['id'])
    print(f"✅ 切换到已有 GitHub 标签")
else:
    print("🔗 创建新标签页访问 GitHub")
    tab = client.create_tab('https://github.com')
    client.attach(tab['id'])

actions.wait_for_load()

# 获取当前 URL
current_url = actions.get_url()
print(f"📍 当前页面: {current_url}")

# 检查是否已登录
tree = snapshot.accessibility_tree()

if '/login' in current_url or 'signin' in current_url.lower():
    print("⚠️ 检测到登录页面，请在浏览器中手动登录后告诉我")
    actions.screenshot('C:/Users/Administrator/.qclaw/workspace/github_login.png')
    print("📸 已保存截图到 github_login.png")
elif 'weareformgroup' in current_url:
    print("✅ 已登录 weareformgroup 账号")
else:
    print(f"🔍 当前登录状态: {current_url}")
    print(tree[:2000])  # 显示部分快照

print("\n✅ CDP 连接保持活跃，可继续操作")
