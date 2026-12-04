import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import DetayEkrani from './DetayEkrani';
import KaydedilenlerEkrani from './KaydedilenlerEkrani';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function AnaSekmeler() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: '#436954',
        headerStyle: { backgroundColor: '#FAF7EF' },
        headerTintColor: '#203329',
        tabBarIcon: ({ color, size }) => (
          <Text style={{ color, fontSize: size }}>
            {route.name === 'Liste' ? '≡' : '★'}
          </Text>
        ),
      })}
    >
      <Tab.Screen
        name="Liste"
        component={ListeEkrani}
        options={{ headerShown: false }}
      />
      <Tab.Screen
        name="Kaydedilenler"
        component={KaydedilenlerEkrani}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="AnaSekmeler"
          component={AnaSekmeler}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Detay"
          component={DetayEkrani}
          options={{ title: 'Kişi detayı' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
function ListeEkrani() {
  const navigation = useNavigation();

  const [bugun] = useState(() => new Date());
  const [dogumlar, setDogumlar] = useState([]);
  const [bilgi, setBilgi] = useState('Doğum kayıtları yükleniyor…');
  const [arama, setArama] = useState('');
  const [sonAramalar, setSonAramalar] = useState([]);

  function aramayiUygula(metin) {
    const kelime = metin.trim();
    setArama(kelime);

    if (!kelime) return;

    const sorgu = kelime.toLocaleLowerCase('tr-TR');

    setSonAramalar((onceki) => {
      const kalanlar = onceki.filter(
        (eski) => eski.toLocaleLowerCase('tr-TR') !== sorgu
      );

      return [kelime, ...kalanlar].slice(0, 5);
    });
  }

  function detayiAc(kisi) {
    const sayfa = kisi.pages?.[0];

    navigation.navigate('Detay', {
      kayit: {
        yil: kisi.year,
        metin: kisi.text,
        baslik: sayfa?.title?.replace(/_/g, ' ') || 'Doğum kaydı',
        ozet: sayfa?.extract || '',
        gorsel: sayfa?.thumbnail?.source || null,
      },
    });
  }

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

        if (!yanit.ok) {
          throw new Error(`Vikipedi HTTP ${yanit.status} döndürdü.`);
        }

        const veri = await yanit.json();

        if (!Array.isArray(veri.births)) {
          throw new Error('Doğum listesi okunamadı.');
        }

        if (istek.signal.aborted) return;

        const sirali = [...veri.births].sort((a, b) => b.year - a.year);
        setDogumlar(sirali);
        setBilgi('');
      } catch (hata) {
        if (!istek.signal.aborted) {
          setBilgi(`Kayıtlar alınamadı. ${hata.message}`);
        }
      }
    }

    dogumlariGetir();
    return () => istek.abort();
  }, [bugun]);

  const sorgu = arama.trim().toLocaleLowerCase('tr-TR');
  const gorunenDogumlar = dogumlar.filter(({ year, text }) =>
    `${year} ${text}`.toLocaleLowerCase('tr-TR').includes(sorgu)
  );

  const sonucBilgisi = gorunenDogumlar.length > 0
    ? `${gorunenDogumlar.length} doğum kaydı`
    : 'Sonuç bulunamadı.';

  const tarih = bugun.toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <View style={styles.sayfa}>
      <Text style={styles.baslik}>Tarihte Bugün Doğanlar</Text>
      <Text style={styles.tarih}>{tarih}</Text>

      <TextInput
        style={styles.arama}
        placeholder="İsim, açıklama veya yıl ara"
        placeholderTextColor="#58685F"
        accessibilityLabel="Doğum kayıtlarında ara"
        value={arama}
        onChangeText={setArama}
        onSubmitEditing={({ nativeEvent }) => aramayiUygula(nativeEvent.text)}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
      />

      {sonAramalar.length > 0 && (
        <View>
          <Text>Son aramalar</Text>

          <View style={styles.sonAramalar}>
            {sonAramalar.map((kelime) => (
              <Pressable
                key={kelime.toLocaleLowerCase('tr-TR')}
                style={styles.aramaDugmesi}
                accessibilityRole="button"
                onPress={() => aramayiUygula(kelime)}
              >
                <Text numberOfLines={1} style={styles.aramaDugmeYazisi}>
                  {kelime}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      <Text>{bilgi || sonucBilgisi}</Text>

      <FlatList
        data={gorunenDogumlar}
        keyboardShouldPersistTaps="handled"
        keyExtractor={(kayit) => `${kayit.year}-${kayit.text}`}
        renderItem={({ item }) => (
          <Pressable
            style={styles.satir}
            accessibilityRole="button"
            onPress={() => detayiAc(item)}
          >
            <Text style={styles.yil}>
              {item.year} · {bugun.getFullYear() - item.year} yıl önce
            </Text>
            <Text>{item.text}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  sonAramalar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginVertical: 8,
  },
  aramaDugmesi: {
    maxWidth: '100%',
    backgroundColor: '#DCEBDF',
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  aramaDugmeYazisi: {
    color: '#203329',
  },
  sayfa: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 20,
    backgroundColor: '#FAF7EF',
  },
  baslik: { fontSize: 28, fontWeight: 'bold', color: '#203329' },
  tarih: { fontSize: 18, color: '#436954', marginVertical: 6 },
  arama: {
    borderWidth: 1,
    borderColor: '#87998B',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginVertical: 8,
    backgroundColor: '#FFFFFF',
    color: '#203329',
  },
  satir: {
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#B8C2BA',
  },
  yil: { fontWeight: 'bold', marginBottom: 4 },
});