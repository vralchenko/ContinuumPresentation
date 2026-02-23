import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';

// --- Types ---
interface SlideProps {
    onNext: () => void;
    onPrev: () => void;
    status: string;
}

// --- Audio Utility ---
const useAudio = () => {
    const audioCtx = useRef<AudioContext | null>(null);

    const init = () => {
        if (!audioCtx.current) {
            audioCtx.current = new AudioContext();
        }
    };

    const playTypeSound = (freq: number = 800) => {
        if (!audioCtx.current) return;
        const ctx = audioCtx.current;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq + Math.random() * 200, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(10, ctx.currentTime + 0.05);

        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.05);
    };

    const playClickSound = () => {
        if (!audioCtx.current) return;
        const ctx = audioCtx.current;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
    };

    return { init, playTypeSound, playClickSound };
};

// --- Interactive Components ---

const TypingDemonstration = ({ text, onComplete, playSound }: { text: string, onComplete?: () => void, playSound: () => void }) => {
    const [displayedText, setDisplayedText] = useState('');

    useEffect(() => {
        let currentText = '';
        let index = 0;
        const timer = setInterval(() => {
            if (index < text.length) {
                currentText += text[index];
                setDisplayedText(currentText);
                playSound();
                index++;
            } else {
                clearInterval(timer);
                if (onComplete) setTimeout(onComplete, 500);
            }
        }, 60);
        return () => clearInterval(timer);
    }, [text]);

    return <span>{displayedText}<span className="cursor-blink">|</span></span>;
};

// --- Components ---

