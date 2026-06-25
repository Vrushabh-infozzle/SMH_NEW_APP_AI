import { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  AccessibilityInfo,
  type LayoutChangeEvent,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import {
  useAudioPlayer,
  useAudioPlayerStatus,
  setAudioModeAsync,
} from 'expo-audio';
import { useQueryClient } from '@tanstack/react-query';
import { fonts, gradients } from '@starmagic/ui';
import { Icon, StarMark, LoadingView, ErrorView, Rise } from '@/shared/ui';
import { useServices } from '@/core/di';
import { useTrack } from '../hooks/use-track';
import { usePlayerStore } from '../stores/player.store';
import type { Track } from '../../domain/entities/track';

const PAGE = '#faf6ec', INK = '#1f1a12', MUTE = '#9a9079', GOLD = '#b8862f';
const ORB = 230, RING = 280, SKIP = 15;
const DEFAULT_TRACK_ID = 'freq-spa';

// starmagichealing.org's WAF returns 403 to the default "okhttp" User-Agent that
// expo-audio/ExoPlayer sends — present a browser UA so the CDN serves the audio.
const AUDIO_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36',
};

const fmt = (s: number) => {
  const v = Math.max(0, Math.floor(s));
  return `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`;
};

export function PlayerScreen() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const raw = Array.isArray(params.id) ? params.id[0] : params.id;
  const id = raw && raw.length > 0 ? raw : DEFAULT_TRACK_ID;
  const { data, isLoading, isError, refetch } = useTrack(id);

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <ErrorView message="Couldn't load this track." onRetry={() => void refetch()} />
      </View>
    );

  // Remount the player surface per track so the audio source + store are bound cleanly.
  return <PlayerSurface key={data.id} track={data} />;
}

