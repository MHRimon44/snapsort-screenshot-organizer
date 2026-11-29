import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PAGE_PADDING } from '../theme/layout';
import Icon from '@react-native-vector-icons/material-icons';
import { useLibrary } from '../hooks/useLibrary';
import mobileAds, { AdsConsent } from 'react-native-google-mobile-ads';
import { HomeBanner } from '../features/ads/HomeBanner';
import { Home } from '../screens/Home';
import { Gallery } from '../screens/Gallery';
import { Detail } from '../screens/Detail';
import { Cleanup } from '../screens/Cleanup';
import { Settings } from '../screens/Settings';
import { Action, Card } from '../components/UI';
import { dark, light, ThemeContext } from '../theme';
import { native } from '../services/native';
import type { Screenshot, Tab } from '../types';

let adInitialization: Promise<unknown> | undefined;

function startAdsOnce(): Promise<unknown> {
  if (!adInitialization) {
    adInitialization = mobileAds()
      .initialize()
      .catch(error => {
        adInitialization = undefined;
        throw error;
      });
  }

  return adInitialization;
}

const nav: [Tab, string, string][] = [
  ['home', 'Home', 'home'],
  ['gallery', 'Library', 'photo-library'],
  ['search', 'Search', 'search'],
  ['cleanup', 'Cleanup', 'layers'],
  ['settings', 'Settings', 'settings'],
];

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  error: {
    padding: 10,
  },
  loader: {
    padding: 12,
  },
  permissionContainer: {
    padding: PAGE_PADDING,
  },
  permissionTitle: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 8,
  },
  permissionDescription: {
    lineHeight: 21,
    marginBottom: 18,
  },
  actionSpacer: {
    height: 9,
  },
  bottomNavigation: {
    height: 58,
    borderTopWidth: 1,
  },

  bottomNavigationItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export function AppRoot() {
  const vm = useLibrary();
  const [adsReady, setAdsReady] = useState(false);

  useEffect(() => {
    let active = true;

    const initialize = async () => {
      try {
        if (!__DEV__) {
          try {
            await AdsConsent.gatherConsent();
          } catch {}

          const info = await AdsConsent.getConsentInfo();

          if (!info.canRequestAds) return;
        }

        await startAdsOnce();

        if (active) setAdsReady(true);
      } catch {}
    };

    initialize();

    return () => {
      active = false;
    };
  }, []);

  const [tab, setTab] = useState<Tab>('home');
  const [selected, setSelected] = useState<string | null>(null);
  const [mode, setModeState] = useState<'system' | 'light' | 'dark'>('system');

  const system = useColorScheme();

  const c =
    mode === 'dark' || (mode === 'system' && system === 'dark') ? dark : light;

  useEffect(() => {
    native
      .getTheme()
      .then(v => {
        if (v === 'dark' || v === 'light' || v === 'system') {
          setModeState(v);
        }
      })
      .catch(() => {});
  }, []);

  const setMode = (v: 'system' | 'light' | 'dark') => {
    setModeState(v);
    native.setTheme(v);
  };

  const open = (item: Screenshot) => setSelected(item.id);

  const item = vm.items.find(x => x.id === selected);

  const go = (next: Tab) => {
    setTab(next);

    if (next === 'cleanup') {
      vm.indexDuplicates();
    }
  };

  return (
    <ThemeContext.Provider value={{ colors: c, mode, setMode }}>
      <SafeAreaView
        edges={['top']}
        style={[styles.safeArea, { backgroundColor: c.bg }]}
      >
        <SafeAreaView
          edges={['bottom']}
          style={[styles.safeArea, { backgroundColor: c.bg }]}
        >
          <StatusBar
            backgroundColor={c.headerStart}
            barStyle={c.bg === dark.bg ? 'light-content' : 'dark-content'}
          />

          {vm.error ? (
            <Text
              style={[styles.error, { color: c.danger }]}
              onPress={() => vm.setError('')}
            >
              {vm.error} · tap to dismiss
            </Text>
          ) : null}

          {vm.busy ? (
            <ActivityIndicator color={c.accent} style={styles.loader} />
          ) : null}

          {!vm.busy &&
          vm.permission === 'denied' &&
          vm.items.length === 0 &&
          !selected ? (
            <View style={styles.permissionContainer}>
              <Card>
                <Text style={[styles.permissionTitle, { color: c.ink }]}>
                  Find screenshots in seconds
                </Text>

                <Text
                  style={[styles.permissionDescription, { color: c.muted }]}
                >
                  Photo access was not granted. You can select photos, or enable
                  full access to find screenshots automatically. Recognition
                  stays on your phone.
                </Text>

                <Action
                  icon="add-photo-alternate"
                  label="Choose photos"
                  onPress={() => vm.pick()}
                />

                <View style={styles.actionSpacer} />

                <Action
                  icon="photo-library"
                  label="Allow library access"
                  secondary
                  onPress={() => vm.request()}
                />
              </Card>
            </View>
          ) : item ? (
            <Detail
              item={item}
              onBack={() => setSelected(null)}
              onFavorite={() => vm.favorite(item)}
              onCategory={v => vm.category(item, v)}
              onDelete={() => vm.remove(item)}
            />
          ) : (
            <View style={styles.flex}>
              {tab === 'home' ? (
                <Home vm={vm} go={go} open={open} />
              ) : tab === 'gallery' ? (
                <Gallery vm={vm} open={open} />
              ) : tab === 'search' ? (
                <Gallery vm={vm} open={open} search />
              ) : tab === 'cleanup' ? (
                <Cleanup vm={vm} open={open} />
              ) : (
                <Settings vm={vm} />
              )}
            </View>
          )}

          {!item && tab === 'home' ? <HomeBanner ready={adsReady} /> : null}

          {!item ? (
            <View
              style={[
                styles.bottomNavigation,
                {
                  backgroundColor: c.surface,
                  borderColor: c.line,
                },
              ]}
            >
              {nav.map(([key, label, icon]) => (
                <Pressable
                  key={key}
                  onPress={() => go(key)}
                  style={styles.bottomNavigationItem}
                >
                  <Icon
                    name={icon as never}
                    size={22}
                    color={tab === key ? c.accent : c.muted}
                  />
                  <Text
                    style={{
                      color: tab === key ? c.accent : c.muted,
                    }}
                  >
                    {label}
                  </Text>
                </Pressable>
              ))}
            </View>
          ) : null}
        </SafeAreaView>
      </SafeAreaView>
    </ThemeContext.Provider>
  );
}
