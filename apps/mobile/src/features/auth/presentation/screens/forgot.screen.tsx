import { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { colors, palette, textStyles } from '@starmagic/ui';
import { Screen, Input, GoldButton, Icon, SacredGeometry, Rise } from '@/shared/ui';
import { OtpBoxes } from '../components/otp-boxes';
import { useForgotPassword } from '../hooks/use-forgot-password';
import { useVerifyOtp } from '../hooks/use-verify-otp';

type Stage = 0 | 1 | 2; // 0 email · 1 otp · 2 new password
const RESEND_SECONDS = 24;

export function ForgotScreen() {
  const router = useRouter();
  const requestReset = useForgotPassword();
  const verify = useVerifyOtp();

  const [stage, setStage] = useState<Stage>(0);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState(['', '', '', '']);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (stage !== 1) return;
    setSeconds(RESEND_SECONDS);
    timer.current = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1 && timer.current) clearInterval(timer.current);
        return Math.max(0, s - 1);
      });
    }, 1000);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [stage]);

  const back = () => {
    if (stage > 0) setStage((stage - 1) as Stage);
    else router.replace('/(auth)/login');
  };

  const sendCode = () => {
    if (!email || requestReset.isPending) return;
    requestReset.mutate(email, { onSuccess: (r) => r.ok && setStage(1) });
  };

  const verifyCode = () => {
    if (!code.every((d) => d) || verify.isPending) return;
    verify.mutate(
      { email, code: code.join('') },
      { onSuccess: (r) => r.ok && setStage(2) },
    );
  };

  const reset = () => {
    if (!password || password !== confirm) return;
    router.replace('/(auth)/login');
  };

  const reqErr = requestReset.data && !requestReset.data.ok;
  const verErr = verify.data && !verify.data.ok;
  const mismatch = !!confirm && password !== confirm;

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
          backgroundColor: 'rgba(211,156,73,0.18)',
        }}
      />
      <SacredGeometry size={420} style={{ top: 20, left: -15 }} />

      <Rise
        key={stage}
        duration={450}
        style={{ flex: 1, paddingHorizontal: 26, paddingTop: 60, paddingBottom: 30 }}
      >
        <Pressable
          onPress={back}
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

        {stage === 0 ? (
          <>
            <Header icon="KeyRound" title="Reset your password" sub="Enter your email and we'll send a verification code." />
            <View style={{ marginTop: 28 }}>
              <Input label="Email address" icon="Mail" value={email} onChangeText={setEmail} placeholder="you@cosmos.com" keyboardType="email-address" />
            </View>
            {reqErr ? (
              <Text style={[textStyles.bodySm, { color: palette.state.error, marginTop: 6 }]}>
                {requestReset.data && !requestReset.data.ok ? requestReset.data.error.message : ''}
              </Text>
            ) : null}
            <GoldButton
              label={requestReset.isPending ? '…' : 'Send code'}
              onPress={sendCode}
              height={58}
              style={{ marginTop: 24, opacity: email ? 1 : 0.6 }}
            />
          </>
        ) : null}

        {stage === 1 ? (
          <>
            <Header icon="MailCheck" title="Enter the code" sub={`We've sent a 4-digit code to ${email || 'you@cosmos.com'}.`} />
            <OtpBoxes code={code} onChange={setCode} style={{ marginTop: 30 }} />
            <Text style={[textStyles.bodySm, { color: colors.textMuted, textAlign: 'center', marginTop: 20 }]}>
              {seconds > 0 ? `Request a new code in ${seconds}s` : 'You can request a new code now'}
            </Text>
            {verErr ? (
              <Text style={[textStyles.bodySm, { color: palette.state.error, textAlign: 'center', marginTop: 8 }]}>
                {verify.data && !verify.data.ok ? verify.data.error.message : ''}
              </Text>
            ) : null}
            <GoldButton
              label={verify.isPending ? '…' : 'Verify'}
              onPress={verifyCode}
              height={58}
              style={{ marginTop: 24, opacity: code.every((d) => d) ? 1 : 0.6 }}
            />
          </>
        ) : null}

        {stage === 2 ? (
          <>
            <Header icon="LockKeyhole" title="Create new password" sub="Choose a strong password you'll remember." />
            <View style={{ marginTop: 28 }}>
              <Input label="New password" icon="Lock" value={password} onChangeText={setPassword} placeholder="New password" secureTextEntry />
              <Input label="Confirm password" icon="Lock" value={confirm} onChangeText={setConfirm} placeholder="Confirm password" secureTextEntry />
            </View>
            {mismatch ? (
              <Text style={[textStyles.bodySm, { color: palette.state.error, marginTop: 6 }]}>
                Passwords don't match.
              </Text>
            ) : null}
            <GoldButton
              label="Reset password"
              onPress={reset}
              height={58}
              style={{ marginTop: 24, opacity: password && password === confirm ? 1 : 0.6 }}
            />
          </>
        ) : null}
      </Rise>
    </Screen>
  );
}

function Header({ icon, title, sub }: { icon: string; title: string; sub: string }) {
  return (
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
        <Icon name={icon} size={26} color={colors.gold} />
      </View>
      <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 32, lineHeight: 36, color: colors.textStrong, marginTop: 20, marginBottom: 8 }}>
        {title}
      </Text>
      <Text style={[textStyles.body, { color: colors.textMuted, fontSize: 14, lineHeight: 22 }]}>{sub}</Text>
    </View>
  );
}
