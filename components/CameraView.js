import React, { useRef } from 'react';
import { StyleSheet, View, TouchableOpacity, Text, Dimensions } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');

export default function CameraViewComponent({ onCapture }) {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef(null);
  const flashOpacity = useSharedValue(0);

  // 🔹 HOOK-ul trebuie să fie deasupra oricărui `return`
  const flashStyle = useAnimatedStyle(() => ({
    opacity: flashOpacity.value,
  }));

  // ====== PERMISSIONS ======
  if (!permission) {
    // Camera permissions are still loading
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>We need your permission to show the camera</Text>
        <TouchableOpacity onPress={requestPermission} style={styles.button}>
          <Text style={styles.buttonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ====== TAKE PICTURE ======
  const takePicture = async () => {
    if (cameraRef.current) {
      // Flash animation
      flashOpacity.value = withSequence(
        withTiming(1, { duration: 50 }),
        withTiming(0, { duration: 300 })
      );

      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
          base64: false,
          skipProcessing: true, // faster
        });
        onCapture(photo.uri);
      } catch (e) {
        console.error('Failed to take picture', e);
      }
    }
  };

  return (
    <View style={styles.cameraContainer}>
      <View style={styles.cameraFrame}>
        <View style={styles.lensContainer}>
          <CameraView
            style={styles.camera}
            facing="front"
            ref={cameraRef}
          />
          <View style={styles.lensGlass} />
        </View>

        {/* Flash Element (Visual only, distinct from screen flash) */}
        <View style={styles.flashElement} />

        {/* Viewfinder Element */}
        <View style={styles.viewfinder} />
      </View>

      {/* Shutter Button */}
      <TouchableOpacity style={styles.shutterBtn} onPress={takePicture}>
        <View style={styles.shutterBtnInner} />
      </TouchableOpacity>

      {/* Screen Flash Overlay */}
      <Animated.View style={[styles.flashOverlay, flashStyle]} pointerEvents="none" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: 'white',
    textAlign: 'center',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#fb7185',
    padding: 10,
    borderRadius: 5,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  cameraContainer: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 20,
  },
  cameraFrame: {
    width: 220,
    height: 180,
    backgroundColor: '#111827',
    borderRadius: 24,
    padding: 12,
    position: 'relative',
    borderWidth: 1,
    borderColor: '#334155',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignContent: 'space-between',
  },
  lensContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    overflow: 'hidden',
    borderWidth: 4,
    borderColor: '#1f2937',
    position: 'relative',
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  lensGlass: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 60,
  },
  flashElement: {
    width: 50,
    height: 40,
    backgroundColor: '#e5e7eb',
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#9ca3af',
  },
  viewfinder: {
    width: 40,
    height: 30,
    backgroundColor: '#374151',
    borderRadius: 8,
    marginTop: 10,
  },
  shutterBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#ef4444',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    borderWidth: 4,
    borderColor: '#1e293b',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  shutterBtnInner: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 2,
    borderColor: 'rgba(0,0,0,0.2)',
  },
  flashOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'white',
    position: 'absolute',
    top: -1000, // Cover entire screen
    left: -1000,
    right: -1000,
    bottom: -1000,
    zIndex: 9999,
  },
});
