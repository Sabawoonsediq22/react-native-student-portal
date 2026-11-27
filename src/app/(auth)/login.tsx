import { Image, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { images } from "@/constants/images";
import { loginText } from "@/constants/auth";

export default function LoginScreen() {
  return (
    <View className="flex-1 bg-background">
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <Image source={images.schoolLogo} style={styles.logo} resizeMode="cover" />
          <Text className="font-bold text-foreground" style={styles.brand}>
            {loginText.brandName}
          </Text>
          <Text className="font-bold text-foreground" style={styles.title}>
            {loginText.heading}
          </Text>
          <Text className="text-muted-foreground" style={styles.description}>
            {loginText.description}
          </Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: { flex: 1, alignItems: "center", justifyContent: "center", padding: 28 },
  logo: { width: 64, height: 64, borderRadius: 32, marginBottom: 12 },
  brand: { fontSize: 18 },
  title: { fontSize: 26, marginTop: 46 },
  description: { fontSize: 15, textAlign: "center", marginTop: 10 },
});
