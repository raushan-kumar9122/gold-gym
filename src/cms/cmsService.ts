import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { cloneCmsState, DEFAULT_CMS_STATE } from './defaults';
import type {
  AdminSessionInfo,
  CmsActivityLog,
  CmsDocType,
  CmsEnquiry,
  CmsMediaAsset,
  CmsPageDocument,
  CmsPageSlug,
  CmsRevision,
  CmsState,
  EnquiryStatus,
} from './types';

function toIsoString(val: unknown): string | undefined {
  if (!val) return undefined;
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val !== null && 'seconds' in val) {
    const sec = Number((val as { seconds: number }).seconds);
    if (!Number.isNaN(sec)) return new Date(sec * 1000).toISOString();
  }
  return undefined;
}

function mergeDocIntoState(state: CmsState, docId: string, payload: Record<string, unknown>): void {
  if (!payload || typeof payload !== 'object') return;
  switch (docId) {
    case 'site':
      state.site = { ...state.site, ...(payload.site as Partial<CmsState['site']>) };
      if (payload.branding && typeof payload.branding === 'object') {
        state.branding = {
          ...state.branding,
          ...(payload.branding as Partial<CmsState['branding']>),
        };
      }
      break;
    case 'theme':
      state.theme = { ...state.theme, ...(payload as Partial<CmsState['theme']>) };
      break;
    case 'typography':
      state.typography = { ...state.typography, ...(payload as Partial<CmsState['typography']>) };
      break;
    case 'header':
      state.header = { ...state.header, ...(payload as Partial<CmsState['header']>) };
      break;
    case 'footer':
      state.footer = { ...state.footer, ...(payload as Partial<CmsState['footer']>) };
      break;
    case 'contact':
      state.contact = { ...state.contact, ...(payload as Partial<CmsState['contact']>) };
      break;
    case 'seo':
      state.seo = { ...state.seo, ...(payload as Partial<CmsState['seo']>) };
      break;
    case 'services':
      if (Array.isArray(payload.items)) {
        state.services = payload.items as CmsState['services'];
      }
      break;
    case 'memberships':
      if (Array.isArray(payload.items)) {
        state.memberships = payload.items as CmsState['memberships'];
      }
      break;
    case 'gallery':
      state.gallery = { ...state.gallery, ...(payload as Partial<CmsState['gallery']>) };
      break;
    default:
      if (docId.startsWith('page_')) {
        const slug = docId.replace('page_', '') as CmsPageSlug;
        if (slug in state.pages) {
          state.pages[slug] = {
            ...state.pages[slug],
            ...(payload as Partial<CmsPageDocument>),
            slug,
          };
        }
      }
      break;
  }
}

export function extractPayloadForDoc(
  state: CmsState,
  docId: string,
): { docType: CmsDocType; payload: Record<string, unknown> } {
  switch (docId) {
    case 'site':
      return { docType: 'site', payload: { site: state.site, branding: state.branding } };
    case 'theme':
      return { docType: 'theme', payload: { ...state.theme } };
    case 'typography':
      return { docType: 'typography', payload: { ...state.typography } };
    case 'header':
      return { docType: 'header', payload: { ...state.header } };
    case 'footer':
      return { docType: 'footer', payload: { ...state.footer } };
    case 'contact':
      return { docType: 'contact', payload: { ...state.contact } };
    case 'seo':
      return { docType: 'seo', payload: { ...state.seo } };
    case 'services':
      return { docType: 'services', payload: { items: state.services } };
    case 'memberships':
      return { docType: 'memberships', payload: { items: state.memberships } };
    case 'gallery':
      return { docType: 'gallery', payload: { ...state.gallery } };
    default: {
      const slug = docId.replace('page_', '') as CmsPageSlug;
      return { docType: 'page', payload: { ...state.pages[slug] } };
    }
  }
}

export const ALL_CMS_DOC_IDS = [
  'site',
  'theme',
  'typography',
  'header',
  'footer',
  'contact',
  'seo',
  'services',
  'memberships',
  'gallery',
  'page_home',
  'page_about',
  'page_services',
  'page_gallery',
  'page_contact',
] as const;

export type CmsDocId = (typeof ALL_CMS_DOC_IDS)[number];

/**
 * Fetches all published CMS documents for public visitors (zero auth required).
 */
