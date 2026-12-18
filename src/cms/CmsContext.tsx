import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import {
  ALL_CMS_DOC_IDS,
  deleteMediaAssetRecord,
  deleteUploadedCmsMediaFile,
  discardCmsDraft,
  exchangeFirebaseTokenApi,
  extractPayloadForDoc,
  fetchActivityLogs,
  fetchAdminProfileRecord,
  fetchDraftCmsState,
  fetchEnquiries,
  fetchMediaLibrary,
  fetchPublishedCmsState,
  fetchRevisions,
  logoutAdminApi,
  publishCmsDoc,
  requestEmailPasswordApi,
  saveAdminProfileRecord,
  saveCmsDraft,
  saveMediaAssetRecord,
  updateEnquiryRecord,
  deleteEnquiryRecord,
  uploadCmsMediaFile,
  verifyEmailPasswordApi,
  type CmsDocId,
  type EmailPasswordRequestResponse,
} from './cmsService';
import {
  cloneCmsState,
  DEFAULT_CMS_STATE,
  DEFAULT_MEDIA_ASSETS,
  DEFAULT_THEME,
  DEFAULT_TYPOGRAPHY,
} from './defaults';
import { isValidHexColor } from './sanitize';
import type {
  AdminSessionInfo,
  CmsActivityLog,
  CmsEnquiry,
  CmsMediaAsset,
  CmsRevision,
  CmsState,
  EnquiryStatus,
} from './types';

const OWNER_ADMIN_EMAILS = ['raushancomputer441@gmail.com', 'roadydigital@gmail.com'];
const CREDENTIAL_DELIVERY_EMAIL = 'raushancomputer441@gmail.com';

const GOOGLE_FONT_MAP: Record<string, string> = {
  Montserrat: 'Montserrat:wght@600;700;800;900',
  Poppins: 'Poppins:wght@400;500;600;700',
  Oswald: 'Oswald:wght@500;600;700',
  'Bebas Neue': 'Bebas+Neue',
  Inter: 'Inter:wght@400;500;600;700;800',
  Roboto: 'Roboto:wght@400;500;700;900',
  Barlow: 'Barlow:wght@500;600;700;800',
  'DM Sans': 'DM+Sans:wght@400;500;700',
};

interface CmsContextValue {
  publishedCms: CmsState;
  draftCms: CmsState;
  /** The active state rendered on public pages (published normally, draft when admin enables previewMode) */
  activeCms: CmsState;
  isLoadingPublic: boolean;
  isLoadingAdminData: boolean;
  previewMode: boolean;
  setPreviewMode: (enabled: boolean) => void;
  dirtyDocs: Record<string, boolean>;
  dirtyDocCount: number;
  updatedDates: Record<string, string>;

  // Auth state (Bearer token stored strictly in React memory)
  authReady: boolean;
  firebaseUser: User | null;
  isFirebaseAdmin: boolean;
  serverToken: string | null;
  serverSession: AdminSessionInfo | null;
  isAuthenticatedAdmin: boolean;
  adminDisplayName: string;

  // Collections
  enquiries: CmsEnquiry[];
  mediaAssets: CmsMediaAsset[];
  revisions: CmsRevision[];
  activityLogs: CmsActivityLog[];

  // Toast notifications
  toast: { type: 'success' | 'error' | 'info'; message: string } | null;
  showToast: (type: 'success' | 'error' | 'info', message: string) => void;
  clearToast: () => void;

  // Auth actions
  signInWithGoogleAdmin: () => Promise<void>;
  requestEmailPassword: (userId: string) => Promise<EmailPasswordRequestResponse>;
  verifyEmailPassword: (
    challengeId: string,
    userId: string,
    password: string,
    rememberMe: boolean,
  ) => Promise<void>;
  updateAdminDisplayName: (name: string) => Promise<void>;
  logoutAdmin: () => Promise<void>;

  // CMS Mutations
  updateDraftState: (docId: CmsDocId, updater: (prev: CmsState) => CmsState) => void;
  saveDraftDoc: (docId: CmsDocId, label?: string, explicitState?: CmsState) => Promise<void>;
  publishDoc: (docId: CmsDocId, revisionLabel?: string, explicitState?: CmsState) => Promise<void>;
  publishAllDirtyDocs: () => Promise<void>;
  discardDraftDoc: (docId: CmsDocId) => Promise<void>;
  restoreRevision: (revision: CmsRevision) => Promise<void>;
  restoreFullBackup: (backupState: CmsState) => Promise<void>;
  refreshAdminData: () => Promise<void>;

