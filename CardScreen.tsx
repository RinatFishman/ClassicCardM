import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MemberCard } from '../components/MemberCard';
import { Now, addDays, fShort, firstDay, pd } from '../data';
import { C, SERIF } from '../theme';

const RULES = [
  'For anyone under 30 with a photo ID',
  '€15 for 12 months',
  'One ticket per card for each performance, up to six months ahead',
  'Opera and ballet €12, theatre and musicals €10, concerts €8, or half the top public price if that is lower',
  '€2 less from two hours before the show',
  'Free cancellation up to 24 hours before',
];

export function CardScreen({ now, count }: { now: Now; count: number }) {
  const end = addDays(firstDay(now), 365);
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 18 }}>
      <MemberCard validTo={`${fShort(end)} ${pd(end).getFullYear()}`} count={count} />
      <Text style={st.note}>A sample card. With the real one you show this screen and your ID at the door.</Text>
      <View style={st.box}>
        <Text style={st.h}>How the card works</Text>
        {RULES.map((r) => (
          <View key={r} style={st.rule}>
            <View style={st.dot} />
            <Text style={st.ruleT}>{r}</Text>
          </View>
        ))}
      </View>
      <Text style={st.fine}>
        classicard München is a concept prototype. It is not affiliated with ClassicCard Berlin or with any venue listed. Programmes and public prices
        were collected from the venues&apos; websites and ticket shops on 20 December 2026 and may have changed since.
      </Text>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  note: { color: C.mute, fontSize: 14, textAlign: 'center' },
  box: { borderRadius: 20, padding: 18, backgroundColor: C.soft, gap: 10 },
  h: { fontFamily: SERIF, fontSize: 24, color: C.ink, marginBottom: 4 },
  rule: { flexDirection: 'row', gap: 12 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: C.pink, marginTop: 7 },
  ruleT: { flex: 1, fontSize: 15, color: C.ink, lineHeight: 21 },
  fine: { fontSize: 13, color: C.mute, lineHeight: 19 },
});
