import { type FirebaseApp, getApps, initializeApp } from "firebase/app";
import { type Auth, getAuth } from "firebase/auth";
import { type Firestore, getFirestore } from "firebase/firestore";
import { firebaseConfig } from "@/config/firebaseConfig";

// singleton client app — Next.js can re-evaluate this module on the client
// across fast-refresh/rerenders, so guard against double-init
const app: FirebaseApp = getApps()[0] ?? initializeApp(firebaseConfig);

export const auth: Auth = getAuth(app);
export const db: Firestore = getFirestore(app);
export { app as firebaseApp };