export async function fetchPublishedCmsState(): Promise<{
  state: CmsState;
  updatedDates: Record<string, string>;
}> {
  const base = cloneCmsState(DEFAULT_CMS_STATE);
  const updatedDates: Record<string, string> = {};
  try {
    const q = query(
      collection(db, 'cms_published'),
      where('status', '==', 'published'),
      limit(30),
    );
    const snap = await getDocs(q);
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      if (data && typeof data.payload === 'object') {
        mergeDocIntoState(base, docSnap.id, data.payload as Record<string, unknown>);
        const iso = toIsoString(data.updatedAt) || toIsoString(data.publishedAt);
        if (iso) {
          updatedDates[docSnap.id] = iso;
          if (docSnap.id.startsWith('page_')) {
            const slug = docSnap.id.replace('page_', '') as CmsPageSlug;
            if (base.pages[slug]) base.pages[slug].updatedAt = iso;
          }
        }
      }
    });
  } catch (err) {
    // Gracefully fall back to default state on public load so the public site never breaks
    console.warn('Using default published CMS state:', err);
  }
  return { state: base, updatedDates };
}

/**
 * Fetches admin drafts overlaid on top of published state. Requires authenticated Firebase admin.
 */
export async function fetchDraftCmsState(publishedBase: CmsState): Promise<{
  draft: CmsState;
  dirtyDocs: Record<string, boolean>;
  draftUpdatedDates: Record<string, string>;
}> {
  const draft = cloneCmsState(publishedBase);
  const dirtyDocs: Record<string, boolean> = {};
  const draftUpdatedDates: Record<string, string> = {};
  try {
    const q = query(collection(db, 'cms_drafts'), limit(30));
    const snap = await getDocs(q);
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      if (data && typeof data.payload === 'object') {
        mergeDocIntoState(draft, docSnap.id, data.payload as Record<string, unknown>);
        if (data.status === 'draft') {
          dirtyDocs[docSnap.id] = true;
        }
        const iso = toIsoString(data.updatedAt);
        if (iso) {
          draftUpdatedDates[docSnap.id] = iso;
          if (docSnap.id.startsWith('page_')) {
            const slug = docSnap.id.replace('page_', '') as CmsPageSlug;
            if (draft.pages[slug]) draft.pages[slug].updatedAt = iso;
          }
        }
      }
    });
    return { draft, dirtyDocs, draftUpdatedDates };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'cms_drafts');
  }
}

export async function logAdminActivity(
  action: string,
  target: string,
  details: string,
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  try {
    const id = `log_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    await setDoc(doc(db, 'admin_activity_logs', id), {
      action: action.slice(0, 80),
      target: target.slice(0, 120),
      details: details.slice(0, 500),
      actorUid: user.uid,
      actorEmail: (user.email || 'admin@goldsgymdhanbad.local').slice(0, 200),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Could not write activity log:', err);
  }
}

export async function saveCmsDraft(
  docId: CmsDocId,
  docType: CmsDocType,
  payload: Record<string, unknown>,
  label?: string,
): Promise<void> {
  const actorEmail = auth.currentUser?.email || 'admin';
  try {
    await setDoc(doc(db, 'cms_drafts', docId), {
      docType,
      status: 'draft',
      payload,
      updatedBy: actorEmail,
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity('SAVE_DRAFT', docId, label || `Saved draft for ${docId}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `cms_drafts/${docId}`);
  }
}

export async function publishCmsDoc(
  docId: CmsDocId,
  docType: CmsDocType,
  payload: Record<string, unknown>,
  revisionLabel?: string,
): Promise<void> {
  const actorEmail = auth.currentUser?.email || 'admin';
  try {
    await setDoc(doc(db, 'cms_published', docId), {
      docType,
      status: 'published',
      payload,
      updatedBy: actorEmail,
      updatedAt: serverTimestamp(),
      publishedAt: serverTimestamp(),
    });

    await setDoc(doc(db, 'cms_drafts', docId), {
      docType,
      status: 'published',
      payload,
      updatedBy: actorEmail,
      updatedAt: serverTimestamp(),
    });

    const revId = `rev_${docId}_${Date.now()}`;
    await setDoc(doc(db, 'content_revisions', revId), {
      targetDocId: docId,
      docType,
      label: (revisionLabel || `Published ${docId}`).slice(0, 160),
      snapshot: payload,
      createdBy: actorEmail,
      createdAt: serverTimestamp(),
    });

    await logAdminActivity('PUBLISH', docId, revisionLabel || `Published changes for ${docId}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `cms_published/${docId}`);
  }
}

export async function discardCmsDraft(docId: CmsDocId): Promise<void> {
  try {
    await deleteDoc(doc(db, 'cms_drafts', docId));
    await logAdminActivity('DISCARD_DRAFT', docId, `Discarded unpublished draft for ${docId}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `cms_drafts/${docId}`);
  }
}

