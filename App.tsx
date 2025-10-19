import React, { useState, useMemo, useEffect } from 'react';
import WorldMap from './components/WorldMap';
import GameScreen from './components/GameScreen';
import { Operation } from './types';
import { RabbitIcon, SoundOnIcon, SoundOffIcon } from './components/icons';

// Audio files - Using more reliable sources
const MAP_MUSIC_URL = 'https://cdn.pixabay.com/download/audio/2022/08/17/audio_3136261271.mp3';
const GAME_MUSIC_URL = 'https://cdn.pixabay.com/download/audio/2022/02/21/audio_eb36149174.mp3';


const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<'map' | 'game'>('map');
  const [selectedOperation, setSelectedOperation] = useState<Operation | 'RANDOM' | null>(null);
  const [isMuted, setIsMuted] = useState(true); // Start muted to be user-friendly

  // Memoize audio objects to avoid re-creation on re-renders
  const mapMusic = useMemo(() => new Audio(MAP_MUSIC_URL), []);
  const gameMusic = useMemo(() => new Audio(GAME_MUSIC_URL), []);

  // Set loop property once
  useEffect(() => {
      mapMusic.loop = true;
      gameMusic.loop = true;
  }, [mapMusic, gameMusic]);
  
  // Music playback logic based on screen and mute state
  useEffect(() => {
    const playMusic = async (music: HTMLAudioElement) => {
        if (!isMuted) {
            try {
                // Resetting current time allows music to restart if it was paused and user navigates back
                music.currentTime = 0;
                await music.play();
            } catch (error) {
                console.log("Audio playback was prevented by the browser.");
            }
        }
    };

    const pauseMusic = (music: HTMLAudioElement) => {
        music.pause();
    };

    if (currentScreen === 'map') {
        playMusic(mapMusic);
        pauseMusic(gameMusic);
    } else if (currentScreen === 'game') {
        playMusic(gameMusic);
        pauseMusic(mapMusic);
    }

    // Cleanup on component unmount
    return () => {
        pauseMusic(mapMusic);
        pauseMusic(gameMusic);
    };
  }, [currentScreen, isMuted, mapMusic, gameMusic]);

  // Handle mute/unmute
  const toggleMute = () => {
    setIsMuted(prev => {
        const nextMutedState = !prev;
        if (nextMutedState) {
            mapMusic.pause();
            gameMusic.pause();
        } else {
            // If unmuting, resume music for the current screen
            if (currentScreen === 'map') mapMusic.play().catch(e => console.log("Audio play failed", e));
            if (currentScreen === 'game') gameMusic.play().catch(e => console.log("Audio play failed", e));
        }
        return nextMutedState;
    });
  };

  const handleSelectOperation = (operation: Operation | 'RANDOM') => {
    setSelectedOperation(operation);
    setCurrentScreen('game');
  };

  const handleBackToMap = () => {
    setCurrentScreen('map');
    setSelectedOperation(null);
  };

  return (
    <div className="min-h-screen bg-amber-100/50 flex flex-col items-center justify-center p-4 selection:bg-orange-500 selection:text-white">
      <header className="absolute top-0 left-0 w-full p-4 flex items-center justify-between">
        <div className="flex-1"></div> {/* Spacer */}
        <div className="flex items-center gap-3 bg-white/80 backdrop-blur-sm p-3 rounded-2xl shadow-md flex-1 justify-center">
           <RabbitIcon className="h-10 w-10 text-orange-500" />
            <h1 className="text-3xl font-display text-orange-600 tracking-wider">
                Mathy Adventure
            </h1>
        </div>
        <div className="flex-1 flex justify-end">
            <button 
                onClick={toggleMute} 
                className="p-3 bg-white/80 backdrop-blur-sm rounded-full shadow-md text-orange-600 hover:bg-orange-100 transition-colors"
                aria-label={isMuted ? 'Unmute sound' : 'Mute sound'}
            >
                {isMuted ? <SoundOffIcon className="h-6 w-6"/> : <SoundOnIcon className="h-6 w-6"/>}
            </button>
        </div>
      </header>
      <main className="w-full max-w-4xl mt-24">
        {currentScreen === 'map' && <WorldMap onSelectOperation={handleSelectOperation} />}
        {currentScreen === 'game' && selectedOperation && (
          <GameScreen operation={selectedOperation} onBack={handleBackToMap} isMuted={isMuted} />
        )}
      </main>
    </div>
  );
};

export default App;