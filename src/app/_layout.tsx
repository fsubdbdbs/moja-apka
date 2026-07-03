import '@/global.css';
import '@/lib/i18n';

import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { QueryClientProvider } from '@tanstack/react-query';
import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ToastHost } from '@/components/ui';
import { SunLoader } from '@/features/sun/SunLoader';
import { SessionTicker } from '@/features/session/SessionTicker';
import { queryClient } from '@/lib/query/client';
import { useAuth } from '@/store/auth.store';
import { useProfile } from '@/store/profile.store';
import { ThemeProvider } from '@/theme';

/**
 * Route guard: sends the user to auth → onboarding → app depending on session
 * and onboarding state. Runs whenever the relevant state or route group changes.
 */
function useProtectedRoute() {
  const ready = useAuth((s) => s.ready);
  const isAuthenticated = useAuth((s) => s.isAuthenticated);
  const onboardingDone = useProfile((s) => s.onboardingDone);
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    const group = segments[0];
    const inAuth = group === '(auth)';
    const inOnboarding = group === '(onboarding)';
    // The boot splash (app/index.tsx) has no route group — treat it as "root" so
    // a returning, already-onboarded user gets sent into the app instead of being
    // stuck on the loading screen forever.
    const atRoot = group === undefined;

    if (!isAuthenticated && !inAuth) {
      router.replace('/(auth)');
    } else if (isAuthenticated && !onboardingDone && !inOnboarding) {
      router.replace('/(onboarding)');
    } else if (isAuthenticated && onboardingDone && (inAuth || inOnboarding || atRoot)) {
      router.replace('/(tabs)');
    }
  }, [ready, isAuthenticated, onboardingDone, segments, router]);
}

function RootNavigator() {
  const initialize = useAuth((s) => s.initialize);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  useProtectedRoute();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: 'transparent' },
        animation: 'fade',
      }}
    >
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(onboarding)" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="settings" />
      <Stack.Screen name="health" />
      <Stack.Screen name="tools" />
      <Stack.Screen name="family" />
      <Stack.Screen
        name="paywall"
        options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
      />
      <Stack.Screen
        name="session/active"
        options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }}
      />
      <Stack.Screen
        name="session/[id]"
        options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            <BottomSheetModalProvider>
              <SunLoader />
              <SessionTicker />
              <RootNavigator />
              <ToastHost />
            </BottomSheetModalProvider>
          </ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