function PlayerSurface({ track }: { track: Track }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const player = useAudioPlayer(
    track.audioUrl ? { uri: track.audioUrl, headers: AUDIO_HEADERS } : null,
    { updateInterval: 250 },
  );
  const status = useAudioPlayerStatus(player);

  const { player: playerService } = useServices();
  const queryClient = useQueryClient();
  const completedRef = useRef(false);

  const setCurrentTrack = usePlayerStore((s) => s.setCurrentTrack);
  const setPlaying = usePlayerStore((s) => s.setPlaying);
  const setPosition = usePlayerStore((s) => s.setPosition);
  const resetStore = usePlayerStore((s) => s.reset);

  const [reduceMotion, setReduceMotion] = useState(false);
  // While the user drags the scrubber we show the dragged value, not the live one.
  const [scrub, setScrub] = useState<number | null>(null);
  const [trackW, setTrackW] = useState(0);

  // Duration: prefer the live value once known, fall back to the fixture's.
  const duration = status.duration > 0 ? status.duration : track.durationSec;
  const livePos = Math.min(status.currentTime, duration);
  const position = scrub ?? livePos;
  const pct = duration > 0 ? Math.min(1, Math.max(0, position / duration)) : 0;

  // Configure the audio session + autoplay once on mount.
  useEffect(() => {
    void setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true });
    setCurrentTrack(track.id);
    player.play();
    return () => {
      // Stop THIS track's audio on unmount — otherwise (with shouldPlayInBackground)
      // it keeps playing under the next meditation, so every track sounds the same.
      try {
        player.pause();
      } catch {
        // player may already be released by expo-audio
      }
      resetStore();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // On natural finish → record the completion (server awards coins), refresh the coin/profile
  // caches, then show the reward screen. Fires once per playback (completedRef guard). F3.6.
  useEffect(() => {
    if (!status.didJustFinish || completedRef.current) return;
    completedRef.current = true;
    const durationSec = Math.round(duration);
    const idempotencyKey = `${track.id}-${Date.now()}`;
    void (async () => {
      const r = await playerService.completeSession(track.id, { durationSec, idempotencyKey });
      if (r.ok) {
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['rewards'] }),
          queryClient.invalidateQueries({ queryKey: ['home'] }),
          queryClient.invalidateQueries({ queryKey: ['profile'] }),
        ]);
      }
      router.replace('/rewards');
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status.didJustFinish]);

  // Reflect live playback into the UI-mirror store.
  useEffect(() => {
    setPlaying(status.playing);
  }, [status.playing, setPlaying]);
  useEffect(() => {
    if (scrub === null) setPosition(livePos);
  }, [livePos, scrub, setPosition]);

  // Respect reduced-motion.
  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((v) => mounted && setReduceMotion(v));
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (v) =>
      setReduceMotion(v),
    );
    return () => {
      mounted = false;
      sub.remove();
    };
  }, []);

  const toggle = () => {
    if (status.playing) player.pause();
    else player.play();
  };
  const seekBy = (delta: number) => {
    const next = Math.min(duration, Math.max(0, livePos + delta));
    void player.seekTo(next);
    setPosition(next);
  };
  const seekTo = (sec: number) => {
    void player.seekTo(sec);
    setPosition(sec);
  };

  // Scrubber drag: convert x within the bar to a time, commit on release.
  const onTrackLayout = (e: LayoutChangeEvent) => setTrackW(e.nativeEvent.layout.width);
  const scrubRef = useRef(0);
  const xToSec = (x: number) => {
    if (trackW <= 0) return 0;
    return (Math.min(trackW, Math.max(0, x)) / trackW) * duration;
  };
  const pan = Gesture.Pan()
    .minDistance(0)
    .onBegin((e) => {
      const s = xToSec(e.x);
      scrubRef.current = s;
      setScrub(s);
    })
    .onUpdate((e) => {
      const s = xToSec(e.x);
      scrubRef.current = s;
      setScrub(s);
    })
    .onEnd(() => {
      seekTo(scrubRef.current);
    })
    .onFinalize(() => {
      setScrub(null);
    })
    .runOnJS(true);

  const playing = status.playing;

  return (
    <LinearGradient colors={['#fffaf0', '#faf4e6', '#f3ead7']} locations={[0, 0.5, 1]} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={{ flex: 1 }}>
      <StatusBar style="dark" />
      {/* soft gold aura behind the orb (radial-gradient stand-in) */}
      <Aura />

      <View
        style={{
          flex: 1,
          paddingTop: insets.top + 12,
          paddingBottom: Math.max(insets.bottom, 16) + 20,
          paddingHorizontal: 26,
        }}
      >
        {/* TOP BAR */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Minimize" onPress={() => router.back()} style={styles.glass}>
            <Icon name="ChevronDown" size={22} color={INK} />
          </Pressable>
          <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, letterSpacing: 2.2, color: MUTE }}>
            NOW PLAYING
          </Text>
          <Pressable accessibilityRole="button" accessibilityLabel="More options" style={styles.glass}>
            <Icon name="MoreHorizontal" size={22} color={INK} />
          </Pressable>
        </View>

        {/* ORB + TITLE */}
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <BreathingOrb reduceMotion={reduceMotion} active={playing} />
          <Rise duration={600} delay={120} style={{ marginTop: 26, alignItems: 'center' }}>
            <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 11, letterSpacing: 2.2, color: GOLD }}>
              {track.kicker}
            </Text>
            <Text
              numberOfLines={1}
              style={{ fontFamily: fonts.serif, fontSize: 32, color: INK, marginTop: 8 }}
            >
              {track.title}
            </Text>
            <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 16, color: MUTE, marginTop: 10 }}>
              {track.subtitle}
            </Text>
          </Rise>
        </View>

        {/* PROGRESS */}
        <View>
          <GestureDetector gesture={pan}>
            <View accessibilityLabel="Seek" style={{ paddingVertical: 10 }}>
              <View onLayout={onTrackLayout} style={styles.trackBg}>
                <View style={{ width: `${pct * 100}%`, height: '100%', borderRadius: 3, overflow: 'hidden' }}>
                  <LinearGradient
                    colors={gradients.gold.colors}
                    locations={gradients.gold.locations}
                    start={gradients.gold.start}
                    end={gradients.gold.end}
                    style={StyleSheet.absoluteFill}
                  />
                </View>
                <View
                  style={[
                    styles.thumb,
                    { left: `${pct * 100}%`, transform: [{ translateX: -6 }, { translateY: -6 }] },
                  ]}
                />
              </View>
            </View>
          </GestureDetector>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 9 }}>
            <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, color: MUTE }}>{fmt(position)}</Text>
            <Text style={{ fontFamily: 'SpaceGrotesk_Medium', fontSize: 12, color: MUTE }}>
              -{fmt(Math.max(0, duration - position))}
            </Text>
          </View>

          {/* TRANSPORT */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 34, marginTop: 26 }}>
            <Pressable accessibilityRole="button" accessibilityLabel="Back 15 seconds" onPress={() => seekBy(-SKIP)} style={styles.ghost}>
              <Icon name="RotateCcw" size={24} color="#6b6250" />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={playing ? 'Pause' : 'Play'}
              onPress={toggle}
            >
              <LinearGradient
                colors={gradients.gold.colors}
                locations={gradients.gold.locations}
                start={gradients.gold.start}
                end={gradients.gold.end}
                style={styles.playBtn}
              >
                <Icon name={playing ? 'Pause' : 'Play'} size={28} color="#241804" fill="#241804" />
              </LinearGradient>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Forward 15 seconds" onPress={() => seekBy(SKIP)} style={styles.ghost}>
              <Icon name="RotateCw" size={24} color="#6b6250" />
            </Pressable>
          </View>
        </View>
      </View>
    </LinearGradient>
  );
}

/** Soft gold aura disc behind the orb — RN has no radial gradient on View, so use an SVG one. */
function Aura() {
  return (
    <View pointerEvents="none" style={styles.auraWrap}>
      <Svg width={460} height={460}>
        <Defs>
          <RadialGradient id="aura" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#fcb614" stopOpacity={0.18} />
            <Stop offset="62%" stopColor="#fcb614" stopOpacity={0} />
            <Stop offset="100%" stopColor="#fcb614" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={230} cy={230} r={230} fill="url(#aura)" />
      </Svg>
    </View>
  );
}