  // Media helpers
  uploadMedia: (
    file: File,
    meta: { title: string; altText: string; description: string; category: string },
  ) => Promise<CmsMediaAsset>;
  saveMediaAsset: (asset: CmsMediaAsset) => Promise<void>;
  deleteMediaAsset: (asset: CmsMediaAsset) => Promise<void>;

  // Enquiry helpers
  updateEnquiry: (
    enquiry: CmsEnquiry,
    status: EnquiryStatus,
    internalNotes: string,
  ) => Promise<void>;
  deleteEnquiry: (enquiry: CmsEnquiry) => Promise<void>;
}

const CmsContext = createContext<CmsContextValue | null>(null);

export function CmsProvider({ children }: { children: React.ReactNode }) {
  const [publishedCms, setPublishedCms] = useState<CmsState>(() =>
    cloneCmsState(DEFAULT_CMS_STATE),
  );
  const [draftCms, setDraftCms] = useState<CmsState>(() => cloneCmsState(DEFAULT_CMS_STATE));
  const [dirtyDocs, setDirtyDocs] = useState<Record<string, boolean>>({});
  const [updatedDates, setUpdatedDates] = useState<Record<string, string>>({});
  const [isLoadingPublic, setIsLoadingPublic] = useState(true);
  const [isLoadingAdminData, setIsLoadingAdminData] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [serverToken, setServerToken] = useState<string | null>(null);
  const [serverSession, setServerSession] = useState<AdminSessionInfo | null>(null);
  const [adminDisplayName, setAdminDisplayName] = useState("Gold's Gym Dhanbad Admin");

  const [enquiries, setEnquiries] = useState<CmsEnquiry[]>([]);
  const [firestoreMedia, setFirestoreMedia] = useState<CmsMediaAsset[]>([]);
  const [revisions, setRevisions] = useState<CmsRevision[]>([]);
  const [activityLogs, setActivityLogs] = useState<CmsActivityLog[]>([]);
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(
    null,
  );

  const isFirebaseAdmin = Boolean(
    firebaseUser &&
      firebaseUser.emailVerified &&
      firebaseUser.email &&
      OWNER_ADMIN_EMAILS.includes(firebaseUser.email.toLowerCase()),
  );

  const isAuthenticatedAdmin = Boolean(isFirebaseAdmin || serverToken);

  const showToast = useCallback((type: 'success' | 'error' | 'info', message: string) => {
    setToast({ type, message });
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // 1. Load published CMS state on startup for public website
  useEffect(() => {
    let active = true;
    fetchPublishedCmsState()
      .then(({ state, updatedDates: dates }) => {
        if (!active) return;
        setPublishedCms(state);
        setDraftCms((prev) => (Object.keys(dirtyDocs).length > 0 ? prev : cloneCmsState(state)));
        setUpdatedDates(dates);
      })
      .finally(() => {
        if (active) setIsLoadingPublic(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 2. Listen to Firebase Auth state and seamlessly exchange ID token for server session
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (
        user &&
        user.emailVerified &&
        user.email &&
        OWNER_ADMIN_EMAILS.includes(user.email.toLowerCase())
      ) {
        try {
          const idToken = await user.getIdToken();
          const exchanged = await exchangeFirebaseTokenApi(idToken, true);
          setServerToken(exchanged.token);
          setServerSession(exchanged.session);
          const profile = await fetchAdminProfileRecord(user.uid);
          if (profile?.displayName) {
            setAdminDisplayName(profile.displayName);
          } else if (user.displayName) {
            setAdminDisplayName(user.displayName);
          }
        } catch (err) {
          console.warn('Could not exchange Firebase admin token:', err);
        }
      }
    });
    return () => unsub();
  }, []);

  // 3. Load Admin Firestore collections whenever Firebase Admin is signed in
  const refreshAdminData = useCallback(async () => {
    if (!isFirebaseAdmin) return;
    setIsLoadingAdminData(true);
    try {
      const [{ state: pubState, updatedDates: pubDates }, enqList, mediaList, revList, logList] =
        await Promise.all([
          fetchPublishedCmsState(),
          fetchEnquiries(),
          fetchMediaLibrary(),
          fetchRevisions(),
          fetchActivityLogs(),
        ]);

      const {
        draft,
        dirtyDocs: nextDirty,
        draftUpdatedDates,
      } = await fetchDraftCmsState(pubState);

      setPublishedCms(pubState);
      setDraftCms(draft);
      setDirtyDocs(nextDirty);
      setUpdatedDates({ ...pubDates, ...draftUpdatedDates });
      setEnquiries(enqList);
      setFirestoreMedia(mediaList);
      setRevisions(revList);
      setActivityLogs(logList);
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Could not sync CMS data from Firestore.',
      );
    } finally {
      setIsLoadingAdminData(false);
    }
  }, [isFirebaseAdmin, showToast]);

  useEffect(() => {
    if (isFirebaseAdmin) {
      void refreshAdminData();
    }
  }, [isFirebaseAdmin, refreshAdminData]);

  const activeCms = useMemo(
    () => (previewMode && isAuthenticatedAdmin ? draftCms : publishedCms),
    [previewMode, isAuthenticatedAdmin, draftCms, publishedCms],
  );

  // 4. Apply active Theme & Typography CSS Variables + Dynamic Google Fonts + Favicon
  useEffect(() => {
    const root = document.documentElement;
    const t = activeCms.theme;
    const typo = activeCms.typography;

    const setColorVar = (name: string, val: string, fallback: string) => {
      root.style.setProperty(name, isValidHexColor(val) ? val : fallback);
    };

    setColorVar('--cms-primary', t.primaryColor, DEFAULT_THEME.primaryColor);
    setColorVar('--cms-secondary', t.secondaryColor, DEFAULT_THEME.secondaryColor);
    setColorVar('--cms-bg', t.backgroundColor, DEFAULT_THEME.backgroundColor);
    setColorVar('--cms-section-bg', t.sectionBackground, DEFAULT_THEME.sectionBackground);
    setColorVar('--cms-card-bg', t.cardBackground, DEFAULT_THEME.cardBackground);
    setColorVar('--cms-heading-color', t.headingColor, DEFAULT_THEME.headingColor);
    setColorVar('--cms-paragraph-color', t.paragraphColor, DEFAULT_THEME.paragraphColor);
    setColorVar('--cms-link-color', t.linkColor, DEFAULT_THEME.linkColor);
    setColorVar('--cms-btn-bg', t.buttonBackground, DEFAULT_THEME.buttonBackground);
    setColorVar('--cms-btn-text', t.buttonText, DEFAULT_THEME.buttonText);
    setColorVar('--cms-btn-hover', t.buttonHoverColor, DEFAULT_THEME.buttonHoverColor);
    setColorVar('--cms-header-bg', t.headerBackground, DEFAULT_THEME.headerBackground);
    setColorVar('--cms-footer-bg', t.footerBackground, DEFAULT_THEME.footerBackground);
    setColorVar('--cms-border-color', t.borderColor, DEFAULT_THEME.borderColor);
    setColorVar('--cms-overlay-color', t.overlayColor, DEFAULT_THEME.overlayColor);

    root.style.setProperty('--cms-font-heading', `'${typo.headingFontFamily}', sans-serif`);
    root.style.setProperty('--cms-font-body', `'${typo.bodyFontFamily}', sans-serif`);
    root.style.setProperty('--cms-h1-size', `${typo.h1Size}px`);
    root.style.setProperty('--cms-h2-size', `${typo.h2Size}px`);
    root.style.setProperty('--cms-h3-size', `${typo.h3Size}px`);
    root.style.setProperty('--cms-p-size', `${typo.paragraphSize}px`);
    root.style.setProperty('--cms-btn-size', `${typo.buttonSize}px`);
    root.style.setProperty('--cms-font-weight', String(typo.fontWeight));
    root.style.setProperty('--cms-line-height', String(typo.lineHeight));
    root.style.setProperty('--cms-letter-spacing', typo.letterSpacing);

    const isCustomTheme = JSON.stringify(t) !== JSON.stringify(DEFAULT_THEME);
    const isCustomTypo = JSON.stringify(typo) !== JSON.stringify(DEFAULT_TYPOGRAPHY);
    root.dataset.cmsCustomTheme = isCustomTheme ? 'true' : 'false';
    root.dataset.cmsCustomTypography = isCustomTypo ? 'true' : 'false';

    // Load dynamic Google Font if non-default font selected
    const families = [typo.headingFontFamily, typo.bodyFontFamily]
      .filter((f) => f && f !== 'Montserrat' && f !== 'Poppins' && GOOGLE_FONT_MAP[f])
      .map((f) => `family=${GOOGLE_FONT_MAP[f]}`);

    if (families.length > 0) {
      const linkId = 'cms-dynamic-google-fonts';
      let linkEl = document.getElementById(linkId) as HTMLLinkElement | null;
      if (!linkEl) {
        linkEl = document.createElement('link');
        linkEl.id = linkId;
        linkEl.rel = 'stylesheet';
        document.head.appendChild(linkEl);
      }
      linkEl.href = `https://fonts.googleapis.com/css2?${families.join('&')}&display=swap`;
    }

    // Sync favicon
    if (activeCms.branding.favicon) {
      let iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
      if (!iconLink) {
        iconLink = document.createElement('link');
        iconLink.rel = 'icon';
        document.head.appendChild(iconLink);
      }
      iconLink.href = activeCms.branding.favicon;
    }
  }, [activeCms.theme, activeCms.typography, activeCms.branding.favicon]);

  // Combined media library (Firestore assets + built-in default assets)
  const mediaAssets = useMemo(() => {
    const map = new Map<string, CmsMediaAsset>();
    for (const item of DEFAULT_MEDIA_ASSETS) map.set(item.id, item);
    for (const item of firestoreMedia) map.set(item.id, item);
    return Array.from(map.values());
  }, [firestoreMedia]);

  // Auth Methods
  const signInWithGoogleAdmin = useCallback(async () => {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    const emailLower = user.email?.toLowerCase() || '';
    if (!user.emailVerified || !OWNER_ADMIN_EMAILS.includes(emailLower)) {
      await signOut(auth);
      throw new Error(
        `Access denied. Please sign in with an authorized administrator Google account (${CREDENTIAL_DELIVERY_EMAIL}).`,
      );
    }
    const idToken = await user.getIdToken();
    const exchanged = await exchangeFirebaseTokenApi(idToken, true);
    setServerToken(exchanged.token);
    setServerSession(exchanged.session);
    showToast('success', "Signed in to Gold's Gym Dhanbad CMS with Cloud Sync.");
  }, [showToast]);

  const requestEmailPassword = useCallback(
    async (userId: string) => {
      const res = await requestEmailPasswordApi(userId);
      showToast('success', `Auto-generated password sent to ${res.recipientEmail}.`);
      return res;
    },
    [showToast],
  );

  const verifyEmailPassword = useCallback(
    async (challengeId: string, userId: string, password: string, rememberMe: boolean) => {
      const result = await verifyEmailPasswordApi(challengeId, userId, password, rememberMe);
      setServerToken(result.token);
      setServerSession(result.session);
      setAdminDisplayName(result.session.displayName);
      showToast('success', 'Verified! Admin Panel unlocked.');
    },
    [showToast],
  );

  const updateAdminDisplayName = useCallback(
    async (name: string) => {
      setAdminDisplayName(name);
      if (isFirebaseAdmin && firebaseUser) {
        await saveAdminProfileRecord(name, firebaseUser.email || CREDENTIAL_DELIVERY_EMAIL);
      }
      showToast('success', 'Admin profile updated.');
    },
    [isFirebaseAdmin, firebaseUser, showToast],
  );

  const logoutAdmin = useCallback(async () => {
    if (serverToken) {
      await logoutAdminApi(serverToken);
    }
    if (auth.currentUser) {
      await signOut(auth).catch(() => undefined);
    }
    setServerToken(null);
    setServerSession(null);
    setPreviewMode(false);
    showToast('info', 'Signed out securely.');
  }, [serverToken, showToast]);

  // CMS Mutations
  const updateDraftState = useCallback(
    (docId: CmsDocId, updater: (prev: CmsState) => CmsState) => {
      setDraftCms((prev) => updater(cloneCmsState(prev)));
      setDirtyDocs((prev) => ({ ...prev, [docId]: true }));
    },
    [],
  );

  const saveDraftDoc = useCallback(
    async (docId: CmsDocId, label?: string, explicitState?: CmsState) => {
      const targetState = explicitState ?? draftCms;
      setDraftCms(targetState);
      setDirtyDocs((prev) => ({ ...prev, [docId]: true }));
      const nowIso = new Date().toISOString();
      setUpdatedDates((prev) => ({ ...prev, [docId]: nowIso }));

      if (isFirebaseAdmin) {
        const { docType, payload } = extractPayloadForDoc(targetState, docId);
        await saveCmsDraft(docId, docType, payload, label);
        const logs = await fetchActivityLogs().catch(() => activityLogs);
        setActivityLogs(logs);
        showToast('success', label || 'Draft saved to cloud.');
      } else {
        showToast(
          'info',
          'Draft saved in current admin session. Connect Google Cloud Sync in the top bar to persist to Firestore.',
        );
      }
    },
    [draftCms, isFirebaseAdmin, activityLogs, showToast],
  );

  const publishDoc = useCallback(
    async (docId: CmsDocId, revisionLabel?: string, explicitState?: CmsState) => {
      const targetState = explicitState ?? draftCms;
      const { docType, payload } = extractPayloadForDoc(targetState, docId);

      if (isFirebaseAdmin) {
        await publishCmsDoc(docId, docType, payload, revisionLabel);
      }

      setPublishedCms((prev) => {
        const next = cloneCmsState(prev);
        if (docId === 'site') {
          next.site = cloneCmsState(targetState).site;
          next.branding = cloneCmsState(targetState).branding;
        } else if (docId === 'theme') {
          next.theme = { ...targetState.theme };
        } else if (docId === 'typography') {
          next.typography = { ...targetState.typography };
        } else if (docId === 'header') {
          next.header = cloneCmsState(targetState).header;
        } else if (docId === 'footer') {
          next.footer = cloneCmsState(targetState).footer;
        } else if (docId === 'contact') {
          next.contact = cloneCmsState(targetState).contact;
        } else if (docId === 'seo') {
          next.seo = cloneCmsState(targetState).seo;
        } else if (docId === 'services') {
          next.services = cloneCmsState(targetState).services;
        } else if (docId === 'memberships') {
          next.memberships = cloneCmsState(targetState).memberships;
        } else if (docId === 'gallery') {
          next.gallery = cloneCmsState(targetState).gallery;
        } else if (docId.startsWith('page_')) {
          const slug = docId.replace('page_', '') as keyof CmsState['pages'];
          next.pages[slug] = cloneCmsState(targetState).pages[slug];
          next.pages[slug].status = 'published';
        }
        return next;
      });

      setDirtyDocs((prev) => {
        const next = { ...prev };
        delete next[docId];
        return next;
      });

      const nowIso = new Date().toISOString();
      setUpdatedDates((prev) => ({ ...prev, [docId]: nowIso }));

      if (isFirebaseAdmin) {
        const [revs, logs] = await Promise.all([
          fetchRevisions().catch(() => revisions),
          fetchActivityLogs().catch(() => activityLogs),
        ]);
        setRevisions(revs);
        setActivityLogs(logs);
        showToast('success', revisionLabel || 'Changes published live to website.');
      } else {
        showToast(
          'info',
          'Published in live preview session. Connect Google Cloud Sync in the top bar to persist globally in Firestore.',
        );
      }
    },
    [draftCms, isFirebaseAdmin, revisions, activityLogs, showToast],
  );

  const publishAllDirtyDocs = useCallback(async () => {
    const dirtyIds = Object.keys(dirtyDocs).filter((k) => dirtyDocs[k]) as CmsDocId[];
    if (dirtyIds.length === 0) {
      showToast('info', 'Everything is already published and up to date.');
      return;
    }
    for (const id of dirtyIds) {
      await publishDoc(id, `Published ${id} via Publish All`);
    }
    showToast('success', `Published ${dirtyIds.length} updated module(s) live.`);
  }, [dirtyDocs, publishDoc, showToast]);

  const discardDraftDoc = useCallback(
    async (docId: CmsDocId) => {
      if (isFirebaseAdmin) {
        await discardCmsDraft(docId);
      }
      setDraftCms((prev) => {
        const next = cloneCmsState(prev);
        const pub = cloneCmsState(publishedCms);
        if (docId === 'site') {
          next.site = pub.site;
          next.branding = pub.branding;
        } else if (docId === 'theme') next.theme = pub.theme;
        else if (docId === 'typography') next.typography = pub.typography;
        else if (docId === 'header') next.header = pub.header;
        else if (docId === 'footer') next.footer = pub.footer;
        else if (docId === 'contact') next.contact = pub.contact;
        else if (docId === 'seo') next.seo = pub.seo;
        else if (docId === 'services') next.services = pub.services;
        else if (docId === 'memberships') next.memberships = pub.memberships;
        else if (docId === 'gallery') next.gallery = pub.gallery;
        else if (docId.startsWith('page_')) {
          const slug = docId.replace('page_', '') as keyof CmsState['pages'];
          next.pages[slug] = pub.pages[slug];
        }
        return next;
      });
      setDirtyDocs((prev) => {
        const next = { ...prev };
        delete next[docId];
        return next;
      });
      showToast('info', 'Draft changes discarded.');
    },
    [isFirebaseAdmin, publishedCms, showToast],
  );

  const restoreRevision = useCallback(
    async (revision: CmsRevision) => {
      const docId = revision.targetDocId as CmsDocId;
      if (!ALL_CMS_DOC_IDS.includes(docId)) {
        throw new Error('Unknown revision document target.');
      }
      const docType = extractPayloadForDoc(draftCms, docId).docType;
      if (isFirebaseAdmin) {
        await publishCmsDoc(
          docId,
          docType,
          revision.snapshot,
          `Restored revision: ${revision.label}`,
        );
        await refreshAdminData();
      }
      showToast('success', `Restored "${revision.label}" successfully.`);
    },
    [draftCms, isFirebaseAdmin, refreshAdminData, showToast],
  );

  const restoreFullBackup = useCallback(
    async (backupState: CmsState) => {
      setDraftCms(cloneCmsState(backupState));
      setPublishedCms(cloneCmsState(backupState));
      if (isFirebaseAdmin) {
        for (const docId of ALL_CMS_DOC_IDS) {
          const { docType, payload } = extractPayloadForDoc(backupState, docId);
          await publishCmsDoc(docId, docType, payload, 'Restored from JSON backup');
        }
        await refreshAdminData();
      }
      showToast('success', 'Full CMS backup restored and published.');
    },
    [isFirebaseAdmin, refreshAdminData, showToast],
  );

  // Media Actions
  const uploadMedia = useCallback(
    async (
      file: File,
      meta: { title: string; altText: string; description: string; category: string },
    ): Promise<CmsMediaAsset> => {
      if (!serverToken) {
        throw new Error('Active administrator session required to upload files.');
      }
      const uploaded = await uploadCmsMediaFile(file, serverToken);
      const asset: CmsMediaAsset = {
        id: `media_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        kind: uploaded.kind,
        title: meta.title.trim() || file.name,
        altText: meta.altText.trim() || meta.title.trim() || file.name,
        description: meta.description.trim(),
        category: meta.category || 'General',
        url: uploaded.url,
        mimeType: uploaded.mimeType,
        fileSize: uploaded.fileSize,
        focalPosition: 'center',
        assignedTargets: [],
        uploadedBy: firebaseUser?.email || serverSession?.userId || 'Admin',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      if (isFirebaseAdmin) {
        await saveMediaAssetRecord(asset);
      }
      setFirestoreMedia((prev) => [asset, ...prev]);
      showToast('success', `Uploaded "${asset.title}" to Media Library.`);
      return asset;
    },
    [serverToken, firebaseUser, serverSession, isFirebaseAdmin, showToast],
  );

  const saveMediaAsset = useCallback(
    async (asset: CmsMediaAsset) => {
      if (isFirebaseAdmin) {
        await saveMediaAssetRecord(asset);
      }
      setFirestoreMedia((prev) => {
        const idx = prev.findIndex((i) => i.id === asset.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = asset;
          return next;
        }
        return [asset, ...prev];
      });
      showToast('success', `Saved "${asset.title}".`);
    },
    [isFirebaseAdmin, showToast],
  );

  const deleteMediaAsset = useCallback(
    async (asset: CmsMediaAsset) => {
      if (serverToken && asset.url.startsWith('/uploads/cms/')) {
        await deleteUploadedCmsMediaFile(asset.url, serverToken);
      }
      if (isFirebaseAdmin && !asset.id.startsWith('builtin-')) {
        await deleteMediaAssetRecord(asset.id, asset.title);
      }
      setFirestoreMedia((prev) => prev.filter((i) => i.id !== asset.id));
      showToast('info', `Removed "${asset.title}" from Media Library.`);
    },
    [serverToken, isFirebaseAdmin, showToast],
  );

  // Enquiry Actions
  const updateEnquiry = useCallback(
    async (enquiry: CmsEnquiry, status: EnquiryStatus, internalNotes: string) => {
      if (isFirebaseAdmin) {
        await updateEnquiryRecord(enquiry, status, internalNotes);
      }
      setEnquiries((prev) =>
        prev.map((item) =>
          item.id === enquiry.id
            ? { ...item, status, internalNotes, updatedAt: new Date().toISOString() }
            : item,
        ),
      );
      showToast('success', `Updated enquiry status to ${status}.`);
    },
    [isFirebaseAdmin, showToast],
  );

  const deleteEnquiry = useCallback(
    async (enquiry: CmsEnquiry) => {
      if (isFirebaseAdmin) {
        await deleteEnquiryRecord(enquiry.id, enquiry.fullName);
      }
      setEnquiries((prev) => prev.filter((item) => item.id !== enquiry.id));
      showToast('info', `Deleted enquiry from ${enquiry.fullName}.`);
    },
    [isFirebaseAdmin, showToast],
  );

  const dirtyDocCount = useMemo(
    () => Object.values(dirtyDocs).filter(Boolean).length,
    [dirtyDocs],
  );

  const value = useMemo<CmsContextValue>(
    () => ({
      publishedCms,
      draftCms,
      activeCms,
      isLoadingPublic,
      isLoadingAdminData,
      previewMode,
      setPreviewMode,
      dirtyDocs,
      dirtyDocCount,
      updatedDates,
      authReady,
      firebaseUser,
      isFirebaseAdmin,
      serverToken,
      serverSession,
      isAuthenticatedAdmin,
      adminDisplayName,
      enquiries,
      mediaAssets,
      revisions,
      activityLogs,
      toast,
      showToast,
      clearToast,
      signInWithGoogleAdmin,
      requestEmailPassword,
      verifyEmailPassword,
      updateAdminDisplayName,
      logoutAdmin,
      updateDraftState,
      saveDraftDoc,
      publishDoc,
      publishAllDirtyDocs,
      discardDraftDoc,
      restoreRevision,
      restoreFullBackup,
      refreshAdminData,
      uploadMedia,
      saveMediaAsset,
      deleteMediaAsset,
      updateEnquiry,
      deleteEnquiry,
    }),
    [
      publishedCms,
      draftCms,
      activeCms,
      isLoadingPublic,
      isLoadingAdminData,
      previewMode,
      dirtyDocs,
      dirtyDocCount,
      updatedDates,
      authReady,
      firebaseUser,
      isFirebaseAdmin,
      serverToken,
      serverSession,
      isAuthenticatedAdmin,
      adminDisplayName,
      enquiries,
      mediaAssets,
      revisions,
      activityLogs,
      toast,
      showToast,
      clearToast,
      signInWithGoogleAdmin,
      requestEmailPassword,
      verifyEmailPassword,
      updateAdminDisplayName,
      logoutAdmin,
      updateDraftState,
      saveDraftDoc,
      publishDoc,
      publishAllDirtyDocs,
      discardDraftDoc,
      restoreRevision,
      restoreFullBackup,
      refreshAdminData,
      uploadMedia,
      saveMediaAsset,
      deleteMediaAsset,
      updateEnquiry,
      deleteEnquiry,
    ],
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCms must be used within a CmsProvider');
  }
  return ctx;
}
