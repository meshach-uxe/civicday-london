/* Civic Day London — Tweaks panel */
const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "#8CE6A8",
  "motion": "full",
  "flags": true,
  "countdown": true
}/*EDITMODE-END*/;

function CivicTweaks() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  React.useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--accent', t.accent);
    root.dataset.motion = t.motion;
    root.dataset.countdown = t.countdown ? 'on' : 'off';
    root.dataset.flags = t.flags ? 'on' : 'off';
    window.dispatchEvent(new CustomEvent('civic-tweaks', { detail: { ...t } }));
  }, [t]);

  return (
    <TweaksPanel>
      <TweakSection label="Theme" />
      <TweakColor label="Accent" value={t.accent}
        options={['#8CE6A8', '#45D0E8', '#BFD9FF']}
        onChange={(v) => setTweak('accent', v)} />
      <TweakSection label="Motion" />
      <TweakRadio label="Intensity" value={t.motion}
        options={['full', 'calm']}
        onChange={(v) => setTweak('motion', v)} />
      <TweakToggle label="Unity ribbon" value={t.flags}
        onChange={(v) => setTweak('flags', v)} />
      <TweakSection label="Content" />
      <TweakToggle label="Countdown" value={t.countdown}
        onChange={(v) => setTweak('countdown', v)} />
    </TweaksPanel>
  );
}

ReactDOM.createRoot(document.getElementById('tweaks-root')).render(<CivicTweaks />);
