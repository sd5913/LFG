# After Closing (LFG) — Weekly Development Log

**SD5913 — Creative Programming for Designers and Artists**

**Coverage:** 1 November–4 December 2026 (Hong Kong time in the exported author dates).

> Retrospective record prepared on 4 December 2026 from the available Git history and branch export, plus the developer's documented Dec 4 playtesting account. Weekly goals and earlier next steps are reconstructed from the work recorded, not claimed to be contemporaneous plans or formal Scrum sprints. Commit titles and file changes establish recorded implementation, not necessarily successful integration, testing or release. Feedback and blockers not evidenced are explicitly distinguished. The weekly tutor-delivery notes were added on 5 December from one team member’s recollection and are clearly distinguished from contemporaneous Git evidence. Team review is required before submission.

**Project board:** [After Closing_LFG – Agile Development & Project Tracking](https://github.com/orgs/sd5913/projects/36)

## Development overview

88 unique commits are recorded across the accessible refs, including merges, with 21 remote branch names (excluding the symbolic origin/HEAD). The five reporting windows are calendar-based; the first includes the Nov 1 kickoff and the last is partial. Author aliases were confirmed by a team member on 4 December: Zhou Ailin (aaaalineR), Zhang Yinuo (Yinuo ZHANG / Zhang Yinuo / YinuoZHANG0210), Cheng Xiran (chengxiran), and Sun Yuxuan (Sunlmon). Git authorship records participation, not exclusive responsibility. Counts are not a measure of contribution or assessment.

| Reporting period | Recorded commits | Focus |
| --- | ---: | --- |
| Nov 1–8, 2026 | 19 | Concept and core mechanic prototyping |
| Nov 9–15, 2026 | 10 | Stealth gameplay and pose integration |
| Nov 16–22, 2026 | 27 | Multi-stage gameplay development |
| Nov 23–29, 2026 | 14 | Game integration and deployment |
| Nov 30–Dec 4, 2026 | 18 | Audio, UX and final refinement |

## Week 1 — Concept and core mechanic prototyping
*Nov 1–8, 2026*

**Weekly goals (reconstructed)**

Establish the game concept and explore camera-driven interaction, security detection and initial visual design.

**Completed work (recorded implementation)**

- Yinuo ZHANG / YinuoZHANG0210: created the repository and developed the MediaPipe pose-shadow prototype, timed pose challenges and adaptable seated pose targets.
- Sunlmon: documented the initial game concept.
- Zhou Ailin / aaaalineR: implemented CCTV and guard flashlight scanning prototypes, reorganised files, debugged the flashlight demo and added tests and documentation.
- Cheng Xiran: developed UI wireframes, museum assets, character sprites and pose-scan interface assets.

**Feedback / observed iteration**

Commit history shows repeated changes to statue poses, reachable targets, matching tolerance and hold time. These are recorded design adjustments, not attributed user feedback.

**Blockers / technical concerns**

Pose reachability and matching sensitivity were addressed through adjustments; flashlight demo debugging is explicitly recorded. Exact symptoms and any remaining blockers were not documented in the export.

**Next steps**

Integrate movement, exhibit disguise, pose scanning and guard feedback (reconstructed from the following week's work).

**Evidence:** [`e604e4a1`](https://github.com/sd5913/LFG/commit/e604e4a18d62f2b6e1c7ca70c1db662b19e15c71), [`10f10c11`](https://github.com/sd5913/LFG/commit/10f10c11d1c376951752edeed1b3abe93b76157a), [`ccc82f82`](https://github.com/sd5913/LFG/commit/ccc82f82662cee5c0790ab1d28c5b52aa7924d6e), [`e66fdca1`](https://github.com/sd5913/LFG/commit/e66fdca1eb5c92f97cf8ae0cb775f8b3fb40b6fe), [`185f16c6`](https://github.com/sd5913/LFG/commit/185f16c6e83ba765ab08a220d1813b28ec2d0091), [`ab2288fa`](https://github.com/sd5913/LFG/commit/ab2288fac391998b104b19a1f8ca1c5117ccb059), [`694bd8ac`](https://github.com/sd5913/LFG/commit/694bd8ac4f44c49db28eebd0b60df8066d830495), [`36ea6ca8`](https://github.com/sd5913/LFG/commit/36ea6ca8072734fac8dd1a1efcd08560d96a5b47)

## Week 2 — Stealth gameplay and pose integration
*Nov 9–15, 2026*

**Weekly goals (reconstructed)**

Develop a playable museum movement prototype and connect pose-based disguise with guard detection and UI.

**Completed work (recorded implementation)**

- Sunlmon: implemented Room 1 movement, collisions, plant and scenery occlusion, guard alert logic and shared HUD.
- YinuoZHANG0210: refreshed the pose-scan UI, added exhibit disguise states and integrated pose scanning and exhibit references.
- Cheng Xiran: designed the four-statue scene, route plan and pose assets, then removed top and bottom doors.

**Feedback / observed iteration**

Scene layout and occlusion were revised; the four-statue scene and pose scanner were adjusted. The 15 November [formative review (#1)](https://github.com/sd5913/LFG/issues/1) recognised the connection between concealment and statue imitation, movement and layered occlusion, and camera-to-pose handoff. It requested clearer README documentation, checks of the state contract and asynchronous camera cleanup, and consistent stage progression and integrated playtesting. This was static source review, not a live playtest. See the follow-up matrix below.

**Blockers / technical concerns**

Movement collision, foreground layering and integration were technical concerns addressed by implementation and test files. The formative review identified inconsistent documentation and a route indicator mismatch, and flagged potential state-restoration and camera cleanup risks for testing; these risks were not confirmed runtime failures.

**Next steps**

Expand the experience into multiple stages and prototype treasure unlocking and escape mechanics (reconstructed). The contemporaneous review also requested integrated stealth/pose testing and a record of tested commit, device, browser, observations and next change/owner.

**Evidence:** [`b32ca846`](https://github.com/sd5913/LFG/commit/b32ca846f391f45366573e4e61fc54d604e341e4), [`aa13450e`](https://github.com/sd5913/LFG/commit/aa13450e33105aea394dcb5e1585915b14774c41), [`e66b1bdd`](https://github.com/sd5913/LFG/commit/e66b1bdd9104fef4da8936f394560bdb5fbff5ef), [`9b3778b4`](https://github.com/sd5913/LFG/commit/9b3778b472a0d2e0af2f0014436d704b52895bdb), [`30b92332`](https://github.com/sd5913/LFG/commit/30b92332ed33de6bd8aa6749e392fd8f804dec8f), [`7e24a0e7`](https://github.com/sd5913/LFG/commit/7e24a0e7d42c8f38c861f90e7bc2c9bec4baf081), [`88a735eb`](https://github.com/sd5913/LFG/commit/88a735eb5646a27297510cba295dc9753c57c001), [`06a92828`](https://github.com/sd5913/LFG/commit/06a92828ebd1524f4412f325bf6f40dcc4d3a798)

## Week 3 — Multi-stage gameplay development
*Nov 16–22, 2026*

**Weekly goals (reconstructed)**

Build the ventilation tunnel, treasure unlock and street escape stages, with supporting gesture interactions and visual feedback.

**Completed work (recorded implementation)**

- Zhou Ailin / aaaalineR: developed two treasure hand-unlock prototypes, reorganised and revised their interfaces, built Pipe Room v1, repaired routes/ladder visuals and added rats and animation updates.
- Cheng Xiran: integrated the three-gesture UI, enlarged the camera view, refined the chest-opening animation and created the three-round rock-paper-scissors demo and UI.
- YinuoZHANG0210: documented the three-stage plan, integrated chest gestures and treasure unlocking into the museum, relaxed hand recognition and implemented and tuned randomised street escape.
- Sunlmon: revised rock-paper-scissors visuals and round feedback.

**Feedback / observed iteration**

Recorded iterations include a larger camera view, relaxed hand recognition, chest animation timing, Pipe Room UI fixes, and street jump/chase/road alignment adjustments.

**Blockers / technical concerns**

Recognition sensitivity and Pipe Room UI bugs are explicitly reflected in commit titles. The exact user comments and any unresolved blockers require team confirmation.

**Next steps**

Connect all three stages, complete chase recovery, unify controls and prepare deployment (reconstructed).

**Evidence:** [`51c08697`](https://github.com/sd5913/LFG/commit/51c086978c828246c51521bc560ac95f4e505079), [`17d10055`](https://github.com/sd5913/LFG/commit/17d10055acafdb7e26d932c7eb056a2c12384f06), [`9672478d`](https://github.com/sd5913/LFG/commit/9672478d7d5de57be263643a992edd57dae2f456), [`61f83e4b`](https://github.com/sd5913/LFG/commit/61f83e4b3bf6a003c51e6447794dc3d0de25a0e8), [`50618d96`](https://github.com/sd5913/LFG/commit/50618d96ecdfaec8f37d0ce6b308886adeb699af), [`fb78cf39`](https://github.com/sd5913/LFG/commit/fb78cf39142f23fd96b93e898ad9057e690fd9ab), [`9d326976`](https://github.com/sd5913/LFG/commit/9d326976d648c2a62611d3d25dc6d68fc70dbd2d), [`46e214ce`](https://github.com/sd5913/LFG/commit/46e214ce902e054ceb722d962467f65639792019), [`d6058235`](https://github.com/sd5913/LFG/commit/d6058235ba466ee9461c8476a384dabcba0ebe7b), [`1ecabe9d`](https://github.com/sd5913/LFG/commit/1ecabe9df959f2d6c05f557665e444c09482c1cc), [`28b7f4c4`](https://github.com/sd5913/LFG/commit/28b7f4c494408a66d6dd7e43e4016a957b63110a), [`a115e58a`](https://github.com/sd5913/LFG/commit/a115e58a0c2c7e27e436592c61e6f2baa433f5f1), [`e933c9ce`](https://github.com/sd5913/LFG/commit/e933c9cebe696461c0299aaff92e01c3bd63c469), [`bb0db998`](https://github.com/sd5913/LFG/commit/bb0db9982f7adfd5aa404bc9a6b66240b713100e), [`d8e9c342`](https://github.com/sd5913/LFG/commit/d8e9c34223637bab32885a2c827d68f65cc13a04)

## Week 4 — Game integration and deployment
*Nov 23–29, 2026*

**Weekly goals (reconstructed)**

Connect the three stages, complete recovery flow, standardise interaction and prepare the game for web delivery.

**Completed work (recorded implementation)**

- YinuoZHANG0210: adjusted chase start timing, linked rock-paper-scissors to guard capture, completed chase recovery, merged Pipe Room and connected three stages, added bilingual UI, unified controls and configured GitHub Pages.
- Cheng Xiran: integrated museum exit/getaway cutscenes and added a game start-screen preview.
- Sunlmon: refined gameplay/UI including gallery guards, navigation and unlock interactions, with corresponding test files.

**Feedback / observed iteration**

Chase timing, ventilation progression, shared controls and gallery entrance animation were revised during integration. No independent playtest results are included in the Git export.

**Blockers / technical concerns**

Cross-stage integration, shared controls, asset paths and web deployment were engineering concerns addressed in commits. The export does not establish a deployment run result.

**Next steps**

Polish the entry/exit flow, add audio, improve recognition and conduct final gameplay refinement (reconstructed).

**Evidence:** [`6f449ec5`](https://github.com/sd5913/LFG/commit/6f449ec572b9b28552e8ab42478f55ad9753542e), [`f22ce2e9`](https://github.com/sd5913/LFG/commit/f22ce2e9e00e699d2d53b1f890686e1f5c42083f), [`7534c034`](https://github.com/sd5913/LFG/commit/7534c034e7ee1d5d195ec5978b45136d9c085189), [`bfa34d0f`](https://github.com/sd5913/LFG/commit/bfa34d0fe4bee32d21d611f981bc3a30b405709f), [`39e620c6`](https://github.com/sd5913/LFG/commit/39e620c684d54beb26610cd6ff11fbfe9d115ed1), [`e0cf8a47`](https://github.com/sd5913/LFG/commit/e0cf8a4723887b32f0bb97f9fc74749acf985a34), [`ed70927f`](https://github.com/sd5913/LFG/commit/ed70927fe159e6c7467fb01b7b8817e6446a5c45), [`f8fcc07e`](https://github.com/sd5913/LFG/commit/f8fcc07ee172d1bb2fec658501b53a62cc0dea06), [`5d326959`](https://github.com/sd5913/LFG/commit/5d3269597276c5b69778bfee0ca0dccc859c1129), [`65703252`](https://github.com/sd5913/LFG/commit/65703252c1e1e8e538e72c7b4a61dadb944fe45e)

## Week 5 — Audio, UX and final refinement
*Nov 30–Dec 4, 2026*

**Weekly goals (reconstructed)**

Improve the end-to-end experience, including menu, narrative, sound, instructions, recognition and Pipe Room gameplay.

**Completed work (recorded implementation)**

- Sunlmon: implemented the bilingual main menu and opening story, polished game flow and added stage instructions and unified game-over screens.
- YinuoZHANG0210: updated ventilation valve gesture UI, refined return-to-menu flow and typing audio, optimised images/recognition startup and tuned street chase controls and obstacle hints.
- Zhou Ailin / aaaalineR: added BGM and SFX for menus, cutscenes and all three stages, integrated the audio manager, and refined ladder facing, continuous movement sounds, rat patrol and contextual tutorials (PR #3).
- Cheng Xiran: improved pose visibility, gesture tolerance and unlock icons; PR #2 was merged on Dec 4.

**Feedback / observed iteration**

Dec 4 local playtesting (confirmed in the developer's discussion) identified incorrect ladder-exit facing, one-shot climbing/crawling sounds, rats crossing steam gaps and tutorial positioning. Subsequent commits record the fixes. Recognition visibility and tolerance were also revised in the repository.

**Blockers / technical concerns**

The first Pipe Room update placed JavaScript and tests in the root folders instead of the level folders; the error was identified during local testing and corrected in subsequent commits. Full cross-level regression and deployment verification are not established by this export.

**Next steps**

Proposed remaining work: check the integrated main branch end to end, verify camera permissions, audio and gameplay across all stages, review documentation and confirm instructor access.

**Evidence:** [`d87f10b6`](https://github.com/sd5913/LFG/commit/d87f10b62b75cd07827f408d5b3f74cc794597fc), [`e667dad4`](https://github.com/sd5913/LFG/commit/e667dad4c04b34d2fb285f77196c547fcd635acc), [`2ab8bf07`](https://github.com/sd5913/LFG/commit/2ab8bf07a3d91be1d2eab2a3d7fd013a8e5e90c5), [`a9b910bb`](https://github.com/sd5913/LFG/commit/a9b910bb1555acfd544f4ad694dcac5eda03e0a9), [`ac5b8c7d`](https://github.com/sd5913/LFG/commit/ac5b8c7d2f937710109bef5e72c926c50909f81b), [`08f49800`](https://github.com/sd5913/LFG/commit/08f498008486866a326ac49b6dfc623e5f659f95), [`68d2db6c`](https://github.com/sd5913/LFG/commit/68d2db6c8c8b7bed1ea1f540f9ffd4ffca8101d4), [`b3587cb3`](https://github.com/sd5913/LFG/commit/b3587cb30763d0cf148ee39add23feabd7073073), [`90e361dd`](https://github.com/sd5913/LFG/commit/90e361ddf3205c1a30f83c410ad57280dfa2763b), [`c96096e6`](https://github.com/sd5913/LFG/commit/c96096e63a9bd694fc1b6802fd80faec0b6c2084), [`7068d43e`](https://github.com/sd5913/LFG/commit/7068d43ea1f3790ae23ad1d88bdf64caf09c1bc1), [`03010b72`](https://github.com/sd5913/LFG/commit/03010b728a20610ca681faf6f3fa8386f8d54931), [`ba6989fa`](https://github.com/sd5913/LFG/commit/ba6989fa390d3a5a23bf05e40d9b2ff1a0d16b48), [`bf8fbed2`](https://github.com/sd5913/LFG/commit/bf8fbed258348f5ef7b92d111de6aa959072556c), [`cab6d8a3`](https://github.com/sd5913/LFG/commit/cab6d8a30629b09f8aba8f0b885c1d4777674e7b)

## Weekly tutor deliveries and feedback

The following notes were added on 5 December 2026 from one team member's recollection of the scheduled tutor sessions with Gio, cross-referenced against the available Git history. The feedback is paraphrased, not a verbatim transcript. The class-week dates follow the assignment schedule. Where the demonstrated build, specific feedback, blocker or decision was not retained, this is stated explicitly. The follow-up owners below are reconstructed from recorded contributions or proposed for verification; they are not claimed to have been formally assigned during the meetings.

### 5 November 2026 — First working interaction

- **Demonstrated increment:** Thief concealment, pose/gesture-based evasion of scanning, and guard scanning mechanics.
- **Tutor feedback:** Gio was positive about the initial direction and encouraged the team to continue. No more specific feedback is recalled.
- **Main blocker / question:** No tutor-session blocker was retained. The next technical challenge was integrating the separate interaction prototypes into playable museum gameplay.
- **Next goal and follow-up owners:** Connect movement and guard detection with pose-based concealment (Sun Yuxuan and Zhang Yinuo); support the security prototypes (Zhou Ailin) and visual/interface assets (Cheng Xiran). These are reconstructed from the subsequent work, not confirmed meeting assignments.
- **Recorded response:** The movement MVP, exhibit disguise and pose scanning were developed alongside the guard alert system and HUD.
- **Evidence:** [Pose prototype](https://github.com/sd5913/LFG/commit/10f10c11d1c376951752edeed1b3abe93b76157a), [CCTV prototype](https://github.com/sd5913/LFG/commit/185f16c6e83ba765ab08a220d1813b28ec2d0091), [Guard flashlight prototype](https://github.com/sd5913/LFG/commit/ab2288fac391998b104b19a1f8ca1c5117ccb059), [Movement MVP](https://github.com/sd5913/LFG/commit/9b3778b472a0d2e0af2f0014436d704b52895bdb), [Pose integration](https://github.com/sd5913/LFG/commit/88a735eb5646a27297510cba295dc9753c57c001), [Guard alert and HUD](https://github.com/sd5913/LFG/commit/06a92828ebd1524f4412f325bf6f40dcc4d3a798).

### 12 November 2026 — Integrated core experience

- **Development increment available around the review:** Museum movement, exhibit concealment, pose scanning and guard feedback were recorded by this date. The exact demonstrated build was not retained.
- **Tutor feedback:** Gio responded positively and suggested adding more variety between stages and considering a dedicated hiding-focused level or mechanic.
- **Main blocker / question:** How to create meaningful differences between stages without losing the overall stealth/heist concept.
- **Next goal and follow-up owners:** Develop distinct stage mechanics: ventilation traversal and hazards (Zhou Ailin), gallery pose and gesture interactions (Zhang Yinuo, Cheng Xiran and Zhou Ailin), and street escape (Zhang Yinuo, with Cheng Xiran and Sun Yuxuan contributing to the rock-paper-scissors prototype). Ownership is reconstructed from the recorded implementation.
- **Recorded response:** The project evolved into a three-stage game: ventilation traversal, gallery concealment and treasure unlocking, and street escape. This is consistent with the tutor's suggestion for greater gameplay variety. The separate written [formative review of 15 November](https://github.com/sd5913/LFG/issues/1) is documented in the follow-up matrix below.
- **Evidence:** [Three-stage plan](https://github.com/sd5913/LFG/commit/50618d96ecdfaec8f37d0ce6b308886adeb699af), [Pipe Room prototype](https://github.com/sd5913/LFG/commit/61f83e4b3bf6a003c51e6447794dc3d0de25a0e8), [Treasure unlock integration](https://github.com/sd5913/LFG/commit/d6058235ba466ee9461c8476a384dabcba0ebe7b), [Street escape prototype](https://github.com/sd5913/LFG/commit/1ecabe9df959f2d6c05f557665e444c09482c1cc), [RPS prototype](https://github.com/sd5913/LFG/commit/a115e58a0c2c7e27e436592c61e6f2baa433f5f1).

### 19 November 2026 — Playtest and feedback

- **Development increment available around the review:** Pipe Room and hand-unlock prototypes, with further gallery and escape development recorded during the week. The exact build demonstrated and any external playtest results were not retained in this recollection.
- **Tutor feedback:** Gio indicated that the overall progress was satisfactory and asked whether the game needed sign-in through an external account.
- **Main blocker / question:** Whether account authentication would add meaningful value to the experience or introduce unnecessary scope and implementation complexity.
- **Next goal and follow-up owners:** Continue integrating the three stages and preparing a browser-based delivery candidate (Zhang Yinuo, with contributions from the other team members). The decision on external sign-in was not retained; it was a discussion point, not a confirmed tutor requirement. The team should confirm its scope decision.
- **Recorded response:** Subsequent work focused on chase recovery, stage integration, bilingual UI and web deployment. The available records do not establish that external sign-in was implemented or formally rejected.
- **Evidence:** [Hand-unlock UI](https://github.com/sd5913/LFG/commit/17d10055acafdb7e26d932c7eb056a2c12384f06), [Pipe Room refinement](https://github.com/sd5913/LFG/commit/fb78cf39142f23fd96b93e898ad9057e690fd9ab), [Chase and recovery flow](https://github.com/sd5913/LFG/commit/7534c034e7ee1d5d195ec5978b45136d9c085189), [Three-stage integration](https://github.com/sd5913/LFG/commit/bfa34d0fe4bee32d21d611f981bc3a30b405709f).

### 26 November 2026 — Delivery candidate

- **Development increment available around the review:** Three-stage integration, bilingual UI and GitHub Pages deployment configuration were recorded on 26 November. The exact tutor-demonstrated build was not retained.
- **Tutor feedback:** No specific feedback is recalled for this meeting.
- **Main blocker / question:** No tutor-session blocker was retained. Cross-stage consistency and deployment readiness remained relevant engineering concerns.
- **Next goal and follow-up owners:** Polish the integrated game and prepare final audio and interface improvements: integration and deployment (Zhang Yinuo), UI and game flow (Sun Yuxuan), visual assets and cutscenes (Cheng Xiran), and BGM/SFX (Zhou Ailin). These follow-ups are reconstructed from subsequent contributions.
- **Recorded response:** The team continued with the main menu, cutscenes, audio integration, stage instructions and recognition refinements.
- **Evidence:** [Three-stage integration](https://github.com/sd5913/LFG/commit/bfa34d0fe4bee32d21d611f981bc3a30b405709f), [Bilingual UI](https://github.com/sd5913/LFG/commit/39e620c684d54beb26610cd6ff11fbfe9d115ed1), [Pages deployment](https://github.com/sd5913/LFG/commit/e0cf8a4723887b32f0bb97f9fc74749acf985a34), [Cutscenes](https://github.com/sd5913/LFG/commit/5d3269597276c5b69778bfee0ca0dccc859c1129), [Main menu](https://github.com/sd5913/LFG/commit/d87f10b62b75cd07827f408d5b3f74cc794597fc), [Audio integration](https://github.com/sd5913/LFG/commit/ac5b8c7d2f937710109bef5e72c926c50909f81b).

### 3 December 2026 — Final tutor delivery review

- **Development increment available around the review:** An integrated three-stage game undergoing audio, UI, interaction and gameplay refinement. The exact demonstrated commit was not retained.
- **Tutor feedback:** (1) Standardise movement controls across all three stages using WASD and/or arrow keys. (2) Show a contextual tutorial when the player encounters each obstacle type for the first time. (3) Extend the temporary invulnerability period after rock-paper-scissors in Stage 3, so that the guard cannot immediately catch the player again and repeatedly trigger the same encounter.
- **Main blocker / question:** Inconsistent controls and insufficient onboarding could interrupt the experience; repeated guard encounters could prevent the player from making progress after the rock-paper-scissors interaction.
- **Next goal and follow-up owners:** Check cross-stage controls and Stage 3 recovery behaviour (Zhang Yinuo); refine Pipe Room first-encounter tutorials (Zhou Ailin); support stage instructions and UI feedback (Sun Yuxuan). These are contribution-based follow-up owners, to be confirmed by the team.
- **Recorded response:** Earlier control unification work was available for further checking. Stage instructions and street obstacle hints were revised on 3 December. On 4 December, the Pipe Room tutorial system was implemented and refined to position prompts near obstacles without unnecessarily obscuring gameplay (PR #3). The final supplied source (`src/street-chase.js`) defines a six-second guard stun after a resolved RPS encounter when the player has remaining health, with a three-second resume countdown before the pursuit clock restarts. This provides a head start; whether repeated encounters are prevented in real play remains to be verified. Tutorial coverage across all three stages also needs checking.
- **Evidence:** [Control unification](https://github.com/sd5913/LFG/commit/ed70927fe159e6c7467fb01b7b8817e6446a5c45), [Street chase and obstacle hints](https://github.com/sd5913/LFG/commit/68d2db6c8c8b7bed1ea1f540f9ffd4ffca8101d4), [Stage instructions](https://github.com/sd5913/LFG/commit/b3587cb30763d0cf148ee39add23feabd7073073), [Pipe Room contextual tutorials and refinement (PR #3)](https://github.com/sd5913/LFG/pull/3), [Final cross-level playtesting (#4)](https://github.com/sd5913/LFG/issues/4).

## Existing pull requests

- [PR #2 — Stage 2 pose and gesture refinement](https://github.com/sd5913/LFG/pull/2) — merged 4 December.

- [PR #3 — Pipe Room refinement](https://github.com/sd5913/LFG/pull/3) — merged 4 December.

## Formative review follow-up — 15 November 2026

Source: [Issue #1](https://github.com/sd5913/LFG/issues/1). The review inspected source code and existing team-reported reports; it did not rerun tests or verify real-camera gameplay. The following is a retrospective comparison, not a claim that the review has been fully resolved.

| Review priority | Subsequent recorded development | Remaining verification |
| --- | --- | --- |
| Align README with the playable entry and distinguish integrated features from plans. | [Three-stage plan](https://github.com/sd5913/LFG/commit/50618d96ecdfaec8f37d0ce6b308886adeb699af), [Pages link](https://github.com/sd5913/LFG/commit/ef70ae5c7942f2b4590aa6f8fe89c852e00ede41), [English README](https://github.com/sd5913/LFG/commit/952d2eac7a28af97e02d5034702fa51169cbb985). | Check the current README against the final playable build. |
| Verify movement input, return state, success versus cancellation, and cleanup during asynchronous model loading. | [Three-stage integration](https://github.com/sd5913/LFG/commit/bfa34d0fe4bee32d21d611f981bc3a30b405709f) and [recognition startup optimisation](https://github.com/sd5913/LFG/commit/7068d43ea1f3790ae23ad1d88bdf64caf09c1bc1) are relevant changes, but not proof that every state-contract requirement is satisfied. | Test focus loss, scan success/cancellation/timeout, state restoration, and leaving during camera/model startup. |
| Make route and stage progression consistent; test pursuit, concealment and scanning as a single loop. | [Chase recovery](https://github.com/sd5913/LFG/commit/7534c034e7ee1d5d195ec5978b45136d9c085189), [three-stage integration](https://github.com/sd5913/LFG/commit/bfa34d0fe4bee32d21d611f981bc3a30b405709f), [gameplay/UI refinement](https://github.com/sd5913/LFG/commit/65703252c1e1e8e538e72c7b4a61dadb944fe45e). | Verify stage indicator and the complete stealth/pose loop in the integrated build. |
| Improve discoverability, pose framing and clarity of feedback. | [PR #2](https://github.com/sd5913/LFG/pull/2) records visibility and recognition-tolerance improvements; its description reports 70 passing tests and a successful build, but explicitly excludes live-camera verification. [Stage instructions](https://github.com/sd5913/LFG/commit/b3587cb30763d0cf148ee39add23feabd7073073) and [PR #3](https://github.com/sd5913/LFG/pull/3) record additional onboarding changes. | Observe an uncoached playthrough; test camera denial and success/timeout feedback on a real device. |

## Final-stage task tracking — snapshot on 4 December 2026

The team created a GitHub Project and imported retrospective development cards with commit references. New work is tracked through actual repository issues. At the time of this update, the following items were visible on the board:

- [#1 Formative review](https://github.com/sd5913/LFG/issues/1) — Todo; keep open pending verification.
- [#4 Final cross-level playtesting](https://github.com/sd5913/LFG/issues/4) — Todo.
- [#5 Final camera and gesture recognition testing](https://github.com/sd5913/LFG/issues/5) — Todo.
- [#6 Final audio and gameplay consistency check](https://github.com/sd5913/LFG/issues/6) — Todo.
- [#7 Final deployment and submission verification](https://github.com/sd5913/LFG/issues/7) — Todo.
- [#8 Agile development documentation](https://github.com/sd5913/LFG/issues/8) — In Progress.

These were the recorded task states on 4 December, not backdated sprint commitments. The linked issues are the source of truth for subsequent status changes.

## Final playtesting and validation

The following feedback was reported by the team before the final submission. Tester names are anonymised for the public repository. The exact dates, commit IDs, device/browser details and test durations were not retained in the feedback supplied; these observations are qualitative rather than a complete regression-test record.

### External player feedback

| Participant | Reported observations and feedback | Design response / next consideration |
| --- | --- | --- |
| Tester A (shared [online game](https://sd5913.github.io/LFG/)) | Praised the cohesive pixel art, memorable soundtrack and clear tutorials. Opening the treasure chest felt rewarding, and the street chase and rock-paper-scissors encounter were unexpected. Particularly enjoyed using webcam hand gestures to open the valves and chest while monitoring guards and the alert level. | The feedback supports the combined keyboard/gesture interaction and the differentiated stage experiences. Retain these strengths. |
| Tester B | Praised the visuals and smooth gameplay, but felt that some gameplay and action feedback were repetitive or lacked variety. | Future iteration: explore more varied encounter patterns and richer visual/audio responses to player actions. This is a proposed improvement, not a completed change. |
| Tester C (reported camera-onboarding feedback) | Declining camera permission at the start could leave players unable to complete required gesture interactions and progress through the game. The original flow lacked a complete camera-free route. | Implemented: require a successful camera connection before gameplay and provide guidance and retry options when access fails. |

### Camera onboarding: observed issue and implemented response

Tester C reported a progression blocker identified during playtesting: players who declined camera permission could enter the game but could not complete required gesture interactions. The team's latest README records a tunnel-valve interaction as a concrete example. Because the original experience lacked a complete camera-free route and camera-based interaction is central to the game, the team made successful camera connection a prerequisite for starting gameplay. The game presents **Confirm**, the browser requests permission, and gameplay starts once a camera connects. The interface explains camera denial, startup failure or an unavailable device and offers a retry. During play, the pause-menu settings provide a camera retry option. The updated flow is documented in [README.md](../README.md) and implemented in `src/main.jsx` and the shared camera code. This change prevents players from entering a game that requires a camera without first establishing a connection; it does not provide a full camera-free alternative.

This is a concrete example of adapting the design to observed player behaviour. The source and README support the implementation; no subsequent real-device retest result was provided.

### Validation scope

- External feedback confirms that players experienced and commented on the game's visual/audio presentation, tutorials and core interactions. It does not establish that every route, failure condition, device or gesture has passed testing.
- The final supplied source includes the camera onboarding changes, the Pipe Room contextual tutorials and the Stage 3 guard recovery mechanism. Source inspection is distinct from live-camera and cross-level regression testing.
- Related tracking: [cross-level playtesting (#4)](https://github.com/sd5913/LFG/issues/4), [camera and gesture testing (#5)](https://github.com/sd5913/LFG/issues/5), [audio and gameplay checks (#6)](https://github.com/sd5913/LFG/issues/6), and [deployment and submission (#7)](https://github.com/sd5913/LFG/issues/7).

## Final development summary

After Closing evolved from individual movement, pose-recognition and security prototypes into an integrated three-stage browser game. The team contributed distinct mechanics, pixel-art environments, cutscenes, gesture recognition, tutorials, and an integrated soundtrack and sound effects. Tutor feedback informed gameplay differentiation, control consistency and onboarding; player feedback led to a revised camera permission flow. The final deliverable is maintained in the shared public [sd5913/LFG repository](https://github.com/sd5913/LFG), with the project board and this log linked from the README.

Historical draft cards were created on 4 December as retrospective development evidence. Their Done status denotes recorded implementation, not necessarily formal acceptance; their assignees represent recorded contributors rather than original formal task owners. The documentation does not claim completion of all remaining checks; the linked issues retain any outstanding verification. Potential future work includes richer gameplay/action feedback and further compatibility and real-camera testing.

### Final Gameplay Refinement — 6 December 2026

Following final internal team feedback, a two-second protection period against rat damage was added after successful valve unlocking in the Pipe Room. This refinement prevents immediate rat damage when the player returns from the valve interaction.

- **Owner:** Zhou Ailin
- **Implementation:** Modified only `Pipe_Room_demo_v1/src/game.js` (4 insertions, 3 deletions).
- **Scope:** Existing rat patrol behaviour, steam hazards and other gameplay mechanics remain unchanged.
- **Verification:** All 45 existing Pipe Room automated tests passed, the production build succeeded, and the updated game was manually launched and played successfully.
- **Evidence:** [Pull Request #13](https://github.com/sd5913/LFG/pull/13) and [implementation commit](https://github.com/sd5913/LFG/commit/9e194c3).

The adjustment was integrated into the main branch as a minor final-stage gameplay refinement.
