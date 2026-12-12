import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  setDoc,
  Unsubscribe,
  where,
  writeBatch,
} from 'firebase/firestore';
import { AppData, ClassGroup, PointLog, Student, Teacher, Team } from '../types';
import { getFirebaseInstances } from './firebase';

const BROADCAST_CHANNEL_NAME = 'kafo_live_sync_v1';

/** Recursively strips undefined values so Firestore setDoc never throws on optional fields. */
function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map(item => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    Object.entries(value as Record<string, unknown>).forEach(([k, v]) => {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    });
    return out as T;
  }
  return value;
}

export interface CloudSyncCallbacks {
  onClasses: (classes: ClassGroup[]) => void;
  onGroups: (groups: Team[]) => void;
  onStudents: (students: Student[]) => void;
  onPointLogs: (logs: PointLog[]) => void;
  onUsers?: (users: Teacher[]) => void;
  onCurrentUser?: (user: Teacher) => void;
  onError?: (err: Error) => void;
}

export function subscribeToCloudClassroom(
  uid: string,
  isAdminMode: boolean,
  callbacks: CloudSyncCallbacks
): Unsubscribe {
  const instances = getFirebaseInstances();
  if (!instances) return () => {};

  const { db } = instances;
  const unsubs: Unsubscribe[] = [];

  const classesQ = isAdminMode
    ? query(collection(db, 'classes'))
    : query(collection(db, 'classes'), where('ownerId', '==', uid));

  const groupsQ = isAdminMode
    ? query(collection(db, 'groups'))
    : query(collection(db, 'groups'), where('ownerId', '==', uid));

  const studentsQ = isAdminMode
    ? query(collection(db, 'students'))
    : query(collection(db, 'students'), where('ownerId', '==', uid));

  const logsQ = isAdminMode
    ? query(collection(db, 'point_logs'))
    : query(collection(db, 'point_logs'), where('ownerId', '==', uid));

  unsubs.push(
    onSnapshot(
      classesQ,
      snap => {
        const list = snap.docs.map(d => ({ ...(d.data() as ClassGroup), id: d.id }));
        callbacks.onClasses(list);
      },
      err => callbacks.onError?.(err)
    )
  );

  unsubs.push(
    onSnapshot(
      groupsQ,
      snap => {
        const list = snap.docs
          .map(d => ({ ...(d.data() as Team), id: d.id }))
          .sort((a, b) => (a.order || 99) - (b.order || 99));
        callbacks.onGroups(list);
      },
      err => callbacks.onError?.(err)
    )
  );

  unsubs.push(
    onSnapshot(
      studentsQ,
      snap => {
        const list = snap.docs.map(d => ({ ...(d.data() as Student), id: d.id }));
        callbacks.onStudents(list);
      },
      err => callbacks.onError?.(err)
    )
  );

  unsubs.push(
    onSnapshot(
      logsQ,
      snap => {
        const list = snap.docs
          .map(d => ({ ...(d.data() as PointLog), id: d.id }))
          .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
          .slice(0, 300);
        callbacks.onPointLogs(list);
      },
      err => callbacks.onError?.(err)
    )
  );

  if (callbacks.onCurrentUser) {
    const onCurrentUserCb = callbacks.onCurrentUser;
    unsubs.push(
      onSnapshot(
        doc(db, 'users', uid),
        snap => {
          if (snap.exists()) {
            onCurrentUserCb({ ...(snap.data() as Teacher), id: snap.id, uid: snap.id });
          }
        },
        err => callbacks.onError?.(err)
      )
    );
  }

  if (isAdminMode && callbacks.onUsers) {
    const onUsersCb = callbacks.onUsers;
    unsubs.push(
      onSnapshot(
        collection(db, 'users'),
        snap => {
          const list = snap.docs.map(d => ({ ...(d.data() as Teacher), id: d.id, uid: d.id }));
          onUsersCb(list);
        },
        err => callbacks.onError?.(err)
      )
    );
  }

  return () => {
    unsubs.forEach(fn => fn());
  };
}

export async function cloudUpsertStudent(student: Student, ownerId: string): Promise<void> {
  const instances = getFirebaseInstances();
  if (!instances) return;
  await setDoc(
    doc(instances.db, 'students', student.id),
    stripUndefined({ ...student, ownerId: student.ownerId || ownerId }),
    { merge: true }
  );
}

