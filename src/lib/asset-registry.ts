import { Image } from "react-native";

declare const require: (moduleName: string) => unknown;

type AssetMeta = {
  name: string;
  type: string;
  hash: string | null;
  uri: string;
  width?: number;
  height?: number;
};

type AssetRegistryLike = {
  getAssetByID: (assetId: number) => AssetMeta | undefined;
};

type ReactNativeModule = {
  AssetRegistry?: AssetRegistryLike;
};

type ResolvedAsset = {
  uri: string;
  width?: number;
  height?: number;
};

function isResolvedAsset(value: unknown): value is ResolvedAsset {
  return (
    typeof value === "object" &&
    value !== null &&
    "uri" in value &&
    typeof value.uri === "string"
  );
}

function toAssetMeta(asset: ResolvedAsset): AssetMeta {
  const filename = asset.uri.split("?")[0]?.split("/").pop() ?? "";
  const separatorIndex = filename.lastIndexOf(".");

  return {
    name: filename,
    type: separatorIndex >= 0 ? filename.slice(separatorIndex + 1) : "",
    hash: null,
    uri: asset.uri,
    width: asset.width,
    height: asset.height,
  };
}

/**
 * Expo's icon font loader reads `AssetRegistry` as a named `react-native`
 * export. Some targets expose only the default binding, so the named import is
 * undefined and font loading rejects. Restore that binding using React Native's
 * public image resolver before any icon component mounts.
 */
const reactNative = require("react-native") as ReactNativeModule;

if (!reactNative.AssetRegistry) {
  Object.defineProperty(reactNative, "AssetRegistry", {
    configurable: true,
    enumerable: true,
    value: {
      getAssetByID(assetId: number) {
        const resolved: unknown = Image.resolveAssetSource(assetId);
        return isResolvedAsset(resolved) ? toAssetMeta(resolved) : undefined;
      },
    } satisfies AssetRegistryLike,
    writable: true,
  });
}
