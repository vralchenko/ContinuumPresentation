import { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import {
    W, H, TOTAL_DURATION,
    createState, renderFrame,
    buildTimeline, AudioEvent,
} from './animationScript';

// ─── Web Audio helpers ────────────────────────────────────────
function createAudio() {
    const ctx = new AudioContext();
    const master = ctx.createGain();
    master.gain.value = 0.7;
    master.connect(ctx.destination);
    const recDest = ctx.createMediaStreamDestination();
    master.connect(recDest);

    // Ambient pad — D-major chord, very soft
    const padNotes = [146.83, 220.00, 277.18, 293.66]; // D3 A3 C#4 D4
    const padGain = ctx.createGain();
    padGain.gain.value = 0;
    padGain.connect(master);

    const oscs = padNotes.flatMap(freq => {
        const o1 = ctx.createOscillator(); o1.type = 'sine'; o1.frequency.value = freq;
        const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = freq * 1.004;
        const g = ctx.createGain(); g.gain.value = 0.18;
        o1.connect(g); o2.connect(g); g.connect(padGain);
        o1.start(); o2.start();
        return [o1, o2];
    });

    // Slowly fade pad in
    padGain.gain.setValueAtTime(0, ctx.currentTime);
    padGain.gain.linearRampToValueAtTime(0.055, ctx.currentTime + 3);
    // Fade out near end
    setTimeout(() => {
        padGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 2);
    }, (TOTAL_DURATION - 2) * 1000);

    function triggerSFX(evt: AudioEvent) {
        const now = ctx.currentTime;
        if (evt === 'chime') {
            [1047, 1319, 1568].forEach((freq, i) => {
                const o = ctx.createOscillator(); const g = ctx.createGain();
                o.type = 'sine'; o.frequency.value = freq;
                g.gain.setValueAtTime(0, now + i * 0.06);
                g.gain.linearRampToValueAtTime(0.12, now + i * 0.06 + 0.02);
                g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 1.4);
                o.connect(g); g.connect(master); o.start(now + i * 0.06); o.stop(now + i * 0.06 + 1.5);
            });
        }
        if (evt === 'whoosh') {
            const buf = ctx.createBuffer(1, ctx.sampleRate * 0.45, ctx.sampleRate);
            const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
            const s = ctx.createBufferSource(); s.buffer = buf;
            const hpf = ctx.createBiquadFilter(); hpf.type = 'highpass';
            hpf.frequency.setValueAtTime(3500, now); hpf.frequency.exponentialRampToValueAtTime(280, now + 0.45);
            const g = ctx.createGain(); g.gain.setValueAtTime(0.15, now); g.gain.linearRampToValueAtTime(0, now + 0.45);
            s.connect(hpf); hpf.connect(g); g.connect(master); s.start(now);
        }
        if (evt === 'impact') {
            const o = ctx.createOscillator(); const g = ctx.createGain();
            o.type = 'sine'; o.frequency.setValueAtTime(90, now); o.frequency.exponentialRampToValueAtTime(28, now + 0.4);
            g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(0.4, now + 0.012);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
            o.connect(g); g.connect(master); o.start(now); o.stop(now + 0.65);
            // crack
            const b = ctx.createBuffer(1, ctx.sampleRate * 0.08, ctx.sampleRate);
            const bd = b.getChannelData(0); for (let i = 0; i < bd.length; i++) bd[i] = Math.random() * 2 - 1;
            const bs = ctx.createBufferSource(); bs.buffer = b;
            const bg_ = ctx.createGain(); bg_.gain.setValueAtTime(0.18, now); bg_.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
            bs.connect(bg_); bg_.connect(master); bs.start(now);
        }
        if (evt === 'tick') {
            const o = ctx.createOscillator(); const g = ctx.createGain();
            o.type = 'triangle'; o.frequency.value = 1200;
            g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(0.08, now + 0.005);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
            o.connect(g); g.connect(master); o.start(now); o.stop(now + 0.08);
        }
        if (evt === 'rise') {
            const o = ctx.createOscillator(); const g = ctx.createGain();
            o.type = 'sine'; o.frequency.setValueAtTime(440, now); o.frequency.linearRampToValueAtTime(880, now + 0.8);
            g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(0.07, now + 0.05);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
            o.connect(g); g.connect(master); o.start(now); o.stop(now + 1.0);
        }
    }

    function stop() { oscs.forEach(o => { try { o.stop() } catch (_) { } }); }

    return { ctx, recDest, triggerSFX, stopPad: stop, master };
}

