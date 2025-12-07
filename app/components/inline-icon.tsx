import * as React from "react";
import { DEFAULT_ICON_SIZE } from "~/constants";

const modules = import.meta.glob<string>("~/assets/icons/*.svg", {
  query: "?raw",
  import: "default",
  eager: true,
});

const registry: Record<string, string> = Object.fromEntries(
  Object.entries(modules).map(([path, raw]) => {
    const file = path.split("/").pop() || "";
    const name = file.replace(/\.svg$/i, "");
    return [name, raw as string];
  }),
);

type IconInlineProps = {
  name: string;
  size?: number;
  label?: string;
};

export const IconInline: React.FC<IconInlineProps> = ({
  name,
  size = DEFAULT_ICON_SIZE,
  label = "",
}) => {
  const svgContent = React.useMemo(() => {
    const raw = registry[name];
    if (!raw) {
      if (import.meta.env.DEV) {
        console.warn(
          `[IconInline] Missing icon: "${name}". Did you place it in /src/assets/icons?`,
        );
      }
      return "";
    }
    return raw;
  }, [name]);

  const wrapperStyle = React.useMemo<React.CSSProperties>(
    () => ({
      width: `${size}px`,
      height: `${size}px`,
    }),
    [size],
  );

  if (!svgContent) return null;

  return (
    <span
      className="icon-inline"
      data-name={name}
      style={wrapperStyle}
      aria-label={label || name}
      role="img"
      dangerouslySetInnerHTML={{ __html: svgContent }}
    />
  );
};
