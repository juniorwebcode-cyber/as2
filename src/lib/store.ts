import { useState, useEffect } from 'react';
import { 
  Establishment, 
  Reservation, 
  DayAvailability, 
  ReservationStatus,
  AdminUser,
  CategoryItem 
} from '../types';
import { INITIAL_ESTABLISHMENTS, INITIAL_RESERVATIONS, INITIAL_CATEGORIES } from './data';
import { db, auth } from './firebase';
import { 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc
} from 'firebase/firestore';
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';

const CATEGORIES_KEY = 'vivai_categories_v1';
const ESTABLISHMENTS_KEY = 'vivai_establishments_v1';
const RESERVATIONS_KEY = 'vivai_reservations_v1';
const AVAILABILITY_KEY = 'vivai_availability_v1';
const ADMIN_SESSION_KEY = 'vivai_admin_session_v1';
const FAVORITES_KEY = 'vivai_favorites_v1';
const DELETED_EST_KEY = 'vivai_deleted_est_ids_v1';
const DELETED_CAT_KEY = 'vivai_deleted_cat_ids_v1';

// Global state variables
let categoriesState: CategoryItem[] = [];
let establishmentsState: Establishment[] = [];
let reservationsState: Reservation[] = [];
let availabilityState: Record<string, DayAvailability> = {};
let adminUserState: AdminUser | null = null;
let favoritesState: string[] = [];
let deletedEstablishmentIds: Set<string> = new Set();
let deletedCategoryIds: Set<string> = new Set();
let isSyncingState: boolean = false;
let isLiveConnectedState: boolean = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach(fn => fn());
}

// Helper to get deleted IDs
function loadDeletedIds() {
  try {
    const rawEst = localStorage.getItem(DELETED_EST_KEY);
    if (rawEst) {
      deletedEstablishmentIds = new Set(JSON.parse(rawEst));
    }
    const rawCat = localStorage.getItem(DELETED_CAT_KEY);
    if (rawCat) {
      deletedCategoryIds = new Set(JSON.parse(rawCat));
    }
  } catch {}
}

// Initialize Local State
function loadInitialLocalState() {
  loadDeletedIds();
  try {
    // 1. Categories
    const localCat = localStorage.getItem(CATEGORIES_KEY);
    if (localCat) {
      const parsed: CategoryItem[] = JSON.parse(localCat);
      if (parsed && parsed.length > 0) {
        categoriesState = parsed.filter(c => !deletedCategoryIds.has(c.id));
      } else {
        categoriesState = INITIAL_CATEGORIES.filter(c => !deletedCategoryIds.has(c.id));
      }
    } else {
      categoriesState = INITIAL_CATEGORIES.filter(c => !deletedCategoryIds.has(c.id));
      localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categoriesState));
    }

    // 2. Establishments
    const localEst = localStorage.getItem(ESTABLISHMENTS_KEY);
    if (localEst) {
      const parsed: Establishment[] = JSON.parse(localEst);
      if (parsed && parsed.length > 0) {
        establishmentsState = parsed.map(e => ({
          ...e,
          active: e.active !== false
        })).filter(e => !deletedEstablishmentIds.has(e.id));
      } else {
        establishmentsState = INITIAL_ESTABLISHMENTS.filter(e => !deletedEstablishmentIds.has(e.id));
      }
    } else {
      establishmentsState = INITIAL_ESTABLISHMENTS.filter(e => !deletedEstablishmentIds.has(e.id));
      localStorage.setItem(ESTABLISHMENTS_KEY, JSON.stringify(establishmentsState));
    }

    // 3. Reservations
    const localRes = localStorage.getItem(RESERVATIONS_KEY);
    if (localRes) {
      reservationsState = JSON.parse(localRes);
    } else {
      reservationsState = INITIAL_RESERVATIONS;
      localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(INITIAL_RESERVATIONS));
    }

    // 4. Availability
    const localAvail = localStorage.getItem(AVAILABILITY_KEY);
    if (localAvail) {
      availabilityState = JSON.parse(localAvail);
    }

    // 5. Admin session
    const localAdmin = localStorage.getItem(ADMIN_SESSION_KEY);
    if (localAdmin) {
      adminUserState = JSON.parse(localAdmin);
    }

    // 6. Favorites
    const localFav = localStorage.getItem(FAVORITES_KEY);
    if (localFav) {
      favoritesState = JSON.parse(localFav);
    }
  } catch (e) {
    console.error('Error loading initial local storage state:', e);
    categoriesState = INITIAL_CATEGORIES;
    establishmentsState = INITIAL_ESTABLISHMENTS;
    reservationsState = INITIAL_RESERVATIONS;
  }
}

