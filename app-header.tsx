import React, { useRef, useState } from 'react';

const AppHeader = () => {
    const [isPlaying, setIsPlaying] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const handleAudioControl = () => {
        if (isPlaying) {
            audioRef.current?.pause();
        } else {
            audioRef.current?.play();
        }
        setIsPlaying(!isPlaying);
    };

    return (
        <header className="flex flex-col items-start gap-3">
            <h1 className="text-xl font-bold">Veda Samrakshanam</h1>
            <button
                type="button"
                onClick={handleAudioControl}
                className="inline-flex items-center gap-2 rounded-full bg-sky-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-sky-300 transition hover:bg-sky-700 focus:outline-none focus:ring-4 focus:ring-sky-200"
                aria-label={isPlaying ? 'Pause header audio' : 'Play header audio'}
            >
                {isPlaying ? 'Pause audio' : 'Play audio'}
            </button>
            <audio ref={audioRef} src="/Vedha_Samrakshanam_v2.mp3" preload="auto" className="hidden" />
        </header>
    );
};

export default AppHeader;