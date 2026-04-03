import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  orderBy, 
  limit, 
  getDocFromServer,
  doc
} from 'firebase/firestore';
import { db, auth } from '../firebase';
import { handleFirestoreError, OperationType } from './firestoreUtils';

export interface MemoryEntry {
  id: string;
  timestamp: string;
  domain: string;
  lesson: string;
  pattern: string;
  impact: string;
}

export class LongTermMemory {
  private static instance: LongTermMemory;

  private constructor() {
    this.testConnection();
  }

  private async testConnection() {
    try {
      await getDocFromServer(doc(db, 'test', 'connection'));
    } catch (error: any) {
      if (error.message?.includes('the client is offline')) {
        console.error("Please check your Firebase configuration.");
      }
    }
  }

  public static getInstance(): LongTermMemory {
    if (!LongTermMemory.instance) {
      LongTermMemory.instance = new LongTermMemory();
    }
    return LongTermMemory.instance;
  }

  public async addEntry(domain: string, lesson: string, pattern: string, impact: string) {
    if (!auth.currentUser) return;

    const path = 'lessons';
    try {
      await addDoc(collection(db, path), {
        domain,
        lesson,
        pattern,
        impact,
        timestamp: new Date().toISOString(),
        authorUid: auth.currentUser.uid
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }

  public async getEntries(): Promise<MemoryEntry[]> {
    const path = 'lessons';
    try {
      const q = query(collection(db, path), orderBy('timestamp', 'desc'), limit(50));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as MemoryEntry));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
      return [];
    }
  }

  public async getLessonsForDomain(domain: string): Promise<string[]> {
    const entries = await this.getEntries();
    return entries
      .filter(e => e.domain === domain)
      .map(e => e.lesson);
  }
}
