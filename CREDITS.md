# Credits — After Closing

- **Team-supplied artwork:** background, four directional thief PNGs and transparent sculpture/display-case artwork supplied in `assignment4/sucai`. Original names, actual direction mapping, dimensions and unchanged-file hashes are recorded in [ASSETS.md](ASSETS.md) and [asset-manifest.json](public/assets/asset-manifest.json). Art direction and reference composition were supplied by the team. The original movement prototype documentation is retained in the linked asset records.
- **Phaser 3.90.0**, Phaser Studio / Photon Storm and contributors, MIT. [Official tagged source](https://github.com/phaserjs/phaser/tree/v3.90.0). Used for the Canvas scene, scaling, asset loading and Arcade collision system.
- **React and React DOM 19.3.1**, Meta and contributors, MIT. [Official repository](https://github.com/facebook/react). Used for the surrounding UI, HUD labels and lifecycle.
- **Vite 8.3.7**, Vite contributors, MIT. [Official repository](https://github.com/vitejs/vite). Used for local development and production bundling.
- **ChatGPT / Codex:** assisted with reading the design briefs, source/alpha inspection, project setup, runtime sprite alignment, movement and collision implementation, UI, documentation and test execution. The team defined the game concept, supplied assets, reviewed generated code and iterated on the implementation. AI assistance also supported subsequent gameplay prototyping, integration, debugging and development documentation. Generative AI tools are not required during gameplay; MediaPipe is used for runtime pose and hand tracking.
- **Built-in image_gen:** assisted with extracting the eight plants into a transparent alpha guide from the supplied background. Original room colour pixels are used for the actual foreground; the user requested pot-only collision and decorative foliage occlusion. See [the extraction prompt and record](docs/plant-foreground.md). No image-generation call occurs during play.
- **Team-supplied highlight:** `sculpture2.png` is used as an unchanged, independent blue image under the exhibit; `sculpture3.png` was supplied as the target composite reference. Codex implemented source-coordinate alignment and visibility switching without generating or flattening these images.



## Additional libraries and models

- **MediaPipe Tasks Vision 0.10.14**, Google and contributors, Apache License 2.0 (library). [Source and license](https://github.com/google-ai-edge/mediapipe/blob/master/LICENSE). Used for browser-based pose and hand tracking.
- **MediaPipe Pose Landmarker Lite and Hand Landmarker**, Google. See the official [pose model documentation](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker) and [hand model documentation](https://developers.google.com/edge/mediapipe/solutions/vision/hand_landmarker). The bundled float16 v1 models are `src/vision-models/pose-lite.task` and `src/vision-models/hand.task`. Preserve applicable upstream model license notices; verify the exact bundled model redistribution terms separately from the library license.

## Fonts

- **Pixelify Sans**, The Pixelify Sans Project Authors (2021), SIL Open Font License 1.1. [Source](https://github.com/eifetx/Pixelify-Sans) · [Bundled license](public/fonts/PixelifySans-OFL.txt).
- **Fusion Pixel Font**, TakWolf (2022), SIL Open Font License 1.1. [Source](https://github.com/TakWolf/fusion-pixel-font) · [Bundled license](public/fonts/Fusion-Pixel-OFL.txt) · [Additional upstream notices](public/fonts/Fusion-Pixel-LICENSES/).

## Music and sound effects

The menu and three gameplay BGM tracks and additional game audio were produced, selected or edited for this coursework. See [AUDIO_CREDITS.md](AUDIO_CREDITS.md) for third-party audio attribution, licenses, modifications and AI-assisted audio workflow, and [AUDIO_INVENTORY.csv](AUDIO_INVENTORY.csv) for the asset/version inventory. Individual audio licenses remain applicable, including the non-commercial restriction on the RPS reveal source.

## AI-assisted development and content

ChatGPT / Codex assisted with code, debugging, tests and documentation. Image-generation assistance was used in visual asset preparation, including the documented plant extraction workflow. AI assistance was also used in the iterative music and sound-effect design workflow, with team selection, editing and integration of the resulting audio. Third-party audio provenance is documented separately in the audio credits. The team should retain and update any additional tool-specific asset provenance and license records for material it contributed.

Automated tests and implementation records are not substitutes for real user playtesting. See [Weekly Development Log](docs/DEVELOPMENT_LOG.md) for the development and testing record.
