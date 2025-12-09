import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Dimensions,
  StatusBar,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Background from '../components/Background';
import CameraViewComponent from '../components/CameraView';
import Polaroid from '../components/Polaroid';

const { width, height } = Dimensions.get('window');

export default function MainScreen() {
  const [photos, setPhotos] = useState([]);

  useEffect(() => {
    loadPhotos();
  }, []);

  useEffect(() => {
    savePhotos();
  }, [photos]);

  const loadPhotos = async () => {
    try {
      const json = await AsyncStorage.getItem('polaroid-photos');
      if (json) {
        setPhotos(JSON.parse(json));
      }
    } catch (e) {
      console.warn('Failed to load photos', e);
    }
  };

  const savePhotos = async () => {
    try {
      await AsyncStorage.setItem('polaroid-photos', JSON.stringify(photos));
    } catch (e) {
      console.warn('Failed to save photos', e);
    }
  };

  const addPhoto = (uri) => {
    const newPhoto = {
      id: Date.now().toString(),
      uri,
      initialX: width / 2 - 90,
      initialY: height / 2 - 100,
    };
    setPhotos((prev) => [...prev, newPhoto]);
  };

  const deletePhoto = (id) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  // 🔹 PE WEB – fără cameră, doar fundal + mesaj (ca să nu fie ecran alb)
  if (Platform.OS === 'web') {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />
        <Background />
        <View style={[styles.content, styles.centerWeb]}>
          <Text style={styles.webTitle}>Polaroid Board</Text>
          <Text style={styles.webText}>
            Varianta completă (camera + polaroid-uri) funcționează pe telefon în
            Expo Go. În browser vezi doar fundalul, ca să nu se blocheze aplicația.
          </Text>
        </View>
      </View>
    );
  }

  // 🔹 PE TELEFON – varianta completă cu camera + polaroid-uri
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Background />

      <View style={styles.content}>
        <CameraViewComponent onCapture={addPhoto} />

        <View style={styles.board} pointerEvents="box-none">
          {photos.map((photo) => (
            <Polaroid
              key={photo.id}
              {...photo}
              onDelete={deletePhoto}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  content: {
    flex: 1,
    paddingTop: 40,
  },
  board: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
  },
  // doar pentru web
  centerWeb: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  webTitle: {
    color: 'white',
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  webText: {
    color: '#e5e7eb',
    fontSize: 16,
    textAlign: 'center',
  },
});
