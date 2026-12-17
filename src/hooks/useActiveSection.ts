import { useEffect, useState } from 'react';

export const SECTION_IDS = ['projects', 'about', 'skills', 'contact'] as const;
export type NavSectionId = (typeof SECTION_IDS)[number];

/**
 * Tracks which editorial section is currently active in the viewport via
 * `IntersectionObserver`, avoiding scroll-listener layout thrashing.
 */
export function useActiveSection(): NavSectionId | null {
  const [activeId, setActiveId] = useState<NavSectionId | null>(null);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;

    const visibleRatios = new Map<NavSectionId, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id as NavSectionId;
          if (!SECTION_IDS.includes(id)) continue;
          if (entry.isIntersecting && entry.intersectionRatio > 0) {
            visibleRatios.set(id, entry.intersectionRatio);
          } else {
            visibleRatios.delete(id);
          }
        }

        let bestId: NavSectionId | null = null;
        let bestRatio = 0;
        for (const id of SECTION_IDS) {
          const ratio = visibleRatios.get(id) ?? 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }
        setActiveId(bestId);
      },
      {
        rootMargin: '-22% 0px -45% 0px',
        threshold: [0, 0.15, 0.35, 0.6],
      }
    );

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  return activeId;
}
