import { db } from "./firebase";
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  getDocs, 
  setDoc,
  serverTimestamp,
  query,
  orderBy
} from "firebase/firestore";

// Generic helpers if needed, but components will mostly use onSnapshot directly
// to subscribe to real-time updates.

export const createDocument = async (collectionName: string, data: any) => {
  const collRef = collection(db, collectionName);
  return await addDoc(collRef, {
    ...data,
    createdAt: serverTimestamp()
  });
};

export const setDocument = async (collectionName: string, id: string, data: any) => {
  const docRef = doc(db, collectionName, id);
  return await setDoc(docRef, {
    ...data,
    createdAt: serverTimestamp()
  });
};

export const updateDocument = async (collectionName: string, id: string, data: any) => {
  const docRef = doc(db, collectionName, id);
  return await updateDoc(docRef, data);
};

export const deleteDocument = async (collectionName: string, id: string) => {
  const docRef = doc(db, collectionName, id);
  return await deleteDoc(docRef);
};
