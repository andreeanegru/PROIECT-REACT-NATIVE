import React, { useEffect } from 'react';
import { StyleSheet, View, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withTiming,
    withDelay,
    Easing
} from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

const SnowFlake = ({ delay, duration, startX, size }) => {
    const translateY = useSharedValue(-50);

    useEffect(() => {
        translateY.value = withDelay(
            delay,
            withRepeat(
                withTiming(height + 50, { duration: duration, easing: Easing.linear }),
                -1,
                false
            )
        );
    }, []);

    const style = useAnimatedStyle(() => ({
        transform: [{ translateY: translateY.value }],
    }));

    return (
        <Animated.View
            style={[
                styles.snowflake,
                {
                    left: startX,
                    width: size,
                    height: size,
                    borderRadius: size / 2,
                },
                style,
            ]}
        />
    );
};

export default function Background() {
    // Generate random snowflakes
    const snowflakes = Array.from({ length: 30 }).map((_, i) => ({
        id: i,
        delay: Math.random() * 5000,
        duration: 5000 + Math.random() * 5000,
        startX: Math.random() * width,
        size: 2 + Math.random() * 4,
    }));

    return (
        <View style={styles.container}>
            <LinearGradient
                // Approximating the complex radial gradient with a nice linear one for now
                colors={['#020617', '#1e1b4b', '#312e81', '#4c1d95']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
            />
            {snowflakes.map((flake) => (
                <SnowFlake key={flake.id} {...flake} />
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        zIndex: -1,
    },
    snowflake: {
        position: 'absolute',
        backgroundColor: 'rgba(248, 250, 252, 0.6)',
        top: -20,
    },
});