function BreathingOrb({ reduceMotion, active }: { reduceMotion: boolean; active: boolean }) {
  const breathe = useSharedValue(reduceMotion ? 1 : 0.92);
  const halo = useSharedValue(reduceMotion ? 1 : 0.9);
  const spin = useSharedValue(0);
  const spinR = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      breathe.value = 1;
      halo.value = 1;
      return;
    }
    breathe.value = withRepeat(withTiming(1.05, { duration: 3500, easing: Easing.inOut(Easing.ease) }), -1, true);
    halo.value = withRepeat(withTiming(1.15, { duration: 3500, easing: Easing.inOut(Easing.ease) }), -1, true);
    spin.value = withRepeat(withTiming(360, { duration: 40000, easing: Easing.linear }), -1, false);
    spinR.value = withRepeat(withTiming(-360, { duration: 60000, easing: Easing.linear }), -1, false);
    return () => {
      cancelAnimation(breathe);
      cancelAnimation(halo);
      cancelAnimation(spin);
      cancelAnimation(spinR);
    };
  }, [reduceMotion, breathe, halo, spin, spinR]);

  const orbStyle = useAnimatedStyle(() => ({ transform: [{ scale: breathe.value }] }));
  const haloStyle = useAnimatedStyle(() => ({
    transform: [{ scale: halo.value }],
    opacity: 0.6 + (halo.value - 0.9) * 1.6,
  }));
  const ringStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value}deg` }] }));
  const ring2Style = useAnimatedStyle(() => ({ transform: [{ rotate: `${spinR.value}deg` }] }));

  return (
    <View style={{ width: RING, height: RING, alignItems: 'center', justifyContent: 'center' }}>
      {/* outer orbit ring (faint solid r142 + dashed r118 with a traveling dot) */}
      <Animated.View style={[StyleSheet.absoluteFill, ringStyle]}>
        <Svg width={RING} height={RING} viewBox="0 0 300 300">
          <Circle cx={150} cy={150} r={142} fill="none" stroke="rgba(184,134,47,0.22)" strokeWidth={1} />
          <Circle cx={150} cy={150} r={118} fill="none" stroke="rgba(184,134,47,0.4)" strokeWidth={1} strokeDasharray="1 9" />
          <Circle cx={150} cy={8} r={3} fill="#c9a24f" />
        </Svg>
      </Animated.View>
      {/* counter-rotating dashed ring r124 */}
      <Animated.View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }, ring2Style]}>
        <Svg width={260} height={260} viewBox="0 0 260 260">
          <Circle cx={130} cy={130} r={124} fill="none" stroke="rgba(184,134,47,0.16)" strokeWidth={1} strokeDasharray="2 7" />
        </Svg>
      </Animated.View>

      {/* halo */}
      <Animated.View style={[styles.haloBox, haloStyle]}>
        <Svg width={ORB} height={ORB}>
          <Defs>
            <RadialGradient id="halo" cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="#fcb614" stopOpacity={0.35} />
              <Stop offset="68%" stopColor="#fcb614" stopOpacity={0} />
              <Stop offset="100%" stopColor="#fcb614" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={ORB / 2} cy={ORB / 2} r={ORB / 2} fill="url(#halo)" />
        </Svg>
      </Animated.View>

      {/* the orb */}
      <Animated.View style={[styles.orb, orbStyle]}>
        <Svg width={ORB} height={ORB} style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id="orb" cx="50%" cy="42%" r="62%">
              <Stop offset="0%" stopColor="#ffeac4" />
              <Stop offset="32%" stopColor="#d9a843" />
              <Stop offset="60%" stopColor="#9c6b1e" />
              <Stop offset="78%" stopColor="#9c6b1e" stopOpacity={0} />
              <Stop offset="100%" stopColor="#9c6b1e" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={ORB / 2} cy={ORB / 2} r={ORB / 2} fill="url(#orb)" />
        </Svg>
        <Rise dy={0} duration={500}>
          <StarMark size={64} color="rgba(255,255,255,0.92)" />
        </Rise>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  glass: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    borderColor: '#ece3d0',
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 4px 14px rgba(120,90,30,0.08)',
  },
  ghost: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 16px 38px rgba(184,134,47,0.5)',
  },
  auraWrap: {
    position: 'absolute',
    top: 150,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  trackBg: {
    height: 3,
    borderRadius: 3,
    backgroundColor: '#e7ddc8',
    justifyContent: 'center',
  },
  thumb: {
    position: 'absolute',
    top: '50%',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: GOLD,
    boxShadow: '0px 0px 8px rgba(184,134,47,0.6)',
  },
  haloBox: {
    position: 'absolute',
    width: ORB,
    height: ORB,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orb: {
    width: ORB,
    height: ORB,
    borderRadius: ORB / 2,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 20px 60px rgba(200,147,47,0.38)',
  },
});
