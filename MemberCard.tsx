import { StyleSheet, Text, View } from 'react-native';
import { C, SERIF, SERIF_ITALIC } from '../theme';

export function MemberCard({ validTo, count }: { validTo: string; count: number }) {
  return (
    <View style={st.card} accessible accessibilityLabel={`Sample membership card, under 30, valid to ${validTo}, ${count} tickets booked`}>
      <View style={st.ring} />
      <View style={st.top}>
        <Text style={st.logo}>
          classicard <Text style={st.logoIt}>München</Text>
        </Text>
        <Text style={st.badge}>Under 30</Text>
      </View>
      <View>
        <Text style={st.big}>Demo</Text>
        <Text style={st.sub}>valid to {validTo}</Text>
      </View>
      <Text style={st.bot}>
        {count} {count === 1 ? 'ticket' : 'tickets'} booked
      </Text>
    </View>
  );
}

const st = StyleSheet.create({
  card: {
    aspectRatio: 1.586,
    borderRadius: 22,
    backgroundColor: C.deep,
    padding: 20,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  ring: {
    position: 'absolute',
    right: -64,
    bottom: -72,
    width: 210,
    height: 210,
    borderRadius: 105,
    borderWidth: 28,
    borderColor: C.pink,
  },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  logo: { fontFamily: SERIF, fontSize: 22, color: C.white },
  logoIt: { fontFamily: SERIF_ITALIC, color: C.pink2 },
  badge: {
    fontSize: 13,
    fontWeight: '700',
    backgroundColor: C.pink2,
    color: C.deep,
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  big: { fontFamily: SERIF, fontSize: 52, lineHeight: 58, color: C.pink2 },
  sub: { color: C.lav, fontSize: 15 },
  bot: { color: C.lav, fontSize: 13 },
});
