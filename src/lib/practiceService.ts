import { 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query,
  where,
  orderBy
} from 'firebase/firestore';
import { db } from './firebase';

export interface LabPractice {
  id?: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  subject: 'Física' | 'Química' | 'Biología' | 'Otro';
  teacher: string;
  isHoliday?: boolean; // If true, this just marks a holiday, not a practice
  notes?: string;
}

const COLLECTION_NAME = 'practices';

export const getPractices = async (): Promise<LabPractice[]> => {
  const q = collection(db, COLLECTION_NAME);
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LabPractice));
};

export const getPracticesByDateRange = async (startDate: string, endDate: string): Promise<LabPractice[]> => {
  const q = query(
    collection(db, COLLECTION_NAME), 
    where('date', '>=', startDate),
    where('date', '<=', endDate),
    orderBy('date', 'asc'), 
    orderBy('startTime', 'asc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LabPractice));
};

export const addPractice = async (practice: Omit<LabPractice, 'id'>) => {
  const docRef = await addDoc(collection(db, COLLECTION_NAME), practice);
  return docRef.id;
};

export const updatePractice = async (id: string, practice: Partial<LabPractice>) => {
  const docRef = doc(db, COLLECTION_NAME, id);
  await updateDoc(docRef, practice);
};

export const deletePractice = async (id: string) => {
  const docRef = doc(db, COLLECTION_NAME, id);
  await deleteDoc(docRef);
};
