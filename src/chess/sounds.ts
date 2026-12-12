export type SoundEffectName =
  | 'move'
  | 'capture'
  | 'check'
  | 'game-start'
  | 'ui-click';

const SOUND_PATHS: Record<SoundEffectName, string> = {
  move: '/sounds/move.mp3',
  capture: '/sounds/capture.mp3',
  check: '/sounds/check.mp3',
  'game-start': '/sounds/game-start.mp3',
  'ui-click': '/sounds/ui-click.mp3',
};

const audioCache: Partial<Record<SoundEffectName, HTMLAudioElement>> = {};

export function preloadSounds(): void {
  if (typeof window === 'undefined') return;
  (Object.keys(SOUND_PATHS) as SoundEffectName[]).forEach((key) => {
    if (!audioCache[key]) {
      const audio = new Audio(SOUND_PATHS[key]);
      audio.preload = 'auto';
      audioCache[key] = audio;
    }
  });
}

export function playSound(name: SoundEffectName, muted = false): void {
  if (muted || typeof window === 'undefined') return;
  try {
    const base = audioCache[name] ?? new Audio(SOUND_PATHS[name]);
    audioCache[name] = base;
    const instance = base.cloneNode(true) as HTMLAudioElement;
    instance.volume = name === 'ui-click' ? 0.55 : 0.8;
    void instance.play().catch(() => {
      // Ignore browser autoplay restrictions before first user gesture
    });
  } catch {
    // Ignore audio playback errors
  }
}
