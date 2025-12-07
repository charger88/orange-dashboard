import { useContext } from "react";
import { ConfigContext } from "~/features/config-context/config-context";
import type { MainConfig } from "~/types/config";

export function useMainConfig(): MainConfig {
  const ctx = useContext(ConfigContext);
  if (!ctx) {
    throw new Error("useMainConfig must be used within a ConfigProvider");
  }
  if (ctx.status !== "ready") {
    throw new Error("Config is not ready yet");
  }
  return ctx.value; 
}