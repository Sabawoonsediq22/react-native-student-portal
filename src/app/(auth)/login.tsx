import { Image, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { images } from "@/constants/images";
import { loginText } from "@/constants/auth";

export default function LoginScreen() {
  return (
    <View className="flex-1 bg-background">
      <SafeAreaView style={{ flex: 1 }}>
        <View className="flex-1 items-center justify-center p-7">
          <Image
            source={images.schoolLogo}
            className="mb-3 h-16 w-16 rounded-full"
            resizeMode="cover"
          />
          <Text className="text-lg font-bold text-foreground">
            {loginText.brandName}
          </Text>
          <Text className="mt-12 text-[26px] font-bold text-foreground">
            {loginText.heading}
          </Text>
          <Text className="mt-2.5 text-center text-[15px] text-muted-foreground">
            {loginText.description}
          </Text>
        </View>
      </SafeAreaView>
    </View>
  );
}
