import { collection, doc, getDocs, getDoc, addDoc, updateDoc, deleteDoc, query, orderBy, Timestamp } from 'firebase/firestore';
import { db } from './firebase';
import { LaboratoryItem } from '../types';

const COLLECTION_NAME = 'laboratoryItems';
const itemsCollection = collection(db, COLLECTION_NAME);

export async function getInventory(): Promise<LaboratoryItem[]> {
  const q = query(itemsCollection, orderBy('fechaRegistro', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LaboratoryItem));
}

export async function getItem(id: string): Promise<LaboratoryItem | null> {
  const docRef = doc(db, COLLECTION_NAME, id);
  const snapshot = await getDoc(docRef);
  if (snapshot.exists()) {
    return { id: snapshot.id, ...snapshot.data() } as LaboratoryItem;
  }
  return null;
}

export async function createItem(item: Omit<LaboratoryItem, 'id' | 'fichaUrl'>): Promise<string> {
  const docRef = await addDoc(itemsCollection, item);
  
  const appUrl = window.location.origin;
  const fichaUrl = `${appUrl}/ficha/${docRef.id}`;
  
  await updateDoc(docRef, { fichaUrl });
  
  return docRef.id;
}

export async function updateItem(id: string, data: Partial<Omit<LaboratoryItem, 'id'>>): Promise<void> {
  const docRef = doc(db, COLLECTION_NAME, id);
  await updateDoc(docRef, data);
}

export async function deleteItem(id: string): Promise<void> {
  const docRef = doc(db, COLLECTION_NAME, id);
  await deleteDoc(docRef);
}
