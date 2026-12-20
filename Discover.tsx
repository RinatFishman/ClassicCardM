import { useCallback, useDeferredValue, useMemo, useState } from 'react';
import { Pressable, ScrollView, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';
import { ShowRow } from '../components/ShowRow';
import {
  GENRES,
  GEN_CHIP,
  Genre,
  Now,
  SHOWS,
  Show,
  TO,
  addDays,
  avail,
  diffDays,
  fDay,
  fShort,
  firstDay,
  searchText,
  started,
} from '../data';
import { C, SERIF } from '../theme';

type Range = 'week' | 'month' | 'all';
const RANGES: { id: Range; label: string }[] = [
  { id: 'week', label: 'This week' },
  { id: 'month', label: 'This month' },
  { id: 'all', label: '6 months' },
];

type Props = {
  now: Now;
  saved: Set<string>;
  tickets: string[];
  onOpen: (k: string) => void;
  onToggleSave: (k: string) => void;
};

export function Discover({ now, saved, tickets, onOpen, onToggleSave }: Props) {
  const [range, setRange] = useState<Range>('week');
  const [genre, setGenre] = useState<Genre | 'all'>('all');
  const [savedOnly, setSavedOnly] = useState(false);
  const [q, setQ] = useState('');
  const query = useDeferredValue(q);

  const t0 = firstDay(now);
  const end = range === 'week' ? addDays(t0, 6) : range === 'month' ? addDays(t0, 29) : TO;

  const { sections, count } = useMemo(() => {
    const words = searchText(query).trim().split(/\s+/).filter(Boolean);
    const list = SHOWS.filter(
      (e) =>
        e.d >= t0 &&
        e.d <= end &&
        (genre === 'all' || e.g === genre) &&
        (!savedOnly || saved.has(e.k)) &&
        words.every((w) => e.s.includes(w)) &&
        !started(e, now),
    );
    const out: { d: string; title: string; data: Show[] }[] = [];
    for (const e of list) {
      const last = out[out.length - 1];
      if (last && last.d === e.d) last.data.push(e);
      else out.push({ d: e.d, title: fDay(e.d), data: [e] });
    }
    return { sections: out, count: list.length };
  }, [query, t0, end, genre, savedOnly, saved, now]);

  const booked = useMemo(() => new Set(tickets), [tickets]);
  const renderItem = useCallback(
    ({ item }: { item: Show }) => (
      <ShowRow show={item} a={avail(item, now)} saved={saved.has(item.k)} booked={booked.has(item.k)} onOpen={onOpen} onToggleSave={onToggleSave} />
    ),
    [now, saved, booked, onOpen, onToggleSave],
  );

  return (
    <View style={{ flex: 1 }}>
      <View style={st.filters}>
        <View style={st.seg} accessibilityRole="tablist">
          {RANGES.map((r) => (
            <Pressable
              key={r.id}
              onPress={() => setRange(r.id)}
              style={[st.segB, range === r.id && st.segOn]}
              accessibilityRole="tab"
              accessibilityState={{ selected: range === r.id }}
            >
              <Text style={[st.segT, range === r.id && st.segTOn]}>{r.label}</Text>
            </Pressable>
          ))}
        </View>
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Search a title, composer or venue"
          placeholderTextColor={C.mute}
          style={st.search}
          returnKeyType="search"
          clearButtonMode="while-editing"
          autoCorrect={false}
          accessibilityLabel="Search"
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.chips} keyboardShouldPersistTaps="handled">
          <Chip label="All" on={genre === 'all'} onPress={() => setGenre('all')} />
          {GENRES.map((g) => (
            <Chip key={g} label={GEN_CHIP[g]} on={genre === g} onPress={() => setGenre(g)} />
          ))}
          <Chip label={`♡ Saved ${saved.size}`} on={savedOnly} onPress={() => setSavedOnly(!savedOnly)} />
        </ScrollView>
        <Text style={st.sum}>
          {count.toLocaleString('en-GB')} {count === 1 ? 'performance' : 'performances'} · {fShort(t0)} to {fShort(end)}
        </Text>
      </View>
      <SectionList
        sections={sections}
        keyExtractor={(e) => e.k}
        renderItem={renderItem}
        renderSectionHeader={({ section }) => {
          const n = diffDays(now.d, section.d);
          return (
            <View style={st.dayH}>
              <Text style={st.dayT}>{section.title}</Text>
              {n === 0 ? <Text style={st.dayTag}>Today</Text> : n === 1 ? <Text style={st.dayTag}>Tomorrow</Text> : null}
            </View>
          );
        }}
        stickySectionHeadersEnabled
        initialNumToRender={10}
        windowSize={9}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListEmptyComponent={
          <View style={st.empty}>
            <Text style={st.emptyT}>No performances match these filters.</Text>
            <Pressable
              onPress={() => {
                setGenre('all');
                setSavedOnly(false);
                setQ('');
              }}
              style={st.reset}
              accessibilityRole="button"
            >
              <Text style={st.resetT}>Clear filters</Text>
            </Pressable>
          </View>
        }
      />
    </View>
  );
}

function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[st.chip, on && st.chipOn]} accessibilityRole="button" accessibilityState={{ selected: on }}>
      <Text style={[st.chipT, on && st.chipTOn]}>{label}</Text>
    </Pressable>
  );
}

const st = StyleSheet.create({
  filters: { paddingTop: 12, gap: 10, backgroundColor: C.bg, borderBottomWidth: 1, borderBottomColor: C.line },
  seg: { flexDirection: 'row', marginHorizontal: 16, padding: 4, borderRadius: 999, backgroundColor: C.soft },
  segB: { flex: 1, minHeight: 40, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: C.deep },
  segT: { fontWeight: '600', fontSize: 14, color: C.mute },
  segTOn: { color: C.white },
  search: {
    marginHorizontal: 16,
    minHeight: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.card,
    paddingHorizontal: 14,
    fontSize: 16,
    color: C.ink,
  },
  chips: { paddingHorizontal: 16, gap: 8 },
  chip: {
    minHeight: 38,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: C.line,
    backgroundColor: C.card,
    justifyContent: 'center',
  },
  chipOn: { backgroundColor: C.deep, borderColor: C.deep },
  chipT: { fontSize: 14, fontWeight: '600', color: C.ink },
  chipTOn: { color: C.white },
  sum: { marginHorizontal: 16, marginBottom: 10, fontSize: 13, color: C.mute, fontWeight: '500' },
  dayH: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 8,
    backgroundColor: C.bg,
    borderBottomWidth: 2,
    borderBottomColor: C.ink,
  },
  dayT: { fontFamily: SERIF, fontSize: 22, color: C.ink },
  dayTag: { fontSize: 13, fontWeight: '700', color: C.acc },
  empty: { margin: 16, padding: 28, borderRadius: 20, backgroundColor: C.soft, alignItems: 'center', gap: 14 },
  emptyT: { color: C.mute, fontSize: 15, textAlign: 'center' },
  reset: { minHeight: 44, paddingHorizontal: 20, borderRadius: 999, borderWidth: 1.5, borderColor: C.ink, justifyContent: 'center' },
  resetT: { fontWeight: '600', color: C.ink },
});
