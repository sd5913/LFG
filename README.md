# After Closing

A pixel-art stealth game with gesture controls. Sneak into the museum through the ventilation tunnels, evade the guard by posing like the statues, unlock the treasure chest with hand gestures, and make it to the getaway van.

**[Play After Closing online](https://sd5913.github.io/LFG/)** · Start a new game from the main menu to enter the ventilation tunnels.

A group project for SD5913 — Creative Programming for Designers and Artists.

![After Closing main menu](docs/screenshots/final-cover.png)

## Intended audience

The game is intended for casual players interested in stealth, puzzles and experimental interactions. Players combine keyboard navigation with physical pose imitation and hand gestures. The pixel-art environments, animations, music and sound effects support the atmosphere and communicate player actions, danger and progress.

## Game stages

| Stage | Gameplay | How to finish |
| --- | --- | --- |
| 01 · Ventilation Tunnels | Climb ladders, jump over steam gaps, open diversion valves, and dodge rats. | Reach the green `EXIT` to enter the gallery. |
| 02 · Gallery Disguise and Treasure Unlock | Evade the guard, mimic the statues, and unlock the chest with four hand gestures. | The street escape begins after the chest opens and the success message appears. |
| 03 · Street Escape | Clear street obstacles and play three rounds of rock–paper–scissors if the guard catches you. | Reach the getaway van. |

## 01 · Ventilation Tunnels

- Use **WASD** or the **arrow keys** to move through the tunnels and climb ladders.
- Press **Space** to jump across a gap while the steam is off. A missed jump registers when more than half of the grounded character is over the opening.
- Rats patrol the pipes and turn around at steam gaps rather than crossing them. Use **Space** to dodge them. A bite or missed jump adds 30 percentage points of alert and freezes you in place for two seconds. At 100%, you are caught.
- Press **E** near a diversion valve to open the gesture panel. Make a fist and rotate your wrist to open the valve, or hold **Enter** to simulate opening it.
- The camera connects before the game starts and is shared across stages.

- First-encounter contextual prompts explain movement, ladders, steam gaps, rats, valves and gesture interaction near the relevant obstacles. Movement sound effects play while crawling or climbing.

![Stage 1: Ventilation Tunnels gameplay](docs/screenshots/final-pipe.png)

*Ventilation Tunnels — pipe traversal, steam hazards and valve interactions.*

## 02 · Gallery Disguise and Treasure Unlock

Use the display cases as cover while the guard patrols the gallery. A blue outline appears when you are fully hidden behind a case. Press **Space** to start the pose challenge for that case.

Each display case has a statue reference image and a unique pose. MediaPipe tracks your pose locally in the browser using the shared camera session. The challenge shows your live skeleton, the target pose, and your progress. Matching the pose returns you to the same spot in the gallery and sends the guard back on patrol.

If the guard spots you, they give chase and the alert level rises. The game ends at 100% alert.

### Controls

- Use **WASD** or the **arrow keys** to move.
- If the camera disconnects during play, open **Settings** in the pause menu and select **Retry camera**.
- Press **Space** behind a blue-outlined case to start its pose challenge. Press **Space** again to leave the challenge and return to the gallery.
- Press **Space** near the treasure chest to start the four-step gesture challenge. The chest-opening animation plays after you complete it.
- Press **F2** to show or hide collision bounds.
- Press **R** to reset your position.

![Stage 2: Gallery gameplay](docs/screenshots/final-museum.png)

*Gallery — concealment, guard patrols and the route to the treasure.*

## 03 · Street Escape

- Press **A / D** or **← / →** to move, **Space** to jump, **Space** twice for a longer jump, and **Ctrl** to crouch.
- Hitting an obstacle raises the alert level. If the guard catches you, a game of rock–paper–scissors begins. You are arrested at 100% alert.
- Play rock–paper–scissors with the camera enabled or select gestures manually when the camera is off. Reach the getaway van to complete the escape.

![Stage 3: Street Escape gameplay](docs/screenshots/final-escape.png)

*Street Escape — the final obstacle course and pursuit.*

## Run locally

Use a desktop or laptop with a keyboard and webcam for the full experience. For local development, install [Node.js 24](https://nodejs.org/) (recommended) and pnpm 11.25.0 (the version pinned in `package.json`). See [pnpm installation](https://pnpm.io/installation) for supported installation methods.

From the repository root, run:

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL printed by Vite, usually `http://127.0.0.1:5173/`, to start at stage one. For debugging, append `?stage=museum` or `?stage=escape` to jump directly to stage two or three. When the game shows **Camera required**, select **Confirm**, then allow camera access in your browser. The game starts once the camera connects. If access is blocked, enable it in your browser site settings and select **Try again**. If no camera is detected, connect a webcam and retry.

The game starts in English. Use **Settings → Language** to switch between English and Simplified Chinese. The game keeps your choice across stages and remembers it the next time you open it.

### Common commands

```bash
pnpm test
pnpm build
pnpm preview
```

The repository also includes a Windows startup script. For additional setup guidance, see [中文运行与 GitHub 指南](HOW_TO_RUN_中文.md).

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\start.ps1
```

## Platforms and limitations

- This is a browser-based desktop/laptop game, designed for keyboard and webcam interaction. A current Chrome or Edge browser is recommended; mobile, touch-only play and other browser/device combinations are not guaranteed.
- Camera-based interactions require permission and a secure browser context (HTTPS or localhost). The MediaPipe recognition code processes camera frames locally in the browser.
- Recognition quality depends on lighting, camera framing, visibility of hands and body, and device performance. Initial model loading can take time.
- The valve panel offers a keyboard simulation, and street rock-paper-scissors has a manual input option. These are not a complete keyboard-only replacement for the camera-based gallery challenges.
- No API key or application secret is required for the documented local setup. Do not commit credentials or personal camera recordings.
- See the [development log](docs/DEVELOPMENT_LOG.md) and [open issues](https://github.com/sd5913/LFG/issues) for testing evidence and remaining verification work.

## Technical overview

| Technology | Role |
| --- | --- |
| React + Vite | Game UI, camera permissions, and pose challenge transitions |
| Phaser 3 | Gallery map, movement, collisions, occlusion, and the guard's field of view |
| MediaPipe Tasks Vision 0.10.14 / Pose and Hand Landmarker | Local body pose and hand gesture recognition |
| Audio manager | Menu and stage BGM, sound effects, cutscene audio and gameplay feedback |
| Nearest-neighbor scaling | Keeps pixel-art assets sharp |

### Key files

| Path | Role |
| --- | --- |
| `src/audio-manager.js` | Background music, sound effects and cutscene audio |
| `src/vision-tracking.js` | Recognition model and runtime loading |
| `src/main.jsx` | Stage transitions, camera startup, and gallery interactions |
| `Pipe_Room_demo_v1/` | Tunnel route, diversion valves, and the exit event |
| `src/game/Room1.js` | Gallery scene, guard AI, alert level, and cover detection |
| `src/game/config.js` | Map, display cases, characters, guard, and collision configuration |
| `src/pose-shadow-demo.jsx` | Poses for each display case, skeleton rendering, and pose matching |
| `src/treasure-unlock.jsx` | Gesture unlock, chest animation, and success message |
| `src/street-escape.jsx` | Street escape, obstacles, and guard pursuit |
| `src/styles.css` | HUD, pixel-art UI, and responsive layout |

## Assets and credits

See [CREDITS.md](CREDITS.md) for artwork, libraries, fonts, recognition models and AI assistance, and [ASSETS.md](ASSETS.md) for asset provenance. The integrated menu and three stage BGM tracks are included; see [AUDIO_CREDITS.md](AUDIO_CREDITS.md) and [AUDIO_INVENTORY.csv](AUDIO_INVENTORY.csv) for audio sources, selected versions, edits and licenses. Some third-party audio has non-commercial restrictions; public repository access does not remove these restrictions.

Pushing to `main` triggers a GitHub Pages deployment.

## Online playtest / 线上用户测试

**Tester A:** A player tried the game through the link we shared. They found the pixel-art style cohesive, the music memorable and the tutorials easy to follow. Opening the chest felt rewarding, and the street chase and rock–paper–scissors challenge came as a surprise. They particularly enjoyed using camera-based gestures to open valves and the chest while watching for guards and monitoring the alert level.

**Tester B:** Another player praised the visuals and smooth gameplay, but felt that the gameplay variety and feedback from some actions could be richer. This is a useful direction for future iteration.

**Tester C — Camera onboarding:** The feedback identified a progression blocker: players could initially decline camera access and enter the game, but could not complete required gesture interactions, such as opening a tunnel valve. The original flow did not provide a complete camera-free route through the game. In response, we made camera connection a prerequisite for starting gameplay. The game shows a **Confirm** button before the browser requests permission, and play begins only once a camera connects. If permission is blocked, the camera fails to start, or no device is found, the game explains what to check and offers **Try again**.

**试玩者 A：** 一位玩家通过我们分享的链接进行了线上试玩。他觉得像素美术统一、配乐让人印象深刻，教程也容易跟上。开箱带来了成就感，随后的街头追逐和猜拳出乎他的意料。他尤其喜欢一边留意保安和警戒值，一边用摄像头手势开阀和开箱的体验。

**试玩者 B：** 另一位玩家认为画面和流畅度都不错，但部分玩法和操作反馈略显单一，可以进一步丰富。

**试玩者 C — 摄像头引导：** 反馈指出，原先玩家可以在拒绝摄像头权限后进入游戏，但无法完成开阀等必需的手势交互，导致游戏无法顺利通关。原流程没有完整的无摄像头通关方案。根据这次反馈，我们将摄像头连接设为开始游戏的前置条件：玩家点击「确认」后，由浏览器请求权限，只有连接成功才能开始游戏。权限受阻、摄像头无法启动或未检测到设备时，界面会显示处理提示，并允许重试。

See [Final playtesting and validation](docs/DEVELOPMENT_LOG.md#final-playtesting-and-validation) for the feedback and recorded design response.

## Agile Development & Project Management

Our development process focuses on iterative development, playtesting, feedback and continuous improvement.

- [GitHub Project Board](https://github.com/orgs/sd5913/projects/36) — Task tracking, development timeline, categories and team contributions.
- [Weekly Development Log](docs/DEVELOPMENT_LOG.md) — Weekly goals, completed work, feedback, blockers and next steps.
- [Formative Review](https://github.com/sd5913/LFG/issues/1) — Feedback and priorities for further development.
- [Pull Requests](https://github.com/sd5913/LFG/pulls?q=is%3Apr) — Code integration and iteration records.

Historical development records were retrospectively reconstructed from Git commit history. The project board is now used to track ongoing development and final playtesting.
