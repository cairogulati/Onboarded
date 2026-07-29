/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APPS_SCRIPT_URL?: string;
  readonly VITE_USE_MOCK?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare global {
  interface Window {
    __BGC_APPS_SCRIPT_URL__?: string;
    __BGC_USE_MOCK__?: boolean;
  }
}

export {};
