# Gamepad View

Show your controller live on stream: the whole thing, or only the buttons you press. Nine controllers, eight finishes, and every press, stick and trigger pull.

![Xbox, DualSense, DualShock 4, Switch Pro, Joy-Con and retro controllers in different finishes](docs/controllers.png)

## Use it as a browser source

1. Open **[the menu](https://alyasewar.github.io/obs-gamepad-view/)**, pick a controller and a finish, and press **Copy OBS link**.
2. In OBS, add a **Browser** source and paste the link. Set it to 1000 × 700, or 900 × 140 for only presses.
3. Press a button on the controller to wake it.

![Only presses: a Joy-Con pair, and a video with just the pressed buttons along the bottom](docs/menu.jpg)

**Only presses** works like the keyboard displays in screen recordings. Each button appears on its own as you press it and fades when you let go. Triggers fill as far as you pull, and sticks show their direction. Choose left, centre or right, and how see-through it is.

No controller nearby? Click the buttons and drag the sticks in the preview.

The link can also be written by hand:

| Option | Values |
|---|---|
| `pad` | `auto`, `xbox`, `ps5`, `ps4`, `switch`, `joycon`, `joycon-l`, `joycon-r`, `joycon2`, `joycon2-l`, `joycon2-r`, `retro` |
| `theme` | `stock`, `snow`, `cherry`, `cobalt`, `rose`, `grape`, `ice`, `line` |
| `light` | colour of a pressed button, such as `ff5a36` |
| `show=presses` | only the pressed buttons |
| `align` | `left`, `center`, `right`, for only presses |
| `opacity` | `20` to `100` |
| `hide=1` | disappear when no controller is connected |
| `demo=1` | play by itself |

## Joy-Con 2

![A black Joy-Con 2 pair with blue and coral rings](docs/joycon2.jpg)

The Joy-Con of the Switch 2 shows up on a Mac under Nearby Devices, but without a Connect button. It skips normal Bluetooth pairing, so no browser or game sees it. **Joy-Con Link**, a small app in this repository, talks to it directly.

1. Build and open the app. You need macOS 13 and Apple's command line tools (`xcode-select --install`).

   ```sh
   git clone https://github.com/alyasewar/obs-gamepad-view && cd obs-gamepad-view
   sh link/build.sh && open "build/Joy-Con Link.app"
   ```
2. Allow Bluetooth when the Mac asks. The menu opens in your browser, and a controller appears in the menu bar.
3. Turn the Switch 2 fully off and take the Joy-Con off it. Otherwise they reconnect to the console.
4. Hold the small round **sync** button on the inner edge, between SL and SR, until the lights move. Do the same with the other one for a pair.

Keep the app open while you stream, and copy the OBS link from the page it opened. That link works only on the same Mac. The plugin does not read Joy-Con 2 yet.

## Joy-Con of the first Switch

![A blue and red Joy-Con pair, upright](docs/joycon.jpg)

1. Hold the small round **sync** button on the rail until the lights run.
2. On the computer, open the Bluetooth settings and connect **Joy-Con (L)** or **Joy-Con (R)**.
3. Open the menu in Chrome and press a button.

One Joy-Con is shown sideways, the way you hold it alone. A left and a right one become a pair and stand upright. To use them with the Switch again, slide them back onto it.

## Use it as a plugin (macOS)

The plugin reads the controller itself, so it keeps working while the game is in front. It also has an optional keyboard and mouse strip. There is no ready-made download yet, so you need to [build it](docs/BUILDING.md).

Then add **Input Visualizer** under Sources. Everything is in the source's Properties: controller, finish, size, opacity, hiding, and a preview mode.

- **Nothing moves?** The **Detected** line in Properties shows what macOS sees.
- **Keys don't light up?** Add OBS under System Settings → Privacy & Security → Accessibility, then restart it.

## How it's made

**One drawing for everything.** [`web/pads.js`](web/pads.js) and [`web/joycon.js`](web/joycon.js) hold each controller as numbers: an outline, the places of its buttons, and one set of colours per finish. Code turns that into SVG, so every controller in every finish needs no image files. The menu, the browser source and the single buttons in [`web/keys.js`](web/keys.js) are all drawn from it.

**Reading the pad.** The browser version polls the [Gamepad API](https://www.w3.org/TR/gamepad/) once per frame. Controllers number their buttons differently, so Chrome maps most of them to one standard layout. The Joy-Con numbers here come from reading [Chromium's own source](https://chromium.googlesource.com/chromium/src/+/main/device/gamepad/nintendo_controller.cc): a single Joy-Con is turned sideways there, which moves every button.

**Reading a Joy-Con 2.** [`link/main.swift`](link/main.swift) finds the controller by Nintendo's number in its Bluetooth LE advertisement, connects, asks for buttons and sticks, and passes 6 bytes per change to the page as [server-sent events](https://html.spec.whatwg.org/multipage/server-sent-events.html). It listens only on this Mac. Each stick is a pair of 12-bit numbers whose resting point differs from one controller to the next, so [`web/joycon2.js`](web/joycon2.js) averages the first readings to find the middle. The protocol was worked out by [ndeadly](https://github.com/ndeadly/switch2_controller_research), [Joycon2forMac](https://github.com/seitanmen/Joycon2forMac) and [JoyCon2Mac](https://github.com/OZORDI/JoyCon2Mac).

**The press row.** A button stays at least 620 ms, so a quick tap can still be read, and then fades for 260 ms. Pressing it again makes it bounce and does not add a second one.

**The plugin.** [`tools/sheets.mjs`](tools/sheets.mjs) writes the same drawings as sprite sheets, and OBS draws them on the graphics chip. The press logic in `src/presses.cpp` knows nothing about OBS, so it is tested on its own.

**What has been tested.** The browser version was tested with simulated pads, including all three kinds of Joy-Con. A real Joy-Con 2 pair works through Joy-Con Link, and the browser source has been used in OBS. The plugin compiles against OBS 32.2 and its own checks pass, but its new only-presses mode has not been tried inside OBS yet.

To add a finish, add a line to `THEMES`. To add a controller, add an entry to `PADS`. For the plugin, also add its name to the lists at the top of `src/plugin.cpp`.

## Licence

MIT. The controllers are original drawings without logos. The sample game scene in the menu is an AI-generated picture and not a real game. Xbox, PlayStation, Switch and OBS belong to their owners, who have nothing to do with this project.
