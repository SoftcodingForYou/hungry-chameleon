import { useEffect, useState } from 'react';
import { loadSettings, saveSettings, type Settings } from './game/save';
import { setMusicEnabled, setMusicSoft, setSoundEnabled } from './system/audio';
import { fitStage } from './system/stage';
import { TitleScreen } from './components/TitleScreen';
import { SettingsPanel } from './components/SettingsPanel';
import { Play } from './components/Play';

type Screen = 'title' | 'play';

/** Test/preview hook: `?demo=play` goes straight to the game and saves nothing (options: see CLAUDE.md). */
function parseDemo(): URLSearchParams | null {
  const q = new URLSearchParams(location.search);
  return q.has('demo') ? q : null;
}

/** Fit the stage into the window. */
function useStageLayout() {
  const [layout, setLayout] = useState(() => fitStage(window.innerWidth, window.innerHeight));
  useEffect(() => {
    const fit = () => setLayout(fitStage(window.innerWidth, window.innerHeight));
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);
  return layout;
}

export function App() {
  const [demo] = useState(parseDemo);
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [screen, setScreen] = useState<Screen>(demo?.get('demo') === 'play' ? 'play' : 'title');
  const [showSettings, setShowSettings] = useState(false);
  const stage = useStageLayout();

  useEffect(() => {
    setSoundEnabled(settings.sound);
  }, [settings.sound]);
  useEffect(() => {
    setMusicEnabled(settings.music);
  }, [settings.music]);
  useEffect(() => {
    setMusicSoft(screen === 'play');
  }, [screen]);

  const changeSettings = (s: Settings) => {
    setSettings(s);
    if (!demo) saveSettings(s);
  };

  return (
    <div className="viewport">
      <div
        className={'stage' + (stage.h > stage.w ? ' portrait' : '') + (settings.upper ? ' upper' : '')}
        style={{ width: stage.w, height: stage.h, zoom: stage.scale }}
      >
        {screen === 'title' && <TitleScreen w={stage.w} h={stage.h} onStart={() => setScreen('play')} onSettings={() => setShowSettings(true)} />}
        {screen === 'play' && (
          <Play demo={demo} paused={showSettings} w={stage.w} h={stage.h} onSettings={() => setShowSettings(true)} onExit={() => setScreen('title')} />
        )}
        {showSettings && (
          <SettingsPanel
            settings={settings}
            onChange={changeSettings}
            onClose={() => setShowSettings(false)}
            onExit={
              screen === 'play'
                ? () => {
                    setShowSettings(false);
                    setScreen('title');
                  }
                : undefined
            }
          />
        )}
      </div>
    </div>
  );
}
