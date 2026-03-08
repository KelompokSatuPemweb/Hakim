import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage'; 

export default function AuditTugasSiswa() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    Guru: '', Mapel: '', NamaSiswa: '', Kelas: '',
    Sakit: '0', Izin: '0', Alfa: '0',
    JenisPelanggaran: '', KategoriPoin: '0', PoinTambahan: '0',
    UTS: '', UAS: '', ekstraNama: ''
  });

  const [totalPoin, setTotalPoin] = useState(0);
  const [statusDisiplin, setStatusDisiplin] = useState('Sangat Baik');

  useEffect(() => {
    const hitungPoin = parseInt(formData.KategoriPoin || 0) + (parseInt(formData.PoinTambahan) || 0);
    setTotalPoin(hitungPoin);

    if (hitungPoin >= 30) setStatusDisiplin('Peringatan Keras');
    else if (hitungPoin >= 15) setStatusDisiplin('Perlu Pembinaan');
    else if (hitungPoin > 0) setStatusDisiplin('Teguran Ringan');
    else setStatusDisiplin('Sangat Baik');
  }, [formData.KategoriPoin, formData.PoinTambahan]);

  const handleSimpan = async () => {
    if (!formData.NamaSiswa || !formData.Guru) {
      Alert.alert("Data Belum Lengkap", "Nama Guru dan Siswa wajib diisi.");
      return;
    }
    
    const payload = {
      ...formData,
      TotalPoin: totalPoin,
      StatusDisiplin: statusDisiplin,
      WaktuInput: new Date().toLocaleString()
    };

    try {
      // 1. Simpan Lokal
      const dataLama = await AsyncStorage.getItem('@laporan_guru');
      const listLaporan = dataLama ? JSON.parse(dataLama) : [];
      listLaporan.push({ id: Date.now(), ...payload });
      await AsyncStorage.setItem('@laporan_guru', JSON.stringify(listLaporan));

      // 2. Kirim API (GANTI IP_LAPTOP_KAMU DENGAN IP ASLI)
      const response = await fetch('http://192.168.1.2:3000/api/save-auditTugas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        Alert.alert("Berhasil!", "Data tersimpan di HP dan Server.");
      } else {
        Alert.alert("Tersimpan Lokal", "Data masuk ke HP, tapi gagal kirim ke server.");
      }
      router.back();
    } catch (error) {
      Alert.alert("Mode Offline", "Data tersimpan di HP. Server tidak terdeteksi.");
      router.back();
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 50 }}>
      <View style={styles.headerArea}>
        <TouchableOpacity onPress={() => router.back()}>
          <MaterialIcons name="chevron-left" size={32} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Input Nilai Siswa</Text>
      </View>

      <View style={styles.formWrapper}>
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Data Pengajar</Text>
          <TextInput style={styles.input} placeholder="Nama Guru" onChangeText={(v) => setFormData({...formData, Guru: v})} />
          <View style={styles.pickerBox}>
            <Picker selectedValue={formData.Mapel} onValueChange={(v) => setFormData({...formData, Mapel: v})}>
              <Picker.Item label="-- Pilih Mapel --" value="" />
              <Picker.Item label="Matematika" value="Matematika" />
              <Picker.Item label="IPA" value="IPA" />
            </Picker>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Data Siswa</Text>
          <TextInput style={styles.input} placeholder="Nama Siswa" onChangeText={(v) => setFormData({...formData, NamaSiswa: v})} />
          <View style={styles.pickerBox}>
            <Picker selectedValue={formData.Kelas} onValueChange={(v) => setFormData({...formData, Kelas: v})}>
              <Picker.Item label="-- Pilih Kelas --" value="" />
              <Picker.Item label="1" value="1" />
              <Picker.Item label="2" value="2" />
            </Picker>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Kehadiran</Text>
          <View style={styles.row}>
            <TextInput style={[styles.input, {flex:1, marginRight:5}]} placeholder="S" keyboardType="numeric" onChangeText={(v) => setFormData({...formData, Sakit: v})} />
            <TextInput style={[styles.input, {flex:1, marginRight:5}]} placeholder="I" keyboardType="numeric" onChangeText={(v) => setFormData({...formData, Izin: v})} />
            <TextInput style={[styles.input, {flex:1}]} placeholder="A" keyboardType="numeric" onChangeText={(v) => setFormData({...formData, Alfa: v})} />
          </View>
        </View>

        <View style={[styles.sectionCard, {borderColor: '#ff4444', borderLeftWidth: 5}]}>
          <Text style={[styles.sectionTitle, {color: '#cc0000'}]}>Pelanggaran</Text>
          <View style={styles.pickerBox}>
            <Picker selectedValue={formData.KategoriPoin} onValueChange={(v) => setFormData({...formData, KategoriPoin: v})}>
              <Picker.Item label="Ringan (5)" value="5" />
              <Picker.Item label="Sedang (15)" value="15" />
              <Picker.Item label="Berat (30)" value="30" />
            </Picker>
          </View>
          <View style={styles.statusBox}>
            <Text style={{fontWeight: 'bold'}}>Total: {totalPoin} Poin</Text>
            {/* PERBAIKAN DISINI: statusDisiplin (bukan statusDisiplis) */}
            <Text style={{color: totalPoin >= 15 ? 'red' : 'green'}}>{statusDisiplin}</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.mainButton} onPress={handleSimpan}>
          <Text style={styles.btnText}>SIMPAN NILAI</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#eceff1' },
  headerArea: { backgroundColor: '#263238', padding: 20, paddingTop: 50, flexDirection: 'row', alignItems: 'center', borderBottomRightRadius: 25 },
  headerTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold', marginLeft: 10 },
  formWrapper: { padding: 15 },
  sectionCard: { backgroundColor: '#fff', borderRadius: 12, padding: 15, marginBottom: 15, elevation: 3 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#1a237e', marginBottom: 12, borderBottomWidth: 1, borderBottomColor: '#eee', paddingBottom: 5 },
  label: { fontSize: 13, color: '#546e7a', marginBottom: 5, fontWeight: '600' },
  input: { backgroundColor: '#f9fbe7', borderWidth: 1, borderColor: '#cfd8dc', borderRadius: 8, padding: 10, marginBottom: 12 },
  pickerBox: { backgroundColor: '#f9fbe7', borderWidth: 1, borderColor: '#cfd8dc', borderRadius: 8, marginBottom: 12, overflow: 'hidden' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  statusBox: { backgroundColor: '#f1f8e9', padding: 10, borderRadius: 8, flexDirection: 'row', justifyContent: 'space-between', marginTop: 5 },
  mainButton: { backgroundColor: '#1a237e', padding: 18, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});