loadInitialLocalState();

// Setup Firestore Listeners for 100% Live Real-Time Data Sync
let firestoreInitialized = false;
export function initFirestoreSync() {
  if (!db || firestoreInitialized) return;
  firestoreInitialized = true;
  isSyncingState = true;
  notify();

  try {
    loadDeletedIds();

    // 1. Categories onSnapshot (Real-time listener)
    const catRef = collection(db, 'categories');
    onSnapshot(catRef, (snapshot) => {
      isLiveConnectedState = true;
      loadDeletedIds();

      if (!snapshot.empty) {
        const firestoreCatMap = new Map<string, CategoryItem>();
        snapshot.forEach((d) => {
          if (!deletedCategoryIds.has(d.id)) {
            const data = d.data() as CategoryItem;
            firestoreCatMap.set(d.id, {
              id: d.id,
              name: data.name,
              label: data.label || data.name,
              iconName: data.iconName || 'Compass',
              active: data.active !== false,
              order: data.order || 99,
              description: data.description || ''
            });
          }
        });

        // Combined map
        const combined = new Map<string, CategoryItem>();
        INITIAL_CATEGORIES.forEach(c => {
          if (!deletedCategoryIds.has(c.id)) combined.set(c.id, c);
        });
        categoriesState.forEach(c => {
          if (!deletedCategoryIds.has(c.id)) combined.set(c.id, c);
        });
        firestoreCatMap.forEach((c, id) => {
          combined.set(id, c);
        });

        const sorted = Array.from(combined.values()).sort((a, b) => (a.order || 99) - (b.order || 99));
        categoriesState = sorted;
        localStorage.setItem(CATEGORIES_KEY, JSON.stringify(sorted));
        notify();

        // Seed any missing initial categories to Firestore in background
        INITIAL_CATEGORIES.forEach((cat) => {
          if (!deletedCategoryIds.has(cat.id) && !firestoreCatMap.has(cat.id)) {
            try {
              setDoc(doc(catRef, cat.id), cat, { merge: true }).catch(() => {});
            } catch {}
          }
        });
      } else {
        const baseList = categoriesState.length > 0 
          ? categoriesState 
          : INITIAL_CATEGORIES.filter(c => !deletedCategoryIds.has(c.id));
        
        categoriesState = baseList;
        localStorage.setItem(CATEGORIES_KEY, JSON.stringify(baseList));
        notify();

        baseList.forEach((cat) => {
          try {
            setDoc(doc(catRef, cat.id), cat, { merge: true }).catch(() => {});
          } catch {}
        });
      }
    }, (error) => {
      console.warn('Firestore categories sync notification:', error);
      notify();
    });

    // 2. Establishments onSnapshot (Real-time listener)
    const estRef = collection(db, 'establishments');
    onSnapshot(estRef, (snapshot) => {
      isLiveConnectedState = true;
      isSyncingState = false;
      loadDeletedIds();

      if (!snapshot.empty) {
        const firestoreMap = new Map<string, Establishment>();
        snapshot.forEach((d) => {
          if (!deletedEstablishmentIds.has(d.id)) {
            const data = d.data() as Establishment;
            firestoreMap.set(d.id, {
              id: d.id,
              ...data,
              active: data.active !== false
            });
          }
        });

        const combinedMap = new Map<string, Establishment>();
        INITIAL_ESTABLISHMENTS.forEach((est) => {
          if (!deletedEstablishmentIds.has(est.id)) {
            combinedMap.set(est.id, { ...est, active: est.active !== false });
          }
        });

        establishmentsState.forEach((est) => {
          if (!deletedEstablishmentIds.has(est.id)) {
            combinedMap.set(est.id, { ...est, active: est.active !== false });
          }
        });

        firestoreMap.forEach((est, id) => {
          combinedMap.set(id, est);
        });

        const finalList = Array.from(combinedMap.values());
        establishmentsState = finalList;
        localStorage.setItem(ESTABLISHMENTS_KEY, JSON.stringify(finalList));
        notify();

        INITIAL_ESTABLISHMENTS.forEach((est) => {
          if (!deletedEstablishmentIds.has(est.id) && !firestoreMap.has(est.id)) {
            try {
              setDoc(doc(estRef, est.id), est, { merge: true }).catch(() => {});
            } catch {}
          }
        });
      } else {
        const baseList = establishmentsState.length > 0 
          ? establishmentsState 
          : INITIAL_ESTABLISHMENTS.filter(e => !deletedEstablishmentIds.has(e.id));
        
        establishmentsState = baseList;
        localStorage.setItem(ESTABLISHMENTS_KEY, JSON.stringify(baseList));
        notify();

        baseList.forEach((est) => {
          try {
            setDoc(doc(estRef, est.id), est, { merge: true }).catch(() => {});
          } catch {}
        });
      }
    }, (error) => {
      console.warn('Firestore establishments sync notification:', error);
      isSyncingState = false;
      notify();
    });

    // 3. Reservations onSnapshot
    const resRef = collection(db, 'reservations');
    onSnapshot(resRef, (snapshot) => {
      isLiveConnectedState = true;
      if (!snapshot.empty) {
        const resList: Reservation[] = [];
        snapshot.forEach((d) => {
          resList.push({ id: d.id, ...d.data() } as Reservation);
        });
        resList.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        reservationsState = resList;
        localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(resList));
        notify();
      } else {
        INITIAL_RESERVATIONS.forEach((res) => {
          try {
            setDoc(doc(resRef, res.id), res).catch(() => {});
          } catch {}
        });
      }
    }, (error) => {
      console.warn('Firestore reservations sync notification:', error);
      notify();
    });

    // 4. Availability onSnapshot
    const availRef = collection(db, 'availability');
    onSnapshot(availRef, (snapshot) => {
      isLiveConnectedState = true;
      if (!snapshot.empty) {
        const availMap: Record<string, DayAvailability> = {};
        snapshot.forEach((d) => {
          const data = d.data() as DayAvailability;
          const key = `${data.establishmentId}_${data.date}`;
          availMap[key] = { id: d.id, ...data };
        });
        availabilityState = availMap;
        localStorage.setItem(AVAILABILITY_KEY, JSON.stringify(availMap));
        notify();
      }
    }, (error) => {
      console.warn('Firestore availability sync notification:', error);
      notify();
    });

    // 5. Auth State
    if (auth) {
      onAuthStateChanged(auth, (user) => {
        if (user) {
          adminUserState = {
            uid: user.uid,
            email: user.email || 'admin@x.com',
            name: user.displayName || 'Administrador VIVAÍ',
            role: 'admin'
          };
          localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(adminUserState));
        }
        notify();
      });
    }
  } catch (err) {
    console.warn('Firestore real-time sync setup exception:', err);
    isSyncingState = false;
    notify();
  }
}

