import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

export default function App() {
  const [bugun] = useState(() => new Date());
  const [dogumlar, setDogumlar] = useState([]);
  const [bilgi, setBilgi] = useState('Doğum kayıtları yükleniyor…');

  useEffect(() => {
    const istek = new AbortController();

    async function dogumlariGetir() {
      const ay = String(bugun.getMonth() + 1).padStart(2, '0');
      const gun = String(bugun.getDate()).padStart(2, '0');
      const adres = `https://tr.wikipedia.org/api/rest_v1/feed/onthisday/births/${ay}/${gun}`;

      try {
        const yanit = await fetch(adres, {
          signal: istek.signal,
          headers: {
            Accept: 'application/json',
            'User-Agent': 'BSM447-TarihteBugun/1.0 (https://github.com/Abdulgaffar-Abdulnabi21/bsm447-odev-B231210551)',
          },
        });

        if (!yanit.ok) throw new Error(`Vikipedi HTTP ${yanit.status} döndürdü.`);

        const veri = await yanit.json();
        if (!Array.isArray(veri.births)) throw new Error('Doğum listesi okunamadı.');
        if (istek.signal.aborted) return;

        const sirali = [...veri.births].sort((a, b) => b.year - a.year);
        setDogumlar(sirali);
        setBilgi(`${sirali.length} doğum kaydı`);
      } catch (hata) {
        if (!istek.signal.aborted) setBilgi(`Kayıtlar alınamadı. ${hata.message}`);
      }
    }

    dogumlariGetir();
    return () => istek.abort();
  }, [bugun]);

  const tarih = bugun.toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <View style={styles.sayfa}>
      <Text style={styles.baslik}>Tarihte Bugün Doğanlar</Text>
      <Text style={styles.tarih}>{tarih}</Text>
      <Text>{bilgi}</Text>

      <FlatList
        data={dogumlar}
        keyExtractor={(kayit) => `${kayit.year}-${kayit.text}`}
        renderItem={({ item }) => (
          <View style={styles.satir}>
            <Text style={styles.yil}>
              {item.year} · {bugun.getFullYear() - item.year} yıl önce
            </Text>
            <Text>{item.text}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  sayfa: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 20,
    backgroundColor: '#FAF7EF',
  },
  baslik: { fontSize: 28, fontWeight: 'bold', color: '#203329' },
  tarih: { fontSize: 18, color: '#436954', marginVertical: 6 },
  satir: {
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#B8C2BA',
  },
  yil: { fontWeight: 'bold', marginBottom: 4 },
});