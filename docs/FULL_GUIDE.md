# MicroDuck BlackBox

**What happened in the three seconds before your MicroDuck fell?** Replay the 15 measured joint angles beside your phone footage, compare them with the controller targets, and export a short log to share with someone who can help.

[**Download BlackBox v0.3.0 (ZIP)**](https://github.com/david2526IA/MicroDuck-BlackBox/releases/download/v0.3.0/MicroDuck-BlackBox-0.3.0.zip) · [Watch the walkthrough (MP4)](https://github.com/david2526IA/MicroDuck-BlackBox/releases/download/v0.3.0/BlackBox-demo.mp4) · [Guía en español](../README.es.md)

[![Synchronized 3D pose and MuJoCo footage from the synthetic fall example](../docs/preview.gif)](https://github.com/david2526IA/MicroDuck-BlackBox/releases/download/v0.3.0/BlackBox-demo.mp4)

*The demo uses synthetic telemetry and a MuJoCo video. The interface is in Spanish. The walkthrough has English captions. Physical hardware validation is pending.*

## Try it without a robot

1. Download the ZIP above and **extract the entire folder**. Keep `BlackBox.html`, `replay.js` and `assets/` together.
2. Open **BlackBox.html** in Chrome or Edge with WebGL enabled. The 12-second demo loads automatically. No installation, account, server or internet connection is required.
3. Click **Reproducir** to replay the fall. Drag the 3D model to rotate it, scroll to zoom, or use **Centrar** to reset the camera.
4. Under **Mayor desviación previa**, click **right_knee**. At 7.64 seconds the measured angle is 21.1° away from its target. The fall flag turns on 0.36 seconds later. Switch between **Medición** and **Objetivo** to see how the two poses differ.
5. Click **Descargar recorte JSONL**. Reopen the clip with **Abrir registro** to verify what someone else would see. The clip starts at zero and keeps its synthetic marker.

The peak gives you a time and a joint to inspect. It cannot establish why the robot fell.

## Record your first session

Use a MicroDuck with [Pollen Robotics’ robotctl](https://github.com/pollen-robotics/microduck/blob/main/docs/robot/cheatsheet.md). Check the robot’s health first. Start with a short stationary capture, then record normal movement in a clear area. There is no need to induce a fall.

Start filming with a stationary phone. On the robot, run the following commands in a terminal.

```sh
robotctl version
robotctl health
robotctl monitor --json --hz 50 > walk.jsonl
```

Press **Ctrl+C** to stop recording. Copy the file to your computer. Open **Abrir registro** first, then **Abrir vídeo**. Loading a new log removes the previous video to prevent accidental pairings. If your phone recording will not play, try an H.264 MP4.

### Align the clocks

| In BlackBox | What to do |
| --- | --- |
| **Toda la sesión** | Enable full-session playback. Pause at a distinctive gesture such as a head turn. Use **±1 muestra** to step through samples. |
| **Alinear vídeo** | Move the independent video slider until you see the same gesture. The fine controls move by 40 ms. |
| **Vincular** | Apply the offset. If the gesture happens at 4.2 s in the video and 2.0 s in the log, the offset is +2.2 s. |
| **Desfase (s)** | Adjust the offset manually if needed. Check a second gesture near the end. For clock drift, realign near the event you care about. |
| **Eventos del registro** | Pick a fall, pickup, limp state, control overrun or sampling gap. Disable full-session mode to return to the event window. |

The offset stays constant until changed or the recording is replaced. Write it down before closing. One clock drives the model and the muted video. BlackBox seeks to the displayed sample time and waits for the browser to seek before advancing. Playback may slow down on demanding videos or slower devices. Frame accuracy depends on the source frame rate.

## What the replay can tell you

- **Pose** uses the MicroDuck joint hierarchy and projected gravity when available. The torso stays upright without a valid gravity vector. Global heading, travel and ground contact are not reconstructed.
- **Tracking error** ranks the seven largest per-joint absolute differences over the previous three seconds. All 15 joints are available in the chart. The event window extends up to two seconds after the selected instant.
- **Events** use the recorded safety flags and increases in the cumulative missed-tick counter. A gap exceeds three times the median positive sample interval. The last pose is held through gaps.
- **Input** accepts one JSON object per line, either a JSON-RPC `robot.state` notification with `params` or a direct state. Each state needs `t` in seconds and 15 finite values in radians in each of `joints` and `targets`, in [JOINT_NAMES order](https://github.com/pollen-robotics/microduck/blob/40f02ee9a4d21d5dd97a4194ff83a688341cf137/duck-ipc-proto/src/lib.rs). The limit is 64 MiB per log. Invalid rows are counted and skipped. A backwards timestamp requires separate files.

## Sharing a bug report

BlackBox runs locally and sends no commands to your robot. Exported clips contain relative times, angles, targets, available safety flags, gravity, loop counters and the synthetic marker when present. Video, filenames, original start time and sync offset are excluded. Review clips before sharing because they still reveal the motion.

To use a clip with the original movie, add the clip’s start time in the original log to the original offset. When [reporting an issue](https://github.com/david2526IA/MicroDuck-BlackBox/issues), include your robotctl version, browser, expected behavior and a minimal reviewed clip if appropriate.

## Development and validation

Run `node --test test.cjs` with Node.js 22 or later. For browser tests, install `playwright-core`, set `CHROME` to your Chrome executable if needed, and run `node tools/browser.cjs`. The test checks a reference pose against MuJoCo, video offset, playback, out-of-range handling, clip reimport and mobile layout.

To rebuild the included assets from a compatible [microduck_rl](https://github.com/pollen-robotics/microduck_rl) checkout, run `python tools/build.py /path/to/scene_walk.xml` with MuJoCo 3.10, NumPy, fast-simplification 0.2.0, Node, FFmpeg with libx264 and EGL. These are development dependencies only.

## Credits and licensing

Independent community project. MicroDuck model © [Pollen Robotics](https://github.com/pollen-robotics/microduck_rl). The converted and simplified meshes in `assets/model.js` and model depictions in the demo media are shared under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Attribution, noncommercial use and share-alike terms apply. See [model license](../LICENSE-MODELS.md). The joint hierarchy is adapted from [Apache-2.0 licensed MJCF](../APACHE-2.0.txt). [Three.js r160](../THREE-LICENSE.txt) is bundled under MIT.
