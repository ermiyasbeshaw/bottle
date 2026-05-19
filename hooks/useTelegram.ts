"use client";

import { useEffect, useState, useCallback } from "react";
import type { TelegramWebApp, TelegramUser } from "@/types";

interface UseTelegramReturn {
  tg: TelegramWebApp | null;
  user: TelegramUser | null;
  initData: string;
  isReady: boolean;
  colorScheme: "light" | "dark";
  haptic: {
    impact: (style?: "light" | "medium" | "heavy") => void;
    success: () => void;
    error: () => void;
    warning: () => void;
    selection: () => void;
  };
  showBackButton: (callback: () => void) => void;
  hideBackButton: () => void;
  showMainButton: (text: string, callback: () => void) => void;
  hideMainButton: () => void;
  showAlert: (message: string) => Promise<void>;
  showConfirm: (message: string) => Promise<boolean>;
  openLink: (url: string) => void;
  close: () => void;
}

export function useTelegram(): UseTelegramReturn {
  const [tg, setTg] = useState<TelegramWebApp | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const webApp = window?.Telegram?.WebApp;
    if (webApp) {
      webApp.ready();
      webApp.expand();

      // Apply Telegram theme to CSS variables
      const theme = webApp.themeParams;
      const root = document.documentElement;
      if (theme.bg_color) root.style.setProperty("--tg-bg", theme.bg_color);
      if (theme.secondary_bg_color)
        root.style.setProperty("--tg-secondary-bg", theme.secondary_bg_color);
      if (theme.text_color)
        root.style.setProperty("--tg-text", theme.text_color);
      if (theme.hint_color)
        root.style.setProperty("--tg-hint", theme.hint_color);
      if (theme.link_color)
        root.style.setProperty("--tg-link", theme.link_color);
      if (theme.button_color)
        root.style.setProperty("--tg-button", theme.button_color);
      if (theme.button_text_color)
        root.style.setProperty("--tg-button-text", theme.button_text_color);

      // Mark body with theme
      document.body.setAttribute(
        "data-tg-theme",
        webApp.colorScheme || "dark"
      );

      setTg(webApp);
      setIsReady(true);
    } else {
      // Dev mode: simulate Telegram environment
      document.body.setAttribute("data-tg-theme", "dark");
      setIsReady(true);
    }
  }, []);

  const user = tg?.initDataUnsafe?.user ?? null;
  const initData = tg?.initData ?? "";
  const colorScheme = tg?.colorScheme ?? "dark";

  const haptic = {
    impact: useCallback(
      (style: "light" | "medium" | "heavy" = "medium") => {
        tg?.HapticFeedback?.impactOccurred(style);
      },
      [tg]
    ),
    success: useCallback(() => {
      tg?.HapticFeedback?.notificationOccurred("success");
    }, [tg]),
    error: useCallback(() => {
      tg?.HapticFeedback?.notificationOccurred("error");
    }, [tg]),
    warning: useCallback(() => {
      tg?.HapticFeedback?.notificationOccurred("warning");
    }, [tg]),
    selection: useCallback(() => {
      tg?.HapticFeedback?.selectionChanged();
    }, [tg]),
  };

  const showBackButton = useCallback(
    (callback: () => void) => {
      if (tg?.BackButton) {
        tg.BackButton.onClick(callback);
        tg.BackButton.show();
      }
    },
    [tg]
  );

  const hideBackButton = useCallback(() => {
    if (tg?.BackButton) {
      tg.BackButton.hide();
    }
  }, [tg]);

  const showMainButton = useCallback(
    (text: string, callback: () => void) => {
      if (tg?.MainButton) {
        tg.MainButton.setText(text);
        tg.MainButton.onClick(callback);
        tg.MainButton.show();
      }
    },
    [tg]
  );

  const hideMainButton = useCallback(() => {
    tg?.MainButton?.hide();
  }, [tg]);

  const showAlert = useCallback(
    (message: string): Promise<void> => {
      return new Promise((resolve) => {
        if (tg?.showAlert) {
          tg.showAlert(message, resolve);
        } else {
          alert(message);
          resolve();
        }
      });
    },
    [tg]
  );

  const showConfirm = useCallback(
    (message: string): Promise<boolean> => {
      return new Promise((resolve) => {
        if (tg?.showConfirm) {
          tg.showConfirm(message, resolve);
        } else {
          resolve(confirm(message));
        }
      });
    },
    [tg]
  );

  const openLink = useCallback(
    (url: string) => {
      if (tg?.openLink) {
        tg.openLink(url);
      } else {
        window.open(url, "_blank");
      }
    },
    [tg]
  );

  const close = useCallback(() => {
    tg?.close();
  }, [tg]);

  return {
    tg,
    user,
    initData,
    isReady,
    colorScheme,
    haptic,
    showBackButton,
    hideBackButton,
    showMainButton,
    hideMainButton,
    showAlert,
    showConfirm,
    openLink,
    close,
  };
}
