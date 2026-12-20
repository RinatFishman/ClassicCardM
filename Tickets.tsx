import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { TicketCode } from '../components/TicketCode';
import { BY_KEY, Show, VENUES, fWk } from '../data';
import { C } from '../theme';

export function Tickets({ tickets, onOpen }: { tickets: string[]; onOpen: (k: string) => void }) {
  const mine = tickets
    .map((k) => BY_KEY.get(k))
    .filter((e): e is Show => !!e)
    .sort((x, y) => (x.d + x.t).localeCompare(y.d + y.t));
  return (
    <FlatList
      data={mine}
      keyExtractor={(e) => e.k}
      contentContainerStyle={{ padding: 16, gap: 10, flexGrow: 1 }}
      renderItem={({ item }) => (
        <Pressable onPress={() => onOpen(item.k)} style={({ pressed }) => [st.row, pressed && { opacity: 0.85 }]} accessibilityRole="button">
          <TicketCode seed={item.k} size={56} />
          <View style={{ flex: 1 }}>
            <Text style={st.t}>{item.ti}</Text>
            <Text style={st.m}>
              {fWk(item.d)}
              {item.t ? ` · ${item.t}` : ''}
            </Text>
            <Text style={st.m}>{VENUES[item.v].n}</Text>
          </View>
        </Pressable>
      )}
      ListEmptyComponent={<Text style={st.empty}>No tickets yet. Pick a show in Discover and tap Book.</Text>}
    />
  );
}

const st = StyleSheet.create({
  row: { flexDirection: 'row', gap: 14, alignItems: 'center', padding: 12, borderRadius: 18, backgroundColor: C.soft },
  t: { fontSize: 16, fontWeight: '600', color: C.ink },
  m: { fontSize: 14, color: C.mute, marginTop: 2 },
  empty: { color: C.mute, fontSize: 15, textAlign: 'center', marginTop: 40, paddingHorizontal: 24 },
});