// ---------------------------------------------------------------------------
// Enquiries (Public Create + Admin Management)
// ---------------------------------------------------------------------------

export interface PublicEnquiryInput {
  fullName: string;
  mobile: string;
  email?: string;
  interestedIn: string;
  preferredVisitDate?: string;
  message?: string;
  source: string;
}

export async function submitPublicEnquiry(input: PublicEnquiryInput): Promise<string> {
  const id = `enq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  try {
    await setDoc(doc(db, 'enquiries', id), {
      fullName: input.fullName.trim().slice(0, 120),
      mobile: input.mobile.trim().slice(0, 30),
      email: (input.email || '').trim().slice(0, 160),
      interestedIn: input.interestedIn.trim().slice(0, 100),
      preferredVisitDate: (input.preferredVisitDate || '').trim().slice(0, 40),
      message: (input.message || '').trim().slice(0, 2000),
      source: input.source.trim().slice(0, 60),
      status: 'New',
      internalNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `enquiries/${id}`);
  }
}

export async function fetchEnquiries(): Promise<CmsEnquiry[]> {
  try {
    const q = query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        fullName: String(data.fullName || ''),
        mobile: String(data.mobile || ''),
        email: String(data.email || ''),
        interestedIn: String(data.interestedIn || ''),
        preferredVisitDate: String(data.preferredVisitDate || ''),
        message: String(data.message || ''),
        source: String(data.source || 'contact_page'),
        status: (data.status as EnquiryStatus) || 'New',
        internalNotes: String(data.internalNotes || ''),
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'enquiries');
  }
}

export async function updateEnquiryRecord(
  enquiry: CmsEnquiry,
  status: EnquiryStatus,
  internalNotes: string,
): Promise<void> {
  try {
    const ref = doc(db, 'enquiries', enquiry.id);
    const snap = await getDoc(ref);
    const existing = snap.data();
    await setDoc(ref, {
      fullName: existing?.fullName ?? enquiry.fullName,
      mobile: existing?.mobile ?? enquiry.mobile,
      email: existing?.email ?? enquiry.email,
      interestedIn: existing?.interestedIn ?? enquiry.interestedIn,
      preferredVisitDate: existing?.preferredVisitDate ?? enquiry.preferredVisitDate,
      message: existing?.message ?? enquiry.message,
      source: existing?.source ?? enquiry.source,
      status,
      internalNotes: internalNotes.slice(0, 2000),
      createdAt: existing?.createdAt ?? serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity(
      'UPDATE_ENQUIRY',
      enquiry.id,
      `Updated enquiry for ${enquiry.fullName} to status "${status}"`,
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `enquiries/${enquiry.id}`);
  }
}

export async function deleteEnquiryRecord(id: string, fullName: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'enquiries', id));
    await logAdminActivity('DELETE_ENQUIRY', id, `Deleted enquiry from ${fullName}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `enquiries/${id}`);
  }
}

// ---------------------------------------------------------------------------
// Media Library Firestore CRUD
// ---------------------------------------------------------------------------

export async function fetchMediaLibrary(): Promise<CmsMediaAsset[]> {
  try {
    const q = query(collection(db, 'media_library'), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        kind: (data.kind as 'image' | 'video') || 'image',
        title: String(data.title || 'Untitled Asset'),
        altText: String(data.altText || ''),
        description: String(data.description || ''),
        category: String(data.category || 'General'),
        url: String(data.url || ''),
        thumbnailUrl: typeof data.thumbnailUrl === 'string' ? data.thumbnailUrl : undefined,
        mimeType: typeof data.mimeType === 'string' ? data.mimeType : undefined,
        fileSize: typeof data.fileSize === 'number' ? data.fileSize : undefined,
        focalPosition: typeof data.focalPosition === 'string' ? data.focalPosition : 'center',
        assignedTargets: Array.isArray(data.assignedTargets)
          ? (data.assignedTargets as string[])
          : [],
        uploadedBy: String(data.uploadedBy || 'Admin'),
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'media_library');
  }
}

