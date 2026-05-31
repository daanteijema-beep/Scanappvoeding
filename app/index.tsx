import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Dimensions,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import type { BarcodeScanningResult } from 'expo-camera';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

const SCAN_SIZE = Dimensions.get('window').width * 0.72;
const CORNER = 22;
const CW = 3;
const OVERLAY = 'rgba(0,0,0,0.62)';

export default function ScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const scanning = useRef(false);

  function onScanned({ data }: BarcodeScanningResult) {
    if (scanning.current) return;
    scanning.current = true;
    router.push(`/result/${data}`);
    setTimeout(() => {
      scanning.current = false;
    }, 2500);
  }

  if (!permission) {
    return <View style={styles.fill} />;
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.permContainer}>
        <Text style={styles.permTitle}>Camera vereist</Text>
        <Text style={styles.permBody}>
          Scanwise heeft je camera nodig om barcodes te kunnen scannen.
        </Text>
        <TouchableOpacity style={styles.btn} onPress={requestPermission}>
          <Text style={styles.btnText}>Toestemming geven</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.fill}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'qr'] }}
        onBarcodeScanned={onScanned}
      />

      {/* Dimmed overlay with transparent cutout */}
      <View style={styles.overlay}>
        <View style={[styles.dim, { flex: 1 }]} />

        <View style={styles.midRow}>
          <View style={styles.dim} />
          <View style={[styles.scanBox, { width: SCAN_SIZE, height: SCAN_SIZE }]}>
            <View style={[styles.corner, styles.tl]} />
            <View style={[styles.corner, styles.tr]} />
            <View style={[styles.corner, styles.bl]} />
            <View style={[styles.corner, styles.br]} />
          </View>
          <View style={styles.dim} />
        </View>

        <View style={[styles.dim, styles.bottomDim]}>
          <Text style={styles.hint}>Richt op een barcode</Text>
        </View>
      </View>

      {/* App title */}
      <SafeAreaView style={styles.header} pointerEvents="none">
        <Text style={styles.appName}>Scanwise</Text>
        <Text style={styles.appSub}>Voedingsscanner voor Nederland</Text>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#000' },

  permContainer: {
    flex: 1,
    backgroundColor: '#F7F7F7',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
  permTitle: { fontSize: 22, fontWeight: 'bold', color: '#1A1A2E', marginBottom: 12, textAlign: 'center' },
  permBody: { fontSize: 15, color: '#666', textAlign: 'center', lineHeight: 22, marginBottom: 28 },
  btn: {
    backgroundColor: '#27AE60',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  btnText: { color: '#FFF', fontSize: 16, fontWeight: '600' },

  overlay: { ...StyleSheet.absoluteFillObject },
  dim: { flex: 1, backgroundColor: OVERLAY },
  midRow: { flexDirection: 'row', height: SCAN_SIZE },
  scanBox: {},
  bottomDim: { flex: 1, alignItems: 'center', paddingTop: 22 },
  hint: { color: 'rgba(255,255,255,0.82)', fontSize: 16 },

  corner: {
    position: 'absolute',
    width: CORNER,
    height: CORNER,
    borderColor: '#27AE60',
  },
  tl: { top: 0, left: 0, borderTopWidth: CW, borderLeftWidth: CW },
  tr: { top: 0, right: 0, borderTopWidth: CW, borderRightWidth: CW },
  bl: { bottom: 0, left: 0, borderBottomWidth: CW, borderLeftWidth: CW },
  br: { bottom: 0, right: 0, borderBottomWidth: CW, borderRightWidth: CW },

  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 22,
    paddingTop: 6,
  },
  appName: { color: '#FFF', fontSize: 26, fontWeight: 'bold' },
  appSub: { color: 'rgba(255,255,255,0.65)', fontSize: 13, marginTop: 2 },
});
