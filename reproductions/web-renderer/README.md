# GitHub Unwrapped rendering reproductions

Three small compositions exercise differences found while testing the client-side export draft. The browser demo uses Remotion 4.0.548. Each case runs independently and uses local inputs.

```sh
git clone --branch codex/web-renderer-reproductions --single-branch https://github.com/remotion-dev/github-unwrapped.git
cd github-unwrapped/reproductions/web-renderer
npm ci
npm start
```

Open the local URL printed by Vite in Chrome. For server rendering, run the commands below in the same directory. The tested browser was Chrome 158 on macOS.

## Scene duration

Choose **Export frame 39**. A 30-frame sequence ends at composition frame 39. Both white tiles should be fully faded at that point. The right tile is wrapped in an untimed `<AbsoluteFill>` and remains white in 4.0.547 and 4.0.548. The same composition produces two black tiles in 4.0.546. See [SceneDuration.jsx](./SceneDuration.jsx).

```sh
npm run still -- SceneDuration out/duration.png --frame=39
```

## Group opacity

Compare the preview with **Export opacity PNG** or **Export opacity MP4**. The gold square is covered by an identical square inside a 50%-opaque black group. The overlap should keep its original color. The default web renderer darkens it. **Export with HTML-in-canvas** is a control for browsers that support native HTML-in-canvas painting. See [GroupOpacity.jsx](./GroupOpacity.jsx).

```sh
npm run still -- GroupOpacity out/opacity.png --frame=0
```

## Mobile audio

Choose **Export with guard** and **Export without guard**. On desktop both MP4s contain a low continuous tone and a higher tone starting at 0.2 seconds. In Chrome DevTools, set an Android user agent under **Network conditions**, reload, and repeat. The page displays the active user agent. Only the guarded Android export loses the high tone. See [MobileAudio.jsx](./MobileAudio.jsx).
