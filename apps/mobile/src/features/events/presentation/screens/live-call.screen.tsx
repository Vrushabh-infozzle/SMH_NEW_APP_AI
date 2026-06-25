import { View, Text, Pressable, ScrollView } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, glow, gradients } from '@starmagic/ui';
import { Icon, KenBurnsImage } from '@/shared/ui';

const PAGE = '#faf6ec';
const CARD = '#fff';
const LINE = '#efe7d6';
const INK = '#1f1a12';
const MUTE = '#8c8270';
const GOLD = '#b8862f';

const HERO_IMG = 'https://picsum.photos/seed/smh-mandala/900/600';
const HOST_IMG = 'https://i.pravatar.cc/120?img=15';

export function LiveCallScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const leave = () =>
    router.canGoBack() ? router.back() : router.replace('/workshops' as never);

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="light" />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 150 }}
        showsVerticalScrollIndicator={false}
      >
        {/* HERO */}
        <View style={{ position: 'relative', height: 320 }}>
          <KenBurnsImage
            source={{ uri: HERO_IMG }}
            style={{ width: '100%', height: '100%' }}
            contentFit="cover"
          />
          <LinearGradient
            colors={[
              'rgba(20,12,2,0.4)',
              'rgba(20,12,2,0)',
              'rgba(250,246,236,0.2)',
              PAGE,
            ]}
            locations={[0, 0.38, 0.84, 1]}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          />

          {/* TOP NAV BUTTONS */}
          <View
            style={{
              position: 'absolute',
              top: insets.top + 8,
              left: 22,
              right: 22,
              flexDirection: 'row',
              justifyContent: 'space-between',
            }}
          >
            <Pressable onPress={leave} style={glassBtn}>
              <Icon name="ChevronLeft" size={19} color="#fff" />
            </Pressable>
            <Pressable style={glassBtn}>
              <Icon name="Share2" size={18} color="#fff" />
            </Pressable>
          </View>

          {/* LIVE NOW BADGE */}
          <View
            style={{
              position: 'absolute',
              left: 22,
              top: 100,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 7,
              paddingHorizontal: 13,
              paddingVertical: 6,
              borderRadius: 999,
              backgroundColor: '#c0563f',
            }}
          >
            <View
              style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: '#fff' }}
            />
            <Text
              style={{
                fontFamily: 'SpaceGrotesk_Bold',
                fontSize: 11,
                letterSpacing: 0.05 * 11,
                color: '#fff',
              }}
            >
              LIVE NOW
            </Text>
          </View>
        </View>

        {/* BODY CONTENT */}
        <View style={{ paddingHorizontal: 26, paddingTop: 4 }}>
          {/* TITLE */}
          <Text
            style={{
              fontFamily: 'InstrumentSerif_Italic',
              fontSize: 32,
              color: INK,
              marginTop: 6,
              marginBottom: 12,
            }}
          >
            Frequency Spa
          </Text>

          {/* META ROW */}
          <View
            style={{ flexDirection: 'row', gap: 18, marginBottom: 18 }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Icon name="Radio" size={15} color={GOLD} />
              <Text
                style={{
                  fontFamily: 'SpaceGrotesk_Medium',
                  fontSize: 13,
                  color: MUTE,
                }}
              >
                Live meditation
              </Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Icon name="Clock" size={15} color={GOLD} />
              <Text
                style={{
                  fontFamily: 'SpaceGrotesk_Medium',
                  fontSize: 13,
                  color: MUTE,
                }}
              >
                30 min
              </Text>
            </View>
          </View>

          {/* HOST CARD */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 13,
              padding: 14,
              borderRadius: 18,
              backgroundColor: CARD,
              borderWidth: 1,
              borderColor: LINE,
              marginBottom: 18,
            }}
          >
            <Image
              source={{ uri: HOST_IMG }}
              style={{ width: 46, height: 46, borderRadius: 23 }}
              contentFit="cover"
            />
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontFamily: 'HankenGrotesk_SemiBold',
                  fontSize: 14,
                  color: INK,
                }}
              >
                Jerry Sargeant
              </Text>
              <Text
                style={{
                  fontFamily: 'SpaceGrotesk_Medium',
                  fontSize: 11,
                  color: MUTE,
                  marginTop: 2,
                }}
              >
                Hosting · 248 here now
              </Text>
            </View>
          </View>

          {/* DESCRIPTION */}
          <Text
            style={{
              fontFamily: fonts.sans,
              fontSize: 15,
              lineHeight: 15 * 1.75,
              color: '#3f3a30',
            }}
          >
            Join a live transmission of healing frequencies designed to reset your nervous system and dissolve stored tension. Come as you are — lie down, close your eyes, and let the sound carry you.
          </Text>
        </View>
      </ScrollView>

      {/* BOTTOM BAR */}
      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          paddingHorizontal: 22,
          paddingTop: 16,
          paddingBottom: insets.bottom + 20,
        }}
      >
        <LinearGradient
          colors={['rgba(250,246,236,0)', PAGE]}
          locations={[0, 0.3]}
          style={{
            position: 'absolute',
            top: -30,
            left: 0,
            right: 0,
            bottom: 0,
          }}
          pointerEvents="none"
        />
        <View style={{ flexDirection: 'row', gap: 12 }}>
          {/* Calendar add button */}
          <View
            style={{
              width: 42,
              height: 42,
              borderRadius: 21,
              backgroundColor: CARD,
              borderWidth: 1,
              borderColor: LINE,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="CalendarPlus" size={19} color={INK} />
          </View>

          {/* Join live button — outer wrapper for boxShadow */}
          <View
            style={{
              flex: 1,
              borderRadius: 16,
              boxShadow: glow.gold,
            } as any}
          >
            <Pressable
              onPress={() => router.push('/player' as never)}
              style={{
                flex: 1,
                height: 56,
                borderRadius: 16,
                overflow: 'hidden',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 9,
              }}
            >
              <LinearGradient
                colors={gradients.gold.colors}
                start={gradients.gold.start}
                end={gradients.gold.end}
                style={{
                  ...StyleSheet_absoluteFill,
                  borderRadius: 16,
                }}
              />
              <Icon name="Video" size={19} color="#241804" />
              <Text
                style={{
                  fontFamily: 'HankenGrotesk_Bold',
                  fontSize: 15,
                  color: '#241804',
                }}
              >
                Join live
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

const StyleSheet_absoluteFill = {
  position: 'absolute' as const,
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
};

const glassBtn = {
  width: 42,
  height: 42,
  borderRadius: 21,
  backgroundColor: 'rgba(255,255,255,0.16)',
  borderWidth: 1,
  borderColor: 'rgba(255,255,255,0.28)',
  alignItems: 'center' as const,
  justifyContent: 'center' as const,
};
