import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import Animated, { useAnimatedKeyboard, useAnimatedStyle } from 'react-native-reanimated';
import { Image } from 'expo-image';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, gradients } from '@starmagic/ui';
import { Icon, Input, GoldButton, LoadingView, Rise } from '@/shared/ui';
import { useServices } from '@/core/di';
import { useAuthStore } from '@/features/auth/presentation/stores/auth.store';
import { useProfile } from '../hooks/use-profile';
import { useUpdateProfile } from '../hooks/use-update-profile';
import { useChangePassword } from '../hooks/use-change-password';
import { useDeleteAccount } from '../hooks/use-delete-account';

const PAGE = '#faf6ec', CARD = '#fff', LINE = '#efe7d6', INK = '#1f1a12', MUTE = '#8c8270', ERR = '#c0492f';

type SettingsView = 'edit' | 'password' | 'delete';

export function SettingsScreen() {
  const { start } = useLocalSearchParams<{ start?: string }>();
  const view: SettingsView = start === 'password' || start === 'delete' ? start : 'edit';

  if (view === 'password') return <ChangePasswordView />;
  if (view === 'delete') return <DeleteAccountView />;
  return <EditProfileView />;
}

function TopBar({ title }: { title: string }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)/profile'));
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingTop: insets.top + 8, paddingBottom: 8 }}>
      <Pressable onPress={goBack} style={iconBtn}>
        <Icon name="ChevronLeft" size={19} color={INK} />
      </Pressable>
      <Text style={{ flex: 1, textAlign: 'center', fontFamily: 'HankenGrotesk_SemiBold', fontSize: 16, color: INK }}>{title}</Text>
      <View style={{ width: 42 }} />
    </View>
  );
}

function EditProfileView() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const keyboard = useAnimatedKeyboard();
  const fillStyle = useAnimatedStyle(() => ({ flex: 1, paddingBottom: Math.max(keyboard.height.value, insets.bottom) }));
  const { data, isLoading } = useProfile();
  const update = useUpdateProfile();

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  // Seed the form once the profile loads (name/email are canonical; the rest are sensible defaults).
  useEffect(() => {
    if (!data) return;
    setName(data.name);
    setUsername('@' + data.name.split(' ')[0].toLowerCase());
    setEmail(data.email);
    setPhone('+1 415 555 0132');
  }, [data]);

  if (isLoading || !data) {
    return (
      <View style={{ flex: 1, backgroundColor: PAGE }}>
        <StatusBar style="dark" />
        <TopBar title="Edit profile" />
        <LoadingView />
      </View>
    );
  }

  const errored = update.data && !update.data.ok;

  const onSave = () =>
    update.mutate(
      { name, username, email, phone },
      { onSuccess: (r) => r.ok && (router.canGoBack() ? router.back() : router.replace('/(tabs)/profile')) },
    );

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <Animated.View style={fillStyle}>
        <TopBar title="Edit profile" />
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 48 }}>
          <Rise duration={500}>
            <View style={{ alignItems: 'center', marginBottom: 24 }}>
              <View>
                <View style={{ borderRadius: 46, boxShadow: '0px 10px 24px rgba(120,90,30,0.20)' }}>
                  <Image
                    source={{ uri: data.avatar }}
                    style={{ width: 92, height: 92, borderRadius: 46, borderWidth: 3, borderColor: '#fff' }}
                    contentFit="cover"
                  />
                </View>
                <LinearGradient
                  colors={gradients.gold.colors}
                  locations={gradients.gold.locations}
                  start={gradients.gold.start}
                  end={gradients.gold.end}
                  style={{ position: 'absolute', right: -2, bottom: -2, width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Icon name="Camera" size={15} color="#241804" />
                </LinearGradient>
              </View>
            </View>

            <Input label="Full name" icon="User" value={name} onChangeText={setName} autoCapitalize="words" />
            <Input label="Username" icon="AtSign" value={username} onChangeText={setUsername} />
            <Input label="Email address" icon="Mail" value={email} onChangeText={setEmail} keyboardType="email-address" />
            <Input label="Phone" icon="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

            {errored ? (
              <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: ERR, marginTop: 4, marginBottom: 4 }}>
                {update.data && !update.data.ok ? update.data.error.message : ''}
              </Text>
            ) : null}

            <GoldButton
              label={update.isPending ? 'Saving…' : 'Save changes'}
              onPress={update.isPending ? undefined : onSave}
              height={58}
              style={{ marginTop: 22 }}
            />
          </Rise>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

