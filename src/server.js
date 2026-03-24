const express = require('express');
const path = require('path');
const cors = require('cors');
const cron = require('node-cron');
const { config, setConfig } = require('./config');
const { runTask, taskStatus } = require('./taskRunner');

const app = express();
const PORT = config.PORT || 3000;
const publicDir = path.join(__dirname, '..', 'public');

app.use(cors());
app.use(express.json());
app.use(express.static(publicDir));

app.get('/', (req, res) => {
  res.json({
    message: 'Contact Hospital API Server',
    version: '1.0.0',
    ui: '/ui',
    endpoints: {
      'GET /': 'API info',
      'GET /ui': 'HTML form',
      'GET /health': 'Health check',
      'GET /config': 'Read current config',
      'POST /config': 'Update current config',
      'POST /run': 'Start task',
      'GET /status': 'Read task status',
      'POST /stop': 'Stop running task'
    }
  });
});

app.get('/ui', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

app.get('/health', (req, res) => {
  res.json({
    ok: true,
    isRunning: taskStatus.isRunning
  });
});

app.get('/config', (req, res) => {
  const safeConfig = {
    BAIDU_URL: config.BAIDU_URL,
    TEL_NAME: config.TEL_NAME,
    ENABLE_OTP: config.ENABLE_OTP,
    HEADLESS: config.HEADLESS,
    BROWSER_PATH: config.BROWSER_PATH ? '[configured]' : '',
    API_FILE: config.API_FILE,
    MAX_WORKERS: config.MAX_WORKERS,
    TEL_NUMBER: config.TEL_NUMBER || '',
    PROXY_URL: config.PROXY_URL ? '[configured]' : '',
    ENABLE_STEALTH: config.ENABLE_STEALTH
  };

  res.json(safeConfig);
});

app.post('/config', (req, res) => {
  const {
    TEL_NUMBER,
    TEL_NAME,
    ENABLE_OTP,
    HEADLESS,
    BROWSER_PATH,
    API_FILE,
    MAX_WORKERS,
    BAIDU_URL,
    PROXY_URL,
    ENABLE_STEALTH
  } = req.body;

  if (TEL_NUMBER !== undefined) setConfig('TEL_NUMBER', TEL_NUMBER);
  if (TEL_NAME !== undefined) setConfig('TEL_NAME', TEL_NAME);
  if (ENABLE_OTP !== undefined) setConfig('ENABLE_OTP', ENABLE_OTP);
  if (HEADLESS !== undefined) setConfig('HEADLESS', HEADLESS);
  if (BROWSER_PATH !== undefined) setConfig('BROWSER_PATH', BROWSER_PATH);
  if (API_FILE !== undefined) setConfig('API_FILE', API_FILE);
  if (MAX_WORKERS !== undefined) setConfig('MAX_WORKERS', MAX_WORKERS);
  if (BAIDU_URL !== undefined) setConfig('BAIDU_URL', BAIDU_URL);
  if (PROXY_URL !== undefined) setConfig('PROXY_URL', PROXY_URL);
  if (ENABLE_STEALTH !== undefined) setConfig('ENABLE_STEALTH', ENABLE_STEALTH);

  res.json({ success: true, message: 'Config updated.' });
});

app.post('/run', (req, res) => {
  const { TEL_NUMBER, TEL_NAME, HEADLESS } = req.body;

  if (TEL_NUMBER !== undefined) {
    setConfig('TEL_NUMBER', TEL_NUMBER);
  }

  if (TEL_NAME !== undefined) {
    setConfig('TEL_NAME', TEL_NAME);
  }

  if (HEADLESS !== undefined) {
    setConfig('HEADLESS', HEADLESS);
  }

  if (!config.TEL_NUMBER || !/^\d+$/.test(config.TEL_NUMBER)) {
    return res.status(400).json({
      success: false,
      message: 'A numeric TEL_NUMBER is required.'
    });
  }

  if (taskStatus.isRunning) {
    return res.status(409).json({
      success: false,
      message: 'A task is already running.',
      taskId: taskStatus.taskId
    });
  }

  const taskId = Date.now().toString();
  runTask(taskId);

  return res.json({
    success: true,
    message: 'Task started.',
    taskId
  });
});

app.get('/status', (req, res) => {
  res.json({
    isRunning: taskStatus.isRunning,
    taskId: taskStatus.taskId,
    startTime: taskStatus.startTime,
    successCount: taskStatus.successCount,
    totalCount: taskStatus.totalCount,
    currentUrl: taskStatus.currentUrl,
    logs: taskStatus.logs.slice(-50)
  });
});

app.post('/stop', (req, res) => {
  if (!taskStatus.isRunning) {
    return res.json({
      success: true,
      message: 'No task is currently running.'
    });
  }

  taskStatus.shouldStop = true;
  return res.json({
    success: true,
    message: 'Stop signal sent.'
  });
});

app.listen(PORT, () => {
  console.log(`API server listening on http://localhost:${PORT}`);
  console.log(`HTML form available at http://localhost:${PORT}/ui`);
});

cron.schedule('0 9 * * *', () => {
  console.log('Scheduled task triggered.');

  if (config.TEL_NUMBER && /^\d+$/.test(config.TEL_NUMBER) && !taskStatus.isRunning) {
    const taskId = `scheduled_${Date.now()}`;
    runTask(taskId);
  }
});
