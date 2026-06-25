import { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated from 'react-native-reanimated';
import { colors, palette, gradients, radius, fonts, textStyles } from '@starmagic/ui';
import { Screen, Input, GoldButton, Icon, SacredGeometry, Rise } from '@/shared/ui';
import { useRegister } from '../hooks/use-register';

export function RegisterScreen() {
  const router = useRouter();
  const register = useRegister();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(true);

  const errored = register.data && !register.data.ok;
  const disabled = !name || !email || !password || !agreed || register.isPending;

  const onSubmit = () => {
    if (disabled) return;
    register.mutate(
      { name, email, password },
      { onSuccess: (r) => r.ok && router.push('/(auth)/otp') },
    );
  };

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
        style={{ flex: 1, paddingHorizontal: 26, paddingTop: 60, paddingBottom: 30 }}
      >
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(auth)/splash'))}
          style={{
            width: 42,
            height: 42,
            borderRadius: 21,
            borderWidth: 1,
            borderColor: colors.surfaceCardEdge,
            backgroundColor: colors.surfaceCard,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="ChevronLeft" size={19} color={colors.textStrong} />
        </Pressable>

        <View style={{ marginTop: 22 }}>
          <Animated.Text
            style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 34, lineHeight: 38, color: colors.textStrong, marginBottom: 8 }}
          >
            Create your account
          </Animated.Text>
          <Animated.Text
            style={[textStyles.body, { color: colors.textMuted }]}
          >
            Begin your journey toward stillness.
          </Animated.Text>
        </View>

        <View style={{ marginTop: 26 }}>
          <Input label="Full name" icon="User" value={name} onChangeText={setName} placeholder="Jaydon Bator" autoCapitalize="words" />
          <Input label="Email address" icon="Mail" value={email} onChangeText={setEmail} placeholder="you@cosmos.com" keyboardType="email-address" />
          <Input label="Password" icon="Lock" value={password} onChangeText={setPassword} placeholder="Create a password" secureTextEntry />
        </View>

        <Pressable
          onPress={() => setAgreed((a) => !a)}
          style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginTop: 6 }}
        >
          {agreed ? (
            <LinearGradient
              colors={gradients.gold.colors}
              locations={gradients.gold.locations}
              start={gradients.gold.start}
              end={gradients.gold.end}
              style={{ width: 20, height: 20, borderRadius: 6, alignItems: 'center', justifyContent: 'center', marginTop: 1 }}
            >
              <Icon name="Check" size={12} color="#241804" strokeWidth={3} />
            </LinearGradient>
          ) : (
            <View style={{ width: 20, height: 20, borderRadius: 6, borderWidth: 1.5, borderColor: colors.surfaceCardEdge, marginTop: 1 }} />
          )}
          <Text style={{ fontFamily: fonts.sans, fontSize: 12, lineHeight: 18, color: colors.textMuted, flex: 1 }}>
            I agree to the <Text style={{ color: colors.gold, fontFamily: 'HankenGrotesk_SemiBold' }}>Terms</Text> &{' '}
            <Text style={{ color: colors.gold, fontFamily: 'HankenGrotesk_SemiBold' }}>Privacy Policy</Text>.
          </Text>
        </Pressable>

        {errored ? (
          <Text style={[textStyles.bodySm, { color: palette.state.error, marginTop: 14 }]}>
            {register.data && !register.data.ok ? register.data.error.message : ''}
          </Text>
        ) : null}

        <GoldButton
          label={register.isPending ? '…' : 'Create account'}
          onPress={onSubmit}
          height={58}
          style={{ marginTop: 22, opacity: disabled && !register.isPending ? 0.6 : 1 }}
        />

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginVertical: 24 }}>
          <View style={{ flex: 1, height: 1, backgroundColor: colors.surfaceCardEdge }} />
          <Text style={[textStyles.bodySm, { color: colors.textMuted }]}>Or sign up with</Text>
          <View style={{ flex: 1, height: 1, backgroundColor: colors.surfaceCardEdge }} />
        </View>

        <View style={{ flexDirection: 'row', gap: 12 }}>
          {[
            ['Apple', 'Apple'],
            ['Chrome', 'Google'],
          ].map(([icon, label]) => (
            <Pressable
              key={label}
              onPress={() => router.push('/(auth)/otp')}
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
          <Text style={[textStyles.bodySm, { color: colors.textMuted }]}>Already a member? </Text>
          <Pressable onPress={() => router.push('/(auth)/login')}>
            <Text style={[textStyles.bodySm, { color: colors.gold, fontFamily: 'HankenGrotesk_Bold' }]}>
              Sign in
            </Text>
          </Pressable>
        </View>
      </Rise>
    </Screen>
  );
}
