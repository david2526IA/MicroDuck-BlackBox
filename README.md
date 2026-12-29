# MicroDuck BlackBox

[![MicroDuck BlackBox](docs/preview.gif)](docs/BlackBox-demo.mp4)

Replay a fall frame by frame and compare measured joint angles with controller targets alongside synchronized footage.

In the synthetic example, the right knee misses its target by **21.1° at 7.64 s**. The fall flag follows 0.36 s later. This timing helps locate the event but cannot establish its cause.

[Full guide](docs/FULL_GUIDE.md) · [Watch the replay](docs/BlackBox-demo.mp4) · [Experiment details](tools/reference.json) · [Español](README.es.md)

## Quickstart

[Download the offline viewer](https://github.com/david2526IA/MicroDuck-BlackBox/releases/download/v0.3.0/MicroDuck-BlackBox-0.3.0.zip) and extract the complete folder.

Open **BlackBox.html** in Chrome or Edge from the downloaded folder. Select **Reproducir**, then select **right_knee** under **Mayor desviación previa**. Keep the assets folder beside the HTML file.

## Tasks

- [Try it without a robot](docs/FULL_GUIDE.md#try-it-without-a-robot)
- [Record your first session](docs/FULL_GUIDE.md#record-your-first-session)
- [What the replay can tell you](docs/FULL_GUIDE.md#what-the-replay-can-tell-you)
- [Sharing a bug report](docs/FULL_GUIDE.md#sharing-a-bug-report)
- [Development and validation](docs/FULL_GUIDE.md#development-and-validation)

## Robot model and telemetry

The browser reconstructs 15 joint angles from telemetry. The bundled recording uses MuJoCo. A real robot and a server are optional for playback.

## Project structure

| Area | File |
|---|---|
| Viewer | [`BlackBox.html`](BlackBox.html) |
| Viewer | [`replay.js`](replay.js) |
| Run | [`tools/build.py`](tools/build.py) |
| Tests | [`test.cjs`](test.cjs) |
| Documentation | [`README.es.md`](README.es.md) |

## Tests

Use Node.js 22 or later.

```bash
node --test test.cjs
```

## Related projects

[Microduck RL by Pollen Robotics](https://github.com/pollen-robotics/microduck_rl)

## License and credits

[LICENSE-MODELS.md](LICENSE-MODELS.md) · [THREE-LICENSE.txt](THREE-LICENSE.txt) · [APACHE-2.0.txt](APACHE-2.0.txt)
