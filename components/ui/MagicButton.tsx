import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity, Easing } from 'react-native';

export const MagicButton = ({ title, onPress }: { title: string, onPress: () => void }) => {
  const starsAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(starsAnim, {
        toValue: -100,
        duration: 3000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={styles.btn}>
      <View style={styles.inner}>
        
        {}
        <Animated.View style={[styles.starsWrapper, { transform: [{ translateY: starsAnim }] }]}>
          {[...Array(20)].map((_, i) => (
            <View key={i} style={[styles.star, { top: i * 15, left: (i * 33) % 200 }]} />
          ))}
        </Animated.View>

        <Text style={styles.text}>{title.toUpperCase()}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  btn: {
    width: 240,
    height: 58,
    borderRadius: 50,
    backgroundColor: '#132436', 
    borderWidth: 1,
    borderColor: '#132436',
    overflow: 'hidden',
  },
  inner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  starsWrapper: {
    position: 'absolute',
    width: '100%',
    height: '200%',
    opacity: 0.4,
  },
  star: {
    position: 'absolute',
    width: 2,
    height: 2,
    backgroundColor: '#FFFFFF',
    borderRadius: 1,
  },
  text: {
    color: '#F2ECEC', 
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 4,
    zIndex: 10,
  }
});