# HTML 页面使用手册

这个项目自带一个本地 HTML 控制台，用来手动填写手机号和姓名，并触发任务。

页面入口：

- [http://localhost:3000/ui](http://localhost:3000/ui)

## 1. 启动方式

先在项目目录启动本地服务，任选一种：

```bash
npm run api
```

```bash
npm run local
```

Windows 下也可以直接双击：

- [start-local.bat](E:/dev/contactPutianHospital-nodejs/start-local.bat)

启动成功后，浏览器访问：

- [http://localhost:3000/ui](http://localhost:3000/ui)

## 2. HTML 模式下还需不需要环境变量

如果你是通过 HTML 页面手动填写：

- 手机号
- 姓名
- 无头模式

那么这三项不需要预先写在 `.env` 里。

页面点击“保存并运行”后，会先调用后端接口把它们写入当前运行中的内存配置，然后立即启动任务。

但下面这些配置仍然来自 `.env` 或代码默认值：

- `BAIDU_URL`
- `ENABLE_OTP`
- `SLOW_MO`
- `NAVIGATION_TIMEOUT`
- `BROWSER_PATH`
- `API_FILE`
- `MAX_WORKERS`
- `PORT`

如果你想直接运行命令行模式 `npm start`，那仍然建议在 `.env` 中填写：

- `TEL_NUMBER`
- `TEL_NAME`
- `HEADLESS`

## 3. 页面功能

HTML 页面分为两个区域：

- 左侧：任务参数
- 右侧：运行状态和最近日志

页面文件在：

- [index.html](E:/dev/contactPutianHospital-nodejs/public/index.html)

后端接口在：

- [server.js](E:/dev/contactPutianHospital-nodejs/src/server.js)

## 4. 字段说明

### 手机号

- 必填
- 只能输入数字
- 点击“保存并运行”时会传给后端，并参与消息内容生成

### 姓名

- 可选
- 如果填写，姓名会参与消息内容生成
- 如果不填写，消息里不会附加姓名

### 无头模式

- 勾选：浏览器在后台运行，不显示窗口
- 不勾选：浏览器会显示窗口，适合本地观察实际操作过程

说明：

- 无头模式只影响是否显示浏览器窗口
- 不等于匿名，也不等于不会被目标站记录

## 5. 按钮说明

### 保存并运行

点击后会依次执行两步：

1. 调用 `POST /config` 保存当前表单内容
2. 调用 `POST /run` 启动任务

如果任务成功启动，页面会显示：

- `任务已启动，taskId=...`

### 刷新状态

点击后会重新请求 `GET /status`，更新：

- 是否运行中
- 任务 ID
- 成功数 / 总数
- 当前 URL
- 最近日志

### 停止任务

点击后会请求 `POST /stop`。

效果是：

- 向后端发送停止信号
- 已经开始处理的页面可能仍会执行到当前步骤结束
- 后续批次不再继续执行

## 6. 点击运行后会发生什么

当你填写手机号和姓名后点击“保存并运行”，后端会：

1. 读取 [api.txt](E:/dev/contactPutianHospital-nodejs/api.txt) 里的 URL 列表
2. 随机打乱处理顺序
3. 启动 Puppeteer 浏览器
4. 逐个或并发访问目标页面
5. 查找页面输入框和发送按钮
6. 生成包含手机号、姓名的话术
7. 输入并提交消息
8. 把执行进度写入状态和日志

核心执行逻辑在：

- [taskCore.js](E:/dev/contactPutianHospital-nodejs/src/taskCore.js)
- [taskRunner.js](E:/dev/contactPutianHospital-nodejs/src/taskRunner.js)
- [messageGenerator.js](E:/dev/contactPutianHospital-nodejs/src/messageGenerator.js)

## 7. 状态面板说明

### 运行中

- `Yes`：当前有任务在执行
- `No`：当前没有任务在执行

### 任务 ID

- 每次启动任务都会生成一个新的 `taskId`
- 用来区分不同批次

### 成功数 / 总数

- 总数：从 `api.txt` 读到的 URL 总数
- 成功数：已经完成发送的数量

### 当前 URL

- 后端当前正在处理的目标地址

### 日志

显示最近 50 条日志，例如：

- 开始任务
- 读取到多少目标页面
- 正在处理哪个 URL
- 哪些 URL 发送成功
- 哪些 URL 处理失败
- 是否收到停止信号

页面会每 5 秒自动刷新一次状态。

## 8. 常见问题

### 页面打不开

检查：

- 服务是否已经启动
- 端口是否是 `3000`
- 浏览器里访问的是不是 [http://localhost:3000/ui](http://localhost:3000/ui)

### 点击运行没反应

先看右侧日志，再检查：

- 手机号是否为纯数字
- 是否已经有任务在运行
- `api.txt` 是否存在且有内容
- Puppeteer 依赖是否安装完成

### 浏览器没有弹出来

可能原因：

- 你勾选了“无头模式”
- 之前通过页面或 `.env` 把 `HEADLESS` 设成了 `true`

### 运行很慢

速度通常受这些因素影响：

- 目标页面加载速度
- 本机网络
- `MAX_WORKERS`
- 是否开启 `ENABLE_OTP`
- 目标站点响应和限制

### 想观察执行细节

建议：

- 设置 `HEADLESS=false`
- 把 `SLOW_MO` 调到 `100` 到 `300`

相关配置见：

- [.env.example](E:/dev/contactPutianHospital-nodejs/.env.example)

## 9. 使用注意

- 这个 HTML 页面只是本地控制台，不是独立后端
- 页面上的数据会通过本地 API 发给当前 Node 服务
- 页面本身不保存历史任务；状态来自后端内存
- 重启服务后，之前的运行状态不会保留

## 10. 隐私提醒

这个页面输入的手机号和姓名会用于实际任务内容生成。

同时，目标站点通常仍可能记录：

- 你的出口 IP
- 浏览器和访问行为
- 你提交的手机号和姓名

如果只是本地测试，建议：

- 不要把本地服务暴露到公网
- 没必要时不要填写真实姓名
- 用完后关闭服务窗口
