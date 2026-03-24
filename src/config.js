require('dotenv').config();

function parseBoolean(value, fallback = false) {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }

  return ['1', 'true', 'yes', 'on'].includes(String(value).trim().toLowerCase());
}

function parseNumber(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

const config = {
  BAIDU_URL: process.env.BAIDU_URL || 'https://www.baidu.com/',
  TEL_NUMBER: process.env.TEL_NUMBER || '',
  TEL_NAME: process.env.TEL_NAME || '',
  ENABLE_OTP: parseBoolean(process.env.ENABLE_OTP, false),
  BROWSER_PATH: process.env.BROWSER_PATH || '',
  API_FILE: process.env.API_FILE || 'api.txt',
  MAX_WORKERS: parseNumber(process.env.MAX_WORKERS, 1),
  PORT: parseNumber(process.env.PORT, 3000),
  HEADLESS: parseBoolean(process.env.HEADLESS, false),
  SLOW_MO: parseNumber(process.env.SLOW_MO, 0),
  NAVIGATION_TIMEOUT: parseNumber(process.env.NAVIGATION_TIMEOUT, 30000),
  // 匿名性配置
  PROXY_URL: process.env.PROXY_URL || '',  // 代理地址，格式: protocol://user:pass@host:port
  ENABLE_STEALTH: parseBoolean(process.env.ENABLE_STEALTH, true)  // 默认启用 stealth 插件
};

function setConfig(key, value) {
  if (!(key in config)) {
    return;
  }

  if (key === 'ENABLE_OTP' || key === 'HEADLESS') {
    config[key] = parseBoolean(value, false);
    return;
  }

  if (key === 'MAX_WORKERS') {
    config[key] = parseNumber(value, 1);
    return;
  }

  if (key === 'PORT') {
    config[key] = parseNumber(value, 3000);
    return;
  }

  if (key === 'SLOW_MO') {
    config[key] = parseNumber(value, 0);
    return;
  }

  if (key === 'NAVIGATION_TIMEOUT') {
    config[key] = parseNumber(value, 30000);
    return;
  }

  if (key === 'ENABLE_STEALTH') {
    config[key] = parseBoolean(value, true);
    return;
  }

  config[key] = value;
}

module.exports = { config, setConfig };
