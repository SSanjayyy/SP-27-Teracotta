
import { Image, StyleSheet, View } from 'react-native';

export type PetStage = 'egg' | 'baby' | 'grown';
export type PetMood = 'happy' | 'sad' | 'sleepy' | 'excited';

const characterImages = {
  egg: require('../assets/companion/egg.png'),
  eggHatching: require('../assets/companion/egg_hatching.png'),
  baby: {
    happy: require('../assets/companion/baby_happy.png'),
    sad: require('../assets/companion/baby_sad.png'),
    sleepy: require('../assets/companion/baby_sleepy.png'),
    excited: require('../assets/companion/baby_excited.png'),
  },
  grown: require('../assets/companion/grown_up.png'),
};

type Props = {
  stage?: PetStage;
  mood?: PetMood;
  size?: number;
  growth?: number;
  /** Tallest the picture may be. Tall art like the egg shrinks to fit instead of spilling out. */
  maxHeight?: number;
};

export function PetCharacter({
  stage = 'baby',
  mood = 'happy',
  size = 220,
  growth = 0,
  maxHeight,
}: Props) {
  const source =
    stage === 'egg'
      ? growth > 0
        ? characterImages.eggHatching
        : characterImages.egg
      : stage === 'grown'
        ? characterImages.grown
        : characterImages.baby[mood];

  const ratio =
    stage === 'egg'
      ? growth > 0 ? 235 / 398 : 235 / 398
      : stage === 'grown'
        ? 300 / 435
        : mood === 'excited'
          ? 308 / 376
          : mood === 'sleepy'
            ? 257 / 357
            : mood === 'sad'
              ? 291 / 340
              : 229 / 340;

  const height = maxHeight ? Math.min(size / ratio, maxHeight) : size / ratio;

  return (
    <View style={[styles.wrap, { width: height * ratio, height }]}>
      <Image source={source} resizeMode="contain" style={styles.image} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
