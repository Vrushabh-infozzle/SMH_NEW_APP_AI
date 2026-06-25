import { View, Text, ScrollView, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients, shadow } from '@starmagic/ui';
import { Icon, LoadingView, EmptyView, ErrorView } from '@/shared/ui';
import { useVault } from '../hooks/use-vault';
import type { VaultItem } from '../../domain/entities/vault';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', GOLD = '#b8862f';

export function DownloadsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data, isLoading, isError, refetch } = useVault();

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/playlist' as never));

  if (isLoading) return <View style={{ flex: 1, backgroundColor: PAGE }}><LoadingView /></View>;
  if (isError || !data)
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <Header insets={insets} onBack={goBack} />
        <ErrorView message="Couldn't load your downloads." onRetry={() => void refetch()} />
      </View>
    );

  const downloaded = data.filter((d) => d.downloaded);
  const summary = `${downloaded.length} ${downloaded.length === 1 ? 'download' : 'downloads'} · available offline`;

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <Header insets={insets} onBack={goBack} />

      {data.length === 0 ? (
        <EmptyView message="No downloads yet. Save sessions to play them offline." />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 22, paddingBottom: insets.bottom + 32 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4, marginBottom: 18, paddingHorizontal: 4 }}>
            <Icon name="ArrowDownToLine" size={16} color={GOLD} />
            <Text style={{ fontFamily: fonts.grotesk, fontSize: 12, color: MUTE }}>{summary}</Text>
          </View>

          <View style={{ gap: 4 }}>
            {data.map((d: VaultItem) => (
              <Pressable
                key={d.id}
                onPress={() => router.push(`/player?id=${d.id}`)}
                style={[
                  { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, borderRadius: 18, backgroundColor: CARD, borderWidth: 1, borderColor: LINE },
                  shadow.xs,
                ]}
              >
                <Image source={{ uri: d.image }} style={{ width: 56, height: 56, borderRadius: 14 }} contentFit="cover" />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text numberOfLines={1} style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 15, color: INK }}>{d.title}</Text>
                  <Text style={{ fontFamily: fonts.grotesk, fontSize: 11, color: MUTE, marginTop: 3 }}>{d.sizeLabel}</Text>
                </View>
                {d.downloaded ? (
                  <LinearGradient
                    colors={gradients.gold.colors}
                    locations={gradients.gold.locations}
                    start={gradients.gold.start}
                    end={gradients.gold.end}
                    style={{ width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' }}
                  >
                    <Icon name="Check" size={16} color="#241804" strokeWidth={3} />
                  </LinearGradient>
                ) : (
                  <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: '#fcf6e8', borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="ArrowDownToLine" size={16} color={GOLD} />
                  </View>
                )}
              </Pressable>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

function Header({ insets, onBack }: { insets: { top: number }; onBack: () => void }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: insets.top + 8,
        paddingHorizontal: 22,
        paddingBottom: 6,
      }}
    >
      <Pressable
        onPress={onBack}
        style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: CARD, borderWidth: 1, borderColor: LINE, alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name="ChevronLeft" size={19} color={INK} />
      </Pressable>
      <Text style={{ flex: 1, textAlign: 'center', fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }}>Downloads</Text>
      <View style={{ width: 42 }} />
    </View>
  );
}
