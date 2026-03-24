const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');
const puppeteerExtra = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
const { config } = require('./config');
const { generateMessage } = require('./messageGenerator');

// 初始化 stealth 插件
if (config.ENABLE_STEALTH) {
  puppeteerExtra.use(StealthPlugin());
}

const INPUT_SELECTOR = '.imlp-component-typebox-input.pc-imlp-component-typebox-input';
const SEND_BUTTON_SELECTOR = '.imlp-component-typebox-send-btn.pc-imlp-component-typebox-send';
const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36 Edg/133.0.3065.82',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36'
];

function shuffle(list) {
  const items = [...list];

  for (let index = items.length - 1; index > 0; index -= 1) {
    const targetIndex = Math.floor(Math.random() * (index + 1));
    [items[index], items[targetIndex]] = [items[targetIndex], items[index]];
  }

  return items;
}

function getRandomUserAgent() {
  return USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
}

function readUrls(filePath) {
  const absolutePath = path.resolve(filePath);
  return fs.readFileSync(absolutePath, 'utf-8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function buildBrowserOptions() {
  const options = {
    headless: config.HEADLESS,
    slowMo: config.SLOW_MO,
    defaultViewport: config.HEADLESS ? { width: 1440, height: 900 } : null,
    args: config.HEADLESS ? ['--window-size=1440,900'] : ['--start-maximized']
  };

  // 添加代理配置
  if (config.PROXY_URL) {
    options.args = [
      ...(config.HEADLESS ? ['--window-size=1440,900'] : ['--start-maximized']),
      '--disable-blink-features=AutomationControlled'
    ];
    options.proxy = config.PROXY_URL;
  } else {
    options.args = config.HEADLESS
      ? ['--window-size=1440,900', '--disable-blink-features=AutomationControlled']
      : ['--start-maximized'];
  }

  if (config.BROWSER_PATH) {
    options.executablePath = config.BROWSER_PATH;
  }

  return options;
}

function createHooks(hooks = {}) {
  return {
    onLog: hooks.onLog || (() => {}),
    onStart: hooks.onStart || (() => {}),
    onProgress: hooks.onProgress || (() => {}),
    shouldStop: hooks.shouldStop || (() => false)
  };
}

async function processUrl(browser, url, state, hooks) {
  let page;

  try {
    hooks.onProgress({
      currentUrl: url,
      successCount: state.successCount,
      totalCount: state.totalCount
    });

    page = await browser.newPage();
    await page.setUserAgent(getRandomUserAgent());

    // 反指纹措施
    await page.evaluateOnNewDocument(() => {
      // 覆盖 webdriver 属性
      Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
      // 覆盖 plugins 属性
      Object.defineProperty(navigator, 'plugins', {
        get: () => [1, 2, 3, 4, 5]
      });
      // 覆盖 languages
      Object.defineProperty(navigator, 'languages', {
        get: () => ['zh-CN', 'zh', 'en']
      });
      // 添加假的 chrome 对象
      window.chrome = { runtime: {} };
    });
    await page.goto(url, {
      waitUntil: 'domcontentloaded',
      timeout: config.NAVIGATION_TIMEOUT
    });

    const input = await page.$(INPUT_SELECTOR);
    if (!input) {
      hooks.onLog(`未找到输入框，已跳过：${url}`);
      return;
    }

    const message = generateMessage(config.TEL_NUMBER, config.TEL_NAME);
    hooks.onLog(`准备发送消息到 ${url}`);

    await input.type(message);

    const sendButton = await page.$(SEND_BUTTON_SELECTOR);
    if (!sendButton) {
      hooks.onLog(`未找到发送按钮，已跳过：${url}`);
      return;
    }

    await sendButton.click();
    state.successCount += 1;

    const title = await page.title();
    hooks.onLog(`发送成功 ${state.successCount}/${state.totalCount}：${title || url}`);
    hooks.onProgress({
      currentUrl: url,
      successCount: state.successCount,
      totalCount: state.totalCount
    });
  } catch (error) {
    hooks.onLog(`处理失败 ${url}：${error.message}`);
  } finally {
    if (page) {
      await page.close().catch(() => {});
    }
  }
}

async function runAutomation(rawHooks = {}) {
  const hooks = createHooks(rawHooks);
  const urls = shuffle(readUrls(config.API_FILE));
  const state = {
    successCount: 0,
    totalCount: urls.length
  };

  hooks.onStart({
    totalCount: state.totalCount
  });

  const browser = await puppeteerExtra.launch(buildBrowserOptions());

  try {
    const warmupPage = await browser.newPage();
    await warmupPage.setUserAgent(getRandomUserAgent());
    await warmupPage.goto(config.BAIDU_URL, {
      waitUntil: 'domcontentloaded',
      timeout: config.NAVIGATION_TIMEOUT
    });

    if (config.ENABLE_OTP) {
      for (const url of urls) {
        if (hooks.shouldStop()) {
          hooks.onLog('任务已收到停止信号。');
          break;
        }

        await processUrl(browser, url, state, hooks);
      }
    } else {
      const workerCount = Math.max(1, config.MAX_WORKERS);

      for (let index = 0; index < urls.length; index += workerCount) {
        if (hooks.shouldStop()) {
          hooks.onLog('任务已收到停止信号。');
          break;
        }

        const chunk = urls.slice(index, index + workerCount);
        await Promise.all(chunk.map((url) => processUrl(browser, url, state, hooks)));
      }
    }

    await warmupPage.close().catch(() => {});
    return {
      successCount: state.successCount,
      totalCount: state.totalCount
    };
  } finally {
    await browser.close().catch(() => {});
  }
}

module.exports = {
  runAutomation
};
