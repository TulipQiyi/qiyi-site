import { useEffect, useRef } from 'react';
import type { Language } from '../types';
import { createSiteApp, initSite } from './site';
import { initHover } from './hover';
import { initDemos } from './demos';
import { initQiyiDemos } from './qiyiDemos';
import { initEggs } from './eggs';
import { initLive } from './live';
import { useSmoothScroll } from './useSmoothScroll';
import type { SiteApp } from './runtime';

export function useSiteEffects(language: Language): SiteApp {
  const appRef = useRef<SiteApp | null>(null);
  if (!appRef.current) appRef.current = createSiteApp(language);

  useEffect(() => {
    initSite(appRef.current!);
  }, []);
  useEffect(() => {
    initHover(appRef.current!);
  }, []);
  useEffect(() => {
    initDemos(appRef.current!);
    initQiyiDemos(appRef.current!);
  }, []);
  useEffect(() => {
    initEggs(appRef.current!);
  }, []);
  useEffect(() => {
    initLive(appRef.current!);
  }, []);
  useSmoothScroll(appRef.current);

  return appRef.current;
}
