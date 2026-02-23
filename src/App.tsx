import React, { useState } from 'react';
import PresentationExperience from './PresentationExperience';
import PresentationReel from './legacy/PresentationReel';

export default function App() {
    const [view, setView] = useState<'interactive' | 'reel'>('interactive');

    return (
        <div className="app-container">
            <div className="view-switcher">
                <button
                    className={view === 'interactive' ? 'active' : ''}
                    onClick={() => setView('interactive')}
                >
                    ✨ Interactive Demo
                </button>
                <button
                    className={view === 'reel' ? 'active' : ''}
                    onClick={() => setView('reel')}
                >
                    🎞 Video Reel (Legacy)
                </button>
            </div>

            {view === 'interactive' ? <PresentationExperience /> : <PresentationReel />}

            <style>{`
                .view-switcher {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    display: flex;
                    gap: 10px;
                    z-index: 9999;
                    background: rgba(15, 23, 42, 0.6);
                    backdrop-filter: blur(12px);
                    padding: 6px;
                    border-radius: 12px;
                    border: 1px solid rgba(255, 255, 255, 0.1);
                }
                .view-switcher button {
                    background: none;
                    border: none;
                    color: #94a3b8;
                    padding: 8px 16px;
                    border-radius: 8px;
                    font-size: 13px;
                    font-weight: 700;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                .view-switcher button.active {
                    background: #3b82f6;
                    color: white;
                    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
                }
                .view-switcher button:hover:not(.active) {
                    background: rgba(255, 255, 255, 0.05);
                    color: white;
                }
            `}</style>
        </div>
    );
}
