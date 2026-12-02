import { Image, ScrollView, StyleSheet, Text } from 'react-native';

export default function DetayEkrani({ route }) {
  const { kayit } = route.params;

  return (
    <ScrollView style={styles.sayfa} contentContainerStyle={styles.icerik}>
      <Text style={styles.baslik}>{kayit.baslik}</Text>
      <Text style={styles.yil}>Doğum yılı: {kayit.yil}</Text>

      {kayit.gorsel ? (
        <Image
          source={{ uri: kayit.gorsel }}
          style={styles.gorsel}
          resizeMode="contain"
          accessibilityLabel={kayit.baslik}
        />
      ) : null}

      <Text style={styles.ozet}>{kayit.ozet || kayit.metin}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sayfa: { flex: 1, backgroundColor: '#FAF7EF' },
  icerik: { padding: 20, paddingBottom: 36, gap: 12 },
  baslik: { fontSize: 26, fontWeight: 'bold', color: '#203329' },
  yil: { fontSize: 17, color: '#436954' },
  gorsel: { width: '100%', height: 220 },
  ozet: { fontSize: 16, lineHeight: 24, color: '#203329' },
});