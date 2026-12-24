import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { toggleSound, useSound } from '../utils/sound';

export default function SoundButton({ size = 18, ...rest }) {
  const on = useSound();
  const Icon = on ? Volume2 : VolumeX;
  return (
    <button type="button" onClick={toggleSound} aria-label={on ? 'Turn sounds off' : 'Turn sounds on'} {...rest}>
      <span key={String(on)}><Icon size={size} strokeWidth={size > 18 ? 1.8 : 2} aria-hidden="true" /></span>
    </button>
  );
}
