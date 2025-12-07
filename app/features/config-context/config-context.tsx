import {
  createContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { loadMainConfig } from "~/data-providers/configs-provider";
import type { MainConfig } from "~/types/config";
import { LoaderSpinner } from "~/components/loading-spinner";
import { ConfigContextError } from "~/features/config-context/config-context-error";
import { emitEvent } from "~/hooks/use-event-bus";

type ConfigState =
  | { status: "loading" }
  | { status: "ready"; value: MainConfig }
  | { status: "error"; error: Error };

export const ConfigContext = createContext<ConfigState | undefined>(undefined);

export function ConfigProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ConfigState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const config = await loadMainConfig();
        if (!cancelled) {
          setState({ status: "ready", value: config });
          emitEvent("config-is-loaded", config);
        }
      } catch (err) {
        if (!cancelled) {
          setState({
            status: "error",
            error: err instanceof Error ? err : new Error(String(err)),
          });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (state.status === "loading") {
    return <LoaderSpinner message="Loading configuration" />;
  }

  if (state.status === "error") {
    return <ConfigContextError message={state.error.message} />;
  }

  return (
    <ConfigContext.Provider value={state}>
      {children}
    </ConfigContext.Provider>
  );
}
