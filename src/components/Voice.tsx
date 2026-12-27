import React, { useEffect, useRef, useState } from 'react';
import { Mic, Square, X, Volume2 } from 'lucide-react';

export function MicButton({ value, onChange, hindi }: { value: string; onChange: (v: string) => void; hindi: boolean }) {
  const [on, setOn] = useState(false);
  const [error, setError] = useState('');
  const rec = useRef<any>(null);
  const before = useRef('');
  useEffect(() => () => rec.current?.abort(), []);

  const start = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return setError('Voice typing is not supported in this browser. Try Chrome.');
    const r = new SR();
    r.lang = hindi ? 'hi-IN' : 'en-IN';
    r.interimResults = true;
    r.continuous = true;
    before.current = value;
    r.onresult = (e: any) => {
      const said = Array.from(e.results as any).map((x: any) => x[0].transcript).join('');
      onChange(`${before.current} ${said}`.trim());
    };
    r.onerror = (e: any) =>
      e.error !== 'aborted' && setError(e.error === 'not-allowed' ? 'Please allow microphone access.' : 'Could not hear you. Please try again.');
    r.onend = () => setOn(false);
    rec.current = r;
    setError('');
    r.start();
    setOn(true);
  };
  const cancel = () => {
    if (rec.current) { rec.current.onresult = null; rec.current.abort(); }
    onChange(before.current);
    setOn(false);
  };

  return (
    <div className="relative flex gap-1">
      <button type="button" onClick={on ? () => rec.current.stop() : start} aria-label={on ? 'Stop recording' : 'Speak'}
        className={`p-3 rounded-xl border border-sage-200 ${on ? 'bg-red-600 text-white animate-pulse' : 'bg-white'}`}>
        {on ? <Square size={16} /> : <Mic size={16} />}
      </button>
      {on && <button type="button" onClick={cancel} aria-label="Cancel recording" className="p-2"><X size={16} /></button>}
      {(on || error) && <span role="status" className="absolute bottom-full right-0 mb-2 w-52 rounded-lg bg-white border p-2 text-xs">{on ? 'Recording…' : error}</span>}
    </div>
  );
}

export function ReadAloud({ text }: { text: string }) {
  if (!('speechSynthesis' in window)) return null;
  const toggle = () => {
    const s = window.speechSynthesis;
    if (s.speaking) return s.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/\*\*/g, ''));
    u.lang = /[\u0900-\u097F]/.test(text) ? 'hi-IN' : 'en-IN';
    s.speak(u);
  };
  return <button type="button" onClick={toggle} aria-label="Read aloud or stop" className="mt-1 p-1 opacity-70"><Volume2 size={16} /></button>;
}
