import admin from 'firebase-admin';
import { config } from '../config';
import { CustomError } from '../middlewares/errorHandler';

/**
 * User Location Service
 * Manages user locations in Firebase Firestore
 */

export interface UserLocation {
  userId: string;
  latitude: number;
  longitude: number;
  updatedAt: FirebaseFirestore.Timestamp;
  createdAt: FirebaseFirestore.Timestamp;
}

const USER_LOCATIONS_COLLECTION = 'userLocations';

export class UserLocationService {
  private get db(): FirebaseFirestore.Firestore {
    if (!config.firebase.projectId) {
      throw new CustomError('Firebase is not configured for Firestore', 500);
    }

    try {
      return admin.firestore();
    } catch (error: any) {
      throw new CustomError('Firestore is not available. Ensure Firebase Admin is initialized.', 500);
    }
  }

  /**
   * Save or update user location in Firestore
   * @param userId - User ID from MongoDB
   * @param latitude - User's latitude
   * @param longitude - User's longitude
   */
  async saveUserLocation(userId: string, latitude: number, longitude: number): Promise<void> {
    if (!userId || typeof latitude !== 'number' || typeof longitude !== 'number') {
      throw new CustomError('Invalid user location data', 400);
    }

    const docRef = this.db.collection(USER_LOCATIONS_COLLECTION).doc(userId);
    const now = admin.firestore.FieldValue.serverTimestamp() as FirebaseFirestore.Timestamp;

    await docRef.set(
      {
        userId,
        latitude,
        longitude,
        updatedAt: now,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      },
      { merge: true }
    );
  }

  /**
   * Get user location from Firestore
   * @param userId - User ID from MongoDB
   * @returns User location or null if not found
   */
  async getUserLocation(userId: string): Promise<UserLocation | null> {
    const docRef = this.db.collection(USER_LOCATIONS_COLLECTION).doc(userId);
    const snapshot = await docRef.get();

    if (!snapshot.exists) {
      return null;
    }

    return snapshot.data() as UserLocation;
  }

  /**
   * Get all user locations from Firestore
   * @returns Array of user locations
   */
  async getAllUserLocations(): Promise<UserLocation[]> {
    const snapshot = await this.db.collection(USER_LOCATIONS_COLLECTION).get();
    return snapshot.docs.map(doc => doc.data() as UserLocation);
  }

  /**
   * Delete user location from Firestore
   * @param userId - User ID from MongoDB
   */
  async deleteUserLocation(userId: string): Promise<void> {
    const docRef = this.db.collection(USER_LOCATIONS_COLLECTION).doc(userId);
    await docRef.delete();
  }
}

export const userLocationService = new UserLocationService();


