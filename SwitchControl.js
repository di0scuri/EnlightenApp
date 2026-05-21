import { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Animated,
  Dimensions,
  StatusBar,
  SafeAreaView,
  ActivityIndicator,
  Platform,
} from "react-native";

const BLYNK_BASE_URL = "https://blynk.cloud/external/api";

const { width, height } = Dimensions.get("window");

// Uses the switch's own auth token for every API call
const blynkSet = async (token, pin, value) => {
  const url = `${BLYNK_BASE_URL}/update?token=${token}&${pin}=${value}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
};

const blynkIsHardwareConnected = async (token) => {
  const url = `${BLYNK_BASE_URL}/isHardwareConnected?token=${token}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const text = await res.text();
  return text.trim() === "true";
};

// ─── Light Bulb Visualizer ────────────────────────────────────────────────────
function BulbVisualizer({ isOn }) {
  const glowAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(glowAnim, { toValue: isOn ? 1 : 0, duration: 500, useNativeDriver: false }).start();
    if (isOn) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.06, duration: 1600, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 1600, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
      Animated.timing(pulseAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    }
  }, [isOn]);

  const outerGlowSize    = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [100, 220] });
  const outerGlowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.18] });
  const midGlowSize      = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [80, 150] });
  const midGlowOpacity   = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0, 0.3] });
  const bulbColor        = glowAnim.interpolate({ inputRange: [0, 1], outputRange: ["#1A2332", "#FFE066"] });
  const borderColor      = glowAnim.interpolate({ inputRange: [0, 1], outputRange: ["rgba(255,255,255,0.08)", "rgba(255,224,102,0.6)"] });

  return (
    <View style={bulbStyles.container}>
      <Animated.View style={[bulbStyles.glowOuter, { width: outerGlowSize, height: outerGlowSize, borderRadius: 110, opacity: outerGlowOpacity }]} />
      <Animated.View style={[bulbStyles.glowMid,   { width: midGlowSize,   height: midGlowSize,   borderRadius: 75,  opacity: midGlowOpacity }]} />
      <Animated.View style={{ transform: [{ scale: pulseAnim }], alignItems: "center" }}>
        <Animated.View style={[bulbStyles.bulb, { backgroundColor: bulbColor, borderColor }]}>
          <View style={bulbStyles.shine} />
          <View style={bulbStyles.filaments}>
            <View style={[bulbStyles.fil, isOn && bulbStyles.filOn]} />
            <View style={[bulbStyles.fil, bulbStyles.filMid, isOn && bulbStyles.filOn]} />
            <View style={[bulbStyles.fil, isOn && bulbStyles.filOn]} />
          </View>
        </Animated.View>
        <View style={bulbStyles.base} />
        <View style={bulbStyles.neck} />
      </Animated.View>
      <Text style={[bulbStyles.label, isOn && bulbStyles.labelOn]}>
        {isOn ? "LIGHTS ON" : "LIGHTS OFF"}
      </Text>
    </View>
  );
}

