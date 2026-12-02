import { useId, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import * as art from '@/components/petArt';
import { PET_COLORS, type ColorKey } from '@/lib/pet';

export type PetStage = 'egg' | 'baby' | 'grown';
export type PetMood = 'happy' | 'sad' | 'sleepy' | 'excited';

// The blues in Donalthea's art, darkest to lightest. The headphones (and the music note)
// use these, so swapping them gives each genre its own headphone color.
const ART_BLUES = { darkest: '#167EAE', dark: '#0284C7', main: '#349CD2', light: '#67B5DD' };

function mix(hex: string, toward: string, amount: number): string {
  const a = parseInt(hex.slice(1), 16);
  const b = parseInt(toward.slice(1), 16);
  const channel = (shift: number) => {
    const from = (a >> shift) & 255;
    const to = (b >> shift) & 255;
    return Math.round(from + (to - from) * amount);
  };
  return `#${((channel(16) << 16) | (channel(8) << 8) | channel(0)).toString(16).padStart(6, '0')}`;
}

function tint(xml: string, colorKey: ColorKey): string {
  // Blue is the art's own color, so it stays exactly as drawn.
  if (colorKey === 'blue') return xml;
  const main = (PET_COLORS[colorKey] ?? PET_COLORS.green).main;
  const swap: Record<string, string> = {
    [ART_BLUES.darkest]: mix(main, '#000000', 0.35),
    [ART_BLUES.dark]: mix(main, '#000000', 0.2),
    [ART_BLUES.main]: main,
    [ART_BLUES.light]: mix(main, '#FFFFFF', 0.3),
  };
  return xml.replace(/#[0-9A-Fa-f]{6}/g, (color) => swap[color.toUpperCase()] ?? color);
}

function pickArt(stage: PetStage, mood: PetMood, growth: number): art.PetArt {
  if (stage === 'egg') return growth > 0 ? art.eggHatching : art.egg;
  if (stage === 'grown') return art.grown;
  return art[mood];
}

type Props = {
  stage?: PetStage;
  mood?: PetMood;
  size?: number;
  growth?: number;
  /** Genre color for the headphones. */
  colorKey?: ColorKey;
  /** Tallest the picture may be. Tall art like the egg shrinks to fit instead of spilling out. */
  maxHeight?: number;
};

export function PetCharacter({
  stage = 'baby',
  mood = 'happy',
  size = 220,
  growth = 0,
  colorKey = 'blue',
  maxHeight,
}: Props) {
  const drawing = pickArt(stage, mood, growth);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');

  // Gradient ids get a per-pet suffix so two pets on one screen don't share gradients.
  const xml = useMemo(
    () => tint(drawing.xml, colorKey).replace(/(id="|url\(#)([^")]+)/g, `$1$2_${uid}`),
    [drawing, colorKey, uid]
  );

  const ratio = drawing.width / drawing.height;
  const height = maxHeight ? Math.min(size / ratio, maxHeight) : size / ratio;

  return (
    <View style={[styles.wrap, { width: height * ratio, height }]}>
      <SvgXml xml={xml} width="100%" height="100%" />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