const BrowserFrame = ({ children, url, status, script, onNext, onPrev, currentStep, totalSteps }: { children: React.ReactNode, url: string, status: string, script: string, onNext: () => void, onPrev: () => void, currentStep: number, totalSteps: number }) => (
    <div className="browser-mockup">
        <div className="browser-header">
            <div className="browser-buttons">
                <div className="dot red" />
                <div className="dot yellow" />
                <div className="dot green" />
            </div>
            <div className="browser-address-bar">
                <span className="lock-icon">🔒</span>
                <span className="url">{url}</span>
            </div>
        </div>
        <div className="browser-content">
            {children}
        </div>

        {/* Script Overlay */}
        <motion.div
            drag
            dragMomentum={false}
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            className="script-overlay"
        >
            <div className="script-header">
                <span className="mic-icon">🎤</span>
                <span>Voiceover Script</span>
            </div>
            <div className="script-body">{script}</div>
        </motion.div>

        {/* Navigation Overlay */}
        <div className="presentation-controls">
            <button onClick={onPrev} className="nav-btn prev" disabled={currentStep === 0}>
                <span className="arrow">‹</span>
            </button>
            <div className="status-bar">
                <div className="status-label">Action:</div>
                <div className="status-text">
                    <TypingDemonstration key={status} text={status} playSound={() => { }} />
                </div>
                <div className="step-indicator">{currentStep + 1} / {totalSteps}</div>
            </div>
            <button onClick={onNext} className={`nav-btn next ${currentStep === 0 ? 'pulse-heavy' : ''}`} disabled={currentStep === totalSteps - 1}>
                <span className="arrow">›</span>
            </button>
        </div>

        <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700;800;900&family=Outfit:wght@400;700;800&display=swap');
      
      .browser-mockup {
        width: 100%;
        max-width: 1280px;
        height: 800px;
        background: #0f172a;
        border-radius: 20px;
        box-shadow: 0 40px 100px -20px rgba(0, 0, 0, 0.8), 0 0 20px rgba(59, 130, 246, 0.1);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        position: relative;
        border: 1px solid rgba(255,255,255,0.1);
      }
      .browser-header {
        height: 48px;
        background: #1e293b;
        display: flex;
        align-items: center;
        padding: 0 20px;
        border-bottom: 1px solid rgba(255,255,255,0.05);
      }
      .browser-buttons {
        display: flex;
        gap: 8px;
        margin-right: 24px;
      }
      .dot {
        width: 12px;
        height: 12px;
        border-radius: 50%;
      }
      .red { background: #ff5f56; box-shadow: 0 0 8px #ff5f5644; }
      .yellow { background: #ffbd2e; box-shadow: 0 0 8px #ffbd2e44; }
      .green { background: #27c93f; box-shadow: 0 0 8px #27c93f44; }
      .browser-address-bar {
        flex: 1;
        background: #0f172a;
        height: 32px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        padding: 0 16px;
        color: #94a3b8;
        font-size: 13px;
        gap: 10px;
        border: 1px solid rgba(255,255,255,0.05);
      }
      .browser-content {
        flex: 1;
        overflow: auto;
        position: relative;
        background: #060b18;
        color: white;
        scrollbar-width: none;
      }
      .browser-content::-webkit-scrollbar { display: none; }

      .script-overlay {
        position: absolute;
        top: 68px;
        left: 24px;
        width: 280px;
        background: rgba(15, 23, 42, 0.8);
        backdrop-filter: blur(16px);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 16px;
        padding: 16px;
        z-index: 100;
        box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.2);
        cursor: grab;
        touch-action: none;
      }
      .script-overlay:active {
        cursor: grabbing;
      }
      .script-header {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 11px;
        font-weight: 800;
        text-transform: uppercase;
        color: #3b82f6;
        margin-bottom: 8px;
        letter-spacing: 1px;
      }
      .script-body {
        font-size: 13px;
        line-height: 1.5;
        color: #cbd5e1;
        font-style: italic;
      }

      .presentation-controls {
        position: absolute;
        bottom: 32px;
        left: 0;
        right: 0;
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0 40px;
        pointer-events: none;
        z-index: 1000;
      }
      .nav-btn {
        width: 60px;
        height: 60px;
        border-radius: 50%;
        background: rgba(30, 41, 59, 0.7);
        border: 1px solid rgba(255, 255, 255, 0.1);
        color: white;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 32px;
        pointer-events: auto;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        backdrop-filter: blur(12px);
      }
      .nav-btn:hover:not(:disabled) {
        background: #3b82f6;
        border-color: #60a5fa;
        transform: scale(1.1);
        box-shadow: 0 0 30px rgba(59, 130, 246, 0.4);
      }
      .nav-btn:disabled {
        opacity: 0.2;
        cursor: not-allowed;
      }
      .status-bar {
        background: rgba(15, 23, 42, 0.85);
        backdrop-filter: blur(20px);
        padding: 14px 28px;
        border-radius: 50px;
        border: 1px solid rgba(255, 255, 255, 0.1);
        color: white;
        display: flex;
        align-items: center;
        gap: 16px;
        min-width: 500px;
        pointer-events: auto;
        box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.3);
      }
      .status-label {
        font-weight: 800;
        color: #3b82f6;
        text-transform: uppercase;
        font-size: 10px;
        letter-spacing: 2px;
        background: rgba(59, 130, 246, 0.1);
        padding: 4px 10px;
        border-radius: 6px;
      }
      .status-text {
        font-size: 15px;
        flex: 1;
        font-weight: 500;
        color: #f1f5f9;
      }
      .step-indicator {
        font-size: 13px;
        color: #94a3b8;
        font-weight: 700;
        font-family: 'Outfit', sans-serif;
      }
      .cursor-blink { animation: blink 1s infinite; margin-left: 2px; color: #3b82f6; font-weight: bold; }
      @keyframes blink { 0%, 100% { opacity: 0 } 50% { opacity: 1 } }
      
      .pulse-heavy {
        animation: pulse-ring 2s infinite;
      }
      @keyframes pulse-ring {
        0% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4); }
        70% { box-shadow: 0 0 0 20px rgba(59, 130, 246, 0); }
        100% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
      }
    `}</style>
    </div>
);

// --- Slides ---

const SlideHome = () => {
    const { init, playTypeSound } = useAudio();
    const [lang, setLang] = useState('EN');
    const [showSlogan, setShowSlogan] = useState(false);

    useEffect(() => {
        init();
        setTimeout(() => setShowSlogan(true), 1000);
    }, []);

    const t = {
        EN: { title: "Innovation is not just about Growth.", subtitle: "It's about Life.", signin: "Sign In", menu: ["Benefits", "Our Vision"], search: "Secure your future today..." },
        RU: { title: "Инновации — это не только про рост.", subtitle: "Это про Жизнь.", signin: "Войти", menu: ["Преимущества", "Наше Видение"], search: "Обезопасьте свое будущее..." },
        DE: { title: "Innovation ist nicht nur Wachstum.", subtitle: "Es geht um das Leben.", signin: "Anmelden", menu: ["Vorteile", "Unsere Vision"], search: "Sichern Sie Ihre Zukunft..." }
    }[lang as 'EN' | 'RU' | 'DE'];

    return (
        <div className="page-container p-home">
            <header className="site-header">
                <div className="logo">CONTINUUM</div>
                <div className="search-mock">
                    🔍 {showSlogan ? <TypingDemonstration text={t.search} playSound={playTypeSound} /> : null}
                </div>
                <div className="nav-and-lang">
                    <div className="lang-switcher">
                        {['EN', 'RU', 'DE'].map(l => (
                            <span key={l} className={`lang ${lang === l ? 'active' : ''}`} onClick={() => setLang(l)}>
                                {l}
                            </span>
                        ))}
                    </div>
                    <nav>
                        {t.menu.map(m => <span key={m}>{m}</span>)}
                        <button className="btn-signin">{t.signin}</button>
                    </nav>
                </div>
            </header>
            <main className="hero">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, filter: "blur(10px)" }}
                    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                    transition={{ duration: 0.8 }}
                >
                    <motion.h1
                        key={lang}
                        className="mega-title"
                    >
                        {t.title} <br />
                        <span className="accent">{t.subtitle}</span>
                    </motion.h1>
                </motion.div>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="btn-start-demo pulse-heavy"
                    onClick={() => { init(); setShowSlogan(true); }}
                >
                    Start Experience
                </motion.button>
                <div className="hero-scroll-indicator">
                    <div className="mouse" />
                </div>
            </main>

            <section className="tech-stack">
                <h2>Tech Stack</h2>
                <div className="tech-cards">
                    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }} whileHover={{ y: -5 }} className="card">Secure Cloud Storage</motion.div>
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.7 }} whileHover={{ y: -5 }} className="card">AI-Powered Content</motion.div>
                </div>
            </section>

            <section className="ecosystem">
                {['Be Ready', 'Leave Behind', 'Be Honored'].map((text, i) => (
                    <motion.div
                        key={text}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1 + i * 0.2 }}
                        className="eco-item"
                    >
                        <span className="num">0{i + 1}</span>
                        <h3>{text}</h3>
                    </motion.div>
                ))}
            </section>

            <style>{`
                .page-container {
                    padding-bottom: 200px;
                }
                .site-header {
                    height: 80px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 0 40px;
                    background: rgba(15, 23, 42, 0.3);
                    backdrop-filter: blur(10px);
                    position: sticky;
                    top: 0;
                    z-index: 10;
                    border-bottom: 1px solid rgba(255,255,255,0.05);
                }
                .logo { font-weight: 900; letter-spacing: 4px; font-size: 20px; font-family: 'Outfit', sans-serif; }
                .search-mock { 
                    flex: 1; 
                    max-width: 400px; 
                    margin: 0 40px; 
                    background: rgba(0,0,0,0.2); 
                    padding: 10px 20px; 
                    border-radius: 12px; 
                    border: 1px solid rgba(255,255,255,0.08);
                    color: whitesmoke;
                    font-size: 14px;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }
                .nav-and-lang { display: flex; align-items: center; gap: 32px; }
                .lang-switcher {
                    display: flex;
                    gap: 8px;
                    background: rgba(255,255,255,0.05);
                    padding: 6px;
                    border-radius: 12px;
                    border: 1px solid rgba(255,255,255,0.1);
                }
                .lang { 
                    cursor: pointer; 
                    opacity: 0.5; 
                    font-size: 14px; 
                    font-weight: 800; 
                    padding: 4px 12px;
                    border-radius: 8px;
                    transition: all 0.2s;
                }
                .lang.active { opacity: 1; color: white; background: #3b82f6; box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3); }
                nav { display: flex; align-items: center; gap: 30px; font-size: 14px; color: #94a3b8; font-weight: 600; }
                .btn-signin {
                    background: #3b82f6;
                    color: white;
                    border: none;
                    padding: 12px 28px;
                    border-radius: 10px;
                    font-weight: 700;
                    cursor: pointer;
                    transition: all 0.2s;
                    box-shadow: 0 8px 20px rgba(59, 130, 246, 0.3);
                }
                .btn-start-demo { 
                    margin-top: 48px; 
                    background: linear-gradient(135deg, #3b82f6, #8b5cf6); 
                    color: white; 
                    border: none; 
                    padding: 20px 56px; 
                    border-radius: 18px; 
                    font-size: 20px; 
                    font-weight: 800; 
                    cursor: pointer; 
                    text-transform: uppercase; 
                    letter-spacing: 2px;
                    transition: all 0.2s;
                    box-shadow: 0 20px 50px rgba(59, 130, 246, 0.4);
                    font-family: 'Outfit', sans-serif;
                }
                .mega-title { font-size: 84px; font-weight: 900; line-height: 1.05; margin: 0; font-family: 'Outfit', sans-serif; letter-spacing: -3px; }
                .hero {
                    height: 600px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    text-align: center;
                    position: relative;
                }
                .accent {
                    background: linear-gradient(135deg, #3b82f6, #8b5cf6, #3b82f6);
                    background-size: 200% auto;
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    animation: shine 4s linear infinite;
                }
                @keyframes shine { to { background-position: 200% center; } }
                .btn-signin:hover { transform: translateY(-2px); box-shadow: 0 12px 24px rgba(59, 130, 246, 0.4); }
                .hero {
                    height: 80vh;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    text-align: center;
                }
                .mega-title {
                    font-size: 64px;
                    line-height: 1.1;
                    font-weight: 900;
                    font-family: 'Outfit', sans-serif;
                    letter-spacing: -1px;
                }
                .accent { 
                    background: linear-gradient(90deg, #3b82f6, #8b5cf6);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }
                .tech-stack { padding: 80px 40px; }
                .tech-stack h2 { font-size: 32px; font-weight: 800; margin-bottom: 40px; }
                .tech-cards { display: flex; gap: 20px; }
                .tech-cards .card {
                    flex: 1;
                    padding: 60px 40px;
                    background: rgba(255,255,255,0.03);
                    border: 1px solid rgba(255,255,255,0.05);
                    border-radius: 24px;
                    font-size: 22px;
                    font-weight: 700;
                    text-align: center;
                    backdrop-filter: blur(10px);
                    transition: all 0.3s;
                }
                .tech-cards .card:hover { border-color: #3b82f6; background: rgba(59, 130, 246, 0.05); }
                .ecosystem { display: flex; gap: 40px; padding: 40px; }
                .eco-item { flex: 1; }
                .eco-item .num { font-size: 56px; font-weight: 900; color: rgba(59, 130, 246, 0.2); display: block; font-family: 'Outfit', sans-serif; }
                .eco-item h3 { font-size: 28px; margin-top: 10px; font-weight: 800; }
            `}</style>
        </div>
    );
};

const SlideAuth = () => {
    const { init, playTypeSound, playClickSound } = useAudio();
    const [demoState, setDemoState] = useState<'idle' | 'typing_name' | 'typing_email' | 'ready'>('idle');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');

    useEffect(() => {
        const timer = setTimeout(() => {
            init();
            setDemoState('typing_name');
        }, 1500);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="auth-container">
            <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                className="auth-card"
            >
                <div className="auth-tabs">
                    <span>Sign In</span>
                    <span className="active">Sign Up</span>
                </div>
                <div className="social-login">
                    {['Google', 'Facebook', 'Apple'].map(s => (
                        <motion.div key={s} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="soc-btn">
                            {s}
                        </motion.div>
                    ))}
                </div>
                <div className="divider">or continue with email</div>
                <form className="auth-form" onSubmit={e => e.preventDefault()}>
                    <div className={`form-group ${demoState === 'typing_name' ? 'highlight animated' : ''}`}>
                        <label>Full Name</label>
                        <div className="input-mock">
                            {demoState === 'typing_name' ? (
                                <TypingDemonstration
                                    text="Alexander Ivanov"
                                    playSound={playTypeSound}
                                    onComplete={() => {
                                        setName("Alexander Ivanov");
                                        setDemoState('typing_email');
                                    }}
                                />
                            ) : <span>{name || "Alexander Ivanov"}</span>}
                        </div>
                    </div>
                    <div className={`form-group ${demoState === 'typing_email' ? 'highlight animated' : ''}`}>
                        <label>Email Address</label>
                        <div className="input-mock">
                            {demoState === 'typing_email' ? (
                                <TypingDemonstration
                                    text="alex@example.com"
                                    playSound={playTypeSound}
                                    onComplete={() => {
                                        setEmail("alex@example.com");
                                        setDemoState('ready');
                                    }}
                                />
                            ) : <span>{email || "alex@example.com"}</span>}
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input type="password" value="••••••••••••" readOnly />
                    </div>
                    <motion.button
                        animate={demoState === 'ready' ? { scale: [1, 1.05, 1], boxShadow: ["0 0 0px #3b82f6", "0 0 20px #3b82f6", "0 0 0px #3b82f6"] } : {}}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                        className="btn-primary"
                        onClick={() => playClickSound()}
                    >
                        Create Account
                    </motion.button>
                </form>
            </motion.div>
            <style>{`
                .auth-container { display: flex; align-items: center; justify-content: center; height: 100%; background: radial-gradient(circle at center, rgba(59, 130, 246, 0.05) 0%, transparent 70%); }
                .auth-card { 
                    background: rgba(15, 23, 42, 0.6); 
                    backdrop-filter: blur(20px);
                    border: 1px solid rgba(255,255,255,0.1); 
                    padding: 40px; 
                    border-radius: 32px; 
                    width: 400px; 
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
                }
                .input-mock {
                    width: 100%; 
                    background: rgba(6, 11, 24, 0.5); 
                    border: 1px solid rgba(255,255,255,0.1); 
                    border-radius: 12px; 
                    padding: 14px; 
                    color: white; 
                    font-size: 14px;
                    min-height: 46px;
                    display: flex;
                    align-items: center;
                    transition: all 0.3s;
                }
                .form-group.highlight.animated .input-mock {
                    border-color: #3b82f6;
                    box-shadow: 0 0 15px rgba(59, 130, 246, 0.3);
                }
                .cursor-blink { animation: blink 1s infinite; margin-left: 2px; color: #3b82f6; font-weight: bold; }
                @keyframes blink { 0%, 100% { opacity: 0 } 50% { opacity: 1 } }
                .auth-tabs { display: flex; background: rgba(0,0,0,0.3); border-radius: 16px; padding: 6px; margin-bottom: 30px; }
                .auth-tabs span { flex: 1; text-align: center; padding: 10px; border-radius: 12px; font-size: 14px; font-weight: 700; color: #64748b; cursor: pointer; transition: all 0.2s; }
                .auth-tabs span.active { background: #3b82f6; color: white; box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3); }
                .social-login { display: flex; gap: 12px; margin-bottom: 24px; }
                .soc-btn { 
                    flex: 1; 
                    height: 44px; 
                    background: rgba(255,255,255,0.03);
                    border: 1px solid rgba(255,255,255,0.1); 
                    border-radius: 12px; 
                    display: flex; 
                    align-items: center; 
                    justify-content: center; 
                    font-size: 13px; 
                    font-weight: 600;
                    cursor: pointer;
                }
                .divider { text-align: center; margin: 24px 0; color: #475569; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; }
                .form-group { margin-bottom: 20px; }
                label { display: block; font-size: 11px; color: #94a3b8; margin-bottom: 8px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }
                input { width: 100%; background: rgba(6, 11, 24, 0.5); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 14px; color: white; box-sizing: border-box; font-size: 14px; }
                .btn-primary { 
                    width: 100%; 
                    background: linear-gradient(135deg, #3b82f6, #2563eb); 
                    color: white; 
                    padding: 16px; 
                    border-radius: 12px; 
                    border: none; 
                    font-weight: 800; 
                    cursor: pointer; 
                    margin-top: 10px;
                    box-shadow: 0 8px 20px rgba(37, 99, 235, 0.3);
                    transition: all 0.2s;
                }
                .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 12px 24px rgba(37, 99, 235, 0.4); }
            `}</style>
        </div>
    );
};

const SlideProfile = () => {
    const { init, playTypeSound } = useAudio();
    const [demoState, setDemoState] = useState<'idle' | 'typing' | 'done'>('idle');
    const [mission, setMission] = useState('');

    useEffect(() => {
        const timer = setTimeout(() => {
            init();
            setDemoState('typing');
        }, 1200);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="profile-layout">
            <aside className="profile-sidebar">
                <div className="user-info">
                    <motion.div whileHover={{ scale: 1.05 }} className="avatar">AI</motion.div>
                    <h3>Alexander Ivanov</h3>
                </div>
                <nav className="profile-nav">
                    <div className="nav-item active">👤 Profile</div>
                    <div className="nav-item">📄 Documents</div>
                    <div className="nav-item">🛠 Tools</div>
                </nav>
            </aside>
            <main className="profile-main">
                <div className="profile-grid">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="legacy-card highlight-glow"
                    >
                        <h2 className="card-title">Legacy Readiness</h2>
                        <div className="readiness-gauge">
                            <svg viewBox="0 0 100 100">
                                <circle cx="50" cy="50" r="45" className="bg" />
                                <motion.circle
                                    cx="50" cy="50" r="45" className="fg"
                                    initial={{ strokeDashoffset: 283 }}
                                    animate={{ strokeDashoffset: 283 }}
                                    transition={{ duration: 1.5, ease: "easeOut" }}
                                    strokeDasharray="283"
                                />
                            </svg>
                            <span className="percent">0%</span>
                        </div>
                        <ul className="todo-list">
                            <li className="pending-glow">Complete Personal Info</li>
                            <li>Add First Asset</li>
                            <li>Assign Executor</li>
                        </ul>
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="info-card"
                    >
                        <div className="card-header">
                            <h2 className="card-title">Personal Info</h2>
                            <button className="btn-edit">✏️ Edit</button>
                        </div>
                        <div className="info-grid">
                            <div className="field"><label>Date of Birth</label><div>15.05.1985</div></div>
                            <div className="field"><label>Nationality</label><div>European Union</div></div>
                            <div className="field"><label>Current City</label><div>Zurich, Switzerland</div></div>
                        </div>
                        <div className="bio-extra">
                            <label>Life Mission</label>
                            <div className="note-box">
                                {demoState === 'typing' ? (
                                    <TypingDemonstration
                                        text="Planning for the future, preserving the past."
                                        playSound={playTypeSound}
                                        onComplete={() => {
                                            setMission("Planning for the future, preserving the past.");
                                            setDemoState('done');
                                        }}
                                    />
                                ) : <span className="highlight-text">"{mission || "Planning for the future, preserving the past."}"</span>}
                            </div>
                            <motion.div
                                animate={demoState === 'done' ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
                                className="saved-badge"
                            >
                                ✓ Profile Protected
                            </motion.div>
                        </div>
                    </motion.div>
                </div>
            </main>
            <style>{`
            .profile-layout { display: flex; height: 100%; color: white; }
            .profile-sidebar { 
                width: 280px; 
                background: rgba(15, 23, 42, 0.4); 
                border-right: 1px solid rgba(255, 255, 255, 0.05); 
                padding: 40px 24px;
                backdrop-filter: blur(10px);
            }
            .user-info { display: flex; flex-direction: column; align-items: center; text-align: center; }
            .avatar { 
                width: 80px; 
                height: 80px; 
                border-radius: 24px; 
                background: linear-gradient(135deg, #3b82f6, #8b5cf6); 
                display: flex; 
                align-items: center; 
                justify-content: center; 
                font-weight: 800; 
                font-size: 28px; 
                margin-bottom: 20px;
                box-shadow: 0 10px 20px rgba(59, 130, 246, 0.3);
            }
            .user-info h3 { font-size: 18px; font-weight: 700; margin: 0; font-family: 'Outfit', sans-serif; }
            .profile-nav { margin-top: 50px; }
            .nav-item { 
                padding: 14px 20px; 
                border-radius: 12px; 
                font-size: 15px; 
                color: #94a3b8; 
                cursor: pointer; 
                margin-bottom: 8px; 
                transition: all 0.2s;
                font-weight: 500;
            }
            .nav-item.active { 
                background: rgba(59, 130, 246, 0.1); 
                color: #3b82f6; 
                font-weight: 700;
                border: 1px solid rgba(59, 130, 246, 0.2);
            }
            .profile-main { flex: 1; padding: 48px; position: relative; }
            .profile-grid { display: grid; grid-template-columns: 1fr 1.6fr; gap: 32px; }
            .legacy-card, .info-card { 
                background: rgba(30, 41, 59, 0.3); 
                border: 1px solid rgba(255, 255, 255, 0.08); 
                border-radius: 28px; 
                padding: 32px; 
                backdrop-filter: blur(20px);
            }
            .card-title { font-size: 20px; font-weight: 800; margin-bottom: 24px; font-family: 'Outfit', sans-serif; }
            .readiness-gauge { width: 140px; height: 140px; margin: 20px auto; position: relative; }
            .readiness-gauge svg circle { fill: none; stroke-width: 10; transform: rotate(-90deg); transform-origin: 50% 50%; stroke-linecap: round; }
            .readiness-gauge .bg { stroke: rgba(255, 255, 255, 0.05); }
            .readiness-gauge .fg { stroke: #3b82f6; drop-shadow: 0 0 10px rgba(59, 130, 246, 0.5); }
            .readiness-gauge .percent { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); font-size: 28px; font-weight: 800; font-family: 'Outfit', sans-serif; }
            .todo-list { list-style: none; padding: 0; margin-top: 32px; }
            .todo-list li { 
                font-size: 14px; 
                color: #94a3b8; 
                padding: 12px 16px; 
                border-radius: 12px;
                background: rgba(255,255,255,0.02);
                margin-bottom: 10px;
                border: 1px solid transparent;
            }
            .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 32px; }
            .btn-edit { background: rgba(148, 163, 184, 0.1); border: 1px solid rgba(148, 163, 184, 0.2); color: white; padding: 8px 16px; border-radius: 10px; cursor: pointer; font-weight: 600; font-size: 13px; }
            .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 32px; }
            .field label { font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px; color: #64748b; font-weight: 800; display: block; margin-bottom: 6px; }
            .field div { font-size: 16px; font-weight: 600; color: #f1f5f9; }
            .bio-extra { padding-top: 24px; border-top: 1px solid rgba(255,255,255,0.05); }
            .highlight-glow { border-color: #3b82f6 !important; box-shadow: 0 0 30px rgba(59, 130, 246, 0.2); }
            .pending-glow { color: #3b82f6 !important; font-weight: 700; background: rgba(59, 130, 246, 0.05) !important; }
            .note-box { font-size: 15px; color: #cbd5e1; font-style: italic; line-height: 1.6; min-height: 48px; }
        `}</style>
        </div>
    );
};

const SlideDocuments = () => {
    const { init, playTypeSound, playClickSound } = useAudio();
    const [searchTerm, setSearchTerm] = useState('');
    const [showSearch, setShowSearch] = useState(false);

    useEffect(() => {
        init();
        const t = setTimeout(() => setShowSearch(true), 1500);
        return () => clearTimeout(t);
    }, []);

    return (
        <div className="doc-layout">
            <header className="page-header">
                <motion.h1
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="page-title"
                >
                    Secure Archive
                </motion.h1>
                <div className="search-bar-mock">
                    🔍 {showSearch ? (
                        <TypingDemonstration
                            text="Search documents..."
                            playSound={playTypeSound}
                            onComplete={() => setSearchTerm("Search documents...")}
                        />
                    ) : null}
                </div>
                <div className="doc-filters">
                    <span className="active" onClick={() => playClickSound()}>All</span>
                    <span onClick={() => playClickSound()}>Draft</span>
                    <span onClick={() => playClickSound()}>Ready</span>
                    <span className="locked">🔒 Filed</span>
                </div>
            </header>
            <div className="doc-grid">
                {[
                    { title: "Living Will Template", status: "Ready", type: "green", icon: "📄" },
                    { title: "Power of Attorney", status: "Draft", type: "yellow", icon: "📝" },
                    { title: "Personal Letter", status: "Ready", type: "green", icon: "✉️" },
                    { title: "Asset Summary", status: "Draft", type: "yellow", icon: "📊" }
                ].map((doc, i) => (
                    <motion.div
                        key={doc.title}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.05)' }}
                        className="doc-card"
                    >
                        <div className="doc-icon">{doc.icon}</div>
                        <div className="doc-info">
                            <h3>{doc.title}</h3>
                            <span className={`badge ${doc.type}`}>{doc.status}</span>
                        </div>
                        <button className="btn-action">View</button>
                        <button className="btn-print">🖨</button>
                    </motion.div >
                ))}
            </div >
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="cta-block"
            >
                <div className="cta-content">
                    <h3>Start your next document</h3>
                    <p>Use our legally-vetted templates to secure your wishes.</p>
                </div>
                <button className="btn-open-templates">Browse Templates</button>
            </motion.div>
            <style>{`
            .doc-layout { padding: 48px; height: 100%; display: flex; flex-direction: column; background: radial-gradient(circle at top right, rgba(59, 130, 246, 0.03) 0%, transparent 50%); }
            .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 48px; gap: 24px; }
            .page-title { font-size: 32px; font-weight: 800; font-family: 'Outfit', sans-serif; white-space: nowrap; }
            .search-bar-mock { flex: 1; background: rgba(0,0,0,0.2); border: 1px solid rgba(255,255,255,0.05); padding: 10px 20px; border-radius: 12px; color: #64748b; font-size: 14px; }
            .doc-filters { display: flex; gap: 8px; background: rgba(0,0,0,0.2); padding: 4px; border-radius: 14px; border: 1px solid rgba(255,255,255,0.05); }
            .doc-filters span { padding: 8px 18px; border-radius: 10px; font-size: 13px; font-weight: 700; cursor: pointer; transition: all 0.2s; color: #64748b; }
            .doc-filters span.active { background: #3b82f6; color: white; box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3); }
            .doc-filters span.locked { opacity: 0.4; cursor: not-allowed; }
            .doc-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
            .doc-card { 
                background: rgba(15, 23, 42, 0.5); 
                border: 1px solid rgba(255, 255, 255, 0.05); 
                padding: 24px; 
                border-radius: 20px; 
                display: flex; 
                align-items: center; 
                gap: 16px;
                backdrop-filter: blur(10px);
                transition: border-color 0.2s;
            }
            .doc-card:hover { border-color: rgba(59, 130, 246, 0.3); }
            .doc-icon { font-size: 28px; background: rgba(255,255,255,0.03); width: 56px; height: 56px; display: flex; align-items: center; justify-content: center; border-radius: 14px; }
            .doc-info { flex: 1; }
            .doc-info h3 { font-size: 16px; margin: 0 0 6px 0; font-weight: 700; color: #f1f5f9; }
            .badge { font-size: 10px; padding: 3px 10px; border-radius: 6px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.5px; }
            .badge.green { background: rgba(16, 185, 129, 0.1); color: #10b981; border: 1px solid rgba(16, 185, 129, 0.2); }
            .badge.yellow { background: rgba(245, 158, 11, 0.1); color: #f59e0b; border: 1px solid rgba(245, 158, 11, 0.2); }
            .btn-action { background: none; border: 1px solid rgba(255,255,255,0.1); color: #94a3b8; padding: 8px 16px; border-radius: 8px; font-weight: 700; cursor: pointer; font-size: 12px; transition: all 0.2s; }
            .btn-action:hover { background: white; color: black; border-color: white; }
            .btn-print { background: rgba(255,255,255,0.03); border: none; color: #94a3b8; width: 36px; height: 36px; border-radius: 8px; cursor: pointer; font-size: 14px; display: flex; align-items: center; justify-content: center; }
            .cta-block { 
                margin-top: auto; 
                background: linear-gradient(135deg, #1e293b, #0f172a); 
                padding: 40px; 
                border-radius: 28px; 
                display: flex; 
                align-items: center; 
                justify-content: space-between;
                border: 1px solid rgba(255,255,255,0.05);
                box-shadow: 0 20px 40px rgba(0,0,0,0.3);
            }
            .cta-content h3 { font-size: 22px; margin: 0 0 8px 0; font-weight: 800; font-family: 'Outfit', sans-serif; }
            .cta-content p { color: #94a3b8; font-size: 15px; margin: 0; }
            .btn-open-templates { 
                background: #3b82f6; 
                color: white; 
                border: none; 
                padding: 16px 32px; 
                border-radius: 14px; 
                font-weight: 800; 
                cursor: pointer; 
                transition: all 0.2s;
                box-shadow: 0 10px 24px rgba(59, 130, 246, 0.3);
            }
            .btn-open-templates:hover { transform: translateY(-3px); box-shadow: 0 15px 30px rgba(59, 130, 246, 0.4); }
        `}</style>
        </div>
    );
};

const SlideAssets = () => {
    const { init, playTypeSound, playClickSound } = useAudio();
    const [demoState, setDemoState] = useState<'idle' | 'typing_bank' | 'typing_val' | 'ready'>('idle');
    const [bank, setBank] = useState('');
    const [val, setVal] = useState('');

    useEffect(() => {
        const timer = setTimeout(() => {
            init();
            setDemoState('typing_bank');
        }, 1500);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="tools-layout">
            <aside className="sidebar">
                <div className="nav-group">
                    <div className="nav-item">Templates</div>
                    <div className="nav-item active">Asset Overview</div>
                    <div className="nav-item">Digital Legacy</div>
                </div>
            </aside>
            <main className="tools-content">
                <div className="stepper">
                    {['Personal', 'Assets', 'Final Note', 'Digital'].map((s, i) => (
                        <div key={s} className={`step ${i === 1 ? 'active' : i < 1 ? 'done' : ''}`}>
                            <span className="step-num">{i < 1 ? '✓' : i + 1}</span>
                            <span className="step-name">{s}</span>
                        </div>
                    ))}
                </div>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="wizard-card highlight"
                >
                    <div className="wizard-header">
                        <div className="icon-box">🏦</div>
                        <div>
                            <h3>Bank & Savings</h3>
                            <p>Detailed tracking of your financial institutions.</p>
                        </div>
                    </div>

                    <div className="form-row">
                        <div className={`input-group ${demoState === 'typing_bank' ? 'highlight-anim' : ''}`}>
                            <label>Institution Name</label>
                            <div className="input-mock-small">
                                {demoState === 'typing_bank' ? (
                                    <TypingDemonstration
                                        text="UBS Bank Switzerland"
                                        playSound={playTypeSound}
                                        onComplete={() => {
                                            setBank("UBS Bank Switzerland");
                                            setDemoState('typing_val');
                                        }}
                                    />
                                ) : <span>{bank || "UBS Bank Switzerland"}</span>}
                            </div>
                        </div>
                        <div className={`input-group ${demoState === 'typing_val' ? 'highlight-anim' : ''}`}>
                            <label>Balance / Value</label>
                            <div className="input-mock-small">
                                {demoState === 'typing_val' ? (
                                    <TypingDemonstration
                                        text="150,000 CHF"
                                        playSound={playTypeSound}
                                        onComplete={() => {
                                            setVal("150,000 CHF");
                                            setDemoState('ready');
                                        }}
                                    />
                                ) : <span>{val || "150,000 CHF"}</span>}
                            </div>
                        </div>
                        <button className="btn-add" onClick={() => playClickSound()}>Save</button>
                    </div>

                    <div className="items-list">
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={demoState === 'ready' ? { opacity: 1, x: 0 } : { opacity: 0 }}
                            className="asset-item selected"
                        >
                            <div className="asset-main">
                                <span className="dot" />
                                <span className="name">UBS Bank Switzerland (Main)</span>
                            </div>
                            <span className="value">150,000 CHF</span>
                            <button className="btn-remove">×</button>
                        </motion.div>
                    </div>

                    <div className="wizard-footer">
                        <button className="btn-back">Go Back</button>
                        <motion.button
                            animate={demoState === 'ready' ? { scale: [1, 1.05, 1], background: ['#3b82f6', '#2563eb', '#3b82f6'] } : {}}
                            transition={{ repeat: Infinity, duration: 1 }}
                            className="btn-next"
                            onClick={() => playClickSound()}
                        >
                            Complete & Continue →
                        </motion.button>
                    </div>
                </motion.div>
            </main>
            <style>{`
                .tools-layout { display: flex; height: 100%; color: white; }
                .sidebar { 
                    width: 240px; 
                    padding: 40px 0; 
                    border-right: 1px solid rgba(255,255,255,0.05);
                    background: rgba(15, 23, 42, 0.2);
                }
                .sidebar .nav-item { padding: 14px 24px; font-size: 14px; color: #64748b; cursor: pointer; transition: all 0.2s; font-weight: 600; }
                .sidebar .nav-item.active { color: white; background: rgba(59, 130, 246, 0.1); border-right: 2px solid #3b82f6; }
                
                .tools-content { flex: 1; padding: 48px; background: radial-gradient(circle at bottom center, rgba(59, 130, 246, 0.05) 0%, transparent 70%); }
                .stepper { display: flex; gap: 40px; margin-bottom: 48px; }
                .step { display: flex; flex-direction: column; gap: 8px; position: relative; }
                .step-num { 
                    width: 32px; height: 32px; border-radius: 50%; 
                    background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1);
                    display: flex; align-items: center; justify-content: center;
                    font-size: 12px; font-weight: 800; color: #64748b;
                }
                .step.active .step-num { background: #3b82f6; color: white; border-color: #3b82f6; box-shadow: 0 0 15px rgba(59, 130, 246, 0.4); }
                .step.done .step-num { background: #10b981; color: white; border-color: #10b981; }
                .step-name { font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #475569; }
                .step.active .step-name { color: #f1f5f9; }
                
                .wizard-card { 
                    background: rgba(30, 41, 59, 0.4); 
                    border: 1px solid rgba(255,255,255,0.1); 
                    border-radius: 32px; 
                    padding: 40px; 
                    backdrop-filter: blur(20px);
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
                }
                .wizard-header { display: flex; gap: 20px; align-items: center; margin-bottom: 40px; }
                .icon-box { width: 56px; height: 56px; background: rgba(59, 130, 246, 0.1); border-radius: 16px; display: flex; align-items: center; justify-content: center; font-size: 24px; }
                .wizard-header h3 { font-size: 22px; margin: 0; font-family: 'Outfit', sans-serif; }
                .wizard-header p { margin: 4px 0 0 0; color: #64748b; font-size: 14px; }
                
                .form-row { display: flex; gap: 16px; margin-bottom: 32px; align-items: flex-end; }
                .input-group { flex: 1; transition: all 0.3s; }
                .input-group label { font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 800; display: block; margin-bottom: 8px; }
                .input-mock-small { background: rgba(6, 11, 24, 0.5); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 14px; color: white; font-size: 14px; min-height: 48px; border-box; display: flex; align-items: center; }
                .input-group.highlight-anim .input-mock-small { border-color: #3b82f6; box-shadow: 0 0 15px rgba(59, 130, 246, 0.3); }

                .btn-add { background: #3b82f6; color: white; border: none; padding: 14px 24px; border-radius: 12px; font-weight: 700; cursor: pointer; transition: all 0.2s; }
                .btn-add:hover { background: #2563eb; }
                
                .items-list { margin-bottom: 40px; min-height: 56px; }
                .asset-item { 
                    display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; 
                    background: rgba(255,255,255,0.03); border-radius: 14px; border: 1px solid rgba(255,255,255,0.05); 
                    font-size: 15px; 
                }
                .asset-item.selected { border-color: rgba(59, 130, 246, 0.3); background: rgba(59, 130, 246, 0.05); }
                .asset-main { display: flex; align-items: center; gap: 12px; }
                .asset-main .dot { width: 8px; height: 8px; border-radius: 50%; background: #3b82f6; }
                .asset-main .name { font-weight: 600; }
                .asset-item .value { font-family: 'Outfit', sans-serif; font-weight: 700; color: #3b82f6; }
                .btn-remove { background: none; border: none; color: #475569; font-size: 20px; cursor: pointer; }
                
                .wizard-footer { display: flex; justify-content: space-between; padding-top: 32px; border-top: 1px solid rgba(255,255,255,0.05); }
                .btn-back { background: none; border: 1px solid rgba(255,255,255,0.1); color: #64748b; padding: 12px 24px; border-radius: 12px; font-weight: 600; cursor: pointer; }
                .btn-next { background: linear-gradient(135deg, #3b82f6, #2563eb); color: white; border: none; padding: 14px 32px; border-radius: 12px; font-weight: 800; cursor: pointer; box-shadow: 0 10px 20px rgba(37, 99, 235, 0.2); }
                .cursor-blink { animation: blink 1s infinite; margin-left: 2px; color: #3b82f6; }
                @keyframes blink { 0%, 100% { opacity: 0 } 50% { opacity: 1 } }
            `}</style>
        </div>
    );
};

const SlideLegacyOrDigital = () => {
    const { init, playTypeSound, playClickSound } = useAudio();
    const [demoState, setDemoState] = useState<'idle' | 'typing_to' | 'typing_date' | 'ready'>('idle');
    const [to, setTo] = useState('');
    const [date, setDate] = useState('');

    useEffect(() => {
        const timer = setTimeout(() => {
            init();
            setDemoState('typing_to');
        }, 1500);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="tools-layout">
            <aside className="sidebar">
                <div className="nav-group">
                    <div className="nav-item">Templates</div>
                    <div className="nav-item">Asset Overview</div>
                    <div className="nav-item active">Digital Legacy</div>
                </div>
            </aside>
            <main className="tools-content">
                <div className="legacy-tabs">
                    <span className="active">Digital Time Capsule</span>
                    <span>Executor Guide</span>
                </div>

                <div className="legacy-grid">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="capsule-form highlight"
                    >
                        <div className="card-header-main">
                            <div className="icon-pill">⏳</div>
                            <h3>New Time Capsule</h3>
                        </div>

                        <div className={`form-group-modern ${demoState === 'typing_to' ? 'highlight-anim' : ''}`}>
                            <label>Recipient Name</label>
                            <div className="input-mock-small">
                                {demoState === 'typing_to' ? (
                                    <TypingDemonstration
                                        text="To my daughter (Emilia)"
                                        playSound={playTypeSound}
                                        onComplete={() => {
                                            setTo("To my daughter (Emilia)");
                                            setDemoState('typing_date');
                                        }}
                                    />
                                ) : <span>{to || "To my daughter (Emilia)"}</span>}
                            </div>
                        </div>

                        <div className={`form-group-modern ${demoState === 'typing_date' ? 'highlight-anim' : ''}`}>
                            <label>Release Condition / Date</label>
                            <div className="input-mock-small">
                                {demoState === 'typing_date' ? (
                                    <TypingDemonstration
                                        text="Release on 15.05.2045"
                                        playSound={playTypeSound}
                                        onComplete={() => {
                                            setDate("Release on 15.05.2045");
                                            setDemoState('ready');
                                        }}
                                    />
                                ) : <span>{date || "Release on 15.05.2045"}</span>}
                            </div>
                        </div>

                        <div className="file-preview">
                            <span className="file-icon">📹</span>
                            <div className="file-info">
                                <span className="file-name">Legacy_Video_Message.mp4</span>
                                <span className="file-size">45.2 MB</span>
                            </div>
                            <span className="check">✓ Uploaded</span>
                        </div>

                        <motion.button
                            animate={demoState === 'ready' ? { scale: [1, 1.05, 1], boxShadow: ["0 0 0px #8b5cf6", "0 0 20px #8b5cf6", "0 0 0px #8b5cf6"] } : {}}
                            transition={{ repeat: Infinity, duration: 1.5 }}
                            className="btn-create-capsule"
                            onClick={() => playClickSound()}
                        >
                            Seal & Protect Time Capsule
                        </motion.button>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="todo-panel-modern"
                    >
                        <div className="panel-header">
                            <h3>Executor Checklist</h3>
                            <span className="task-count">1/4 Tasks Done</span>
                        </div>
                        <div className="todo-items-modern">
                            {[
                                { text: "Cancel Netflix subscription", done: true },
                                { text: "Notify family lawyer", done: false },
                                { text: "Release digital vault key", done: false },
                                { text: "Close LinkedIn profile", done: false }
                            ].map((task, i) => (
                                <div key={i} className={`todo-item-modern ${task.done ? 'checked' : ''}`}>
                                    <div className="checkbox">{task.done ? '✓' : ''}</div>
                                    <span>{task.text}</span>
                                </div>
                            ))}
                        </div>
                        <button className="btn-preview-list" onClick={() => playClickSound()}>Preview Executor Portal</button>
                    </motion.div>
                </div>
            </main>
            <style>{`
                .legacy-tabs { display: flex; gap: 32px; margin-bottom: 40px; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom: 16px; }
                .legacy-tabs span { font-weight: 800; opacity: 0.4; cursor: pointer; transition: all 0.2s; font-size: 15px; letter-spacing: 0.5px; }
                .legacy-tabs span.active { opacity: 1; color: #3b82f6; position: relative; }
                .legacy-tabs span.active::after { content: ''; position: absolute; bottom: -17px; left: 0; right: 0; height: 2px; background: #3b82f6; box-shadow: 0 0 10px #3b82f6; }
                
                .legacy-grid { display: grid; grid-template-columns: 1.2fr 1fr; gap: 32px; }
                .capsule-form, .todo-panel-modern { 
                    background: rgba(30, 41, 59, 0.4); 
                    border: 1px solid rgba(255, 255, 255, 0.08); 
                    border-radius: 28px; 
                    padding: 32px; 
                    backdrop-filter: blur(20px);
                }
                .card-header-main { display: flex; align-items: center; gap: 16px; margin-bottom: 32px; }
                .icon-pill { background: rgba(59, 130, 246, 0.1); width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 20px; }
                .card-header-main h3 { font-size: 20px; margin: 0; font-family: 'Outfit', sans-serif; }
                
                .form-group-modern { margin-bottom: 20px; transition: all 0.3s; }
                .form-group-modern label { display: block; font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 800; margin-bottom: 8px; letter-spacing: 1px; }
                .input-mock-small { background: rgba(6, 11, 24, 0.5); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 14px; color: white; font-size: 14px; min-height: 48px; border-box; display: flex; align-items: center; }
                .form-group-modern.highlight-anim .input-mock-small { border-color: #3b82f6; box-shadow: 0 0 15px rgba(59, 130, 246, 0.3); }

                .file-preview { 
                    display: flex; align-items: center; gap: 12px; padding: 16px; 
                    background: rgba(59, 130, 246, 0.05); border: 1px dashed rgba(59, 130, 246, 0.3); 
                    border-radius: 16px; margin-bottom: 32px; 
                }
                .btn-create-capsule { 
                    width: 100%; background: linear-gradient(135deg, #3b82f6, #8b5cf6); 
                    color: white; border: none; padding: 16px; border-radius: 14px; 
                    font-weight: 800; cursor: pointer; box-shadow: 0 10px 20px rgba(139, 92, 246, 0.2); 
                }
                .panel-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
                .task-count { font-size: 12px; font-weight: 800; color: #3b82f6; background: rgba(59, 130, 246, 0.1); padding: 4px 12px; border-radius: 20px; }
                .todo-items-modern { display: flex; flex-direction: column; gap: 12px; margin-bottom: 32px; }
                .todo-item-modern { 
                    display: flex; align-items: center; gap: 12px; padding: 14px 16px; 
                    background: rgba(255,255,255,0.02); border-radius: 14px; border: 1px solid rgba(255,255,255,0.05); 
                    font-size: 14px; color: #cbd5e1; transition: all 0.2s;
                }
                .todo-item-modern.checked { opacity: 0.6; background: rgba(16, 185, 129, 0.05); border-color: rgba(16, 185, 129, 0.1); }
                .checkbox { 
                    width: 20px; height: 20px; border: 2px solid rgba(255,255,255,0.1); 
                    border-radius: 6px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 900; 
                }
                .todo-item-modern.checked .checkbox { background: #10b981; border-color: #10b981; color: white; }
                .btn-preview-list { width: 100%; background: rgba(255,255,255,1).05); color: #cbd5e1; border: 1px solid rgba(255,255,255,0.1); padding: 14px; border-radius: 14px; font-weight: 700; cursor: pointer; transition: all 0.2s; }
                .btn-preview-list:hover { background: rgba(255,255,255,0.08); color: white; }
                .cursor-blink { animation: blink 1s infinite; margin-left: 2px; color: #3b82f6; }
                @keyframes blink { 0%, 100% { opacity: 0 } 50% { opacity: 1 } }
            `}</style>
        </div>
    );
};

const SlideFinal = () => (
    <div className="profile-layout">
        <aside className="profile-sidebar">
            <div className="user-info">
                <div className="avatar">AI</div>
                <h3>Alexander Ivanov</h3>
            </div>
            <nav className="profile-nav">
                <div className="nav-item active">👤 Profile</div>
                <div className="nav-item">📄 Documents</div>
                <div className="nav-item">🛠 Tools</div>
            </nav>
        </aside>
        <main className="profile-main">
            <div className="profile-grid">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="legacy-card highlight-success"
                >
                    <h2 className="card-title">Legacy Readiness</h2>
                    <div className="readiness-gauge">
                        <svg viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="45" className="bg" />
                            <motion.circle
                                cx="50" cy="50" r="45" className="fg success"
                                initial={{ strokeDashoffset: 283 }}
                                animate={{ strokeDashoffset: 70 }}
                                transition={{ duration: 2, ease: "easeOut", delay: 0.5 }}
                                strokeDasharray="283"
                            />
                        </svg>
                        <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 2 }}
                            className="percent"
                        >
                            75%
                        </motion.span>
                    </div>
                    <ul className="todo-list success-list">
                        <li className="done">✓ Personal Info Complete</li>
                        <li className="done">✓ Documents Secured</li>
                        <li className="done">✓ Assets Mapped</li>
                        <li className="pending">○ Assign Final Executor</li>
                    </ul>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1 }}
                    className="success-hero-card"
                >
                    <div className="confetti-icon">🎉</div>
                    <h1>Future Secured</h1>
                    <p>Your legacy is now structured, protected, and ready for those who matter most.</p>
                    <div className="stats-row">
                        <div className="stat">
                            <span className="val">12</span>
                            <span className="lbl">Files Safe</span>
                        </div>
                        <div className="stat">
                            <span className="val">2</span>
                            <span className="lbl">Vaults</span>
                        </div>
                    </div>
                    <button className="btn-signout-premium">
                        <span className="icon">👤</span>
                        <span>Securely Sign Out</span>
                    </button>
                    <p className="footer-note">All data encrypted with AES-256</p>
                </motion.div>
            </div>
        </main>
        <style>{`
            .profile-layout { display: flex; height: 100%; color: white; background: #060b18; }
            .profile-sidebar { 
                width: 280px; 
                background: rgba(15, 23, 42, 0.4); 
                border-right: 1px solid rgba(255, 255, 255, 0.05); 
                padding: 40px 24px;
                backdrop-filter: blur(10px);
                display: flex;
                flex-direction: column;
            }
            .user-info { display: flex; flex-direction: column; align-items: center; text-align: center; margin-bottom: 40px; }
            .avatar { 
                width: 80px; 
                height: 80px; 
                border-radius: 24px; 
                background: linear-gradient(135deg, #3b82f6, #8b5cf6); 
                display: flex; 
                align-items: center; 
                justify-content: center; 
                font-weight: 800; 
                font-size: 28px; 
                margin-bottom: 20px;
                box-shadow: 0 10px 20px rgba(59, 130, 246, 0.3);
            }
            .user-info h3 { font-size: 18px; font-weight: 700; margin: 0; font-family: 'Outfit', sans-serif; }
            
            .profile-nav { display: flex; flex-direction: column; gap: 8px; }
            .nav-item { 
                padding: 14px 20px; 
                border-radius: 12px; 
                font-size: 15px; 
                color: #94a3b8; 
                cursor: pointer; 
                transition: all 0.2s;
                font-weight: 500;
                display: flex;
                align-items: center;
                gap: 12px;
            }
            .nav-item.active { 
                background: rgba(59, 130, 246, 0.1); 
                color: #3b82f6; 
                font-weight: 700;
                border: 1px solid rgba(59, 130, 246, 0.2);
            }
            
            .profile-main { flex: 1; padding: 48px; }
            .profile-grid { display: grid; grid-template-columns: 1fr 1.6fr; gap: 32px; height: 100%; }
            
            .legacy-card { 
                background: rgba(30, 41, 59, 0.3); 
                border: 1px solid rgba(255, 255, 255, 0.08); 
                border-radius: 28px; 
                padding: 32px; 
                backdrop-filter: blur(20px);
            }
            .card-title { font-size: 20px; font-weight: 800; margin-bottom: 24px; font-family: 'Outfit', sans-serif; }
            
            .readiness-gauge { width: 140px; height: 140px; margin: 20px auto; position: relative; }
            .readiness-gauge svg { width: 100%; height: 100%; }
            .readiness-gauge svg circle { fill: none; stroke-width: 10; transform: rotate(-90deg); transform-origin: 50% 50%; stroke-linecap: round; }
            .readiness-gauge .bg { stroke: rgba(255, 255, 255, 0.05); }
            .readiness-gauge .fg { stroke: #3b82f6; }
            .readiness-gauge .percent { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); font-size: 28px; font-weight: 800; font-family: 'Outfit', sans-serif; }
            
            .todo-list { list-style: none; padding: 0; margin-top: 32px; display: flex; flex-direction: column; gap: 10px; }
            .todo-list li { 
                font-size: 14px; 
                color: #94a3b8; 
                padding: 12px 16px; 
                border-radius: 12px;
                background: rgba(255,255,255,0.02);
                border: 1px solid transparent;
            }

            .highlight-success { 
                border-color: rgba(16, 185, 129, 0.3) !important; 
                box-shadow: 0 0 50px rgba(16, 185, 129, 0.1); 
            }
            .fg.success { stroke: #10b981; filter: drop-shadow(0 0 8px rgba(16, 185, 129, 0.5)); }
            .todo-list.success-list li.done { color: #10b981; background: rgba(16, 185, 129, 0.05); font-weight: 700; }
            .todo-list.success-list li.pending { opacity: 0.4; }
            
            .success-hero-card { 
                background: rgba(30, 41, 59, 0.4); 
                border-radius: 32px; 
                padding: 48px; 
                text-align: center; 
                backdrop-filter: blur(20px);
                border: 1px solid rgba(255,255,255,0.1);
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
            }
            .confetti-icon { font-size: 64px; margin-bottom: 24px; }
            .success-hero-card h1 { font-size: 36px; font-weight: 900; color: white; margin: 0 0 16px 0; font-family: 'Outfit', sans-serif; }
            .success-hero-card p { color: #94a3b8; line-height: 1.6; max-width: 320px; margin: 0 auto 32px; }
            
            .stats-row { display: flex; gap: 40px; margin-bottom: 40px; }
            .stat { display: flex; flex-direction: column; }
            .stat .val { font-size: 24px; font-weight: 900; color: #3b82f6; font-family: 'Outfit', sans-serif; }
            .stat .lbl { font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #64748b; font-weight: 800; }
            
            .btn-signout-premium { 
                background: rgba(239, 68, 68, 0.1); 
                border: 1px solid rgba(239, 68, 68, 0.2); 
                color: #ef4444; padding: 16px 32px; border-radius: 16px; 
                font-weight: 800; cursor: pointer; transition: all 0.2s;
                display: flex; align-items: center; gap: 12px;
            }
            .btn-signout-premium:hover { background: #ef4444; color: white; transform: translateY(-2px); box-shadow: 0 10px 20px rgba(239, 68, 68, 0.2); }
            .footer-note { font-size: 10px !important; text-transform: uppercase; letter-spacing: 2px; margin-top: 24px !important; opacity: 0.3; }
        `}</style>
    </div>
);

// --- Main Presentation ---

export default function PresentationExperience() {
    const [step, setStep] = useState(0);

    const slides = [
        {
            url: 'continuum.ch/',
            status: 'Displaying multilingual Home page with refined header spacing.',
            script: 'Welcome to Continuum — a digital platform for conscious legacy planning. Our interface is fully multilingual, intuitive, and adapts to you. Let’s enter the system.',
            component: SlideHome
        },
        {
            url: 'continuum.ch/login',
            status: 'Fast registration flow with OAuth and secure validation.',
            script: 'The registration process is lightning fast. Data is protected with Swiss-grade security. After login, we enter the personal profile, and navigation adapts instantly.',
            component: SlideAuth
        },
        {
            url: 'continuum.ch/profile',
            status: 'Legacy Readiness Index: 0% — Gamifying the planning journey.',
            script: 'In the updated profile, the system automatically calculates your Legacy Readiness Index. Our goal is to gamify the process, making planning engaging rather than a chore.',
            component: SlideProfile
        },
        {
            url: 'continuum.ch/documents',
            status: 'Encrypted document archive with status indicators (Draft/Ready).',
            script: 'All your documents go into a single secure archive. You instantly see the status: draft or ready, and can easily print or move to templates to create new ones.',
            component: SlideDocuments
        },
        {
            url: 'continuum.ch/tools/assets',
            status: 'Step-by-step Asset Wizard: Structured bank & digital tracking.',
            script: 'The Asset Builder is a step-by-step master. It structures everything: bank accounts, real estate, crypto wallets, and online accounts. Data is saved only locally or in a secure cloud.',
            component: SlideAssets
        },
        {
            url: 'continuum.ch/tools/digital',
            status: 'Creating Digital Time Capsules and Executor checklists.',
            script: "The 'Leave Behind' section lets you create digital time capsules — protected letters or videos. For your Executor, the system generates an interactive task list.",
            component: SlideLegacyOrDigital
        },
        {
            url: 'continuum.ch/profile',
            status: 'Success! Readiness Index updated to 75% after completed tasks.',
            script: 'As you can see, our readiness index has updated. Continuum brings all information together, turning planning into a structured path. Thanks for watching!',
            component: SlideFinal
        }
    ];

    const next = () => setStep(s => Math.min(s + 1, slides.length - 1));
    const prev = () => setStep(s => Math.max(s - 1, 0));

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'ArrowRight') next();
            if (e.key === 'ArrowLeft') prev();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const CurrentSlide = slides[step].component;

    return (
        <div className="presentation-wrapper">
            <AnimatePresence mode="wait">
                <motion.div
                    key={step}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="slide-anim-container"
                >
                    <BrowserFrame
                        url={slides[step].url}
                        status={slides[step].status}
                        script={slides[step].script}
                        onNext={next}
                        onPrev={prev}
                        currentStep={step}
                        totalSteps={slides.length}
                    >
                        <CurrentSlide />
                    </BrowserFrame>
                </motion.div>
            </AnimatePresence>

            <style>{`
        .presentation-wrapper {
          width: 100vw;
          height: 100vh;
          background: #020617;
          background-image: 
            radial-gradient(at 0% 0%, rgba(59, 130, 246, 0.1) 0px, transparent 50%),
            radial-gradient(at 100% 100%, rgba(139, 92, 246, 0.1) 0px, transparent 50%);
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Inter', system-ui, sans-serif;
          overflow: hidden;
        }
        .slide-anim-container {
          width: 100%;
          max-width: 1280px;
        }
      `}</style>
        </div>
    );
}
