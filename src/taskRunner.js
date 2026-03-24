const { runAutomation } = require('./taskCore');

const taskStatus = {
  isRunning: false,
  taskId: null,
  startTime: null,
  successCount: 0,
  totalCount: 0,
  currentUrl: '',
  logs: [],
  shouldStop: false
};

function addLog(message) {
  const entry = `[${new Date().toISOString()}] ${message}`;
  taskStatus.logs.push(entry);

  if (taskStatus.logs.length > 200) {
    taskStatus.logs.shift();
  }

  console.log(message);
}

function resetTaskStatus(taskId) {
  taskStatus.isRunning = true;
  taskStatus.taskId = taskId;
  taskStatus.startTime = new Date().toISOString();
  taskStatus.successCount = 0;
  taskStatus.totalCount = 0;
  taskStatus.currentUrl = '';
  taskStatus.logs = [];
  taskStatus.shouldStop = false;
}

function runTask(taskId) {
  resetTaskStatus(taskId);
  addLog(`任务开始：${taskId}`);

  runAutomation({
    onStart({ totalCount }) {
      taskStatus.totalCount = totalCount;
      addLog(`读取到 ${totalCount} 个目标页面。`);
    },
    onProgress({ currentUrl, successCount, totalCount }) {
      taskStatus.currentUrl = currentUrl;
      taskStatus.successCount = successCount;
      taskStatus.totalCount = totalCount;
    },
    onLog(message) {
      addLog(message);
    },
    shouldStop() {
      return taskStatus.shouldStop;
    }
  })
    .then(({ successCount, totalCount }) => {
      taskStatus.successCount = successCount;
      taskStatus.totalCount = totalCount;
      addLog(`任务完成：成功 ${successCount}/${totalCount}`);
    })
    .catch((error) => {
      addLog(`任务执行失败：${error.message}`);
    })
    .finally(() => {
      taskStatus.isRunning = false;
      taskStatus.currentUrl = '';
    });
}

function getTaskStatus() {
  return { ...taskStatus };
}

module.exports = {
  runTask,
  getTaskStatus,
  taskStatus
};
