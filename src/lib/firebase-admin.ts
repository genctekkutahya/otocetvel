import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const FIREBASE_PROJECT_ID = process.env['FIREBASE_PROJECT_ID'] || 'august-element-lg33w';

const adminApp = getApps().length
  ? getApp()
  : initializeApp({
      projectId: FIREBASE_PROJECT_ID,
    });

export const adminAuth = getAuth(adminApp);