export async function saveMediaAssetRecord(asset: CmsMediaAsset): Promise<void> {
  try {
    const ref = doc(db, 'media_library', asset.id);
    const existing = await getDoc(ref);
    await setDoc(ref, {
      kind: asset.kind,
      title: asset.title.slice(0, 160),
      altText: asset.altText.slice(0, 240),
      description: asset.description.slice(0, 600),
      category: asset.category.slice(0, 60),
      url: asset.url.slice(0, 1024),
      ...(asset.thumbnailUrl ? { thumbnailUrl: asset.thumbnailUrl.slice(0, 1024) } : {}),
      ...(asset.mimeType ? { mimeType: asset.mimeType.slice(0, 80) } : {}),
      ...(typeof asset.fileSize === 'number' ? { fileSize: asset.fileSize } : {}),
      focalPosition: (asset.focalPosition || 'center').slice(0, 40),
      assignedTargets: asset.assignedTargets.slice(0, 20),
      uploadedBy: (auth.currentUser?.email || asset.uploadedBy || 'Admin').slice(0, 200),
      createdAt: existing.exists() ? existing.data()?.createdAt ?? serverTimestamp() : serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity('SAVE_MEDIA', asset.id, `Saved media asset "${asset.title}"`);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `media_library/${asset.id}`);
  }
}

export async function deleteMediaAssetRecord(id: string, title: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'media_library', id));
    await logAdminActivity('DELETE_MEDIA', id, `Deleted media asset "${title}"`);
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `media_library/${id}`);
  }
}

// ---------------------------------------------------------------------------
// Revisions & Activity Logs
// ---------------------------------------------------------------------------

export async function fetchRevisions(): Promise<CmsRevision[]> {
  try {
    const q = query(collection(db, 'content_revisions'), orderBy('createdAt', 'desc'), limit(80));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        targetDocId: String(data.targetDocId || ''),
        docType: String(data.docType || ''),
        label: String(data.label || 'Revision'),
        snapshot: (data.snapshot as Record<string, unknown>) || {},
        createdBy: String(data.createdBy || ''),
        createdAt: toIsoString(data.createdAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'content_revisions');
  }
}

export async function fetchActivityLogs(): Promise<CmsActivityLog[]> {
  try {
    const q = query(collection(db, 'admin_activity_logs'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        action: String(data.action || ''),
        target: String(data.target || ''),
        details: String(data.details || ''),
        actorUid: String(data.actorUid || ''),
        actorEmail: String(data.actorEmail || ''),
        createdAt: toIsoString(data.createdAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'admin_activity_logs');
  }
}

export async function saveAdminProfileRecord(displayName: string, email: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  try {
    await setDoc(doc(db, 'admin_profiles', user.uid), {
      displayName: displayName.trim().slice(0, 100),
      email: email.trim().slice(0, 200),
      role: 'admin',
      updatedAt: serverTimestamp(),
    });
    await logAdminActivity('UPDATE_PROFILE', user.uid, `Updated admin display name to "${displayName}"`);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `admin_profiles/${user.uid}`);
  }
}

export async function fetchAdminProfileRecord(
  uid: string,
): Promise<{ displayName: string; email: string } | null> {
  try {
    const snap = await getDoc(doc(db, 'admin_profiles', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      displayName: String(data.displayName || "Gold's Gym Dhanbad Admin"),
      email: String(data.email || ''),
    };
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Express Backend Auth & Media Upload API Client (Token kept in React Memory)
// ---------------------------------------------------------------------------

export interface AuthStatusResponse {
  smtpConfigured: boolean;
  credentialEmail: string;
  credentialEmailMasked: string;
  suggestedUserId: string;
}

export interface EmailPasswordRequestResponse {
  ok: boolean;
  challengeId: string;
  expiresInSeconds: number;
  cooldownSeconds: number;
  recipientEmail: string;
}

export async function fetchAdminAuthStatus(): Promise<AuthStatusResponse> {
  const res = await fetch('/api/admin/auth/status');
  if (!res.ok) throw new Error('Unable to check admin authentication status.');
  return (await res.json()) as AuthStatusResponse;
}

export async function requestEmailPasswordApi(userId: string): Promise<EmailPasswordRequestResponse> {
  const res = await fetch('/api/admin/auth/request-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId }),
  });
  const data = (await res.json()) as Partial<EmailPasswordRequestResponse> & { error?: string };
  if (!res.ok || !data.challengeId) {
    throw new Error(data.error || 'Could not generate and email admin password.');
  }
  return {
    ok: true,
    challengeId: data.challengeId,
    expiresInSeconds: data.expiresInSeconds ?? 600,
    cooldownSeconds: data.cooldownSeconds ?? 30,
    recipientEmail: data.recipientEmail ?? 'raushancomputer441@gmail.com',
  };
}

export async function verifyEmailPasswordApi(
  challengeId: string,
  userId: string,
  password: string,
  rememberMe: boolean,
): Promise<{ token: string; session: AdminSessionInfo }> {
  const res = await fetch('/api/admin/auth/verify-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ challengeId, userId, password, rememberMe }),
  });
  const data = (await res.json()) as { token?: string; session?: AdminSessionInfo; error?: string };
  if (!res.ok || !data.token || !data.session) {
    throw new Error(data.error || 'Verification failed.');
  }
  return { token: data.token, session: data.session };
}

export async function exchangeFirebaseTokenApi(
  idToken: string,
  rememberMe = true,
): Promise<{ token: string; session: AdminSessionInfo }> {
  const res = await fetch('/api/admin/auth/firebase-exchange', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken, rememberMe }),
  });
  const data = (await res.json()) as { token?: string; session?: AdminSessionInfo; error?: string };
  if (!res.ok || !data.token || !data.session) {
    throw new Error(data.error || 'Could not establish administrator server session.');
  }
  return { token: data.token, session: data.session };
}

