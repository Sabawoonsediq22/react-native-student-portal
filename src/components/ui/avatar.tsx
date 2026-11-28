import { Image as ExpoImage } from "expo-image";
import { Image, View } from "react-native";
import { images } from "@/constants/images";
import { brandColors } from "@/theme";

type AvatarProps = {
  uri?: string | null;
  name: string;
  size?: number;
};

/** Remote student avatar with a bundled neutral placeholder. */
export function Avatar({ uri, name, size = 48 }: AvatarProps) {
  const style = {
    width: size,
    height: size,
    borderRadius: size / 2,
  };

  if (uri) {
    return (
      <ExpoImage
        source={uri}
        style={[style, { backgroundColor: brandColors.primarySoft }]}
        contentFit="cover"
        accessible
        accessibilityLabel={`${name}'s profile photo`}
      />
    );
  }

  return (
    <View style={style} className="overflow-hidden bg-primary-soft">
      <Image
        source={images.avatarPlaceholder}
        style={{ width: size, height: size }}
        resizeMode="cover"
        accessible
        accessibilityLabel={`${name}'s profile placeholder`}
      />
    </View>
  );
}
