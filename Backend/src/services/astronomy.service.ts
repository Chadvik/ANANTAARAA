import admin from 'firebase-admin';
import { config } from '../config';
import { CustomError } from '../middlewares/errorHandler';

export interface AstronomyRequestParams {
  lat: number;
  lon: number;
  date?: string; // ISO date (YYYY-MM-DD), defaults to today
}

export interface AstronomyData {
  id: string;
  date: string;
  location: {
    lat: number;
    lon: number;
  };
  source: {
    astronomyApi: boolean;
    nasaApod: boolean;
  };
  astronomyApiData?: unknown;
  nasaApodData?: unknown;
   visibleBodies?: {
     id: string;
     name: string;
     visible: boolean;
     altitudeDeg: number;
     azimuthDeg: number;
     magnitude?: number | null;
   }[];
   visibilitySummary?: string[];
  createdAt: FirebaseFirestore.Timestamp;
  updatedAt: FirebaseFirestore.Timestamp;
}

const ASTRONOMY_COLLECTION = 'astronomyEvents';

export class AstronomyService {
  private get db(): FirebaseFirestore.Firestore {
    if (!config.firebase.projectId) {
      throw new CustomError('Firebase is not configured for Firestore', 500);
    }

    // Reuse the default app initialized in firebase.service.ts
    try {
      return admin.firestore();
    } catch (error: any) {
      throw new CustomError('Firestore is not available. Ensure Firebase Admin is initialized.', 500);
    }
  }

  private get astronomyBaseUrl(): string {
    return config.astronomyApi.baseUrl;
  }

  private get nasaBaseUrl(): string {
    return config.nasa.baseUrl;
  }

  private get hasAstronomyApiCreds(): boolean {
    return !!(config.astronomyApi.appId && config.astronomyApi.appSecret);
  }

  private get hasNasaKey(): boolean {
    return !!config.nasa.apiKey;
  }

  private getDateKey(date?: string): string {
    if (date) return date;
    const now = new Date();
    return now.toISOString().slice(0, 10);
  }

  /**
   * Convert azimuth degrees (0-360) to a compass direction (N, NE, E, ...).
   */
  private azimuthToDirection(deg: number): string {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(((deg % 360) / 45)) % 8;
    return directions[index];
  }

  /**
   * Derive simple visibility information (which bodies are above the horizon)
   * from the AstronomyAPI response.
   */
  private computeVisibilityInfo(astronomyApiData: any | null): {
    visibleBodies: AstronomyData['visibleBodies'];
    visibilitySummary: string[];
  } {
    const visibleBodies: NonNullable<AstronomyData['visibleBodies']> = [];
    const visibilitySummary: string[] = [];

    if (!astronomyApiData) {
      return { visibleBodies, visibilitySummary };
    }

    try {
      const rows = astronomyApiData?.data?.table?.rows ?? [];

      const interestingIds = new Set([
        'sun',
        'moon',
        'mercury',
        'venus',
        'mars',
        'jupiter',
        'saturn',
        'uranus',
        'neptune'
      ]);

      for (const row of rows) {
        const id: string | undefined = row?.entry?.id;
        const name: string | undefined = row?.entry?.name;
        const cell = Array.isArray(row?.cells) ? row.cells[0] : undefined;
        const horizontal = cell?.position?.horizontal;

        if (!id || !name || !cell || !horizontal) continue;
        if (!interestingIds.has(id)) continue;

        const altDeg = Number(horizontal.altitude?.degrees);
        const azDeg = Number(horizontal.azimuth?.degrees);
        if (Number.isNaN(altDeg) || Number.isNaN(azDeg)) continue;

        const magRaw = cell?.extraInfo?.magnitude;
        const magnitude =
          typeof magRaw === 'number'
            ? magRaw
            : magRaw != null
            ? Number(magRaw)
            : null;

        const visible = altDeg > 0; // simple: above horizon

        visibleBodies.push({
          id,
          name,
          visible,
          altitudeDeg: altDeg,
          azimuthDeg: azDeg,
          magnitude
        });

        if (visible) {
          const dir = this.azimuthToDirection(azDeg);

          let heightWord = 'low';
          if (altDeg >= 60) {
            heightWord = 'high';
          } else if (altDeg >= 30) {
            heightWord = 'mid‑height';
          }

          const brightnessHint =
            magnitude != null && magnitude <= 6
              ? 'easy to see with the naked eye'
              : 'best seen with binoculars or a small telescope';

          visibilitySummary.push(
            `Today, ${name} is ${heightWord} in the ${dir} sky and is ${brightnessHint}.`
          );
        }
      }
    } catch (e) {
      // If something goes wrong, just return empty visibility info
      return { visibleBodies: [], visibilitySummary: [] };
    }

    return { visibleBodies, visibilitySummary };
  }

