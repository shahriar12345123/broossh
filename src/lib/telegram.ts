// Telegram WebApp SDK helpers

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        initData: string;
        initDataUnsafe: {
          user?: {
            id: number;
            first_name: string;
            last_name?: string;
            username?: string;
          };
          start_param?: string;
        };
        ready: () => void;
        expand: () => void;
        close: () => void;
        openTelegramLink: (url: string) => void;
        openLink: (url: string) => void;
        themeParams: Record<string, string>;
      };
    };
  }
}

export function getTelegramUser() {
  const tg = window.Telegram?.WebApp;
  if (tg?.initDataUnsafe?.user) {
    return tg.initDataUnsafe.user;
  }
  return null;
}

export function getStartParam() {
  return window.Telegram?.WebApp?.initDataUnsafe?.start_param || null;
}

export function initTelegramApp() {
  const tg = window.Telegram?.WebApp;
  if (tg) {
    tg.ready();
    tg.expand();
  }
}

export function openTelegramLink(url: string) {
  const tg = window.Telegram?.WebApp;
  if (tg) {
    tg.openTelegramLink(url);
  } else {
    window.open(url, '_blank');
  }
}

// For development/testing when not in Telegram
export function getMockUser() {
  return {
    id: 123456789,
    first_name: "Test",
    last_name: "User",
    username: "testuser",
  };
}
