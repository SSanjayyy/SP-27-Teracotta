import { createContext, useContext, useState, type ReactNode } from 'react';

import type { CheckInResult, Mood } from '@/lib/pet';
import type { SpotifySong } from '@/lib/spotify';

// Shared state for the check-in modal: song (step 1) -> mood + note (step 2) -> result.
type CheckInDraft = {
  song: SpotifySong | null;
  setSong: (s: SpotifySong | null) => void;
  mood: Mood | null;
  setMood: (m: Mood | null) => void;
  note: string;
  setNote: (n: string) => void;
  result: CheckInResult | null;
  setResult: (r: CheckInResult | null) => void;
};

const Ctx = createContext<CheckInDraft | null>(null);

export function useCheckIn() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useCheckIn must be used inside app/check-in/');
  return ctx;
}

export function CheckInProvider({ children }: { children: ReactNode }) {
  const [song, setSong] = useState<SpotifySong | null>(null);
  const [mood, setMood] = useState<Mood | null>(null);
  const [note, setNote] = useState('');
  const [result, setResult] = useState<CheckInResult | null>(null);
  return (
    <Ctx.Provider value={{ song, setSong, mood, setMood, note, setNote, result, setResult }}>
      {children}
    </Ctx.Provider>
  );
}

