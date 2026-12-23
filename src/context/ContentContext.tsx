import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import defaultSiteContent from '../data/siteContent.json';
import { SiteContent } from '../types/siteContent';

const DRAFT_STORAGE_KEY = 'le_psy_herb_cms_draft_v1';
const PUBLISHED_CACHE_KEY = 'le_psy_herb_cms_published_cache_v1';

const INITIAL_CONTENT: SiteContent = defaultSiteContent as SiteContent;

interface ContentContextValue {
  content: SiteContent;
  defaultContent: SiteContent;
  hasDraft: boolean;
  updateContent: (updater: SiteContent | ((prev: SiteContent) => SiteContent)) => void;
  resetDraft: () => void;
  replaceDraft: (next: SiteContent) => void;
  markPublished: (publishedContent: SiteContent) => void;
}

const ContentContext = createContext<ContentContextValue | null>(null);

function mergeWithDefaults(parsed: Partial<SiteContent>): SiteContent {
  return {
    ...INITIAL_CONTENT,
    ...parsed,
    cabinet: {
      ...INITIAL_CONTENT.cabinet,
      ...(parsed.cabinet ?? {}),
      praticien: {
        ...INITIAL_CONTENT.cabinet.praticien,
        ...(parsed.cabinet?.praticien ?? {}),
      },
    },
    navigation: {
      ...INITIAL_CONTENT.navigation,
      ...(parsed.navigation ?? {}),
      labels: {
        ...INITIAL_CONTENT.navigation.labels,
        ...(parsed.navigation?.labels ?? {}),
      },
      mobileLabels: {
        ...INITIAL_CONTENT.navigation.mobileLabels,
        ...(parsed.navigation?.mobileLabels ?? {}),
      },
    },
    videoShowcase: {
      ...INITIAL_CONTENT.videoShowcase,
      ...(parsed.videoShowcase ?? {}),
    },
    cabinetSection: {
      ...INITIAL_CONTENT.cabinetSection,
      ...(parsed.cabinetSection ?? {}),
      pageBanner: {
        ...INITIAL_CONTENT.cabinetSection.pageBanner,
        ...(parsed.cabinetSection?.pageBanner ?? {}),
      },
      approche: {
        ...INITIAL_CONTENT.cabinetSection.approche,
        ...(parsed.cabinetSection?.approche ?? {}),
      },
      visite: {
        ...INITIAL_CONTENT.cabinetSection.visite,
        ...(parsed.cabinetSection?.visite ?? {}),
      },
      ethique: {
        ...INITIAL_CONTENT.cabinetSection.ethique,
        ...(parsed.cabinetSection?.ethique ?? {}),
      },
    },
    prestationsMeta: {
      ...INITIAL_CONTENT.prestationsMeta,
      ...(parsed.prestationsMeta ?? {}),
      pageBanner: {
        ...INITIAL_CONTENT.prestationsMeta.pageBanner,
        ...(parsed.prestationsMeta?.pageBanner ?? {}),
      },
    },
    astucesMeta: {
      ...INITIAL_CONTENT.astucesMeta,
      ...(parsed.astucesMeta ?? {}),
      pageBanner: {
        ...INITIAL_CONTENT.astucesMeta.pageBanner,
        ...(parsed.astucesMeta?.pageBanner ?? {}),
      },
    },
    rendezVous: {
      ...INITIAL_CONTENT.rendezVous,
      ...(parsed.rendezVous ?? {}),
      pageBanner: {
        ...INITIAL_CONTENT.rendezVous.pageBanner,
        ...(parsed.rendezVous?.pageBanner ?? {}),
      },
      locations: {
        ...INITIAL_CONTENT.rendezVous.locations,
        ...(parsed.rendezVous?.locations ?? {}),
      },
    },
    breathing: {
      ...INITIAL_CONTENT.breathing,
      ...(parsed.breathing ?? {}),
    },
    contactPage: {
      ...INITIAL_CONTENT.contactPage,
      ...(parsed.contactPage ?? {}),
      pageBanner: {
        ...INITIAL_CONTENT.contactPage.pageBanner,
        ...(parsed.contactPage?.pageBanner ?? {}),
      },
    },
  };
}

function loadJson(key: string): SiteContent | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SiteContent>;
    if (!parsed || typeof parsed !== 'object') return null;
    return mergeWithDefaults(parsed);
  } catch {
    return null;
  }
}

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [publishedCache, setPublishedCache] = useState<SiteContent | null>(() => {
    const cached = loadJson(PUBLISHED_CACHE_KEY);
    if (!cached) return null;
    // Once Vercel serves a newer or equal bundle, drop the temporary published cache
    if (
      cached.updatedAt &&
      INITIAL_CONTENT.updatedAt &&
      new Date(INITIAL_CONTENT.updatedAt).getTime() >= new Date(cached.updatedAt).getTime()
    ) {
      try {
        window.localStorage.removeItem(PUBLISHED_CACHE_KEY);
      } catch {
        // ignore
      }
      return null;
    }
    return cached;
  });

  const [draft, setDraft] = useState<SiteContent | null>(() => loadJson(DRAFT_STORAGE_KEY));

  const baseContent = publishedCache ?? INITIAL_CONTENT;
  const content = draft ?? baseContent;
  const hasDraft = draft !== null;

  useEffect(() => {
    try {
      if (draft) {
        window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
      } else {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      }
    } catch {
      // ignore quota / storage errors
    }
  }, [draft]);

  useEffect(() => {
    try {
      if (publishedCache) {
        window.localStorage.setItem(PUBLISHED_CACHE_KEY, JSON.stringify(publishedCache));
      } else {
        window.localStorage.removeItem(PUBLISHED_CACHE_KEY);
      }
    } catch {
      // ignore quota / storage errors
    }
  }, [publishedCache]);

  const updateContent = useCallback(
    (updater: SiteContent | ((prev: SiteContent) => SiteContent)) => {
      setDraft((prevDraft) => {
        const current = prevDraft ?? publishedCache ?? INITIAL_CONTENT;
        const next = typeof updater === 'function' ? updater(current) : updater;
        return {
          ...next,
          updatedAt: new Date().toISOString(),
        };
      });
    },
    [publishedCache]
  );

  const replaceDraft = useCallback((next: SiteContent) => {
    setDraft(
      mergeWithDefaults({
        ...next,
        updatedAt: new Date().toISOString(),
      })
    );
  }, []);

  const resetDraft = useCallback(() => {
    setDraft(null);
  }, []);

  const markPublished = useCallback((publishedContent: SiteContent) => {
    setPublishedCache(publishedContent);
    setDraft(null);
  }, []);

  return (
    <ContentContext.Provider
      value={{
        content,
        defaultContent: baseContent,
        hasDraft,
        updateContent,
        resetDraft,
        replaceDraft,
        markPublished,
      }}
    >
      {children}
    </ContentContext.Provider>
  );
};

export function useSiteContent(): ContentContextValue {
  const ctx = useContext(ContentContext);
  if (!ctx) {
    throw new Error('useSiteContent must be used inside a ContentProvider');
  }
  return ctx;
}