export async function fetchActiveSessionsApi(token: string): Promise<AdminSessionInfo[]> {
  const res = await fetch('/api/admin/auth/sessions', {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = (await res.json()) as { sessions?: AdminSessionInfo[]; error?: string };
  if (!res.ok) throw new Error(data.error || 'Unable to load active sessions.');
  return data.sessions || [];
}

export async function revokeSessionApi(
  token: string,
  options: { sessionId?: string; revokeOthers?: boolean },
): Promise<number> {
  const res = await fetch('/api/admin/auth/sessions/revoke', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(options),
  });
  const data = (await res.json()) as { revoked?: number; error?: string };
  if (!res.ok) throw new Error(data.error || 'Unable to revoke session.');
  return data.revoked ?? 0;
}

export async function logoutAdminApi(token: string): Promise<void> {
  await fetch('/api/admin/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => undefined);
}

export async function testAdminEmailDeliveryApi(token: string): Promise<string> {
  const res = await fetch('/api/admin/auth/test-email', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = (await res.json()) as { message?: string; error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Could not send test email.');
  }
  return data.message || 'Test email sent successfully.';
}

export async function uploadCmsMediaFile(
  file: File,
  bearerToken: string,
): Promise<{
  url: string;
  fileName: string;
  kind: 'image' | 'video';
  mimeType: string;
  fileSize: number;
}> {
  const base64Data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });

  const res = await fetch('/api/admin/uploads', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${bearerToken}`,
    },
    body: JSON.stringify({
      mimeType: file.type,
      dataBase64: base64Data,
    }),
  });

  const data = (await res.json()) as {
    url?: string;
    fileName?: string;
    kind?: 'image' | 'video';
    mimeType?: string;
    fileSize?: number;
    error?: string;
  };
  if (!res.ok || !data.url || !data.fileName || !data.kind) {
    throw new Error(data.error || 'File upload failed.');
  }
  return {
    url: data.url,
    fileName: data.fileName,
    kind: data.kind,
    mimeType: data.mimeType || file.type,
    fileSize: data.fileSize ?? file.size,
  };
}

export async function deleteUploadedCmsMediaFile(
  url: string,
  bearerToken: string,
): Promise<void> {
  if (!url.startsWith('/uploads/cms/')) return;
  const fileName = url.replace('/uploads/cms/', '');
  await fetch(`/api/admin/uploads/${encodeURIComponent(fileName)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${bearerToken}` },
  }).catch(() => undefined);
}
