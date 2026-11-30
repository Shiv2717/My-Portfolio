import { useEffect, useRef, useState } from 'react';

let apiPromise;
function loadPlayerApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!apiPromise) {
    apiPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        resolve(window.YT);
        previous?.();
      };
      script.src = 'https://www.youtube.com/iframe_api';
      script.onerror = () => { apiPromise = null; script.remove(); reject(new Error('Player unavailable')); };
      document.head.appendChild(script);
    });
  }
  return apiPromise;
}

function Reel() {
  return <svg viewBox="0 0 100 100" aria-hidden="true" className="tape-reel">
    <circle fill="#ddd8ca" cx="50" cy="50" r="48" />
    {[0,60,120,180,240,300].map(angle =>
      <path fill="#332f2c" d="M46 3h8v9a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2z" key={angle} transform={'rotate('+angle+' 50 50)'} />)}
    <circle fill="#272426" cx="50" cy="50" r="19" />
  </svg>;
}

function TrackPlayer({track, onState, playerRef}) {
  const host = useRef(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let disposed = false;
    let player;
    const frame = document.createElement('iframe');
    frame.title = track[0] + ' by ' + track[1];
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    const params = new URLSearchParams({autoplay:'1', playsinline:'1', enablejsapi:'1'});
    if (location.protocol.startsWith('http')) params.set('origin', location.origin);
    frame.src = 'https://www.youtube.com/embed/' + track[2] + '?' + params;
    host.current.appendChild(frame);
    loadPlayerApi().then(YT => {
      if (disposed) return;
      player = new YT.Player(frame, {events:{
        onReady: event => { if (!disposed) { playerRef.current = event.target; onState({ready:true, playing:event.target.getPlayerState() === 1}); } },
        onStateChange: event => { if (!disposed) onState({ready:true, playing:event.data === 1}); },
        onError: () => { if (!disposed) { setFailed(true); onState({ready:false, playing:false}); } }
      }});
    }).catch(() => { if (!disposed) setFailed(true); });
    return () => { disposed = true; playerRef.current = null; player?.destroy(); frame.remove(); };
  }, [track, onState, playerRef]);
  return <div className="tape-video"><div ref={host} />{failed && <p>Playback help · <a href={'https://www.youtube.com/watch?v='+track[2]} target="_blank" rel="noreferrer">Open this track on YouTube ↗</a></p>}</div>;
}

export default function CassettePlayer({songs}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState({ready:false, playing:false});
  const player = useRef(null);
  const index = selected ?? 0;
  const [title, artist] = songs[index];
  function select(i) {
    if (selected === i && player.current) { player.current.playVideo(); return; }
    setStatus({ready:false, playing:false});
    setSelected(i);
  }
  function playPause() {
    if (selected === null) select(0);
    else if (status.playing) player.current?.pauseVideo();
    else player.current?.playVideo();
  }
  return <div className="mixtape">
    <div className="tape-deck">
      <div className="tape-shell" data-playing={status.playing}>
        <div className="tape-label">
          <div className="tape-index"><span>SIDE {index < 5 ? 'A' : 'B'}</span><span>{String(index+1).padStart(2,'0')} / {songs.length}</span></div>
          <strong>{title}</strong><span>{artist}</span>
          <div className="tape-window" aria-hidden="true"><Reel/><i/><Reel/></div>
        </div>
        <div className="tape-base" aria-hidden="true">●　 ◦　　 ◦　 ●</div>
      </div>
      <div className="tape-controls">
        <button onClick={()=>select((index+songs.length-1)%songs.length)} aria-label="Previous song">◀◀</button>
        <button onClick={playPause} disabled={selected !== null && !status.ready}>{status.playing ? 'Pause' : 'Play'}</button>
        <button onClick={()=>select((index+1)%songs.length)} aria-label="Next song">▶▶</button>
        <button aria-expanded={open} aria-controls="mixtape-tracks" onClick={()=>setOpen(!open)}>Tracklist</button>
      </div>
      {selected !== null && <TrackPlayer key={selected} track={songs[index]} playerRef={player} onState={setStatus}/>}
    </div>
    <ol id="mixtape-tracks" hidden={!open}>{songs.map(([name, band, id], i)=>
      <li key={id}><button aria-pressed={selected === i} onClick={()=>select(i)}>
        <span>{String(i+1).padStart(2,'0')}</span><div><strong>{name}</strong><small>{band}</small></div>
      </button></li>)}</ol>
  </div>;
}
