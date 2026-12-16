"use client";

import { createContext, useContext } from "react";
import type { WeddingPhoto } from "@/data/wedding";
import type { PagePhotoMap, PageSlotId } from "@/lib/photos/pageSlots";

const PagePhotosContext = createContext<PagePhotoMap>({});

/** Hands the couple's page photos (loaded on the server) to every page. */
export function PagePhotosProvider({ photos, children }: { photos: PagePhotoMap; children: React.ReactNode }) {
  return <PagePhotosContext.Provider value={photos}>{children}</PagePhotosContext.Provider>;
}

/** The photo for a fixed spot: the couple's upload, or `fallback` (its placeholder) until there is one. */
export function usePagePhoto(slot: PageSlotId, fallback: WeddingPhoto): WeddingPhoto {
  const photo = useContext(PagePhotosContext)[slot];
  return photo ? { ...fallback, src: photo.src, position: photo.position } : fallback;
}
