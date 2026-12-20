import { DMSerifDisplay_400Regular, DMSerifDisplay_400Regular_Italic, useFonts } from '@expo-google-fonts/dm-serif-display';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { ShowSheet } from './src/components/ShowSheet';
import { Tab, TabBar } from './src/components/TabBar';
import { BY_KEY, SHOWS, firstDay, munichNow, started } from './src/data';
import { CardScreen } from './src/screens/CardScreen';
import { Discover } from './src/screens/Discover';
import { Tickets } from './src/screens/Tickets';
import { loadStored, store } from './src/storage';
import { C, SERIF, SERIF_ITALIC } from './src/theme';

export default function App() {
  const [fontsLoaded, fontError] = useFonts({ DMSerifDisplay_400Regular, DMSerifDisplay_400Regular_Italic });
  if (!fontsLoaded && !fontError) return <View style={{ flex: 1, backgroundColor: C.deep }} />;
  return (
    <SafeAreaProvider>
      <Main />
    </SafeAreaProvider>
  );
}

function Main() {
  const insets = useSafeAreaInsets();
  const [now, setNow] = useState(munichNow);
  const [tab, setTab] = useState<Tab>('discover');
  const [saved, setSaved] = useState<Set<string>>(() => new Set());
  const [tickets, setTickets] = useState<string[]>([]);
  const [u30ok, setU30ok] = useState(false);
  const [openKey, setOpenKey] = useState<string | null>(null);

  useEffect(() => {
    const id = setInterval(() => setNow(munichNow()), 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    loadStored().then((s) => {
      setSaved(new Set(s.saved));
      setTickets(s.tickets.filter((k) => BY_KEY.has(k)));
      setU30ok(s.u30ok);
    });
  }, []);

  const toggleSave = useCallback((k: string) => {
    setSaved((prev) => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      store('saved', [...next]);
      return next;
    });
  }, []);

  const book = useCallback((k: string) => {
    setTickets((prev) => {
      const next = prev.includes(k) ? prev : [...prev, k];
      store('tickets', next);
      return next;
    });
  }, []);

  const cancel = useCallback((k: string) => {
    setTickets((prev) => {
      const next = prev.filter((x) => x !== k);
      store('tickets', next);
      return next;
    });
  }, []);

  const confirmU30 = useCallback((v: boolean) => {
    setU30ok(v);
    store('u30ok', v);
  }, []);

  const firstUp = SHOWS.find((e) => e.d >= firstDay(now) && !started(e, now));
  const title =
    tab === 'tickets' ? 'My tickets' : tab === 'card' ? 'My card' : firstUp?.d === now.d ? (now.m >= 960 ? 'Tonight in Munich' : 'Today in Munich') : 'Coming up';
  const open = openKey ? BY_KEY.get(openKey) : undefined;

  return (
    <View style={st.app}>
      <StatusBar style="light" />
      <View style={[st.header, { paddingTop: insets.top + 10 }]}>
        <Text style={st.logo}>
          classicard <Text style={st.logoIt}>München</Text>
        </Text>
        <Text style={st.title} accessibilityRole="header">
          {title}
        </Text>
      </View>
      <View style={{ flex: 1 }}>
        {tab === 'discover' && <Discover now={now} saved={saved} tickets={tickets} onOpen={setOpenKey} onToggleSave={toggleSave} />}
        {tab === 'tickets' && <Tickets tickets={tickets} onOpen={setOpenKey} />}
        {tab === 'card' && <CardScreen now={now} count={tickets.length} />}
      </View>
      <TabBar tab={tab} onChange={setTab} tickets={tickets.length} />
      {open && (
        <ShowSheet
          show={open}
          now={now}
          booked={tickets.includes(open.k)}
          u30ok={u30ok}
          onU30ok={confirmU30}
          onBook={book}
          onCancel={cancel}
          onClose={() => setOpenKey(null)}
        />
      )}
    </View>
  );
}

const st = StyleSheet.create({
  app: { flex: 1, backgroundColor: C.bg },
  header: { backgroundColor: C.deep, paddingHorizontal: 16, paddingBottom: 14 },
  logo: { fontFamily: SERIF, fontSize: 18, color: C.white },
  logoIt: { fontFamily: SERIF_ITALIC, color: C.pink2 },
  title: { fontFamily: SERIF, fontSize: 30, lineHeight: 36, color: C.white, marginTop: 4 },
});
