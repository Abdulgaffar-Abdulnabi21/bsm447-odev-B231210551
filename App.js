import { StyleSheet, Text, View } from 'react-native';

export default function App() {
  const bugun = new Date().toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <View style={styles.sayfa}>
      <Text style={styles.baslik}>Tarihte Bugün Doğanlar</Text>
      <Text style={styles.tarih}>{bugun}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  sayfa: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#FAF7EF',
  },
  baslik: {
    fontSize: 30,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#203329',
  },
  tarih: {
    marginTop: 10,
    fontSize: 18,
    color: '#436954',
  },
});