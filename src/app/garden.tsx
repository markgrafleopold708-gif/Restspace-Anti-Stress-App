import { useKeepAwake } from 'expo-keep-awake';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Image, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, FadeIn, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { Button } from '@/components/button';
import { Beds } from '@/components/garden/beds';
import { Bloom } from '@/components/garden/bloom';
import { Choose } from '@/components/garden/choose';
import { B, BED, fromLeft, HEAD, KIESEL, PACKS, PLANTS } from '@/components/garden/place';
import { Pour } from '@/components/garden/pour';
import { Scenery } from '@/components/garden/scenery';
import { Hole, Soil } from '@/components/garden/soil';
import { Drop } from '@/components/icons';
import { usePagePadding } from '@/components/page';
import { Headline, PixelText } from '@/components/pixel-text';
import { goBack, TopBar } from '@/components/top-bar';
import { useToday } from '@/hooks/use-today';
import { daysText, keep, NAMES, phaseOf, plant, restLine, water, type FlowerId } from '@/logic/garden';
import { exhaleTap, strongThud, thud } from '@/logic/haptics';
import { garden, settings } from '@/logic/personal';
import { type } from '@/theme';

const CAN = 6;
const PACK = 6;
/** Ab so vielen Blumen wächst Kiesel selbst eine auf dem Kopf. */
const CROWN = 5;

