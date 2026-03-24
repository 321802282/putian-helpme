const cron = require('node-cron');
const { spawn } = require('child_process');
const path = require('path');

function runMain() {
  console.log('开始执行定时任务...');

  const mainPath = path.resolve(__dirname, 'main.js');
  const child = spawn('node', [mainPath], {
    cwd: process.cwd(),
    stdio: 'inherit',
    shell: true
  });

  child.on('error', (error) => {
    console.error('定时任务启动失败：', error);
  });

  child.on('close', (code) => {
    console.log(`定时任务退出，退出码：${code}`);
  });
}

cron.schedule('0 9 * * *', () => {
  runMain();
});

console.log('定时任务已启动，每天 09:00 执行一次。');
console.log('按 Ctrl+C 退出。');

process.on('SIGINT', () => {
  console.log('\n收到退出信号，正在关闭...');
  process.exit(0);
});