// ─── Component ────────────────────────────────────────────────
export default function PresentationReel() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const stateRef = useRef(createState());
    const tlRef = useRef<gsap.core.Timeline | null>(null);
    const audioRef = useRef<ReturnType<typeof createAudio> | null>(null);
    const recorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<BlobPart[]>([]);
    const fontRef = useRef(false);
    const rafRef = useRef(0);

    const [status, setStatus] = useState<'idle' | 'playing' | 'paused' | 'recording' | 'converting' | 'done'>('idle');
    const [muted, setMuted] = useState(false);

    // Load Inter font
    useEffect(() => {
        const face = new FontFace('Inter', 'url(https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfAZ9hiJ-Ek-_EeA.woff2)');
        face.load().then(f => { document.fonts.add(f); fontRef.current = true; }).catch(() => { });
    }, []);

    // Draw initial frame
    useEffect(() => {
        const canvas = canvasRef.current; if (!canvas) return;
        const ctx = canvas.getContext('2d'); if (!ctx) return;
        renderFrame(ctx, stateRef.current, fontRef.current);
        // Ticker
        const tick = () => { renderFrame(ctx, stateRef.current, fontRef.current); rafRef.current = requestAnimationFrame(tick); };
        rafRef.current = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(rafRef.current);
    }, []);

    const initAudio = useCallback(() => {
        if (audioRef.current) return;
        const a = createAudio();
        audioRef.current = a;
    }, []);

    const handlePlay = useCallback(() => {
        initAudio();
        const audio = audioRef.current!;
        if (audio.ctx.state === 'suspended') audio.ctx.resume();
        if (muted) audio.master.gain.value = 0; else audio.master.gain.value = 0.7;

        const S = stateRef.current;
        Object.assign(S, createState()); // reset state

        const tl = buildTimeline(S, audio.triggerSFX);
        tl.eventCallback('onComplete', () => setStatus('done'));
        tlRef.current = tl;
        tl.play(0);
        setStatus('playing');
    }, [initAudio, muted]);

    const handleRecord = useCallback(async () => {
        initAudio();
        const audio = audioRef.current!;
        if (audio.ctx.state === 'suspended') audio.ctx.resume();
        if (muted) audio.master.gain.value = 0; else audio.master.gain.value = 0.7;

        const canvas = canvasRef.current!;
        const videoStream = canvas.captureStream(60);
        const audioStream = audio.recDest.stream;
        const combined = new MediaStream([
            ...videoStream.getVideoTracks(),
            ...audioStream.getAudioTracks(),
        ]);

        const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
            ? 'video/webm;codecs=vp9,opus' : 'video/webm';
        const recorder = new MediaRecorder(combined, { mimeType, videoBitsPerSecond: 8_000_000 });
        chunksRef.current = [];
        recorder.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data); };
        recorder.onstop = async () => {
            const blob = new Blob(chunksRef.current, { type: 'video/webm' });
            setStatus('converting');
            try {
                // Dynamically import FFmpeg so it doesn't break SSR / initial load
                const { FFmpeg } = await import('@ffmpeg/ffmpeg');
                const { fetchFile, toBlobURL } = await import('@ffmpeg/util');

                const ffmpeg = new FFmpeg();

                ffmpeg.on('log', ({ message }) => console.log('FFmpeg:', message));
                ffmpeg.on('progress', ({ progress }) => {
                    document.getElementById('conv-progress')!.innerText = `⏳ Converting to MP4: ${Math.round(progress * 100)}%`;
                });

                // Load FFmpeg from our public folder to avoid CORS/CORP issues with WASM SharedArrayBuffers
                const baseURL = window.location.origin + '/ffmpeg';
                await ffmpeg.load({
                    coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
                    wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
                });

                await ffmpeg.writeFile('input.webm', await fetchFile(blob));
                // We must use libx264 instead of copy, because WebM is VP8/VP9 and Mac QuickTime requires H.264 in MP4.
                // -pix_fmt yuv420p is required for QuickTime compatibility.
                await ffmpeg.exec([
                    '-i', 'input.webm',
                    '-c:v', 'libx264',
                    '-preset', 'ultrafast',
                    '-pix_fmt', 'yuv420p',
                    '-c:a', 'aac',
                    'output.mp4'
                ]);
                const data = await ffmpeg.readFile('output.mp4');
                const mp4Blob = new Blob([data as any], { type: 'video/mp4' });

                const url = URL.createObjectURL(mp4Blob);
                const a = document.createElement('a'); a.href = url; a.download = 'continuum-investor-reel.mp4'; a.click();
            } catch (err) {
                console.error('FFmpeg Conversion failed', err);
                // Fallback to WebM
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a'); a.href = url; a.download = 'continuum-investor-reel.webm'; a.click();
                alert('MP4 Conversion failed (check console). Downloaded WebM instead.');
            }
            setStatus('done');
        };
        recorderRef.current = recorder;
        recorder.start(100);

        // Reset & play
        const S = stateRef.current;
        Object.assign(S, createState());
        const tl = buildTimeline(S, audio.triggerSFX);
        tl.eventCallback('onComplete', () => { recorder.stop(); });
        tlRef.current = tl;
        tl.play(0);
        setStatus('recording');
    }, [initAudio, muted]);

    const handlePause = useCallback(() => {
        if (tlRef.current?.isActive()) { tlRef.current.pause(); setStatus('paused'); }
        else { tlRef.current?.resume(); setStatus('playing'); }
    }, []);

    const handleRestart = useCallback(() => {
        recorderRef.current?.stop();
        tlRef.current?.kill();
        audioRef.current?.stopPad();
        audioRef.current = null;
        Object.assign(stateRef.current, createState());
        setStatus('idle');
    }, []);

    const toggleMute = useCallback(() => {
        setMuted(m => { const next = !m; if (audioRef.current) audioRef.current.master.gain.value = next ? 0 : 0.7; return next; });
    }, []);

    const isPlaying = status === 'playing' || status === 'recording';

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#02050D', gap: '20px', padding: '20px', fontFamily: 'Inter,system-ui,sans-serif' }}>
            {/* Canvas */}
            <div style={{ position: 'relative', boxShadow: '0 0 80px rgba(59,130,246,0.2)', borderRadius: '8px', overflow: 'hidden' }}>
                <canvas ref={canvasRef} width={W} height={H} style={{ display: 'block', maxWidth: '100%', height: 'auto' }} />
                {status === 'recording' && (
                    <div style={{ position: 'absolute', top: 16, right: 16, display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(0,0,0,0.8)', borderRadius: 20, padding: '6px 14px' }}>
                        <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#EF4444', animation: 'pulse 1s infinite' }} />
                        <span style={{ color: '#fff', fontSize: 13, fontWeight: 600 }}>REC</span>
                    </div>
                )}
            </div>

            {/* Controls */}
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
                {/* Play / Pause */}
                {status === 'idle' || status === 'done' ? (
                    <button onClick={handlePlay} style={btnStyle(C_BLUE)}>▶ Preview</button>
                ) : (
                    <button onClick={handlePause} style={btnStyle(C_BLUE)}>{status === 'paused' ? '▶ Resume' : '⏸ Pause'}</button>
                )}

                {/* Record */}
                {(status === 'idle' || status === 'done') && (
                    <button onClick={handleRecord} style={btnStyle('#DC2626')}>⏺ Record MP4</button>
                )}
                {status === 'recording' && (
                    <button onClick={() => { recorderRef.current?.stop(); tlRef.current?.kill(); setStatus('converting'); }} style={btnStyle('#DC2626')}>■ Stop Recording</button>
                )}

                {/* Restart */}
                {status !== 'idle' && (
                    <button onClick={handleRestart} style={btnStyle('#374151')}>↺ Restart</button>
                )}

                {/* Mute */}
                <button onClick={toggleMute} style={btnStyle(muted ? '#374151' : '#1E3A5F')} title="Toggle sound">
                    {muted ? '🔇 Muted' : '🔊 Sound'}
                </button>
            </div>

            {/* Info */}
            <p style={{ color: '#475569', fontSize: 13, textAlign: 'center', maxWidth: 640, margin: 0, lineHeight: 1.6 }}>
                <span id="conv-progress">
                    {status === 'recording' || status === 'converting'
                        ? (status === 'converting' ? '⏳ Converting to MP4 (this may take a minute)...' : '⏺ Recording... the animation will stop automatically and download an MP4.')
                        : 'Click "Record MP4" to capture the full 47-second reel with audio. The browser will convert it automatically to MP4.'}
                </span>
            </p>

            <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }
        button:hover { filter: brightness(1.15); transform: translateY(-1px); }
        button { transition: all 0.15s ease; }
      `}</style>
        </div>
    );
}

const C_BLUE = '#2563EB';
const btnStyle = (bg: string): React.CSSProperties => ({
    background: bg, color: '#fff',
    border: 'none', borderRadius: 10,
    padding: '12px 24px', fontSize: 15, fontWeight: 600,
    cursor: 'pointer', letterSpacing: '0.3px',
    boxShadow: `0 4px 20px ${bg}55`,
});