const bulbStyles = StyleSheet.create({
  container:  { alignItems: "center", justifyContent: "center", height: 200, width: "100%" },
  glowOuter:  { position: "absolute", backgroundColor: "#FFE066" },
  glowMid:    { position: "absolute", backgroundColor: "#FFD700" },
  bulb: {
    width: 96, height: 96, borderRadius: 48, borderWidth: 1.5,
    alignItems: "center", justifyContent: "center", overflow: "hidden",
    shadowColor: "#FFE066", shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9, shadowRadius: 20, elevation: 12,
  },
  shine:     { position: "absolute", top: 14, left: 18, width: 18, height: 18, borderRadius: 9, backgroundColor: "rgba(255,255,255,0.3)" },
  filaments: { flexDirection: "row", gap: 5, alignItems: "center" },
  fil:       { width: 2, height: 22, backgroundColor: "rgba(255,200,80,0.2)", borderRadius: 1 },
  filMid:    { height: 32 },
  filOn:     { backgroundColor: "rgba(255,220,60,0.95)" },
  base:      { width: 38, height: 12, backgroundColor: "#1A2332", borderWidth: 1, borderColor: "rgba(255,255,255,0.1)", borderBottomLeftRadius: 4, borderBottomRightRadius: 4, marginTop: -1 },
  neck:      { width: 22, height: 8,  backgroundColor: "#0F1923", borderBottomLeftRadius: 3, borderBottomRightRadius: 3 },
  label:     { marginTop: 16, fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace", fontSize: 11, fontWeight: "700", letterSpacing: 3, color: "#2D3748" },
  labelOn:   { color: "#FFD166" },
});

// ─── Connection Badge ─────────────────────────────────────────────────────────
function ConnectionBadge({ connected, checking }) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (connected) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.35, duration: 900, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1,    duration: 900, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    }
  }, [connected]);

  const color = connected ? "#00FFA3" : "#FF4D6D";

  return (
    <View style={styles.badge}>
      {checking ? (
        <ActivityIndicator size="small" color="#00C8FF" />
      ) : (
        <Animated.View style={[styles.badgeDot, { backgroundColor: color, transform: [{ scale: pulseAnim }] }]} />
      )}
      <Text style={[styles.badgeText, { color }]}>
        {checking ? "Connecting…" : connected ? "Online" : "Offline"}
      </Text>
    </View>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function SwitchControl({ route }) {
  const { switchConfig } = route?.params ?? {
    switchConfig: {
      label:     "Switch 1",
      room:      "// Living Room",
      pinToggle: "v2",
      pinFlick:  "v1",
      authToken: "82iinbHPyzTucRGmFKFgySRS0ybHOzUP",
      color:     "#00C8FF",
    },
  };

  const { authToken, pinToggle, pinFlick } = switchConfig;

  const [connected, setConnected] = useState(false);
  const [checking,  setChecking]  = useState(true);
  const [isOn,      setIsOn]      = useState(false);
  const [loading,   setLoading]   = useState(false);
  const prevConnected = useRef(null);
  const headerAnim    = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerAnim, { toValue: 1, duration: 800, useNativeDriver: true }).start();
    checkConnection(false, true);
    const interval = setInterval(() => checkConnection(false, false), 15000);
    return () => clearInterval(interval);
  }, []);

  const checkConnection = async (isManual = false, isFirst = false) => {
    if (isManual) setChecking(true);
    try {
      const online = await blynkIsHardwareConnected(authToken);
      setConnected(online);
      prevConnected.current = online;
    } catch (e) {
      setConnected(false);
      prevConnected.current = false;
    } finally {
      setChecking(false);
    }
  };

  const handleToggle = async () => {
    if (!connected || loading) return;
    setLoading(true);
    const next = !isOn;
    try {
      // v2 = toggle pin: 1 → on, 0 → off
      await blynkSet(authToken, pinToggle, next ? 1 : 0);
      setIsOn(next);
    } catch (e) {
      // silent
    } finally {
      setLoading(false);
    }
  };

  const handleFlick = async () => {
    if (!connected || loading) return;
    setLoading(true);
    try {
      // v1 = flick pin: pulse 1 then back to 0
      await blynkSet(authToken, pinFlick, 1);
      setTimeout(async () => {
        try {
          await blynkSet(authToken, pinFlick, 0);
        } catch (_) {}
      }, 500);
    } catch (e) {
      // silent
    } finally {
      setLoading(false);
    }
  };

  const headerTranslate = headerAnim.interpolate({ inputRange: [0, 1], outputRange: [-30, 0] });
  const shortToken = `${authToken.slice(0, 4)}…${authToken.slice(-4)}`;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#070B14" />

      <View style={styles.gridOverlay} pointerEvents="none">
        {Array.from({ length: 12 }).map((_, i) => (
          <View key={`h${i}`} style={[styles.gridLine, { top: (height / 12) * i }]} />
        ))}
        {Array.from({ length: 8 }).map((_, i) => (
          <View key={`v${i}`} style={[styles.gridCol, { left: (width / 8) * i }]} />
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* ── Header ── */}
        <Animated.View style={[styles.header, { opacity: headerAnim, transform: [{ translateY: headerTranslate }] }]}>
          <View>
            <Text style={styles.headerEyebrow}>IOT LIGHT SWITCH</Text>
            <Text style={styles.headerTitle}>{switchConfig.label}</Text>
          </View>
          <TouchableOpacity onPress={() => checkConnection(true)} activeOpacity={0.7}>
            <ConnectionBadge connected={connected} checking={checking} />
          </TouchableOpacity>
        </Animated.View>

        <Text style={styles.roomLabel}>{switchConfig.room}</Text>

        {/* ── Bulb Visualizer ── */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>LIGHT STATE</Text>
          <BulbVisualizer isOn={isOn} />
        </View>

        {/* ── Toggle Control (v2) ── */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>TOGGLE · {pinToggle.toUpperCase()}</Text>

          {!connected && !checking && (
            <View style={styles.offlineBanner}>
              <Text style={styles.offlineBannerIcon}>⚠</Text>
              <Text style={styles.offlineBannerText}>Device offline — controls disabled</Text>
            </View>
          )}

          <TouchableOpacity onPress={handleToggle} disabled={!connected || loading} activeOpacity={0.85}>
            <View style={[
              styles.toggleBtn,
              isOn && styles.toggleBtnOn,
              (!connected || loading) && styles.toggleBtnDisabled,
            ]}>
              {loading ? (
                <ActivityIndicator size="small" color={isOn ? "#FFD166" : "#00C8FF"} style={{ width: 38 }} />
              ) : (
                <Text style={[styles.toggleBtnIcon, isOn && styles.toggleBtnIconOn]}>
                  {isOn ? "✕" : "○"}
                </Text>
              )}
              <View>
                <Text style={[styles.toggleBtnLabel, isOn && styles.toggleBtnLabelOn]}>
                  {loading ? "Sending…" : isOn ? "Turn Off" : "Turn On"}
                </Text>
                <Text style={styles.toggleBtnSub}>
                  {isOn
                    ? `${pinToggle.toUpperCase()} → 0  (off)`
                    : `${pinToggle.toUpperCase()} → 1  (on)`}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* ── Flick Control (v1) ── */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>FLICK · {pinFlick.toUpperCase()}</Text>

          <TouchableOpacity onPress={handleFlick} disabled={!connected || loading} activeOpacity={0.85}>
            <View style={[
              styles.toggleBtn,
              styles.flickBtn,
              (!connected || loading) && styles.toggleBtnDisabled,
            ]}>
              {loading ? (
                <ActivityIndicator size="small" color="#00FFA3" style={{ width: 38 }} />
              ) : (
                <Text style={[styles.toggleBtnIcon, styles.flickIcon]}>⚡</Text>
              )}
              <View>
                <Text style={[styles.toggleBtnLabel, styles.flickLabel]}>Flick Switch</Text>
                <Text style={styles.toggleBtnSub}>
                  {`${pinFlick.toUpperCase()} → 1 then 0  (pulse)`}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        <Text style={styles.footer}>
          Blynk · ESP8266 · {pinToggle.toUpperCase()}/{pinFlick.toUpperCase()} · Token: {shortToken}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: "#070B14" },
  scroll: { padding: 20, paddingBottom: 48 },

  gridOverlay: { ...StyleSheet.absoluteFillObject, zIndex: 0 },
  gridLine: { position: "absolute", left: 0, right: 0, height: 1, backgroundColor: "rgba(255,255,255,0.025)" },
  gridCol:  { position: "absolute", top: 0, bottom: 0, width: 1, backgroundColor: "rgba(255,255,255,0.025)" },

  header: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start",
    marginBottom: 6, marginTop: Platform.OS === "android" ? 12 : 0,
  },
  headerEyebrow: {
    fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
    fontSize: 10, letterSpacing: 3, color: "#00C8FF", marginBottom: 4,
  },
  headerTitle: { fontSize: 38, fontWeight: "900", color: "#FFFFFF", letterSpacing: -1, lineHeight: 40 },
  roomLabel: {
    fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
    fontSize: 11, color: "#2D3748", letterSpacing: 1, marginBottom: 20,
  },

  badge: {
    flexDirection: "row", alignItems: "center", backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 1, borderColor: "rgba(255,255,255,0.08)", gap: 6, marginTop: 6,
  },
  badgeDot:  { width: 7, height: 7, borderRadius: 4 },
  badgeText: { fontSize: 12, fontWeight: "700", letterSpacing: 0.5 },

  card: {
    backgroundColor: "rgba(255,255,255,0.04)", borderRadius: 20,
    borderWidth: 1, borderColor: "rgba(255,255,255,0.07)", padding: 20, marginBottom: 16,
  },
  cardLabel: {
    fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
    fontSize: 10, letterSpacing: 2.5, color: "#4A5568", marginBottom: 16,
  },

  offlineBanner: {
    flexDirection: "row", alignItems: "center", backgroundColor: "rgba(255,77,109,0.1)",
    borderWidth: 1, borderColor: "rgba(255,77,109,0.3)", borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 10, marginBottom: 14, gap: 8,
  },
  offlineBannerIcon: { fontSize: 14, color: "#FF4D6D" },
  offlineBannerText: {
    fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
    fontSize: 12, color: "#FF4D6D", flex: 1,
  },

  toggleBtn: {
    flexDirection: "row", alignItems: "center", gap: 16,
    backgroundColor: "rgba(0,200,255,0.06)", borderRadius: 16,
    borderWidth: 1.5, borderColor: "rgba(0,200,255,0.25)",
    paddingVertical: 20, paddingHorizontal: 24,
  },
  toggleBtnOn:       { backgroundColor: "rgba(255,209,102,0.07)", borderColor: "rgba(255,209,102,0.4)" },
  toggleBtnDisabled: { opacity: 0.35 },
  toggleBtnIcon:     { fontSize: 32, color: "#00C8FF", width: 38, textAlign: "center" },
  toggleBtnIconOn:   { color: "#FFD166" },
  toggleBtnLabel:    { fontSize: 18, fontWeight: "800", color: "#FFFFFF", letterSpacing: 0.3 },
  toggleBtnLabelOn:  { color: "#FFD166" },
  toggleBtnSub: {
    fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
    fontSize: 10, color: "#4A5568", marginTop: 3, letterSpacing: 0.5,
  },

  flickBtn:   { backgroundColor: "rgba(0,255,163,0.06)", borderColor: "rgba(0,255,163,0.25)" },
  flickIcon:  { fontSize: 32, color: "#00FFA3", width: 38, textAlign: "center" },
  flickLabel: { color: "#00FFA3" },

  footer: {
    fontFamily: Platform.OS === "ios" ? "Courier New" : "monospace",
    fontSize: 9, color: "#2D3748", textAlign: "center", letterSpacing: 1, marginTop: 8,
  },
});