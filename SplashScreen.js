import { useEffect, useRef } from "react";
import {
  View, Text, Animated, StatusBar,
  SafeAreaView, StyleSheet, Platform,
  Dimensions,
} from "react-native";

const { width, height } = Dimensions.get("window");

export default function SplashScreen({ navigation }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const exitAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }),
      ]),
      Animated.timing(glowAnim, { toValue: 1, duration: 600, useNativeDriver: false }),
      Animated.delay(900),
      Animated.timing(exitAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start(() => navigation.replace("MainMenu"));
  }, []);

  const bulbColor = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["#1A2332", "#FFE066"],
  });
  const borderGlow = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["rgba(255,224,102,0.1)", "rgba(255,224,102,0.7)"],
  });

  return (
    <Animated.View style={[styles.safe, { opacity: exitAnim }]}>
      <StatusBar barStyle="light-content" backgroundColor="#070B14" />

      {/* grid */}
      <View style={styles.grid} pointerEvents="none">
        {Array.from({ length: 10 }).map((_, i) => (
          <View key={`h${i}`} style={[styles.gridH, { top: (height / 10) * i }]} />
        ))}
        {Array.from({ length: 6 }).map((_, i) => (
          <View key={`v${i}`} style={[styles.gridV, { left: (width / 6) * i }]} />
        ))}
      </View>

      <SafeAreaView style={styles.inner}>
        <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>

          {/* Bulb */}
          <View style={styles.bulbWrap}>
            <Animated.View style={[styles.outerGlow, { opacity: glowAnim }]} />
            <Animated.View style={[styles.bulb, { backgroundColor: bulbColor, borderColor: borderGlow }]}>
              <View style={styles.shine} />
              <View style={styles.filaments}>
                <View style={[styles.fil, styles.filSide]} />
                <View style={[styles.fil, styles.filMid]} />
                <View style={[styles.fil, styles.filSide]} />
              </View>
            </Animated.View>
            <View style={styles.bulbBase} />
            <View style={styles.bulbNeck} />
          </View>

          {/* Title */}
          <Text style={styles.eyebrow}>IOT LIGHT SWITCH</Text>
          <Text style={styles.title}>Enlighten</Text>
          <Text style={styles.subtitle}>// Blynk · ESP8266</Text>
        </Animated.View>

        {/* Loading dots */}
        <Animated.View style={[styles.loadingRow, { opacity: glowAnim }]}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={[styles.dot, i === 1 && styles.dotMid]} />
          ))}
        </Animated.View>
      </SafeAreaView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#070B14" },
  grid: { ...StyleSheet.absoluteFillObject },
  gridH: { position: "absolute", left: 0, right: 0, height: 1, backgroundColor: "rgba(255,255,255,0.025)" },
  gridV: { position: "absolute", top: 0, bottom: 0, width: 1, backgroundColor: "rgba(255,255,255,0.025)" },
  inner: { flex: 1, alignItems: "center", justifyContent: "center" },
  content: { alignItems: "center" },

  bulbWrap: { alignItems: "center", marginBottom: 32 },
  outerGlow: {
    position: "absolute", width: 180, height: 180, borderRadius: 90,
    backgroundColor: "#FFE066", opacity: 0.15,
  },
  bulb: {
    width: 110, height: 110, borderRadius: 55, borderWidth: 1.5,
    alignItems: "center", justifyContent: "center", overflow: "hidden",
  },
  shine: {
    position: "absolute", top: 16, left: 20,
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: "rgba(255,255,255,0.25)",
  },
  filaments: { flexDirection: "row", gap: 5, alignItems: "center" },
  fil: { width: 2, borderRadius: 1, backgroundColor: "rgba(255,220,60,0.9)" },
  filSide: { height: 26 },
  filMid: { height: 38 },
  bulbBase: { width: 44, height: 14, backgroundColor: "#1A2332", borderWidth: 1, borderColor: "rgba(255,255,255,0.1)", borderBottomLeftRadius: 4, borderBottomRightRadius: 4, marginTop: -1 },
  bulbNeck: { width: 26, height: 10, backgroundColor: "#0F1923", borderBottomLeftRadius: 3, borderBottomRightRadius: 3 },

  eyebrow: {
    fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
    fontSize: 10, letterSpacing: 4, color: "#00C8FF", marginBottom: 8,
  },
  title: { fontSize: 52, fontWeight: "900", color: "#FFFFFF", letterSpacing: -2 },
  subtitle: {
    fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
    fontSize: 12, color: "#2D3748", letterSpacing: 1, marginTop: 8,
  },

  loadingRow: {
    flexDirection: "row", gap: 8, position: "absolute", bottom: 60,
  },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: "#2D3748" },
  dotMid: { backgroundColor: "#00C8FF" },
});