import { useEffect, useState } from 'react';
import { Button, Image, ScrollView, StyleSheet, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const dugmeYazilari = {
  okunuyor: 'Kayıt kontrol ediliyor…',
  kayitsiz: 'Kaydet',
  kayitli: 'Kaydedilenlerden çıkar',
  yaziliyor: 'İşlem yapılıyor…',
  hata: 'İşlem tamamlanamadı. Tekrar dene',
};

function KayitDugmesi({ kayit, anahtar }) {
  const [durum, setDurum] = useState('okunuyor');

  useEffect(() => {
    if (durum !== 'okunuyor') return;

    let aktif = true;

    async function kaydiKontrolEt() {
      try {
        const veri = await AsyncStorage.getItem(anahtar);

        if (aktif) {
          setDurum(veri === null ? 'kayitsiz' : 'kayitli');
        }
      } catch {
        if (aktif) setDurum('hata');
      }
    }

    kaydiKontrolEt();

    return () => {
      aktif = false;
    };
  }, [anahtar, durum]);

  async function kaydiDegistir() {
    if (durum === 'hata') {
      setDurum('okunuyor');
      return;
    }

    if (durum !== 'kayitli' && durum !== 'kayitsiz') return;

    setDurum('yaziliyor');

    try {
      if (durum === 'kayitli') {
        await AsyncStorage.removeItem(anahtar);
        setDurum('kayitsiz');
      } else {
        await AsyncStorage.setItem(anahtar, JSON.stringify(kayit));
        setDurum('kayitli');
      }
    } catch {
      setDurum('hata');
    }
  }

  return (
    <Button
      title={dugmeYazilari[durum]}
      onPress={kaydiDegistir}
      disabled={durum === 'okunuyor' || durum === 'yaziliyor'}
      color="#436954"
    />
  );
}

export default function DetayEkrani({ route }) {
  const { kayit } = route.params;
  const anahtar = `@bsm447/kaydedilen/${kayit.yil}-${kayit.metin}`;

  return (
    <ScrollView style={styles.sayfa} contentContainerStyle={styles.icerik}>
      <Text style={styles.baslik}>{kayit.baslik}</Text>
      <Text style={styles.yil}>Doğum yılı: {kayit.yil}</Text>

      <KayitDugmesi key={anahtar} anahtar={anahtar} kayit={kayit} />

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