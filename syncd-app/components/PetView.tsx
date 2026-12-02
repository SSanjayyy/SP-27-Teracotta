
import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

import { PetCharacter, type PetMood } from '@/components/PetCharacter';
import { type ColorKey, type Mood, type PetStage } from '@/lib/pet';

type Props = {
  stage: PetStage;
  mood: Mood;
  colorKey: ColorKey;
  missedDays?: number;
  growth?: number;
  reactKey?: number;
  size?: number;
  characterSize?: number;
};

const MOOD_MAP: Record<Mood, PetMood> = {
  joyful: 'excited',
  calm: 'happy',
  sleepy: 'sleepy',
  fired_up: 'excited',
  thoughtful: 'happy',
};

export function PetView({
  stage,
  mood,
  colorKey,
  missedDays = 0,
  growth = 0,
  reactKey,
  size = 1,
  characterSize = 220,
}: Props) {
  const breathe = useRef(new Animated.Value(0)).current;
  const hop = useRef(new Animated.Value(0)).current;
  const zzz = useRef(new Animated.Value(0)).current;

  const sleeping = missedDays > 0;
  const characterMood: PetMood = sleeping ? 'sleepy' : MOOD_MAP[mood];

  // Keep the genre color prop compatible with the team's screens.
  // The original character artwork retains its designed colors.
  void colorKey;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(breathe, {
          toValue: 0,
          duration: 1500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    loop.start();
    return () => loop.stop();
  }, [breathe]);

  useEffect(() => {
    if (!sleeping) {
      zzz.setValue(0);
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(zzz, {
          toValue: 1,
          duration: 2500,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(zzz, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );

    loop.start();
    return () => loop.stop();
  }, [sleeping, zzz]);

  useEffect(() => {
    if (reactKey === undefined) return;

    hop.setValue(0);

    const bounces = mood === 'joyful' ? 2 : 1;
    const height =
      mood === 'fired_up' ? 1 : mood === 'calm' || mood === 'sleepy' ? 0.35 : 0.6;

    const one = Animated.sequence([
      Animated.timing(hop, {
        toValue: height,
        duration: 220,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(hop, {
        toValue: 0,
        duration: 260,
        easing: Easing.bounce,
        useNativeDriver: true,
      }),
    ]);

    Animated.sequence(Array.from({ length: bounces }, () => one)).start();
  }, [reactKey, mood, hop]);

  const scaleY = breathe.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.04],
  });

  const scaleX = breathe.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.97],
  });

  const translateY = hop.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -40],
  });

  return (
    <View
      style={[styles.stage, { transform: [{ scale: size }] }]}
      accessible
      accessibilityLabel={`Your pet, ${stage}, feeling ${
        sleeping ? 'sleepy' : mood.replace('_', ' ')
      }`}
    >
      {sleeping ? (
        <Animated.Text
          style={[
            styles.zzz,
            {
              opacity: zzz.interpolate({
                inputRange: [0, 0.2, 0.8, 1],
                outputRange: [0, 1, 1, 0],
              }),
              transform: [
                {
                  translateY: zzz.interpolate({
                    inputRange: [0, 1],
                    outputRange: [10, -30],
                  }),
                },
              ],
            },
          ]}
        >
          z z z
        </Animated.Text>
      ) : null}

      <Animated.View
        style={{ transform: [{ translateY }, { scaleX }, { scaleY }] }}
      >
        <PetCharacter
          stage={stage}
          mood={characterMood}
          growth={growth}
          size={characterSize}
          maxHeight={PET_MAX_HEIGHT}
        />
      </Animated.View>

      <View style={styles.shadow} />
    </View>
  );
}

// Leaves room for the shadow under the pet inside the 280 tall stage.
const PET_MAX_HEIGHT = 250;

const styles = StyleSheet.create({
  stage: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: 280,
    width: 280,
  },
  shadow: {
    width: 110,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(0,0,0,0.25)',
    marginTop: 6,
  },
  zzz: {
    position: 'absolute',
    top: 10,
    right: 30,
    color: '#C2CFED',
    fontSize: 20,
    fontWeight: '700',
  },
});