function ChangePasswordView() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const keyboard = useAnimatedKeyboard();
  const fillStyle = useAnimatedStyle(() => ({ flex: 1, paddingBottom: Math.max(keyboard.height.value, insets.bottom) }));
  const change = useChangePassword();

  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const remoteError = change.data && !change.data.ok ? change.data.error.message : null;
  const error = localError ?? remoteError;

  const onUpdate = () => {
    setLocalError(null);
    if (!current || !next) return setLocalError('Please fill in every field.');
    if (next !== confirm) return setLocalError("New passwords don't match.");
    change.mutate(
      { currentPassword: current, newPassword: next },
      { onSuccess: (r) => r.ok && (router.canGoBack() ? router.back() : router.replace('/(tabs)/profile')) },
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <Animated.View style={fillStyle}>
        <TopBar title="Change password" />
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 24, paddingBottom: 48 }}>
          <Rise duration={500}>
            <Input label="Current password" icon="Lock" value={current} onChangeText={setCurrent} secureTextEntry />
            <Input label="New password" icon="LockKeyhole" value={next} onChangeText={setNext} secureTextEntry />
            <Input label="Confirm new password" icon="LockKeyhole" value={confirm} onChangeText={setConfirm} secureTextEntry />

            {error ? (
              <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: ERR, marginTop: 4, marginBottom: 4 }}>{error}</Text>
            ) : null}

            <GoldButton
              label={change.isPending ? 'Updating…' : 'Update password'}
              onPress={change.isPending ? undefined : onUpdate}
              height={58}
              style={{ marginTop: 22 }}
            />
          </Rise>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

function DeleteAccountView() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { auth } = useServices();
  const clearAuth = useAuthStore((s) => s.clear);
  const remove = useDeleteAccount();

  const errored = remove.data && !remove.data.ok;

  const onDelete = () =>
    remove.mutate(undefined, {
      onSuccess: async (r) => {
        if (!r.ok) return;
        await auth.logout();
        clearAuth();
        router.replace('/(auth)/login');
      },
    });

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)/profile'));

  return (
    <View style={{ flex: 1, backgroundColor: PAGE }}>
      <StatusBar style="dark" />
      <TopBar title="Delete account" />
      <Rise duration={500} style={{ flex: 1, alignItems: 'center', paddingHorizontal: 24, paddingTop: 28 }}>
        <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: '#fbe9e3', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="Trash2" size={30} color={ERR} />
        </View>
        <Text style={{ fontFamily: 'InstrumentSerif_Italic', fontSize: 28, color: INK, marginTop: 20, marginBottom: 8 }}>Delete account?</Text>
        <Text style={{ fontFamily: fonts.sans, fontSize: 14, lineHeight: 22.4, color: MUTE, textAlign: 'center', maxWidth: 300 }}>
          This permanently erases your journeys, streaks and rewards. This can't be undone.
        </Text>
        {errored ? (
          <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: ERR, marginTop: 16, textAlign: 'center' }}>
            {remove.data && !remove.data.ok ? remove.data.error.message : ''}
          </Text>
        ) : null}
      </Rise>

      <View style={{ paddingHorizontal: 24, paddingBottom: insets.bottom + 18, gap: 12 }}>
        <Pressable onPress={remove.isPending ? undefined : onDelete}>
          <LinearGradient
            colors={['#d9694e', '#c0492f']}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={{ height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' }}
          >
            <Text style={{ fontFamily: 'HankenGrotesk_Bold', fontSize: 15, color: '#fff' }}>
              {remove.isPending ? 'Deleting…' : 'Delete forever'}
            </Text>
          </LinearGradient>
        </Pressable>
        <Pressable
          onPress={goBack}
          style={{ height: 54, borderRadius: 16, borderWidth: 1, borderColor: LINE, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}
        >
          <Text style={{ fontFamily: 'HankenGrotesk_SemiBold', fontSize: 15, color: INK }}>Keep my account</Text>
        </Pressable>
      </View>
    </View>
  );
}

const iconBtn = {
  width: 42, height: 42, borderRadius: 21,
  backgroundColor: CARD, borderWidth: 1, borderColor: LINE,
  alignItems: 'center' as const, justifyContent: 'center' as const,
};
