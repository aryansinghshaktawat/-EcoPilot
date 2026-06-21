import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { initializeApp, getApps, applicationDefault } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

/**
 * Service adapting Firebase Admin SDK services.
 * Handles Firestore lifecycle initialization.
 */
@Injectable()
export class FirebaseService implements OnModuleInit {
  private readonly logger: Logger = new Logger(FirebaseService.name);
  private db: Firestore;

  /**
   * NestJS lifecycle hook called when the module has been initialized.
   * Resolves Firebase Admin configuration and connects to Firestore.
   *
   * @returns {void}
   */
  onModuleInit(): void {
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

  /**
   * Returns the initialized Firestore instance.
   *
   * @returns {Firestore} The Firestore db adapter instance.
   */
  getFirestore(): Firestore {
    return this.db;
  }
}