export async function cloudBulkUpsertStudents(students: Student[], ownerId: string): Promise<void> {
  const instances = getFirebaseInstances();
  if (!instances || students.length === 0) return;
  const batch = writeBatch(instances.db);
  students.forEach(s => {
    batch.set(
      doc(instances.db, 'students', s.id),
      stripUndefined({ ...s, ownerId: s.ownerId || ownerId }),
      { merge: true }
    );
  });
  await batch.commit();
}

export async function cloudDeleteStudent(studentId: string): Promise<void> {
  const instances = getFirebaseInstances();
  if (!instances) return;
  await deleteDoc(doc(instances.db, 'students', studentId));
}

export async function cloudUpsertGroup(group: Team, ownerId: string): Promise<void> {
  const instances = getFirebaseInstances();
  if (!instances) return;
  await setDoc(
    doc(instances.db, 'groups', group.id),
    stripUndefined({ ...group, ownerId: group.ownerId || ownerId }),
    { merge: true }
  );
}

export async function cloudDeleteGroup(groupId: string): Promise<void> {
  const instances = getFirebaseInstances();
  if (!instances) return;
  await deleteDoc(doc(instances.db, 'groups', groupId));
}

export async function cloudUpsertClass(cls: ClassGroup, ownerId: string): Promise<void> {
  const instances = getFirebaseInstances();
  if (!instances) return;
  await setDoc(
    doc(instances.db, 'classes', cls.id),
    stripUndefined({ ...cls, ownerId: cls.ownerId || ownerId }),
    { merge: true }
  );
}

export async function cloudDeleteClass(classId: string): Promise<void> {
  const instances = getFirebaseInstances();
  if (!instances) return;
  await deleteDoc(doc(instances.db, 'classes', classId));
}

export async function cloudDeleteClassCascade(
  classId: string,
  groupIds: string[],
  studentIds: string[],
  logIds: string[]
): Promise<void> {
  const instances = getFirebaseInstances();
  if (!instances) return;
  const batch = writeBatch(instances.db);
  batch.delete(doc(instances.db, 'classes', classId));
  groupIds.forEach(id => batch.delete(doc(instances.db, 'groups', id)));
  studentIds.forEach(id => batch.delete(doc(instances.db, 'students', id)));
  logIds.slice(0, 400).forEach(id => batch.delete(doc(instances.db, 'point_logs', id)));
  await batch.commit();
}

export async function cloudAddPointLog(log: PointLog, ownerId: string): Promise<void> {
  const instances = getFirebaseInstances();
  if (!instances) return;
  await setDoc(
    doc(instances.db, 'point_logs', log.id),
    stripUndefined({ ...log, ownerId: log.ownerId || ownerId }),
    { merge: true }
  );
}

export async function cloudBulkAddPointLogs(logs: PointLog[], ownerId: string): Promise<void> {
  const instances = getFirebaseInstances();
  if (!instances || logs.length === 0) return;
  const batch = writeBatch(instances.db);
  logs.forEach(l => {
    batch.set(
      doc(instances.db, 'point_logs', l.id),
      stripUndefined({ ...l, ownerId: l.ownerId || ownerId }),
      { merge: true }
    );
  });
  await batch.commit();
}

export async function cloudDeletePointLog(logId: string): Promise<void> {
  const instances = getFirebaseInstances();
  if (!instances) return;
  await deleteDoc(doc(instances.db, 'point_logs', logId));
}

export async function cloudUpdateUser(userId: string, patch: Partial<Teacher>): Promise<void> {
  const instances = getFirebaseInstances();
  if (!instances) return;
  await setDoc(doc(instances.db, 'users', userId), stripUndefined(patch), { merge: true });
}

// Local BroadcastChannel for instant zero-config multi-tab sync (Smartboard + Remote tab)
export function broadcastLocalUpdate(data: AppData, senderId: string): void {
  if (typeof window === 'undefined' || !('BroadcastChannel' in window)) return;
  try {
    const channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
    channel.postMessage({ type: 'SYNC_STATE', senderId, timestamp: Date.now(), data });
    channel.close();
  } catch {
    // Ignore unsupported environments
  }
}

export function subscribeLocalBroadcast(
  currentSenderId: string,
  onSync: (data: AppData) => void
): () => void {
  if (typeof window === 'undefined' || !('BroadcastChannel' in window)) return () => {};
  try {
    const channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
    const handler = (event: MessageEvent) => {
      if (event.data?.type === 'SYNC_STATE' && event.data?.senderId !== currentSenderId) {
        onSync(event.data.data as AppData);
      }
    };
    channel.addEventListener('message', handler);
    return () => {
      channel.removeEventListener('message', handler);
      channel.close();
    };
  } catch {
    return () => {};
  }
}
