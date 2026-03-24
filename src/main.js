const { config } = require('./config');
const { runAutomation } = require('./taskCore');

function validateConfig() {
  if (!config.TEL_NUMBER || !/^\d+$/.test(config.TEL_NUMBER)) {
    throw new Error('请先在 .env 中配置纯数字手机号 TEL_NUMBER。');
  }
}

async function main() {
  validateConfig();

  const startAt = Date.now();
  console.log(`任务开始，目标文件：${config.API_FILE}`);
  console.log(`浏览器模式：${config.HEADLESS ? 'headless' : 'headed'}`);

  const result = await runAutomation({
    onLog(message) {
      console.log(message);
    },
    onStart({ totalCount }) {
      console.log(`共读取到 ${totalCount} 个目标页面。`);
    }
  });

  const durationSeconds = ((Date.now() - startAt) / 1000).toFixed(1);
  console.log(`任务结束，成功 ${result.successCount}/${result.totalCount}，耗时 ${durationSeconds}s。`);
}

main().catch((error) => {
  console.error(`运行失败：${error.message}`);
  process.exit(1);
});
