# AI 景点洗图

一个基于 Electron + React 的桌面端 AI 图像处理工具，支持通过粘贴、拖拽或选择图片，自动调用图像生成 API 对图片进行编辑（如消除人物、车辆等）。

## 功能特性

- 图生图：基于原图进行编辑和重绘
- 多种输入方式：剪贴板粘贴、文件拖拽、选择文件
- 多任务队列：支持批量添加任务，顺序处理
- 服务商切换：支持 Agnes AI 和 OpenAI 兼容的 Images API
- 输出方式：复制到剪贴板或保存到指定文件夹
- 重新生成：对不满意的单条任务可重置后重新处理
- 主题切换：支持深色 / 浅色主题

## 使用方法

### 1. 配置 API

首次打开应用会弹出设置窗口，或在主界面点击右上角「设置」按钮：

| 配置项 | 说明 |
| --- | --- |
| API Base URL | API 基础地址，如 `https://api.openai.com/v1` 或 `https://apihub.agnes-ai.com` |
| API Key | 你的 API 密钥 |
| 模型名 | 如 `agnes-image-2.1-flash` 或 `gpt-image-1` |
| 服务商 | 根据服务商选择 `Agnes (extra_body)` 或 `OpenAI / 兼容` |

> 注意：API Key 仅保存在本地，不会上传到 GitHub 或任何远程服务器。

### 2. 添加图片

- **粘贴图片**：在应用窗口内按 `Ctrl + V`
- **拖拽图片**：将图片或文件夹拖入窗口
- 支持 `jpg`、`png`、`webp`、`bmp` 等常见格式

### 3. 设置参数

选中任务后，在右侧面板可调整：

- 提示词：描述希望 AI 如何处理图片
- 输出比例：`4:3`、`16:9`、`1:1` 或原图比例
- 输出格式：`JPG` 或 `PNG`

### 4. 开始处理

点击顶部工具栏的「开始」按钮，应用会按顺序处理队列中的任务。

### 5. 查看和保存结果

处理完成后：

- 点击结果图片可放大预览
- 点击「复制到剪贴板」可直接粘贴使用
- 点击「保存到文件夹」可保存到设置中指定的输出目录

### 6. 重新生成

对某个已完成或失败的任务，选中后点击右侧「重新生成」按钮，可重置该任务并重新处理。

## 开发环境

- Node.js 18+
- npm 或 yarn

## 本地开发

```bash
# 安装依赖
npm install

# 启动开发环境（同时运行 Vite 和 Electron）
$env:DEV_SERVER_URL="http://localhost:5175"
npm run dev
npm run electron:dev
```

> 在 Windows PowerShell 中需要设置 `DEV_SERVER_URL` 环境变量，因为 Vite 默认端口可能被占用。

## 打包

```bash
npm run electron:build
```

打包完成后：

- 安装包：`release/AI景点洗图 Setup 0.1.0.exe`
- 绿色版：`release/win-unpacked/AI景点洗图.exe`

## 支持的 API 服务商

### Agnes AI

- Base URL：`https://apihub.agnes-ai.com`
- 模型：`agnes-image-2.1-flash`
- 服务商选择：`Agnes (extra_body)`

### OpenAI / 兼容接口

- Base URL：`https://api.openai.com/v1`
- 模型：`gpt-image-1`
- 服务商选择：`OpenAI / 兼容 (标准 Images API)`

## 项目结构

```
.
├── electron/           # Electron 主进程代码
│   ├── main.js         # 主进程入口
│   ├── preload.js      # 预加载脚本
│   └── utils/          # 工具模块
│       ├── api.js      # API 调用
│       ├── config.js   # 本地配置管理
│       ├── image.js    # 图片处理
│       ├── image-input.js
│       └── queue.js    # 任务队列
├── src/                # React 前端代码
│   ├── components/     # UI 组件
│   ├── store/          # 状态管理
│   ├── App.jsx
│   └── main.jsx
├── docs/               # 设计文档
├── package.json
└── electron-builder.yml
```

## 注意事项

- API Key 通过 Electron 的 `safeStorage` 加密后保存在本地 `userData` 目录，不会出现在项目代码中。
- 上传 GitHub 时请勿提交 `node_modules`、`dist`、`release` 等目录（已在 `.gitignore` 中排除）。
- 打包前请确认已配置好应用图标，否则将使用 Electron 默认图标。

## License

MIT
