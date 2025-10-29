import type { Orderable, Publishable } from "./common";

export type PersonalProfile = {
  headline: string;
  intro: string;
  oneLiners: string[];
};

export type MindsetEntry = Orderable &
  Publishable & {
    id: string;
    label: string;
    body: string;
  };

export type FunFact = Orderable &
  Publishable & {
    id: string;
    category: string;
    value: string;
    note: string;
  };

export type FictionalInfluence = Orderable &
  Publishable & {
    id: string;
    name: string;
    note: string;
    portraitMedia?: string;
  };

export type BeyondCodeEntry = Orderable &
  Publishable & {
    id: string;
    topic: string;
    body: string;
  };

export type BookStatus = "reading" | "finished" | "wishlist";

export type Book = Orderable &
  Publishable & {
    id: string;
    title: string;
    author: string;
    status: BookStatus;
    favorite: boolean;
    rating: number | null;
    notes: string;
    coverMedia: string;
  };

export type MusicSection = "personal" | "professional";

export type MusicEntry = Orderable &
  Publishable & {
    id: string;
    title: string;
    artist: string;
    section: MusicSection;
    favorite: boolean;
    links: {
      spotify: string;
      youtube: string;
      appleMusic: string;
    };
    audio?: {
      url: string;
      fileName: string;
      contentType: string;
      sizeBytes: number;
    };
  };

export type Movie = Orderable &
  Publishable & {
    id: string;
    title: string;
    favorite: boolean;
    notes: string;
    posterMedia: string;
  };
