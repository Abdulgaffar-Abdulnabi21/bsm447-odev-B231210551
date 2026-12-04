import { useCallback, useRef, useState } from 'react';
import { Button, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KAYIT_ONEKI = '@bsm447/kaydedilen/';

function kaydiOku(deger) {
  if (deger === null) return null;

  try {
    const kayit = JSON.parse(deger);

    if (Number.isFinite(kayit?.yil) && typeof kayit.metin === 'string') {
      return kayit;
    }
  } catch {
    // Bir kayıt okunamazsa diğer kişiler yine listelenir.
  }

  return null;
}

export default function KaydedilenlerEkrani() {
  const navigation = useNavigation();
  const [kisiler, setKisiler] = useState([]);
  const [durum, setDurum] = useState('yukleniyor');
  const sonOkuma = useRef(0);

  const kaydedilenleriGetir = useCallback(async () => {
    const okumaNo = ++sonOkuma.current;
    setDurum('yukleniyor');

    try {
      const tumAnahtarlar = await AsyncStorage.getAllKeys();
      const anahtarlar = tumAnahtarlar.filter((anahtar) =>
        anahtar.startsWith(KAYIT_ONEKI)
      );

      const satirlar = anahtarlar.length > 0
        ? await AsyncStorage.multiGet(anahtarlar)
        : [];

      const liste = satirlar
        .map(([, deger]) => kaydiOku(deger))
        .filter((kayit) => kayit !== null)
        .sort((a, b) => b.yil - a.yil);

      if (okumaNo === sonOkuma.current) {
        setKisiler(liste);
        setDurum('hazir');
      }
    } catch {
      if (okumaNo === sonOkuma.current) {
        setDurum('hata');
      }
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      kaydedilenleriGetir();

      return () => {
        // Sekmeden çıkıldıktan sonra eski okuma ekranı güncellemesin.
        sonOkuma.current += 1;
      };
    }, [kaydedilenleriGetir])
  );

  return (
    <View style={styles.sayfa}>
      {durum === 'yukleniyor' && <Text>Kaydedilenler okunuyor…</Text>}

      {durum === 'hata' && (
        <View style={styles.hata}>
          <Text>Kaydedilen kişiler okunamadı.</Text>
          <Button title="Tekrar dene" onPress={kaydedilenleriGetir} />
        </View>
      )}

      {durum === 'hazir' && (
        <FlatList
          data={kisiler}
          keyExtractor={(kayit) => `${kayit.yil}-${kayit.metin}`}
          ListEmptyComponent={<Text>Henüz kaydettiğin kişi yok.</Text>}
          renderItem={({ item }) => (
            <Pressable
              style={styles.satir}
              accessibilityRole="button"
              onPress={() => navigation.navigate('Detay', { kayit: item })}
            >
              <Text style={styles.baslik}>
                {item.yil} · {item.baslik}
              </Text>
              <Text numberOfLines={2}>{item.metin}</Text>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  sayfa: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
    backgroundColor: '#FAF7EF',
  },
  satir: {
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#B8C2BA',
  },
  baslik: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#203329',
    marginBottom: 4,
  },
  hata: { gap: 10 },
});