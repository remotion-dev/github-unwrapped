import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {renderMediaOnWeb, renderStillOnWeb} from '@remotion/web-renderer';
import {duration, opacity, audio} from './compositions';
import {GroupOpacity} from './GroupOpacity';

function Demo() {
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  async function download(fileName, produce) {
    setBusy(true);
    setStatus('Rendering…');
    let url;
    try {
      url = URL.createObjectURL(await produce());
      const link = document.createElement('a');
      link.download = fileName;
      link.href = url;
      link.click();
      setStatus('Downloaded ' + fileName);
    } catch (err) {
      setStatus(String(err));
    } finally {
      if (url) setTimeout(() => URL.revokeObjectURL(url), 1000);
      setBusy(false);
    }
  }

  function still(composition, frame, options = {}, fileName = composition.id + '.png') {
    return download(fileName, async () => {
      const result = await renderStillOnWeb({composition, frame, inputProps: {}, ...options});
      return result.blob({format: 'png'});
    });
  }

  function movie(composition, inputProps, fileName) {
    return download(fileName, async () => {
      const result = await renderMediaOnWeb({
        composition, inputProps, container: 'mp4', videoCodec: 'h264',
        audioCodec: 'aac', isProduction: false,
      });
      return result.getBlob();
    });
  }

  return (
    <>
      <h1>Renderer reproductions</h1>
      <h2>Scene duration</h2>
      <button disabled={busy} onClick={() => still(duration, 39)}>Export frame 39</button>
      <h2>Group opacity</h2>
      <p>Native Chrome reference</p>
      <GroupOpacity />
      <button disabled={busy} onClick={() => still(opacity, 0)}>Export opacity PNG</button>
      <button disabled={busy} onClick={() => still(opacity, 0, {allowHtmlInCanvas: true}, 'opacity-native.png')}>Export with HTML-in-canvas</button>
      <button disabled={busy} onClick={() => movie(opacity, {}, 'group-opacity.mp4')}>Export opacity MP4</button>
      <h2>Mobile audio</h2>
      <p>{navigator.userAgent}</p>
      <button disabled={busy} onClick={() => movie(audio, {applyGuard: true}, 'guarded.mp4')}>Export with guard</button>
      <button disabled={busy} onClick={() => movie(audio, {applyGuard: false}, 'unguarded.mp4')}>Export without guard</button>
      <p role="status">{status}</p>
    </>
  );
}

createRoot(document.getElementById('root')).render(<Demo />);
