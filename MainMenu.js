import { useRef, useEffect } from "react";
import {
  View, Text, TouchableOpacity, ScrollView,
  StyleSheet, Animated, StatusBar, SafeAreaView,
  Platform, Dimensions,
} from "react-native";

const { width, height } = Dimensions.get("window");

const SWITCHES = [
  {
    id: 1,
    label: "Switch 1",
    room: "// Living Room",
    pinToggle: "v2",
    pinFlick: "v1",
    authToken: "82iinbHPyzTucRGmFKFgySRS0ybHOzUP",
    color: "#00C8FF",
    border: "rgba(0,200,255,0.35)",
  },
  {
    id: 2,
    label: "Switch 2",
    room: "// Bedroom",
    pinToggle: "v2",
    pinFlick: "v1",
    authToken: "Rx9rQ82ZZraRLf51ghgjX83mkZ_ogJz6",
    color: "#C77DFF",
    border: "rgba(199,125,255,0.35)",
  },
  {
    id: 3,
    label: "Switch 3",
    room: "// Kitchen",
    pinToggle: "v2",
    pinFlick: "v1",
    authToken: "U2TITbGG0Rc_D4E78UcZkK8x4O0BAtZX",
    color: "#FFD166",
    border: "rgba(255,209,102,0.35)",
  },
];

function SwitchCard({ sw, index, onPress }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, delay: index * 120, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 400, delay: index * 120, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      <TouchableOpacity onPress={() => onPress(sw)} activeOpacity={0.8}>
        <View style={[styles.card, { borderColor: sw.border }]}>
          {/* Left accent bar */}
          <View style={[styles.accentBar, { backgroundColor: sw.color }]} />

          <View style={styles.cardInner}>
            <View>
              <Text style={[styles.cardLabel, { color: sw.color }]}>{sw.label}</Text>
              <Text style={styles.cardRoom}>{sw.room}</Text>
              <Text style={styles.cardPin}>toggle: {sw.pinToggle}  ·  flick: {sw.pinFlick}</Text>
            </View>

            {/* Bulb icon */}
            <View style={[styles.bulbIcon, { borderColor: sw.border }]}>
              <View style={[styles.bulbIconCircle, { borderColor: sw.color }]}>
                <View style={[styles.bulbIconFil, { backgroundColor: sw.color }]} />
              </View>
              <View style={styles.bulbIconBase} />
            </View>
          </View>

          {/* Arrow */}
          <Text style={[styles.arrow, { color: sw.color }]}>›</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function MainMenu({ navigation }) {
  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerAnim, { toValue: 1, duration: 700, useNativeDriver: true }).start();
  }, []);

  const handleSelect = (sw) => {
    navigation.navigate("SwitchControl", { switchConfig: sw });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#070B14" />

      {/* Background grid */}
      <View style={styles.grid} pointerEvents="none">
        {Array.from({ length: 12 }).map((_, i) => (
          <View key={`h${i}`} style={[styles.gridH, { top: (height / 12) * i }]} />
        ))}
        {Array.from({ length: 8 }).map((_, i) => (
          <View key={`v${i}`} style={[styles.gridV, { left: (width / 8) * i }]} />
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        <Animated.View style={{ opacity: headerAnim }}>
          <Text style={styles.eyebrow}>SELECT CONTROL</Text>
          <Text style={styles.title}>Switches</Text>
          <Text style={styles.subtitle}>// Choose a light to control</Text>
        </Animated.View>

        <View style={styles.divider} />

        {SWITCHES.map((sw, i) => (
          <SwitchCard key={sw.id} sw={sw} index={i} onPress={handleSelect} />
        ))}

        <Text style={styles.footer}>Enlighten · Blynk · ESP8266</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#070B14" },
  grid: { ...StyleSheet.absoluteFillObject },
  gridH: { position: "absolute", left: 0, right: 0, height: 1, backgroundColor: "rgba(255,255,255,0.025)" },
  gridV: { position: "absolute", top: 0, bottom: 0, width: 1, backgroundColor: "rgba(255,255,255,0.025)" },
  scroll: { padding: 24, paddingBottom: 48 },

  eyebrow: {
    fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
    fontSize: 10, letterSpacing: 4, color: "#00C8FF",
    marginTop: Platform.OS === "android" ? 12 : 0, marginBottom: 6,
  },
  title: { fontSize: 42, fontWeight: "900", color: "#FFFFFF", letterSpacing: -1.5 },
  subtitle: {
    fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
    fontSize: 11, color: "#2D3748", letterSpacing: 1, marginTop: 4,
  },
  divider: { height: 1, backgroundColor: "rgba(255,255,255,0.06)", marginVertical: 28 },

  card: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.04)",
    borderRadius: 16, borderWidth: 1,
    marginBottom: 14, overflow: "hidden",
  },
  accentBar: { width: 3, alignSelf: "stretch" },
  cardInner: { flex: 1, flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 20 },
  cardLabel: { fontSize: 20, fontWeight: "800", letterSpacing: 0.2, marginBottom: 4 },
  cardRoom: {
    fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
    fontSize: 11, color: "#4A5568", letterSpacing: 0.5,
  },
  cardPin: {
    fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
    fontSize: 10, color: "#2D3748", marginTop: 2, letterSpacing: 1,
  },

  bulbIcon: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  bulbIconCircle: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, alignItems: "center", justifyContent: "center" },
  bulbIconFil: { width: 2, height: 10, borderRadius: 1, opacity: 0.7 },
  bulbIconBase: { width: 10, height: 3, backgroundColor: "#1A2332", marginTop: 1 },

  arrow: { fontSize: 30, fontWeight: "300", paddingRight: 16 },

  footer: {
    fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
    fontSize: 9, color: "#2D3748", textAlign: "center", letterSpacing: 1, marginTop: 24,
  },
});