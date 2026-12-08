import type { OpferModpacksConfig } from "../types/opferPacks";

export interface OpcCompatibilityData {
  compatibleVersions: Set<string>;
  compatibleLoadersByVersion: Map<string, Set<string>>;
}

export function extractOpcCompatibility(
  packsConfig: OpferModpacksConfig
): OpcCompatibilityData {
  const compatibleVersions = new Set<string>();
  const compatibleLoadersByVersion = new Map<string, Set<string>>();

  for (const pack of Object.values(packsConfig.packs)) {
    if (!pack?.mods) continue;

    for (const mod of pack.mods) {
      if (mod.id === "opferclient-client" || mod.id === "opc-client") {
        if (mod.compatibility) {
          for (const [version, loaderMap] of Object.entries(mod.compatibility)) {
            compatibleVersions.add(version);

            if (!compatibleLoadersByVersion.has(version)) {
              compatibleLoadersByVersion.set(version, new Set());
            }

            for (const loader of Object.keys(loaderMap)) {
              compatibleLoadersByVersion.get(version)!.add(loader);
            }
          }
        }
      }
    }
  }

  return { compatibleVersions, compatibleLoadersByVersion };
}
