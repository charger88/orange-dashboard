import {
  isRouteErrorResponse,
  Link,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useNavigation,
} from "react-router";

import type { Route } from "./+types/root";
import "./app.css";
import { ErrorMessage } from "~/components/error-message";
import { MainLoadingSpinner } from "~/components/main-load-spinner";
import { useCallback, useState, useEffect } from "react";
import type { MainConfig } from "~/types/config";
import { useEventBus } from "~/hooks/use-event-bus";

export const links: Route.LinksFunction = () => [];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
        <script dangerouslySetInnerHTML={{
          __html: `
            (function() {
              const theme = localStorage.getItem('theme') ||
                (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
              document.documentElement.className = theme;
            })();
          `
        }} />
      </head>
      <body className="bg-bg text-text">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  const navigation = useNavigation();
  const isLoading = navigation.state === "loading";

  const [title, setTitle] = useState("")
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    if (savedTheme) {
      setTheme(savedTheme);
    } else {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setTheme(isDark ? 'dark' : 'light');
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.className = newTheme;
  };

  const configIsLoadedCallback = useCallback((e: MainConfig) => {
    const { name } = e;
    if (name) {
      setTitle(name);
      document.title = name;
    }
  }, [setTitle])

  useEventBus("config-is-loaded", configIsLoadedCallback);

  return (
    <div className="app-layout min-h-screen flex flex-col bg-bg">
      <header className="sticky top-0 z-20 text-xl font-semibold bg-bgHeader text-textHeader p-4 shadow flex justify-between items-center">
        <Link to={`/`}>{title}</Link>
        <button onClick={toggleTheme} aria-label="Toggle theme">{theme === 'light' ? '🌙' : '☀️'}</button>
      </header>
      <div className="flex flex-1 flex-col">
        {isLoading && <MainLoadingSpinner />}
        <Outlet />
      </div>
      <footer className="mt-auto text-center text-xs bg-bgHeader text-textHeader py-3">
        Powered by <a href="https://github.com/charger88/orange-dashboard" className="text-orange-500">Orange.Dashboard</a>
      </footer>
    </div>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let title = "Oops!";
  let message = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    title = error.status === 404 ? "404" : "Error";
    message =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || message;
  } else if (error && error instanceof Error) {
    message = error.message;
    if (import.meta.env.DEV) {
      stack = error.stack;
    }
  }

  return (
    <ErrorMessage title={title} message={message}>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </ErrorMessage>
  );
}
