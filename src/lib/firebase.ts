import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { MeasurementUnit, OrderRecord, OrderStatus } from './sizing.ts';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export interface SavedClientMeasurement {
  id: string;
  ownerId: string;
  label: string;
  unit: MeasurementUnit;
  width: number;
  length: number;
  createdAtMs: number;
}

export interface SavedClientEnquiry {
  id: string;
  ownerId: string;
  reference: string;
  customerName: string;
  customerEmail: string;
  subtotal: number;
  currency: 'EUR';
  itemCount: number;
  status: OrderStatus;
  createdAtMs: number;
}

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  return cleaned || `id-${Date.now()}`;
}

export async function ensureUserAccountDoc(user: User): Promise<void> {
  if (!user.emailVerified) return;
  const userPath = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const displayName = (user.displayName || user.email?.split('@')[0] || 'Client')
    .trim()
    .slice(0, 120);
  const email = (user.email || 'client@rosenoire.paris').trim().slice(0, 160);
  const photoURL = typeof user.photoURL === 'string' ? user.photoURL.slice(0, 500) : '';

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const payload: Record<string, unknown> = {
        uid: user.uid,
        displayName,
        email,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (photoURL) payload.photoURL = photoURL;
      await setDoc(ref, payload);
    } else {
      const payload: Record<string, unknown> = {
        uid: user.uid,
        displayName,
        email,
        createdAt: snap.data().createdAt ?? serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (photoURL) payload.photoURL = photoURL;
      await setDoc(ref, payload, { merge: false });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function signInWithGoogle(): Promise<User> {
  const credential = await signInWithPopup(auth, googleProvider);
  await ensureUserAccountDoc(credential.user);
  return credential.user;
}

export async function signOutClient(): Promise<void> {
  await signOut(auth);
}

export async function loadClientMeasurements(
  uid: string,
): Promise<SavedClientMeasurement[]> {
  const listPath = `users/${uid}/measurements`;
  try {
    const q = query(
      collection(db, 'users', uid, 'measurements'),
      where('ownerId', '==', uid),
      limit(25),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        const ts = data.createdAt as { toMillis?: () => number } | undefined;
        return {
          id: d.id,
          ownerId: String(data.ownerId || uid),
          label: String(data.label || 'Custom Fit'),
          unit: (data.unit === 'in' ? 'in' : 'cm') as MeasurementUnit,
          width: Number(data.width) || 0,
          length: Number(data.length) || 0,
          createdAtMs: typeof ts?.toMillis === 'function' ? ts.toMillis() : 0,
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, listPath);
  }
}

export async function saveClientMeasurement(
  uid: string,
  input: { label: string; unit: MeasurementUnit; width: number; length: number },
): Promise<SavedClientMeasurement> {
  const profileId = sanitizeId(`fit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
  const docPath = `users/${uid}/measurements/${profileId}`;
  const cleanLabel = input.label.trim().slice(0, 80) || 'Tailored Jacket Fit';

  try {
    await setDoc(doc(db, 'users', uid, 'measurements', profileId), {
      ownerId: uid,
      label: cleanLabel,
      unit: input.unit,
      width: input.width,
      length: input.length,
      createdAt: serverTimestamp(),
    });
    return {
      id: profileId,
      ownerId: uid,
      label: cleanLabel,
      unit: input.unit,
      width: input.width,
      length: input.length,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function deleteClientMeasurement(
  uid: string,
  profileId: string,
): Promise<void> {
  const docPath = `users/${uid}/measurements/${profileId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'measurements', profileId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function loadClientEnquiries(
  uid: string,
): Promise<SavedClientEnquiry[]> {
  const listPath = `users/${uid}/enquiries`;
  try {
    const q = query(
      collection(db, 'users', uid, 'enquiries'),
      where('ownerId', '==', uid),
      limit(25),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        const ts = data.createdAt as { toMillis?: () => number } | undefined;
        return {
          id: d.id,
          ownerId: String(data.ownerId || uid),
          reference: String(data.reference || d.id),
          customerName: String(data.customerName || ''),
          customerEmail: String(data.customerEmail || ''),
          subtotal: Number(data.subtotal) || 0,
          currency: 'EUR' as const,
          itemCount: Number(data.itemCount) || 1,
          status: (data.status || 'enquiry_received') as OrderStatus,
          createdAtMs: typeof ts?.toMillis === 'function' ? ts.toMillis() : 0,
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, listPath);
  }
}

export async function saveClientEnquirySummary(
  uid: string,
  order: OrderRecord,
): Promise<void> {
  const orderId = sanitizeId(order.id);
  const docPath = `users/${uid}/enquiries/${orderId}`;
  const itemCount = Math.max(
    1,
    Math.min(
      100,
      order.items.reduce((sum, item) => sum + item.quantity, 0),
    ),
  );

  try {
    await setDoc(doc(db, 'users', uid, 'enquiries', orderId), {
      ownerId: uid,
      reference: order.id.slice(0, 40),
      customerName: order.customer.name.trim().slice(0, 120),
      customerEmail: order.customer.email.trim().slice(0, 160),
      subtotal: order.subtotal,
      currency: 'EUR',
      itemCount,
      status: order.status,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}
