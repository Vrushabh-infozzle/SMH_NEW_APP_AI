import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, palette, gradients, glow, radius, textStyles } from '@starmagic/ui';
import { Screen, StarMark, Input, GoldButton, Icon, SacredGeometry, Rise } from '@/shared/ui';
import { useLogin } from '../hooks/use-login';

export function LoginScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const login = useLogin();
  const [email, setEmail] = useState('jerry@cosmos.com');
  const [password, setPassword] = useState('cosmos123');

  const goHome = () => router.replace('/(tabs)');
  const onLogin = () =>
    login.mutate({ email, password }, { onSuccess: (r) => r.ok && goHome() });

  const errored = login.data && !login.data.ok;

  return (
    <Screen tone="light" scroll edges={['top', 'bottom']} contentStyle={{ flexGrow: 1 }}>
      {/* gold geometry wash */}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: -160,
          alignSelf: 'center',
          width: 460,
          height: 460,
          borderRadius: 230,
          backgroundColor: 'rgba(252,182,20,0.10)',
        }}
      />
      <SacredGeometry size={420} style={{ top: 20, left: -15 }} />

      <Rise
        duration={500}
        style={{ flex: 1, paddingHorizontal: 26, paddingTop: 56, paddingBottom: 24 }}
      >
        <View style={{ alignItems: 'center' }}>
          <LinearGradient
            colors={gradients.gold.colors}
            start={gradients.gold.start}
            end={gradients.gold.end}
            style={[
              { width: 60, height: 60, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
              { boxShadow: glow.goldSoft },
            ]}
          >
            <StarMark size={32} color="#241804" />
          </LinearGradient>
          <Text style={[textStyles.h1, { color: colors.textStrong, marginTop: 18, marginBottom: 6 }]}>
            {t('auth.welcomeBack')}
          </Text>
          <Text style={[textStyles.body, { color: colors.textMuted, textAlign: 'center' }]}>
            {t('auth.welcomeSub')}
          </Text>
        </View>

        <View style={{ marginTop: 32 }}>
          <Input label={t('auth.email')} icon="Mail" value={email} onChangeText={setEmail} keyboardType="email-address" />
          <Input label={t('auth.password')} icon="Lock" value={password} onChangeText={setPassword} secureTextEntry />
          <Pressable onPress={() => router.push('/(auth)/forgot')} style={{ alignSelf: 'flex-end' }}>
            <Text style={[textStyles.label, { color: colors.gold }]}>{t('auth.forgot')}</Text>
          </Pressable>
        </View>

        {errored ? (
          <Text style={[textStyles.bodySm, { color: palette.state.error, marginTop: 14 }]}>
            {login.data && !login.data.ok ? login.data.error.message : ''}
          </Text>
        ) : null}

        <GoldButton
          label={login.isPending ? '…' : t('auth.login')}
          onPress={onLogin}
          height={58}
          style={{ marginTop: 22 }}
        />

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginVertical: 26 }}>
          <View style={{ flex: 1, height: 1, backgroundColor: colors.surfaceCardEdge }} />
          <Text style={[textStyles.bodySm, { color: colors.textMuted }]}>{t('auth.orContinue')}</Text>
          <View style={{ flex: 1, height: 1, backgroundColor: colors.surfaceCardEdge }} />
        </View>

        <View style={{ flexDirection: 'row', gap: 12 }}>
          {[
            ['Apple', 'Apple'],
            ['Chrome', 'Google'],
          ].map(([icon, label]) => (
            <Pressable
              key={label}
              onPress={goHome}
              style={{
                flex: 1,
                height: 54,
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: colors.surfaceCardEdge,
                backgroundColor: colors.surfaceCard,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 9,
              }}
            >
              <Icon name={icon} size={18} color={colors.textStrong} />
              <Text style={[textStyles.button, { color: colors.textStrong }]}>{label}</Text>
            </Pressable>
          ))}
        </View>

        <View style={{ marginTop: 'auto', flexDirection: 'row', justifyContent: 'center', paddingTop: 24 }}>
          <Text style={[textStyles.bodySm, { color: colors.textMuted }]}>{t('auth.noAccount')} </Text>
          <Pressable onPress={() => router.push('/(auth)/register')}>
            <Text style={[textStyles.bodySm, { color: colors.gold, fontFamily: 'HankenGrotesk_Bold' }]}>
              {t('auth.createAccount')}
            </Text>
          </Pressable>
        </View>
      </Rise>
    </Screen>
  );
}
