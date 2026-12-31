import { initializeApp } from 'firebase/app';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver, connectAuthEmulator } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, connectFirestoreEmulator } from 'firebase/firestore';
import config from './firebase-config.js';

const proef = import.meta.env.VITE_EMULATOR;
export const klaarVoorGebruik = !!proef || !!config.apiKey;
const app = initializeApp(proef ? { ...config, projectId: 'demo-regels', apiKey: 'demo' } : { ...config, apiKey: config.apiKey || 'ontbreekt' });
export const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver });
auth.languageCode = 'nl';
export const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
if (proef) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}
