import { Image, Text, View } from "react-native";
import { loginText } from "@/constants/auth";
import { images } from "@/constants/images";
import { floatingShadow } from "@/theme/shadows";

const LOGO_SIZE = 44;

/** Brand header for sign-in, echoing the onboarding header's lockup. */
export function BrandLockup() {
  return (
    <View className="w-full max-w-[520px] flex-row items-center gap-3 self-center">
      <View
        className="h-[52px] w-[52px] items-center justify-center overflow-hidden rounded-full border border-border bg-card"
        style={floatingShadow}
      >
        <Image
          source={images.schoolLogo}
          style={{ width: LOGO_SIZE, height: LOGO_SIZE }}
          resizeMode="cover"
        />
      </View>
      <View>
        <Text className="text-[16px] font-extrabold tracking-[-0.3px] text-foreground">
          {loginText.brandName}
        </Text>
        <Text className="text-[10px] font-semibold uppercase tracking-[0.8px] text-muted-foreground">
          {loginText.brandTagline}
        </Text>
      </View>
    </View>
  );
}
