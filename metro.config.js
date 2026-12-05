const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");
const { withNativewind } = require("nativewind/metro");

const projectRoot = __dirname;
const expoAssetDir = path.join("node_modules", "expo-asset") + path.sep;

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(projectRoot);
const nativewindConfig = withNativewind(config, { inlineRem: 16 });

// NativeWind v5 rewrites every `react-native` import to
// `react-native-css/components` so components accept `className`. That shim does
// not re-export `AssetRegistry`, which `expo-asset` reads as a named import when
// loading icon fonts (through `expo-font`). Keep the real React Native entry for
// `expo-asset` so `AssetRegistry.getAssetByID` is defined.
const reactNativeEntry = require.resolve("react-native");
const nativewindResolveRequest = nativewindConfig.resolver.resolveRequest;

nativewindConfig.resolver.resolveRequest = (context, moduleName, platform) => {
  const origin = context.originModulePath ?? "";

  if (
    platform !== "web" &&
    moduleName === "react-native" &&
    origin.includes(expoAssetDir)
  ) {
    return { type: "sourceFile", filePath: reactNativeEntry };
  }

  return nativewindResolveRequest(context, moduleName, platform);
};

module.exports = nativewindConfig;
