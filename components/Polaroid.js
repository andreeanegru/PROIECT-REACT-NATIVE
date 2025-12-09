import React, { useState, useRef } from 'react';
import { StyleSheet, View, Image, TextInput, TouchableOpacity, Text, Alert } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    runOnJS
} from 'react-native-reanimated';
import ViewShot from 'react-native-view-shot';
import * as MediaLibrary from 'expo-media-library';

export default function Polaroid({ id, uri, initialX, initialY, onDelete }) {
    const [caption, setCaption] = useState('');
    const [pinned, setPinned] = useState(false);
    const viewShotRef = useRef(null);

    const translateX = useSharedValue(initialX);
    const translateY = useSharedValue(initialY);
    const rotate = useSharedValue((Math.random() * 10 - 5) + 'deg');
    const scale = useSharedValue(1);
    const zIndex = useSharedValue(1);

    const context = useSharedValue({ x: 0, y: 0 });

    const pan = Gesture.Pan()
        .onStart(() => {
            if (pinned) return;
            context.value = { x: translateX.value, y: translateY.value };
            scale.value = withSpring(1.05);
            zIndex.value = 100;
        })
        .onUpdate((event) => {
            if (pinned) return;
            translateX.value = event.translationX + context.value.x;
            translateY.value = event.translationY + context.value.y;
        })
        .onEnd(() => {
            if (pinned) return;
            scale.value = withSpring(1);
            zIndex.value = 1;
        });

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: translateX.value },
            { translateY: translateY.value },
            { rotate: rotate.value },
            { scale: scale.value },
        ],
        zIndex: zIndex.value,
    }));

    const togglePin = () => {
        setPinned(!pinned);
    };

    const saveToGallery = async () => {
        try {
            const { status } = await MediaLibrary.requestPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission needed', 'We need permission to save to your gallery');
                return;
            }

            if (viewShotRef.current && viewShotRef.current.capture) {
                const uri = await viewShotRef.current.capture();
                await MediaLibrary.saveToLibraryAsync(uri);
                Alert.alert('Saved!', 'Polaroid saved to your gallery.');
            }
        } catch (e) {
            console.error(e);
            Alert.alert('Error', 'Failed to save photo.');
        }
    };

    return (
        <GestureDetector gesture={pan}>
            <Animated.View style={[styles.container, animatedStyle]}>
                <ViewShot ref={viewShotRef} options={{ format: 'png', quality: 1 }}>
                    <View style={styles.polaroid}>
                        {/* Pin */}
                        <TouchableOpacity
                            style={[styles.pin, pinned && styles.pinActive]}
                            onPress={togglePin}
                            activeOpacity={0.8}
                        />

                        {/* Photo Frame */}
                        <View style={styles.photoFrame}>
                            <Image source={{ uri }} style={styles.image} />
                        </View>

                        {/* Caption */}
                        <TextInput
                            style={styles.caption}
                            placeholder="Write something..."
                            placeholderTextColor="#9ca3af"
                            value={caption}
                            onChangeText={setCaption}
                            multiline
                        />
                    </View>
                </ViewShot>

                {/* Controls (Outside ViewShot to not include in screenshot) */}
                <View style={styles.controls}>
                    <TouchableOpacity onPress={() => onDelete(id)} style={styles.controlBtn}>
                        <Text style={styles.controlText}>×</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={saveToGallery} style={styles.controlBtn}>
                        <Text style={styles.controlText}>⬇</Text>
                    </TouchableOpacity>
                </View>
            </Animated.View>
        </GestureDetector>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        width: 180,
        // height is auto
    },
    polaroid: {
        backgroundColor: '#fffbf2',
        padding: 10,
        paddingBottom: 15,
        borderRadius: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 8,
    },
    photoFrame: {
        width: '100%',
        aspectRatio: 1,
        backgroundColor: '#d1d5db',
        marginBottom: 10,
        overflow: 'hidden',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    caption: {
        fontFamily: 'System', // Or a handwritten font if available
        fontSize: 14,
        color: '#1f2933',
        textAlign: 'center',
        minHeight: 30,
    },
    pin: {
        position: 'absolute',
        top: -10,
        alignSelf: 'center',
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: '#ef4444',
        zIndex: 10,
        borderWidth: 2,
        borderColor: 'rgba(0,0,0,0.1)',
    },
    pinActive: {
        backgroundColor: '#22c55e',
    },
    controls: {
        position: 'absolute',
        top: -5,
        right: -5,
        flexDirection: 'row',
        gap: 5,
    },
    controlBtn: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#1e293b',
        justifyContent: 'center',
        alignItems: 'center',
    },
    controlText: {
        color: 'white',
        fontSize: 14,
        fontWeight: 'bold',
    },
});
