# Gamepad View

Show your controller live on stream. Pick one of five controllers and eight finishes, and OBS shows every press, stick and trigger pull.

![DualSense, Xbox, DualShock 4, Switch Pro and retro controllers in different finishes](docs/controllers.png)

## Use it as a browser source

1. Open **[the menu](https://alyasewar.github.io/obs-gamepad-view/)**, pick a controller and a finish, and press **Copy OBS link**.
2. In OBS, add a **Browser** source and paste the link. Set it to 1000 × 700.
3. Press a button on the controller to wake it.

![The menu: controllers along the top, a big live preview, finishes along the bottom](docs/menu.jpg)

No controller nearby? Click the buttons and drag the sticks in the preview.

The link can also be written by hand:

| Option | Values |
|---|---|
| `pad` | `auto`, `xbox`, `ps5`, `ps4`, `switch`, `retro` |
| `theme` | `stock`, `snow`, `cherry`, `cobalt`, `rose`, `grape`, `ice`, `line` |
| `light` | colour of a pressed button, such as `ff5a36` |
| `hide=1` | disappear when no controller is connected |
| `demo=1` | play by itself |

## Use it as a plugin (macOS)

The plugin reads the controller itself, so it keeps working while the game is in front. It also has an optional keyboard and mouse strip. There is no ready-made download yet, so you need to [build it](docs/BUILDING.md).

Then add **Input Visualizer** under Sources. Everything is in the source's Properties: controller, finish, size, opacity, hiding, and a preview mode.

- **Nothing moves?** The **Detected** line in Properties shows what macOS sees.
- **Keys don't light up?** Add OBS under System Settings → Privacy & Security → Accessibility, then restart it.

## How it's made

[`web/pads.js`](web/pads.js) draws every controller in code: one outline per pad, one set of colours per finish. The web page uses that drawing directly. The plugin gets the same drawing as sprite sheets, made by [`tools/sheets.mjs`](tools/sheets.mjs).

To add a finish, add a line to `THEMES`. To add a controller, add an entry to `PADS`. For the plugin, also add its name to the lists at the top of `src/plugin.cpp`.

## Licence

MIT. The controllers are original drawings without logos. Xbox, PlayStation, Switch and OBS belong to their owners, who have nothing to do with this project.
