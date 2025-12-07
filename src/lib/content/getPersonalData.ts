import "server-only";
import { beyondCodeRepo } from "@/handlers/firebase/repo/beyondCodeRepo";
import { booksRepo } from "@/handlers/firebase/repo/booksRepo";
import { fictionalInfluencesRepo } from "@/handlers/firebase/repo/fictionalInfluencesRepo";
import { funFactsRepo } from "@/handlers/firebase/repo/funFactsRepo";
import { mindsetRepo } from "@/handlers/firebase/repo/mindsetRepo";
import { moviesRepo } from "@/handlers/firebase/repo/moviesRepo";
import { musicRepo } from "@/handlers/firebase/repo/musicRepo";
import { personalProfileRepo } from "@/handlers/firebase/repo/personalProfileRepo";
import { hasFirebaseAdminCredentials } from "@/handlers/firebase/services/firebaseAdmin";
import type { PersonalData } from "./types";

const EMPTY_PERSONAL_DATA: PersonalData = {
  profile: { oneLiners: [] },
  mindset: [],
  funFacts: [],
  fictionalInfluences: [],
  beyondCode: [],
  books: [],
  movies: [],
  music: [],
};

export async function getPersonalData(): Promise<PersonalData> {
  if (!hasFirebaseAdminCredentials()) {
    return EMPTY_PERSONAL_DATA;
  }

  const [
    profile,
    mindset,
    funFacts,
    fictionalInfluences,
    beyondCode,
    books,
    movies,
    music,
  ] = await Promise.all([
    personalProfileRepo.get(),
    mindsetRepo.list(),
    funFactsRepo.list(),
    fictionalInfluencesRepo.list(),
    beyondCodeRepo.list(),
    booksRepo.list(),
    moviesRepo.list(),
    musicRepo.list(),
  ]);

  return {
    profile: {
      oneLiners: profile?.oneLiners ?? [],
    },
    mindset: mindset
      .filter((m) => m.published)
      .map((m) => ({ label: m.label, body: m.body })),
    funFacts: funFacts
      .filter((f) => f.published)
      .map((f) => ({ category: f.category, value: f.value, note: f.note })),
    fictionalInfluences: fictionalInfluences
      .filter((f) => f.published)
      .map((f) => ({
        name: f.name,
        note: f.note,
        ...(f.portraitMedia ? { portraitMedia: f.portraitMedia } : {}),
      })),
    beyondCode: beyondCode
      .filter((b) => b.published)
      .map((b) => ({ topic: b.topic, body: b.body })),
    books: books
      .filter((b) => b.published)
      .map((b) => ({
        title: b.title,
        author: b.author,
        favorite: b.favorite,
        rating: b.rating,
        notes: b.notes,
        ...(b.coverMedia ? { coverMedia: b.coverMedia } : {}),
      })),
    movies: movies
      .filter((m) => m.published)
      .map((m) => ({
        title: m.title,
        year: undefined,
        favorite: m.favorite,
        notes: m.notes,
        ...(m.posterMedia ? { posterMedia: m.posterMedia } : {}),
      })),
    music: music
      .filter((m) => m.published)
      .map((m) => ({
        title: m.title,
        artist: m.artist,
        section: m.section,
        favorite: m.favorite,
        links: {
          ...(m.links.spotify ? { spotify: m.links.spotify } : {}),
          ...(m.links.youtube ? { youtube: m.links.youtube } : {}),
          ...(m.links.appleMusic ? { appleMusic: m.links.appleMusic } : {}),
        },
        ...(m.audio ? { audio: m.audio } : {}),
      })),
  };
}
