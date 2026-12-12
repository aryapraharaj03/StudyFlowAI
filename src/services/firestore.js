import {
  collection,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

import { db, auth } from "./firebase";

export const saveRevisionKit = async ({
  summary,
  quiz,
  flashcards,
}) => {
  console.log("saveRevisionKit called");

  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please log in before saving your Revision Kit.");
  }

  try {
    const safeFlashcards = (flashcards || []).filter(
      card => card && card.front && card.back
    );

    const docRef = await addDoc(collection(db, "revisionKits"), {
      uid: user.uid,
      email: user.email || "",
      summary: summary || "",
      quiz: quiz || "",
      flashcards: safeFlashcards,
      createdAt: serverTimestamp(),
    });

    console.log("Document saved with ID:", docRef.id);

    return docRef.id;
  } catch (error) {
    console.error("Firestore Error:", error);
    throw error;
  }
};