  /**
   * Fetches positions/visibility info from AstronomyAPI for given location/date.
   * NOTE: Shape is kept as unknown and stored raw so frontend can adapt without backend changes.
   */
  async fetchFromAstronomyApi(params: AstronomyRequestParams): Promise<unknown | null> {
    if (!this.hasAstronomyApiCreds) {
      if (config.nodeEnv === 'development') {
        console.warn('AstronomyAPI credentials are not configured; skipping AstronomyAPI call.');
      }
      return null;
    }

    const date = this.getDateKey(params.date);
    const now = new Date();
    const time = now.toTimeString().slice(0, 8); // HH:MM:SS

    const url = new URL(`${this.astronomyBaseUrl}/bodies/positions`);
    url.searchParams.set('longitude', params.lon.toString());
    url.searchParams.set('latitude', params.lat.toString());
    url.searchParams.set('from_date', date);
    url.searchParams.set('to_date', date);
    url.searchParams.set('time', time);
    url.searchParams.set('elevation', '0');

    const authHeader = Buffer.from(
      `${config.astronomyApi.appId}:${config.astronomyApi.appSecret}`
    ).toString('base64');

    const response = await fetch(url.toString(), {
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const text = await response.text();
      console.error('AstronomyAPI error:', response.status, text);
      throw new CustomError('Failed to fetch data from AstronomyAPI', 502);
    }

    return response.json();
  }

  /**
   * Fetch Astronomy Picture of the Day (APOD) from NASA for a given date.
   */
  async fetchNasaApod(date?: string): Promise<unknown | null> {
    if (!this.hasNasaKey) {
      if (config.nodeEnv === 'development') {
        console.warn('NASA API key is not configured; skipping NASA APOD call.');
      }
      return null;
    }

    const dateKey = this.getDateKey(date);
    const url = new URL(`${this.nasaBaseUrl}/planetary/apod`);
    url.searchParams.set('api_key', config.nasa.apiKey as string);
    url.searchParams.set('date', dateKey);

    const response = await fetch(url.toString());

    if (!response.ok) {
      const text = await response.text();
      console.error('NASA APOD error:', response.status, text);
      throw new CustomError('Failed to fetch data from NASA APOD', 502);
    }

    return response.json();
  }

  /**
   * Fetch astronomy data from external APIs, store/merge into Firestore, and return the stored document.
   */
  async fetchAndStore(params: AstronomyRequestParams): Promise<AstronomyData> {
    const dateKey = this.getDateKey(params.date);

    const [astronomyApiData, nasaApodData] = await Promise.all([
      this.fetchFromAstronomyApi(params),
      this.fetchNasaApod(dateKey)
    ]);

    const visibility = this.computeVisibilityInfo(
      astronomyApiData != null ? (astronomyApiData as any) : null
    );

    const docId = `${dateKey}_${params.lat}_${params.lon}`;
    const docRef = this.db.collection(ASTRONOMY_COLLECTION).doc(docId);

    const now = admin.firestore.FieldValue.serverTimestamp() as FirebaseFirestore.Timestamp;

    const payload: Partial<AstronomyData> = {
      id: docId,
      date: dateKey,
      location: {
        lat: params.lat,
        lon: params.lon
      },
      source: {
        astronomyApi: !!astronomyApiData,
        nasaApod: !!nasaApodData
      },
      updatedAt: now
    };

    if (astronomyApiData) {
      (payload as any).astronomyApiData = astronomyApiData;
    }
    if (nasaApodData) {
      (payload as any).nasaApodData = nasaApodData;
    }
    if (visibility.visibleBodies && visibility.visibleBodies.length > 0) {
      (payload as any).visibleBodies = visibility.visibleBodies;
    }
    if (visibility.visibilitySummary && visibility.visibilitySummary.length > 0) {
      (payload as any).visibilitySummary = visibility.visibilitySummary;
    }

    // Merge so we don't lose previous data if one source fails
    await docRef.set(
      {
        ...payload,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      },
      { merge: true }
    );

    const snapshot = await docRef.get();
    if (!snapshot.exists) {
      throw new CustomError('Failed to read stored astronomy data', 500);
    }

    return snapshot.data() as AstronomyData;
  }

  /**
   * Retrieve astronomy data from Firestore without calling external APIs.
   */
  async getStored(params: AstronomyRequestParams): Promise<AstronomyData | null> {
    const dateKey = this.getDateKey(params.date);
    const docId = `${dateKey}_${params.lat}_${params.lon}`;
    const docRef = this.db.collection(ASTRONOMY_COLLECTION).doc(docId);
    const snapshot = await docRef.get();

    if (!snapshot.exists) return null;
    return snapshot.data() as AstronomyData;
  }
}

export const astronomyService = new AstronomyService();


