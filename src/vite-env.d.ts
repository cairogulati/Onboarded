/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APPS_SCRIPT_URL?: string;
  readonly VITE_USE_MOCK?: string;
  readonly VITE_SHEET_ID?: string;
  readonly VITE_SHEETS_PUBLISH_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare global {
  interface Window {
    __BGC_APPS_SCRIPT_URL__?: string;
    __BGC_USE_MOCK__?: boolean;
    /** Spreadsheet ID from docs.google.com/spreadsheets/d/THIS_ID/edit */
    __BGC_SHEET_ID__?: string;
    /**
     * Publish-to-web ID from
     * docs.google.com/spreadsheets/d/e/2PACX-…/pubhtml → the 2PACX-… part
     */
    __BGC_SHEETS_PUBLISH_ID__?: string;
    /** Tab gid map — open each sheet tab and copy #gid= from the URL */
    __BGC_SHEET_GIDS__?: Partial<
      Record<
        | 'Players'
        | 'Games'
        | 'Meetups'
        | 'Results'
        | 'ResultPlayers'
        | 'XPRedemptions'
        | 'Titles'
        | 'PlayerTitles'
        | 'Achievements'
        | 'PlayerAchievements'
        | 'Seasons'
        | 'Settings'
        | 'ActivityLog',
        string
      >
    >;
  }
}

export {};
