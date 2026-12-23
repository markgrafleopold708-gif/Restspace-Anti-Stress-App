import { memo, useEffect } from 'react';
import { Image, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { beds, NAMES, type FlowerId, type Spot } from '@/logic/garden';
import { B, BED, fromLeft, PLANTS } from './place';

/** Alle fertigen Blumen. Die neue fliegt von der Mitte an ihren Platz. */
export const Beds = memo(function Beds({ grown, fresh }: { grown: FlowerId[]; fresh: boolean }) {
  const all = beds(grown);
  const last = (grown.length - 1) % Math.max(1, all.length);
  return (
    <View accessible={all.length > 0} role="img" aria-label={`${grown.length === 1 ? 'Eine Blume' : `${grown.length} Blumen`} in deinem Garten: ${[...new Set(grown)].map((k) => NAMES[k]).join(', ')}`} pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}>
      {all.map((b) => <Flower key={`${b.index}-${b.kind}`} spot={b} kind={b.kind} arrives={fresh && b.index === last} />)}
    </View>
  );
});

function Flower({ spot, kind, arrives }: { spot: Spot; kind: FlowerId; arrives: boolean }) {
  const { width } = useWindowDimensions();
  const w = 15 * spot.k;
  const left = fromLeft(width, spot.x);
  const way = useSharedValue(arrives ? 1 : 0);
  const squash = useSharedValue(1);
  useEffect(() => {
    if (!arrives) return;
    way.set(withTiming(0, { duration: 750, easing: Easing.inOut(Easing.cubic) }, () => {
      'worklet';
      squash.set(withSequence(withTiming(0.8, { duration: 70 }), withTiming(1.08, { duration: 130 }), withTiming(1, { duration: 120 })));
    }));
  }, [arrives, squash, way]);
  const style = useAnimatedStyle(() => {
    const t = way.get();
    const big = 1 + (11 / spot.k - 1) * t;
    return { transform: [{ translateX: (width / 2 - left) * t }, { translateY: (spot.y - BED.y) * B * t - 220 * t * (1 - t) }, { scaleX: big }, { scaleY: big * squash.get() }] };
  });
  return (
    <Animated.View testID="blume" style={[{ position: 'absolute', left: left - w / 2, bottom: spot.y * B, width: w, height: 2 * w, transformOrigin: 'bottom', zIndex: arrives ? 1 : 0 }, style]}>
      <Image source={PLANTS[kind][4]} fadeDuration={0} style={{ width: w, height: 2 * w }} />
    </Animated.View>
  );
}
