import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

import { PET_COLORS, type ColorKey, type Mood, type PetStage } from '@/lib/pet';

// PLACEHOLDER pet drawn with plain Views, so screens work before Donalthea's SVGs are exported.
// When syncd-app/assets/pet/*.svg land: add react-native-svg, swap <Body/> for
// egg_body / baby_body / grown_body (tinted with currentColor = PET_COLORS[colorKey].main)
// and <Face/> for face_<mood>.svg at each body's face anchor. Props stay the same.

const FACES: Record<Mood, { eyes: string; mouth: string }> = {
  joyful: { eyes: '^   ^', mouth: '◡' },
  calm: { eyes: '‿   ‿', mouth: '‿' },
  sleepy: { eyes: '–   –', mouth: 'o' },
  fired_up: { eyes: '•   •', mouth: '▽' },
  thoughtful: { eyes: '°   °', mouth: '~' },
};

const SHAPES: Record<PetStage, { w: number; h: number; r: number }> = {
  egg: { w: 120, h: 150, r: 70 },
  baby: { w: 130, h: 120, r: 60 },
  grown: { w: 170, h: 155, r: 75 },
};

type Props = {
  stage: PetStage;
  mood: Mood;
  colorKey: ColorKey;
  /** Days with no check-in. > 0 shows the sleepy face and a floating zzz (never sad). */
  missedDays?: number;
  /** Check-ins so far; on the egg, 1 and 2 show a crack. */
  growth?: number;
  /** Change this number to play the mood reaction once (e.g. after a check-in). */
  reactKey?: number;
  size?: number;
};

export function PetView({ stage, mood, colorKey, missedDays = 0, growth = 0, reactKey, size = 1 }: Props) {
  const breathe = useRef(new Animated.Value(0)).current;
  const hop = useRef(new Animated.Value(0)).current;
  const zzz = useRef(new Animated.Value(0)).current;

  const sleeping = missedDays > 0;
  const face = FACES[sleeping ? 'sleepy' : mood];
  const shape = SHAPES[stage];
  const color = PET_COLORS[colorKey] ?? PET_COLORS.green;

  // idle_breathe: slow squash and stretch, 3 s loop
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(breathe, { toValue: 0, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [breathe]);

  // sleepy_zzz: floats up, 2.5 s loop
  useEffect(() => {
    if (!sleeping) return;
    const loop = Animated.loop(
      Animated.timing(zzz, { toValue: 1, duration: 2500, easing: Easing.out(Easing.quad), useNativeDriver: true })
    );
    loop.start();
    return () => loop.stop();
  }, [sleeping, zzz]);

  // react_<mood>: simple version of Donalthea's specs (bounce / sway / hop)
  useEffect(() => {
    if (reactKey === undefined) return;
    hop.setValue(0);
    const bounces = mood === 'joyful' ? 2 : 1;
    const height = mood === 'fired_up' ? 1 : mood === 'calm' || mood === 'sleepy' ? 0.35 : 0.6;
    const one = Animated.sequence([
      Animated.timing(hop, { toValue: height, duration: 220, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(hop, { toValue: 0, duration: 260, easing: Easing.bounce, useNativeDriver: true }),
    ]);
    Animated.sequence(Array.from({ length: bounces }, () => one)).start();
  }, [reactKey, mood, hop]);

  const scaleY = breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] });
  const scaleX = breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 0.97] });
  const translateY = hop.interpolate({ inputRange: [0, 1], outputRange: [0, -40] });

  return (
    <View
      style={[styles.stage, { transform: [{ scale: size }] }]}
      accessible
      accessibilityLabel={`Your pet, ${stage}, feeling ${sleeping ? 'sleepy' : mood.replace('_', ' ')}`}
    >
      {sleeping ? (
        <Animated.Text
          style={[
            styles.zzz,
            {
              opacity: zzz.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 1, 1, 0] }),
              transform: [{ translateY: zzz.interpolate({ inputRange: [0, 1], outputRange: [10, -30] }) }],
            },
          ]}
        >
          z z z
        </Animated.Text>
      ) : null}

      <Animated.View style={{ transform: [{ translateY }, { scaleX }, { scaleY }] }}>
        <View
          style={[
            styles.body,
            {
              width: shape.w,
              height: shape.h,
              borderRadius: shape.r,
              backgroundColor: color.main,
              borderColor: 'rgba(0,0,0,0.25)',
            },
            stage === 'egg' && { borderTopLeftRadius: shape.r * 1.1, borderTopRightRadius: shape.r * 1.1 },
          ]}
        >
          <View style={[styles.highlight, { backgroundColor: color.light }]} />
          {stage === 'egg' && growth >= 1 ? <Text style={styles.crack}>{growth >= 2 ? '⟋⟍⟋⟍' : '⟋⟍'}</Text> : null}
          <Text style={styles.eyes}>{face.eyes}</Text>
          <Text style={styles.mouth}>{face.mouth}</Text>
        </View>
      </Animated.View>
      <View style={styles.shadow} />
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center', justifyContent: 'flex-end', height: 220, width: 220 },
  body: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    overflow: 'hidden',
  },
  highlight: {
    position: 'absolute',
    top: 14,
    left: 22,
    width: 26,
    height: 16,
    borderRadius: 10,
    opacity: 0.6,
  },
  crack: { position: 'absolute', top: 28, color: 'rgba(0,0,0,0.35)', fontSize: 16, letterSpacing: -2 },
  eyes: { color: '#1b1b1b', fontSize: 22, fontWeight: '800', marginTop: 10 },
  mouth: { color: '#1b1b1b', fontSize: 22, fontWeight: '800', marginTop: -4 },
  shadow: {
    width: 110,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(0,0,0,0.25)',
    marginTop: 6,
  },
  zzz: { position: 'absolute', top: 10, right: 30, color: '#C2CFED', fontSize: 20, fontWeight: '700' },
});
