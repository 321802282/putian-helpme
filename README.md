# contactPutianHospital (Node.js)

基于 Node.js、Express 和 Puppeteer 的本地自动化工具，支持：

- 单次执行任务
- 本地 API 服务
- HTML 表单手动填写手机号和姓名
- 手动切换无头模式
- 定时调度

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env`，至少填写：

```env
TEL_NUMBER=13800138000
TEL_NAME=张三
HEADLESS=false
```

### 3. 启动方式

```bash
# 单次执行
npm start

# 本地 API + HTML 页面
npm run api

# 与 api 相同，便于本地记忆
npm run local

# 定时任务模式
npm run scheduler
```

Windows 下也可以直接双击：

- [start-local.bat](E:/dev/contactPutianHospital-nodejs/start-local.bat)

它会在缺少 `.env` 时自动从 `.env.example` 复制一份，并启动本地 API 服务。

## 本地页面

启动 `npm run api`、`npm run local` 或双击 `start-local.bat` 后访问：

- [http://localhost:3000/ui](http://localhost:3000/ui)

可以直接在页面里填写：

- 手机号
- 姓名
- 是否启用无头模式

同时支持：

- 查看当前任务状态
- 查看最近日志
- 手动停止任务

## 本地运行建议

- 首次调试建议设置 `HEADLESS=false`，这样可以直接看到浏览器行为
- 稳定跑任务时可以改成 `HEADLESS=true`
- 如果页面加载慢或需要观察输入动作，可以把 `SLOW_MO` 设为 `100` 到 `300`
- 如果目标页面容易超时，可以适当增大 `NAVIGATION_TIMEOUT`

## API

### `GET /`

查看接口概览。

### `GET /health`

健康检查。

### `GET /config`

读取当前配置。

### `POST /config`

更新配置，支持字段：

- `TEL_NUMBER`
- `TEL_NAME`
- `ENABLE_OTP`
- `HEADLESS`
- `BROWSER_PATH`
- `API_FILE`
- `MAX_WORKERS`
- `BAIDU_URL`

### `POST /run`

启动任务。也支持在请求体里临时传入：

- `TEL_NUMBER`
- `TEL_NAME`
- `HEADLESS`

### `GET /status`

查看任务状态和最近日志。

### `POST /stop`

发送停止信号。

## 配置项

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `BAIDU_URL` | 浏览器预热页面 | `https://www.baidu.com/` |
| `TEL_NUMBER` | 手机号，必填 | 空 |
| `TEL_NAME` | 姓名 | 空 |
| `ENABLE_OTP` | 串行模式 | `false` |
| `HEADLESS` | 无头模式 | `false` |
| `SLOW_MO` | Puppeteer 操作慢动作延迟 | `0` |
| `NAVIGATION_TIMEOUT` | 页面超时毫秒数 | `30000` |
| `BROWSER_PATH` | 指定本机浏览器路径 | 空 |
| `API_FILE` | 目标 URL 文件 | `api.txt` |
| `MAX_WORKERS` | 最大并发数 | `1` |
| `PORT` | API 服务端口 | `3000` |

## 隐私与追踪说明

这个项目默认不会隐藏你的身份信息或访问来源。运行任务时，目标站点通常仍然可以记录：

- 你的出口 IP
- 浏览器指纹和 User-Agent
- 请求时间、频率和会话行为
- 你提交的手机号和姓名

如果只是本地自用，至少应注意：

- 不要把服务暴露到公网
- 不要在日志、截图或录屏里泄露手机号
- 如无必要，不要填写真实姓名
- 用完及时关闭本地服务

## 目录结构

```text
contactPutianHospital-nodejs/
|-- public/
|   `-- index.html
|-- src/
|   |-- config.js
|   |-- main.js
|   |-- messageGenerator.js
|   |-- scheduler.js
|   |-- server.js
|   |-- taskCore.js
|   `-- taskRunner.js
|-- .env.example
|-- api.txt
|-- package.json
`-- start-local.bat
```
