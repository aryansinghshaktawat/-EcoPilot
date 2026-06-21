import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { initializeApp, getApps, applicationDefault } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

@Injectable()
export class FirebaseService implements OnModuleInit {
  private readonly logger = new Logger(FirebaseService.name);
  private db: Firestore;

  onModuleInit() {
    try {
      if (getApps().length === 0) {
        initializeApp({
          credential: applicationDefault(),
        });
        this.logger.log('Firebase initialized using Application Default Credentials.');
      }
    } catch (error) {
      this.logger.warn('Failed to initialize Firebase using Application Default Credentials. Falling back to mock configuration.');
      if (getApps().length === 0) {
        initializeApp({
          projectId: process.env.FIREBASE_PROJECT_ID || 'eco-pilot-mock',
        });
      }
    }
    this.db = getFirestore();
  }

  getFirestore(): Firestore {
    return this.db;
  }
}
