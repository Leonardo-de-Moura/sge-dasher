let accessTokenMemory: string | null = null;

type TokenListener = (token: string | null) => void;
const listeners = new Set<TokenListener>();

export const tokenStore = {
  get: (): string | null => accessTokenMemory,

  set: (token: string | null): void => {
    accessTokenMemory = token;
    listeners.forEach((listener) => listener(token));
  },

  clear: (): void => {
    accessTokenMemory = null;
    listeners.forEach((listener) => listener(null));
  },

  subscribe: (listener: TokenListener): (() => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