export default function GardenPage() {
  useKeepAwake();
  const { vibration } = settings.use();
  const g = garden.use();
  const today = useToday();
  const { top, bottom } = usePagePadding();
  const { width, height } = useWindowDimensions();
  // Bis die Erde fest ist, steht der Samen nur hier. Wer vorher geht, sucht sich einfach neu ein Päckchen aus.
  const [sowing, setSowing] = useState<{ kind: FlowerId; step: 'sow' | 'press' } | null>(null);
  const [open, setOpen] = useState(false); // ist die Blüte schon aufgegangen?
  const [fresh, setFresh] = useState(false);
  const base = phaseOf(g, today);
  const phase = base === 'choose' && sowing ? sowing.step : base;

  const warm = useSharedValue(0);
  const wet = useSharedValue(0);
  const grow = useSharedValue(1);
  const hop = useSharedValue(0);
  const breath = useSharedValue(0);
  useEffect(() => { breath.set(withRepeat(withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.quad) }), -1, true)); }, [breath]);

  const jump = useCallback((high: number, times = 1) => {
    hop.set(withRepeat(withSequence(withTiming(-high, { duration: 130 + high, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 130 + high, easing: Easing.in(Easing.quad) })), times));
  }, [hop]);

  const watered = useCallback(() => {
    const next = water(garden.get(), today);
    garden.set(next);
    wet.set(withTiming(0, { duration: 1500 }));
    if (next.growing?.stage === 4) return; // Der große Moment übernimmt.
    grow.set(withSequence(withTiming(0.7, { duration: 1 }), withSpring(1, { damping: 8, stiffness: 140 })));
    if (vibration) { strongThud(); setTimeout(thud, 120); }
    jump(26, 2);
  }, [grow, jump, today, vibration, wet]);
  const drank = useCallback((part: number) => { wet.set(withTiming(part, { duration: 200 })); }, [wet]);
  const sown = useCallback(() => setSowing((s) => s && { ...s, step: 'press' }), []);
  const pressed = useCallback(() => {
    if (sowing) garden.set(plant(garden.get(), sowing.kind));
    setSowing(null);
  }, [sowing]);
  const opened = useCallback(() => { setOpen(true); jump(46, 6); }, [jump]);
  const landing = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(landing.current), []);
  const settle = () => {
    setFresh(true);
    setOpen(false);
    garden.set(keep(garden.get()));
    warm.set(withTiming(0, { duration: 1400 }));
    if (vibration) landing.current = setTimeout(strongThud, 750);
  };

  const kind = g.growing?.kind;
  const name = kind && NAMES[kind];
  const [title, text] = ({
    choose: ['Was pflanzt du?', 'Such dir ein Päckchen aus.'],
    sow: ['Samen streuen', 'Halt das Päckchen über das Loch.'],
    press: ['Erde andrücken', 'Tipp drauf, bis alles fest ist.'],
    water: ['Dein Garten', 'Halt den Finger drauf und gieß.'],
    bloom: open ? ['Gut gemacht!', `Deine ${name} blüht.\nVier Tage hast du dich um sie gekümmert.`] : ['', ''],
    rest: ['Dein Garten', restLine(g)],
  } as const)[phase];
  useEffect(() => { if (title) AccessibilityInfo.announceForAccessibility(`${title} ${text}`); }, [title, text]);

  const bedX = fromLeft(width, BED.x);
  const ground = height - BED.y * B;
  const kieselX = open ? 58 : fromLeft(width, KIESEL.x); // macht der großen Blume Platz
  const plantStyle = useAnimatedStyle(() => ({ transform: [{ scaleY: grow.get() * (1 + 0.05 * wet.get()) }, { scaleX: 2 - grow.get() }] }));
  const wetStyle = useAnimatedStyle(() => ({ opacity: 0.55 * wet.get() }));
  const kieselStyle = useAnimatedStyle(() => ({ transform: [{ translateY: hop.get() }, { scaleY: 1 + 0.025 * breath.get() }] }));
  const k = 12 * KIESEL.k;
  const happy = phase === 'rest';

  return (
    <View style={{ flex: 1, overflow: 'hidden' }}>
      <Scenery warm={warm} top={top} />
      <Beds grown={g.grown} fresh={fresh} />

      {phase === 'sow' && <View pointerEvents="none" style={[styles.bed, { left: bedX - 9 * B, bottom: BED.y * B }]}><Hole /></View>}
      {kind && phase !== 'bloom' && (
        <Animated.View testID={`pflanze-${g.growing!.stage}`} accessible role="img" aria-label={`Deine ${name}, Tag ${g.growing!.stage} von 4`} style={[{ position: 'absolute', left: bedX - 7.5 * BED.k, bottom: BED.y * B, width: 15 * BED.k, height: 30 * BED.k, transformOrigin: 'bottom' }, plantStyle]}>
          <Image source={PLANTS[kind][g.growing!.stage]} fadeDuration={0} style={{ width: 15 * BED.k, height: 30 * BED.k }} />
          <Animated.View style={[{ position: 'absolute', left: 3 * BED.k, bottom: 0, width: 9 * BED.k, height: BED.k, backgroundColor: '#1d1614' }, wetStyle]} />
        </Animated.View>
      )}
      {phase === 'bloom' && <Bloom kind={kind!} top={top} open={open} warm={warm} vibration={vibration} onOpen={opened} />}

      {phase !== 'choose' && (
        <Animated.View aria-hidden pointerEvents="none" style={[{ position: 'absolute', left: kieselX - k / 2, bottom: KIESEL.y * B - 5, width: k, height: k, transformOrigin: 'bottom' }, kieselStyle]}>
          {g.grown.length >= CROWN && !open && <Image source={require('@/assets/mitmachen/blume-kopf-4.png')} fadeDuration={0} style={{ position: 'absolute', left: k / 2 - 37.5, bottom: k - 1, width: 75, height: 150 }} />}
          <Image source={open ? require('@/assets/kiesel/springt.png') : happy ? require('@/assets/mitmachen/dach-froh.png') : require('@/assets/mitmachen/dach-wach.png')} fadeDuration={0} style={{ width: k, height: k }} />
        </Animated.View>
      )}

      {phase === 'sow' && (
        <Pour key="sow" target={bedX} ground={ground - 8} high={top + HEAD + 130} deep={ground - 70} color="#d9a95c" need={14} every={170} careful label="Samen ins Loch streuen" vibration={vibration} onDone={sown} tool={(t) => <Pack kind={sowing!.kind} tilted={t} />} />
      )}
      {phase === 'press' && <Soil left={bedX - 9 * B} bottom={BED.y * B} vibration={vibration} onTap={() => jump(14)} onDone={pressed} />}
      {phase === 'water' && (
        <Pour key="water" target={bedX} ground={ground} high={top + HEAD + 70} deep={ground - 40 - 40 * g.growing!.stage} color="#93b4d1" need={51} every={110} amount={2} label="Pflanze gießen" vibration={vibration} onHit={drank} onDone={watered} tool={(t) => (
          <Image source={t ? require('@/assets/mitmachen/kanne-giesst.png') : require('@/assets/mitmachen/kanne.png')} fadeDuration={0} style={{ position: 'absolute', left: -9, top: t ? -11 * CAN : -5 * CAN, width: 23 * CAN, height: 13 * CAN }} />
        )} />
      )}
      {phase === 'choose' && <Choose top={top} vibration={vibration} onOpen={(kind) => setSowing({ kind, step: 'sow' })} />}

      <View pointerEvents="box-none" style={[styles.words, { top }]}>
        {phase === 'bloom' ? <View style={{ height: 48 }} /> : <TopBar right={g.days > 0 && (
          <View accessible aria-label={`${daysText(g.days)} gegossen`} style={styles.days}><Drop /><PixelText size={25}>{daysText(g.days)}</PixelText></View>
        )} />}
        {title !== '' && (
          <Animated.View key={title} entering={FadeIn.duration(300)} pointerEvents="none">
            {open ? <Headline lines={[title]} size={66} /> : <PixelText size={42} align="center" outline={1} heading>{title}</PixelText>}
            <Text style={[type.body, { textAlign: 'center', marginTop: 4 }]}>{text}</Text>
          </Animated.View>
        )}
      </View>
      {open && phase === 'bloom' && <Animated.View entering={FadeIn.delay(1900).duration(400)} style={[styles.button, { bottom }]}><Button title="In den Garten setzen" color="#8a2f44" onPress={() => { if (vibration) exhaleTap(); settle(); }} /></Animated.View>}
      {phase === 'rest' && <Animated.View entering={FadeIn.delay(500).duration(300)} style={[styles.button, { bottom }]}><Button title="Fertig" color="#1c2a37" onPress={goBack} /></Animated.View>}
    </View>
  );
}

/** Das offene Päckchen dreht sich um seine Öffnung. */
function Pack({ kind, tilted }: { kind: FlowerId; tilted: boolean }) {
  const turn = useSharedValue(-75);
  useEffect(() => { turn.set(withTiming(tilted ? -130 : -75, { duration: 180 })); }, [tilted, turn]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get()}deg` }] }));
  return (
    <Animated.View style={[{ position: 'absolute', left: -10 * PACK, top: -4 * PACK, width: 20 * PACK, height: 28 * PACK, transformOrigin: [10 * PACK, 4 * PACK, 0] }, style]}>
      <Image source={PACKS[kind].open} fadeDuration={0} style={{ width: 20 * PACK, height: 28 * PACK }} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bed: { position: 'absolute', width: 18 * B, height: 3 * B },
  words: { position: 'absolute', left: 20, right: 20 },
  days: { height: 48, flexDirection: 'row', alignItems: 'center', gap: 6 },
  button: { position: 'absolute', left: 20, right: 20 },
});
