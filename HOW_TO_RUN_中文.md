# LFG 音频整合演示版 — VS Code / GitHub 操作指南

**源项目**：你第二次上传的 `LFG-music (1).zip`（React + Phaser + Vite）。本版本保留了原三关玩法和视频，新增集中管理的 `src/audio-manager.js`、`public/audio/` 音频资源，并在实际交互事件中触发。

## ① 最快运行：在 VS Code 中

1. 解压 **LFG_Integrated_Audio_Demo.zip**。解压后进入 `LFG-Demo` 文件夹（应该能看到 `package.json`、`src`、`public`）。
2. 在 VS Code 中选择 **File → Open Folder**，打开 **LFG-Demo**，而不是 `src` 或外层 ZIP。
3. 打开 **Terminal → New Terminal**，输入：

```powershell
node --version
npm ci
npm run dev
```

4. 浏览器打开 **http://127.0.0.1:5173/**，点击 New Game 开始。Chrome 浏览器建议使用。第一次安装需要网络；**不能直接双击 `index.html`**。
5. 若 `npm ci` 报错，确认 Node.js 22.12+ / 24 LTS 已安装并能正常联网，再次执行；也可以改用仓库原有的 `pnpm install --frozen-lockfile` 和 `pnpm dev`。

### 方便给老师快速看第二、三关

- **http://127.0.0.1:5173/?stage=museum** — 直接第二关
- **http://127.0.0.1:5173/?stage=escape** — 直接第三关

这些 URL 是原项目已有的测试入口。请使用浏览器允许 **127.0.0.1** 的摄像头权限；部分姿势和手势功能需要通过互联网下载 MediaPipe 模型。RPS 摄像头不可用时，源码有手动出拳演示回退模式。

### 可选：本地生产构建

```powershell
npm run test
npm run build
npm run preview
```

构建后运行 `npm run preview`，浏览器打开 `http://127.0.0.1:4173/`。

## ② 把修改加入团队 GitHub（避免覆盖队友 main）

**最安全方案：开新分支，先不要直接推 main。** 你们的仓库此前为 `https://github.com/sd5913/LFG`，请核实地址与写权限。

```powershell
git clone https://github.com/sd5913/LFG.git
cd LFG
git switch -c audio-demo
```

接着把下载 ZIP 中 `LFG-Demo` **里面的所有文件和文件夹**复制到这个克隆下来的 `LFG` 文件夹（覆盖同名工程文件）。**不要删/替换 `LFG/.git`**；不要复制 `node_modules` 或 `dist`。

```powershell
git status
npm ci
npm run test
npm run dev
# 本地试玩确认没有问题之后：
git add .
git commit -m "Integrate LFG audio and gameplay sound triggers"
git push -u origin audio-demo
```

然后打开 GitHub，选择刚刚推送的 `audio-demo` 分支，创建 Pull Request（PR）给队友审核并合并到 `main`。仓库现有的 GitHub Pages Action 在 `main` 有新提交时才部署（前提是仓库 Pages 已启用，Actions 成功）。

如果你已经克隆仓库并且本地有未提交工作，**先保存或提交自己的改动**，再切分支；不要贸然覆盖代码或使用 `git push --force`。

## ③ 这次声音如何工作的？

- `src/audio-manager.js` 是全游戏共享声音表。除了原有第一关的 Jump、Rat Bite、Steam Hit 及打字音合成提示，其余选定 SFX 都在 `public/audio/`。
- BGM 只由主游戏页面控制（Main Menu / Pipe / Museum / Street），子 iframe 负责本关交互 SFX。
- Menu Hover 仅在鼠标进入新按钮/焦点改变时播放；Settings Slider 以约 10% 的刻度反馈一声 Click；Music/SFX 音量设置全局生效。
- 第一、二关移动 SFX 在 **静止→实际移动** 时才播放一次；持续移动不反复触发。
- Pose Scan 用已选择的正放+倒放 A 版本，按扫描状态循环；匹配、成功各短响一次。
- Treasure Unlock 是 1.5x 的真实锁扣 v4.3 + 原样 8-bit Victory Fanfare。音效与动画分开触发。
- RPS 倒计时 3/2/1 的 Tick、Reveal v2、Win/Lose/Tie 短音继续保留第三关 Chasing BGM，音量略低。
- 结局视频开始时播放已选定的 **Getaway Van v2 同步 7 秒** 音轨；不要再重复添加车门/引擎独立音。
- 关卡最终完成提示复用 **Level Complete A v5**，避免每关做一个新版本。

## ④ 三关最终 BGM 已全部替换（2026-12-03 更新）

已收到你选定的三首 MP3，并直接替换游戏原有临时音乐：

- `public/audio/bgm/pipe.mp3` → `LFG_Pipe_Room_V10_Melodic_Sneak_PREVIEW(1).mp3`（**v10**，约 37.30 秒）
- `public/audio/bgm/museum.mp3` → `LFG_Gallery_V3_Shadow_Patrol_PREVIEW(1).mp3`（**v3**，约 43.45 秒）
- `public/audio/bgm/street.mp3` → `LFG_StreetEscape_CD_V2_2_PREVIEW(1).mp3`（**v2.2**，约 40.14 秒）

三首文件直接使用你上传的原始 MP3 内容，没有改变音色、旋律或播放速度。代码播放路径保持不变，无需再次改代码。**注意：这三份文件的名称带 PREVIEW，可能含结尾空白/淡出而在循环时有小停顿，正式演示前请听一遍循环衔接。**

**唯一仍不是确认定稿的旧声音：** `public/audio/pipe/steam_FALLBACK.wav`，仍是临时蒸汽版本，不是之前选定的 Long–Short–Long–Short v3。若找到原文件，用同名覆盖即可。

## ⑤ 现有工程的外部依赖与测试限制

**此环境已通过**：源项目主逻辑测试 38 项 + Pipe Room 测试 28 项；`.js` 语法检查与 JSX 语法解析检查。**由于本环境无法连接 npm registry（DNS 无法解析），未能执行 `npm ci` / `npm run build`，也未能在带摄像头的真实浏览器完整试玩。** 因此这是已集成且通过静态/逻辑检查的演示工程，但不是我已经亲自验证过全部 UI 和媒体权限的可运行证明。务必在 VS Code 本地 `npm ci` 并按上面的演示路径试听一遍。

相关文件：`AUDIO_INVENTORY.csv`、`AUDIO_CREDITS.md`、`public/audio/AUDIO_SOURCE_MANIFEST.json`。

### 一键启动（Windows）

如果不想输命令，打开 `LFG-Demo` 文件夹，双击 **`START_AUDIO_DEMO_WINDOWS.bat`**。它会检查 Node.js、在必要时执行 `npm ci` 并启动 Vite。**第一次运行必须联网**，终端窗口需保持打开。
