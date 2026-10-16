import { createContext, useContext } from 'react';

// True once the loading screen has lifted, so first-screen entrances play
// where the visitor can see them instead of behind the splash.
export const SiteReadyContext = createContext(true);
export const useSiteReady = () => useContext(SiteReadyContext);
