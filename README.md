# VisionSentry 视觉哨兵（演示站）

一个跑在浏览器里的 AI 视觉监控前端：打开摄像头，自己写几条判断条件，画面按间隔送给视觉模型，超过阈值就报警、留证据、推通知。这个仓库是它的公开演示站，源码不在 GitHub。

在线地址：https://jarodchen.github.io/vision-sentry-vender/

## 演示站里能做什么

- **实时**：开镜头、框选关注区域、设检测间隔，启动后按条件判定；画面静止时自动跳过请求。
- **告警**：右侧滑出的条目流，带时间、机位、置信度、缩略图，可就地确认或标误报。
- **留证**：告警那一帧存进浏览器本地库，可按条件/时段筛、下载、打包成 zip。
- **条件**：模板一键添加，每条可单独设阈值、间隔、时段、关注区域、绑定机位。
- **值守**：整屏大屏，四屏轮播与分屏，断流时显示「失联」而不是静默。
- **多机位**：最多 4 路，后台机位降频跑，任意一路告警后其余机位临时提频 30 秒。

## 演示版的边界

这个站是纯静态构建：**不连接任何后端或第三方服务，不上传任何画面，不收集任何信息**。识别结果由本地假数据生成，只用于展示交互和界面。

要真正判定，需要部署后端去接视觉模型；前端本身只是个壳，接口地址在「设置」里填。

## 技术栈

Vue 3 + Vite，hash 路由，无 UI 框架；留证存 IndexedDB；Service Worker 让应用壳离线可开；本地兜底用 MediaPipe（仅正式构建启用，演示构建不加载）。

## 仓库内容

| 路径 | 说明 |
| --- | --- |
| `index.html` | 应用壳，含 CSP、PWA 声明、带 hash 的资源引用 |
| `assets/` | JS / CSS，文件名带内容 hash |
| `mediapipe-wasm/` | MediaPipe 运行时，同源加载（CSP 才放行） |
| `sw.js` | Service Worker：静态资源缓存，接口不缓存 |
| `manifest.webmanifest` | 可安装到桌面 |
| `.github/workflows/pages.yml` | 发布流水线：只上传产物，不编译 |

仓库根就是站点根，没有 `dist/` 这一层。

## 怎么更新这个演示站

在源码仓库构建演示产物，然后把产物同步到这里提交：

```bash
# 1. 源码仓库：构建演示版（base 必须是 Pages 的项目子路径）
VITE_BASE=/vision-sentry-vender/ npm run build:mock

# 2. 删掉旧的 assets（文件名带 hash，不删会一直堆着），再拷新产物
rm -rf assets && cp -r dist-mock/* .

# 3. 提交推送，Action 自动发布
git add -A && git commit -m "deploy: 同步演示构建" && git push
```

Windows PowerShell 对应命令：

```powershell
$env:VITE_BASE = '/vision-sentry-vender/'
npm run build:mock
Remove-Item -Recurse -Force assets
Copy-Item -Path dist-mock\* -Destination . -Recurse -Force
```

仓库改名或换自定义域名后必须用对应的 `VITE_BASE` 重新构建，否则 CSS/JS 会 404。

Pages 的设置只需一次：Settings → Pages → Source 选 **GitHub Actions**。

## 许可

Apache License 2.0，见 `LICENSE`。