// Trigger initial sync attempt
if (typeof window !== 'undefined') {
  initFirestoreSync();
}

/**
 * Calculates current availability for an establishment on a given date (YYYY-MM-DD)
 */
export function getAvailability(establishmentId: string, date: string): DayAvailability {
  const est = establishmentsState.find(e => e.id === establishmentId);
  const baseCapacity = est ? est.maxCapacity : 50;
  const key = `${establishmentId}_${date}`;
  const custom = availabilityState[key];

  const confirmedReservations = reservationsState.filter(
    r => r.establishmentId === establishmentId && 
         r.date === date && 
         r.status === 'Reserva confirmada'
  );
  
  const bookedTotal = confirmedReservations.reduce((sum, r) => sum + (r.totalGuests || 0), 0);

  if (custom) {
    return {
      ...custom,
      bookedCapacity: bookedTotal,
      totalCapacity: custom.totalCapacity || baseCapacity,
      isBlocked: !!custom.isBlocked
    };
  }

  return {
    establishmentId,
    date,
    totalCapacity: baseCapacity,
    bookedCapacity: bookedTotal,
    isBlocked: false
  };
}

/**
 * Store Actions
 */
export const storeActions = {
  // Categories CRUD
  async saveCategory(category: CategoryItem) {
    if (deletedCategoryIds.has(category.id)) {
      deletedCategoryIds.delete(category.id);
      localStorage.setItem(DELETED_CAT_KEY, JSON.stringify(Array.from(deletedCategoryIds)));
    }

    const cleanCat: CategoryItem = {
      ...category,
      name: category.name.trim(),
      label: category.label?.trim() || category.name.trim(),
      iconName: category.iconName || 'Compass',
      active: category.active !== false,
      order: category.order || (categoriesState.length + 1),
      updatedAt: new Date().toISOString()
    };

    const existingIndex = categoriesState.findIndex(c => c.id === cleanCat.id);
    let updatedList: CategoryItem[];

    if (existingIndex >= 0) {
      updatedList = [...categoriesState];
      updatedList[existingIndex] = cleanCat;
    } else {
      updatedList = [
        ...categoriesState,
        { ...cleanCat, createdAt: new Date().toISOString() }
      ];
    }

    updatedList.sort((a, b) => (a.order || 99) - (b.order || 99));
    categoriesState = updatedList;
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(updatedList));
    notify();

    if (db) {
      try {
        await setDoc(doc(db, 'categories', cleanCat.id), cleanCat, { merge: true });
      } catch (err) {
        console.warn('Firestore save category failed:', err);
      }
    }
  },

  async deleteCategory(id: string) {
    deletedCategoryIds.add(id);
    localStorage.setItem(DELETED_CAT_KEY, JSON.stringify(Array.from(deletedCategoryIds)));

    categoriesState = categoriesState.filter(c => c.id !== id);
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categoriesState));
    notify();

    if (db) {
      try {
        await deleteDoc(doc(db, 'categories', id));
      } catch (err) {
        console.warn('Firestore delete category failed:', err);
      }
    }
  },

  async toggleCategoryActive(id: string) {
    const target = categoriesState.find(c => c.id === id);
    if (!target) return;
    await this.saveCategory({ ...target, active: !target.active });
  },

  // Establishments CRUD
  async saveEstablishment(establishment: Establishment) {
    if (deletedEstablishmentIds.has(establishment.id)) {
      deletedEstablishmentIds.delete(establishment.id);
      localStorage.setItem(DELETED_EST_KEY, JSON.stringify(Array.from(deletedEstablishmentIds)));
    }

    const cleanEst: Establishment = {
      ...establishment,
      active: establishment.active !== false
    };

    const existingIndex = establishmentsState.findIndex(e => e.id === cleanEst.id);
    let updatedList: Establishment[];
    
    if (existingIndex >= 0) {
      updatedList = [...establishmentsState];
      updatedList[existingIndex] = { ...cleanEst, updatedAt: new Date().toISOString() };
    } else {
      updatedList = [
        { ...cleanEst, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
        ...establishmentsState
      ];
    }

    establishmentsState = updatedList;
    localStorage.setItem(ESTABLISHMENTS_KEY, JSON.stringify(updatedList));
    notify();

    if (db) {
      try {
        await setDoc(doc(db, 'establishments', cleanEst.id), cleanEst, { merge: true });
      } catch (err) {
        console.warn('Firestore setDoc establishment failed:', err);
      }
    }
  },

  async deleteEstablishment(id: string) {
    deletedEstablishmentIds.add(id);
    localStorage.setItem(DELETED_EST_KEY, JSON.stringify(Array.from(deletedEstablishmentIds)));

    establishmentsState = establishmentsState.filter(e => e.id !== id);
    localStorage.setItem(ESTABLISHMENTS_KEY, JSON.stringify(establishmentsState));
    notify();

    if (db) {
      try {
        await deleteDoc(doc(db, 'establishments', id));
      } catch (err) {
        console.warn('Firestore deleteDoc establishment failed:', err);
      }
    }
  },

  async toggleEstablishmentActive(id: string) {
    const est = establishmentsState.find(e => e.id === id);
    if (!est) return;
    await this.saveEstablishment({ ...est, active: !est.active });
  },

  // Reservations
  async createReservation(reservation: Reservation) {
    const updated = [reservation, ...reservationsState];
    reservationsState = updated;
    localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(updated));
    notify();

    if (db) {
      try {
        await setDoc(doc(db, 'reservations', reservation.id), reservation);
      } catch (err) {
        console.warn('Firestore create reservation failed:', err);
      }
    }
    return reservation;
  },

  async updateReservationStatus(id: string, status: ReservationStatus, adminNotes?: string) {
    const target = reservationsState.find(r => r.id === id);
    if (!target) return;

    const updatedReservation: Reservation = {
      ...target,
      status,
      adminNotes: adminNotes !== undefined ? adminNotes : target.adminNotes,
      updatedAt: new Date().toISOString()
    };

    reservationsState = reservationsState.map(r => r.id === id ? updatedReservation : r);
    localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(reservationsState));
    notify();

    if (db) {
      try {
        await updateDoc(doc(db, 'reservations', id), {
          status,
          adminNotes: updatedReservation.adminNotes || '',
          updatedAt: updatedReservation.updatedAt
        });
      } catch (err) {
        console.warn('Firestore update reservation failed:', err);
      }
    }
    return updatedReservation;
  },

  async updateReservationFull(reservation: Reservation) {
    const updatedReservation: Reservation = {
      ...reservation,
      updatedAt: new Date().toISOString()
    };

    reservationsState = reservationsState.map(r => r.id === reservation.id ? updatedReservation : r);
    localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(reservationsState));
    notify();

    if (db) {
      try {
        await setDoc(doc(db, 'reservations', reservation.id), updatedReservation, { merge: true });
      } catch (err) {
        console.warn('Firestore update full reservation failed:', err);
      }
    }
    return updatedReservation;
  },

  async deleteReservation(id: string) {
    reservationsState = reservationsState.filter(r => r.id !== id);
    localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(reservationsState));
    notify();

    if (db) {
      try {
        await deleteDoc(doc(db, 'reservations', id));
      } catch (err) {
        console.warn('Firestore delete reservation failed:', err);
      }
    }
  },

  async cancelReservation(id: string, reason: string) {
    const target = reservationsState.find(r => r.id === id);
    if (!target) return;

    const updatedReservation: Reservation = {
      ...target,
      status: 'Cancelada',
      adminNotes: reason ? `Motivo cancelamento: ${reason}` : target.adminNotes,
      updatedAt: new Date().toISOString()
    };

    reservationsState = reservationsState.map(r => r.id === id ? updatedReservation : r);
    localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(reservationsState));
    notify();

    if (db) {
      try {
        await updateDoc(doc(db, 'reservations', id), {
          status: 'Cancelada',
          adminNotes: updatedReservation.adminNotes || '',
          updatedAt: updatedReservation.updatedAt
        });
      } catch (err) {
        console.warn('Firestore cancel reservation failed:', err);
      }
    }
    return updatedReservation;
  },

  // Availability / Calendar Blocks
  async setDayAvailability(establishmentId: string, date: string, options: {
    isBlocked?: boolean;
    totalCapacity?: number;
    notes?: string;
  }) {
    const key = `${establishmentId}_${date}`;
    const current = getAvailability(establishmentId, date);
    
    const updatedRecord: DayAvailability = {
      ...current,
      ...options,
      establishmentId,
      date,
      updatedAt: new Date().toISOString()
    };

    availabilityState = {
      ...availabilityState,
      [key]: updatedRecord
    };

    localStorage.setItem(AVAILABILITY_KEY, JSON.stringify(availabilityState));
    notify();

    if (db) {
      try {
        await setDoc(doc(db, 'availability', key), updatedRecord, { merge: true });
      } catch (err) {
        console.warn('Firestore set availability failed:', err);
      }
    }
  },

  // Admin Auth
  async loginAdmin(email: string, pass: string): Promise<{ success: boolean; error?: string }> {
    const cleanEmail = email.trim().toLowerCase();
    
    if ((cleanEmail === 'admin@x.com' && pass === 'admin4321') ||
        (cleanEmail === 'juniorwebcode@gmail.com' && pass === 'admin4321') ||
        (cleanEmail === 'admin@vivaireservas.com' && pass === 'admin4321')) {
      adminUserState = {
        uid: 'admin-master-001',
        email: cleanEmail,
        name: 'Administrador VIVAÍ',
        role: 'admin'
      };
      localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(adminUserState));
      notify();
      return { success: true };
    }

    if (auth) {
      try {
        const userCred = await signInWithEmailAndPassword(auth, cleanEmail, pass);
        adminUserState = {
          uid: `firebase_${userCred.user.uid}`,
          email: userCred.user.email || cleanEmail,
          name: userCred.user.displayName || 'Administrador VIVAÍ',
          role: 'admin'
        };
        localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(adminUserState));
        notify();
        return { success: true };
      } catch (err: any) {
        return { 
          success: false, 
          error: err.message || 'Email ou senha inválidos. Tente: admin@x.com / admin4321' 
        };
      }
    }

    return { 
      success: false, 
      error: 'Credenciais inválidas. Use o e-mail admin@x.com e senha admin4321' 
    };
  },

  async logoutAdmin() {
    adminUserState = null;
    localStorage.removeItem(ADMIN_SESSION_KEY);
    if (auth) {
      try {
        await signOut(auth);
      } catch (e) {}
    }
    notify();
  },

  // Favorites
  toggleFavorite(establishmentId: string) {
    if (favoritesState.includes(establishmentId)) {
      favoritesState = favoritesState.filter(id => id !== establishmentId);
    } else {
      favoritesState = [...favoritesState, establishmentId];
    }
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoritesState));
    notify();
  },

  // Reset to default seed
  resetDefaults() {
    categoriesState = INITIAL_CATEGORIES;
    establishmentsState = INITIAL_ESTABLISHMENTS;
    reservationsState = INITIAL_RESERVATIONS;
    availabilityState = {};
    favoritesState = [];
    deletedEstablishmentIds.clear();
    deletedCategoryIds.clear();
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(INITIAL_CATEGORIES));
    localStorage.setItem(ESTABLISHMENTS_KEY, JSON.stringify(INITIAL_ESTABLISHMENTS));
    localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(INITIAL_RESERVATIONS));
    localStorage.removeItem(AVAILABILITY_KEY);
    localStorage.removeItem(FAVORITES_KEY);
    localStorage.removeItem(DELETED_EST_KEY);
    localStorage.removeItem(DELETED_CAT_KEY);
    notify();
  }
};

/**
 * Custom React Hook for Store
 */
export function useVivaStore() {
  const [, setTick] = useState(0);

  useEffect(() => {
    const handleUpdate = () => setTick(t => t + 1);
    listeners.add(handleUpdate);
    return () => {
      listeners.delete(handleUpdate);
    };
  }, []);

  return {
    categories: categoriesState,
    establishments: establishmentsState,
    reservations: reservationsState,
    availability: availabilityState,
    favorites: favoritesState,
    isSyncing: isSyncingState,
    isLiveConnected: isLiveConnectedState,
    adminUser: adminUserState,
    isAdmin: !!adminUserState,
    getAvailability,
    actions: storeActions
  };
}
