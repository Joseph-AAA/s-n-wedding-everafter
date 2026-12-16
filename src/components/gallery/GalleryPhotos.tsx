"use client";

import { createContext, useContext } from "react";
import { galleryPhotos as placeholderPhotos, type GalleryPhoto } from "@/data/gallery";

const GalleryPhotosContext = createContext<GalleryPhoto[]>(placeholderPhotos);

/** Hands the server-loaded gallery photos to the gallery and the invitation's preview strip. */
export function GalleryPhotosProvider({ photos, children }: { photos: GalleryPhoto[]; children: React.ReactNode }) {
  return <GalleryPhotosContext.Provider value={photos}>{children}</GalleryPhotosContext.Provider>;
}

export const useGalleryPhotos = () => useContext(GalleryPhotosContext);
