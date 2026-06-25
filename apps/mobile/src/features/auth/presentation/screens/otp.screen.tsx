import { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, palette, fonts, textStyles } from '@starmagic/ui';
import { Screen, Icon, SacredGeometry, GoldButton, Rise } from '@/shared/ui';
import { useVerifyOtp, useResendOtp } from '../hooks/use-verify-otp';
import { OtpBoxes } from '../components/otp-boxes';

const EMAIL = 'you@cosmos.com';
const RESEND_SECONDS = 24;

export function OtpScreen() {
  const router = useRouter();
  const verify = useVerifyOtp();
  const resend = useResendOtp();
  const [code, setCode] = useState(['', '', '', '']);
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const startTimer = () => {
    setSeconds(RESEND_SECONDS);
    if (timer.current) clearInterval(timer.current);
    timer.current = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1 && timer.current) clearInterval(timer.current);
        return Math.max(0, s - 1);
      });
    }, 1000);
  };

  useEffect(() => {
    startTimer();
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, []);

  const full = code.every((d) => d);
  const errored = verify.data && !verify.data.ok;

  const onContinue = () => {
    if (!full || verify.isPending) return;
    verify.mutate(
      { email: EMAIL, code: code.join('') },
      { onSuccess: (r) => r.ok && router.replace('/(onboarding)') },
    );
  };

  const onResend = () => {
    if (seconds > 0 || resend.isPending) return;
    resend.mutate(EMAIL, { onSuccess: (r) => r.ok && startTimer() });
  };

  return (
    <Screen tone="light" scroll edges={['top', 'bottom']} contentStyle={{ flexGrow: 1 }}>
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
        style={{ flex: 1, paddingHorizontal: 26, paddingTop: 60, paddingBottom: 24 }}
      >
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(auth)/register'))}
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
          <View
            style={{
              width: 60,
              height: 60,
              borderRadius: 18,
              backgroundColor: '#fcf2dd',
              borderWidth: 1,
              borderColor: colors.surfaceCardEdge,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="MailCheck" size={26} color={colors.gold} />
          </View>
          <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 32, lineHeight: 36, color: colors.textStrong, marginTop: 20, marginBottom: 8 }}>
            Verify your email
          </Text>
          <Text style={[textStyles.body, { color: colors.textMuted, lineHeight: 22 }]}>
            We've sent a 4-digit code to{' '}
            <Text style={{ color: colors.textStrong, fontFamily: 'HankenGrotesk_SemiBold' }}>{EMAIL}</Text>.
          </Text>
        </View>

        <OtpBoxes code={code} onChange={setCode} style={{ marginTop: 30 }} />

        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 22 }}>
          <Text style={[textStyles.bodySm, { color: colors.textMuted }]}>Didn't get it? </Text>
          <Pressable onPress={onResend} disabled={seconds > 0} hitSlop={8}>
            <Text
              style={[
                textStyles.bodySm,
                { color: seconds > 0 ? colors.textFaint : colors.gold, fontFamily: 'HankenGrotesk_Bold' },
              ]}
            >
              Resend code
            </Text>
          </Pressable>
        </View>

        {errored ? (
          <Text style={[textStyles.bodySm, { color: palette.state.error, textAlign: 'center', marginTop: 14 }]}>
            {verify.data && !verify.data.ok ? verify.data.error.message : ''}
          </Text>
        ) : null}

        <GoldButton
          label={verify.isPending ? '…' : 'Continue'}
          onPress={onContinue}
          height={58}
          style={{ marginTop: 24, opacity: full ? 1 : 0.6 }}
        />

        <Text style={{ marginTop: 'auto', textAlign: 'center', paddingTop: 24, fontFamily: fonts.sans, fontSize: 12, color: '#b6ad99' }}>
          {seconds > 0 ? `You can request a new code in ${seconds}s` : 'You can request a new code now'}
        </Text>
      </Rise>
    </Screen>
  );
}
