import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const SiteContext = createContext(null);

const fallbackSettings = {
  siteName: 'SAMUEL EDUCATION HUB',
  tagline: 'Your Knowledge, Your Future, Your Success.',
  founder: 'Nayishimante Samuel',
  phone: '0781092387',
  location: 'Kigali, Rwanda',
  contactEmail: 'nayishimantesodique@gmail.com',
  projectName: 'NesaHub',
  portfolioUrl: 'https://nayishimantesamuel.vercel.app',
  seoTitle: 'NesaHub | SAMUEL EDUCATION HUB',
  seoDescription: 'Free educational books, notes, TVET and TTC resources, past papers and teaching materials for Rwanda.'
};

const initialMeta = {
  levels: [],
  classes: [],
  subjects: [],
  trades: [],
  courses: [],
  ttcPrograms: [],
  ttcInstitutions: [],
  categories: [],
  settings: fallbackSettings
};

export function SiteProvider({ children }) {
  const [meta, setMeta] = useState(initialMeta);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const response = await api.get('/public/meta');
      setMeta({ ...initialMeta, ...response.data.data });
    } catch {
      setMeta(initialMeta);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo(() => ({
    ...meta,
    meta,
    settings: { ...fallbackSettings, ...(meta.settings || {}) },
    loading,
    refresh
  }), [meta, loading, refresh]);

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  const context = useContext(SiteContext);
  if (!context) throw new Error('useSite must be used inside SiteProvider.');
  return context;
}
