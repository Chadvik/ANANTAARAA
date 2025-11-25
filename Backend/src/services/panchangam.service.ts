import { CustomError } from '../middlewares/errorHandler';
import { getPanchangam, Observer, tithiNames, nakshatraNames, yogaNames } from '@ishubhamx/panchangam-js';
import { DateTime } from 'luxon';

/**
 * Panchangam Service
 * Provides Hindu calendar calculations using the Panchangam JS library
 */

export class PanchangamService {
  /**
   * Format time to HH:mm format in given timezone
   */
  private formatTime(date: Date | null, timeZone: string = 'Asia/Kolkata'): string | null {
    if (!date) return null;
    return DateTime.fromJSDate(date).setZone(timeZone).toFormat('HH:mm');
  }

  /**
   * Get daily Panchangam for a specific date and location
   */
  async getDaily(
    latitude: number,
    longitude: number,
    date?: Date,
    elevation: number = 0,
    timeZone: string = 'Asia/Kolkata'
  ): Promise<any> {
    if (!latitude || !longitude) {
      throw new CustomError('Latitude and longitude are required', 400);
    }

    // Validate latitude and longitude ranges
    if (latitude < -90 || latitude > 90) {
      throw new CustomError('Latitude must be between -90 and 90', 400);
    }
    if (longitude < -180 || longitude > 180) {
      throw new CustomError('Longitude must be between -180 and 180', 400);
    }

    // Use provided date or current date
    const targetDate = date || new Date();

    // Create observer for the location
    const observer = new Observer(latitude, longitude, elevation);

    // Get panchangam data
    const panchangam: any = getPanchangam(targetDate, observer);

    // Get next day's sunrise for transition calculations
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);
    const nextDayPanchangam: any = getPanchangam(nextDay, observer);
    const nextDaySunrise = nextDayPanchangam?.sunrise;
    const dayWindowEnd = nextDaySunrise || new Date(targetDate.getTime() + 24 * 60 * 60 * 1000);

    // Build tithi transitions with formatted times
    const tithiList: any[] = [];
    if (panchangam.tithiStartTime) {
      tithiList.push({
        name: tithiNames[panchangam.tithi],
        starts: this.formatTime(panchangam.tithiStartTime, timeZone),
        startsISO: panchangam.tithiStartTime.toISOString()
      });
    }
    if (panchangam.tithiEndTime && panchangam.tithiEndTime < dayWindowEnd) {
      const nextTithiIndex = (panchangam.tithi + 1) % 30;
      tithiList.push({
        name: tithiNames[nextTithiIndex],
        starts: this.formatTime(panchangam.tithiEndTime, timeZone),
        startsISO: panchangam.tithiEndTime.toISOString()
      });
    }

    // Build nakshatra transitions with formatted times
    const nakshatraList: any[] = [];
    if (panchangam.nakshatraStartTime) {
      nakshatraList.push({
        name: nakshatraNames[panchangam.nakshatra],
        starts: this.formatTime(panchangam.nakshatraStartTime, timeZone),
        startsISO: panchangam.nakshatraStartTime.toISOString()
      });
    }
    if (panchangam.nakshatraEndTime && panchangam.nakshatraEndTime < dayWindowEnd) {
      const nextNakshatraIndex = (panchangam.nakshatra + 1) % 27;
      nakshatraList.push({
        name: nakshatraNames[nextNakshatraIndex],
        starts: this.formatTime(panchangam.nakshatraEndTime, timeZone),
        startsISO: panchangam.nakshatraEndTime.toISOString()
      });
    }

    // Build yoga transitions with formatted times
    const yogaList: any[] = [];
    if (panchangam.yogaEndTime) {
      yogaList.push({
        name: yogaNames[panchangam.yoga],
        until: this.formatTime(panchangam.yogaEndTime, timeZone),
        untilISO: panchangam.yogaEndTime.toISOString()
      });
      if (panchangam.yogaEndTime < dayWindowEnd) {
        const nextYogaIndex = (panchangam.yoga + 1) % 27;
        yogaList.push({
          name: yogaNames[nextYogaIndex],
          starts: this.formatTime(panchangam.yogaEndTime, timeZone),
          startsISO: panchangam.yogaEndTime.toISOString()
        });
      }
    }

    // Format the response
    return {
      date: targetDate.toISOString().split('T')[0],
      location: {
        latitude,
        longitude,
        elevation,
        timeZone
      },
      // Core Panchangam Elements with detailed transitions
      tithi: {
        current: {
          index: panchangam.tithi,
          name: tithiNames[panchangam.tithi] || `Tithi ${panchangam.tithi}`,
          starts: this.formatTime(panchangam.tithiStartTime, timeZone),
          startsISO: panchangam.tithiStartTime?.toISOString() || null,
          ends: this.formatTime(panchangam.tithiEndTime, timeZone),
          endsISO: panchangam.tithiEndTime?.toISOString() || null
        },
        transitions: tithiList,
        isEkadashi: panchangam.tithi === 11 || panchangam.tithi === 26
      },
      nakshatra: {
        current: {
          index: panchangam.nakshatra,
          name: nakshatraNames[panchangam.nakshatra] || `Nakshatra ${panchangam.nakshatra}`,
          starts: this.formatTime(panchangam.nakshatraStartTime, timeZone),
          startsISO: panchangam.nakshatraStartTime?.toISOString() || null,
          ends: this.formatTime(panchangam.nakshatraEndTime, timeZone),
          endsISO: panchangam.nakshatraEndTime?.toISOString() || null
        },
        transitions: nakshatraList
      },
      yoga: {
        current: {
          index: panchangam.yoga,
          name: yogaNames[panchangam.yoga] || `Yoga ${panchangam.yoga}`,
          until: this.formatTime(panchangam.yogaEndTime, timeZone),
          untilISO: panchangam.yogaEndTime?.toISOString() || null
        },
        transitions: yogaList
      },
      karana: {
        current: panchangam.karana,
        transitions: panchangam.karanaTransitions?.map((t: any) => ({
          name: t.name || t.karana,
          ends: this.formatTime(t.endTime || t.time, timeZone),
          endsISO: (t.endTime || t.time)?.toISOString() || null
        })) || []
      },
      vara: {
        index: panchangam.vara,
        name: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][panchangam.vara]
      },
      // Astronomical Times - formatted
      sun: {
        sunrise: this.formatTime(panchangam.sunrise, timeZone),
        sunriseISO: panchangam.sunrise?.toISOString() || null,
        sunset: this.formatTime(panchangam.sunset, timeZone),
        sunsetISO: panchangam.sunset?.toISOString() || null,
        range: panchangam.sunrise && panchangam.sunset 
          ? `${this.formatTime(panchangam.sunrise, timeZone)} - ${this.formatTime(panchangam.sunset, timeZone)}`
          : null
      },
      moon: {
        moonrise: this.formatTime(panchangam.moonrise, timeZone),
        moonriseISO: panchangam.moonrise?.toISOString() || null,
        moonset: this.formatTime(panchangam.moonset, timeZone),
        moonsetISO: panchangam.moonset?.toISOString() || null,
        range: panchangam.moonrise && panchangam.moonset
          ? `${this.formatTime(panchangam.moonrise, timeZone)} - ${this.formatTime(panchangam.moonset, timeZone)}`
          : null
      },
      // Legacy fields for backward compatibility
      sunrise: panchangam.sunrise?.toISOString() || null,
      sunset: panchangam.sunset?.toISOString() || null,
      moonrise: panchangam.moonrise?.toISOString() || null,
      moonset: panchangam.moonset?.toISOString() || null,
      // Auspicious Times (Muhurta) - formatted
      abhijitMuhurta: panchangam.abhijitMuhurta ? {
        start: this.formatTime(panchangam.abhijitMuhurta.start, timeZone),
        startISO: panchangam.abhijitMuhurta.start.toISOString(),
        end: this.formatTime(panchangam.abhijitMuhurta.end, timeZone),
        endISO: panchangam.abhijitMuhurta.end.toISOString(),
        range: `${this.formatTime(panchangam.abhijitMuhurta.start, timeZone)} - ${this.formatTime(panchangam.abhijitMuhurta.end, timeZone)}`
      } : null,
      brahmaMuhurta: panchangam.brahmaMuhurta ? {
        start: this.formatTime(panchangam.brahmaMuhurta.start, timeZone),
        startISO: panchangam.brahmaMuhurta.start.toISOString(),
        end: this.formatTime(panchangam.brahmaMuhurta.end, timeZone),
        endISO: panchangam.brahmaMuhurta.end.toISOString(),
        range: `${this.formatTime(panchangam.brahmaMuhurta.start, timeZone)} - ${this.formatTime(panchangam.brahmaMuhurta.end, timeZone)}`
      } : null,
      govardhanMuhurta: panchangam.govardhanMuhurta ? {
        start: this.formatTime(panchangam.govardhanMuhurta.start, timeZone),
        startISO: panchangam.govardhanMuhurta.start.toISOString(),
        end: this.formatTime(panchangam.govardhanMuhurta.end, timeZone),
        endISO: panchangam.govardhanMuhurta.end.toISOString(),
        range: `${this.formatTime(panchangam.govardhanMuhurta.start, timeZone)} - ${this.formatTime(panchangam.govardhanMuhurta.end, timeZone)}`
      } : null,
      // Inauspicious Times - formatted
      rahuKalam: panchangam.rahuKalamStart && panchangam.rahuKalamEnd ? {
        start: this.formatTime(panchangam.rahuKalamStart, timeZone),
        startISO: panchangam.rahuKalamStart.toISOString(),
        end: this.formatTime(panchangam.rahuKalamEnd, timeZone),
        endISO: panchangam.rahuKalamEnd.toISOString(),
        range: `${this.formatTime(panchangam.rahuKalamStart, timeZone)} - ${this.formatTime(panchangam.rahuKalamEnd, timeZone)}`
      } : null,
      yamagandaKalam: panchangam.yamagandaKalam ? {
        start: this.formatTime(panchangam.yamagandaKalam.start, timeZone),
        startISO: panchangam.yamagandaKalam.start.toISOString(),
        end: this.formatTime(panchangam.yamagandaKalam.end, timeZone),
        endISO: panchangam.yamagandaKalam.end.toISOString(),
        range: `${this.formatTime(panchangam.yamagandaKalam.start, timeZone)} - ${this.formatTime(panchangam.yamagandaKalam.end, timeZone)}`
      } : null,
      gulikaKalam: panchangam.gulikaKalam ? {
        start: this.formatTime(panchangam.gulikaKalam.start, timeZone),
        startISO: panchangam.gulikaKalam.start.toISOString(),
        end: this.formatTime(panchangam.gulikaKalam.end, timeZone),
        endISO: panchangam.gulikaKalam.end.toISOString(),
        range: `${this.formatTime(panchangam.gulikaKalam.start, timeZone)} - ${this.formatTime(panchangam.gulikaKalam.end, timeZone)}`
      } : null,
      durMuhurta: panchangam.durMuhurta?.map((m: any) => ({
        start: this.formatTime(m.start, timeZone),
        startISO: m.start.toISOString(),
        end: this.formatTime(m.end, timeZone),
        endISO: m.end.toISOString(),
        range: `${this.formatTime(m.start, timeZone)} - ${this.formatTime(m.end, timeZone)}`
      })) || [],
      // Planetary Positions
      planetaryPositions: panchangam.planetaryPositions ? {
        sun: {
          longitude: panchangam.planetaryPositions.sun?.longitude || 0,
          rashi: panchangam.planetaryPositions.sun?.rashi || 0,
          rashiName: panchangam.planetaryPositions.sun?.rashiName || 'Unknown',
          degree: panchangam.planetaryPositions.sun?.degree || 0
        },
        moon: {
          longitude: panchangam.planetaryPositions.moon?.longitude || 0,
          rashi: panchangam.planetaryPositions.moon?.rashi || 0,
          rashiName: panchangam.planetaryPositions.moon?.rashiName || 'Unknown',
          degree: panchangam.planetaryPositions.moon?.degree || 0
        },
        mars: {
          longitude: panchangam.planetaryPositions.mars?.longitude || 0,
          rashi: panchangam.planetaryPositions.mars?.rashi || 0,
          rashiName: panchangam.planetaryPositions.mars?.rashiName || 'Unknown',
          degree: panchangam.planetaryPositions.mars?.degree || 0
        },
        mercury: {
          longitude: panchangam.planetaryPositions.mercury?.longitude || 0,
          rashi: panchangam.planetaryPositions.mercury?.rashi || 0,
          rashiName: panchangam.planetaryPositions.mercury?.rashiName || 'Unknown',
          degree: panchangam.planetaryPositions.mercury?.degree || 0
        },
        jupiter: {
          longitude: panchangam.planetaryPositions.jupiter?.longitude || 0,
          rashi: panchangam.planetaryPositions.jupiter?.rashi || 0,
          rashiName: panchangam.planetaryPositions.jupiter?.rashiName || 'Unknown',
          degree: panchangam.planetaryPositions.jupiter?.degree || 0
        },
        venus: {
          longitude: panchangam.planetaryPositions.venus?.longitude || 0,
          rashi: panchangam.planetaryPositions.venus?.rashi || 0,
          rashiName: panchangam.planetaryPositions.venus?.rashiName || 'Unknown',
          degree: panchangam.planetaryPositions.venus?.degree || 0
        },
        saturn: {
          longitude: panchangam.planetaryPositions.saturn?.longitude || 0,
          rashi: panchangam.planetaryPositions.saturn?.rashi || 0,
          rashiName: panchangam.planetaryPositions.saturn?.rashiName || 'Unknown',
          degree: panchangam.planetaryPositions.saturn?.degree || 0
        }
      } : null,
      chandrabalam: panchangam.chandrabalam || 0, // Moon strength (0-100)
      currentHora: panchangam.currentHora || 'Unknown', // Current planetary hour
      // Detailed Transitions (for reference)
      allTransitions: {
        tithi: panchangam.tithiTransitions?.map((t: any) => ({
          index: t.index || t.tithi,
          name: t.name || tithiNames[t.index || t.tithi] || `Tithi ${t.index || t.tithi}`,
          ends: this.formatTime(t.endTime || t.time, timeZone),
          endsISO: (t.endTime || t.time)?.toISOString() || null
        })) || [],
        nakshatra: panchangam.nakshatraTransitions?.map((t: any) => ({
          index: t.index || t.nakshatra,
          name: t.name || nakshatraNames[t.index || t.nakshatra] || `Nakshatra ${t.index || t.nakshatra}`,
          ends: this.formatTime(t.endTime || t.time, timeZone),
          endsISO: (t.endTime || t.time)?.toISOString() || null
        })) || [],
        yoga: panchangam.yogaTransitions?.map((t: any) => ({
          index: t.index || t.yoga,
          name: t.name || yogaNames[t.index || t.yoga] || `Yoga ${t.index || t.yoga}`,
          ends: this.formatTime(t.endTime || t.time, timeZone),
          endsISO: (t.endTime || t.time)?.toISOString() || null
        })) || []
      }
    };
  }

  /**
   * Get monthly Panchangam for a specific month
   */
  async getMonthly(
    latitude: number,
    longitude: number,
    year: number,
    month: number,
    elevation: number = 0
  ): Promise<any> {
    if (!latitude || !longitude) {
      throw new CustomError('Latitude and longitude are required', 400);
    }

    if (year < 1900 || year > 2100) {
      throw new CustomError('Year must be between 1900 and 2100', 400);
    }

    if (month < 1 || month > 12) {
      throw new CustomError('Month must be between 1 and 12', 400);
    }

    const observer = new Observer(latitude, longitude, elevation);
    const daysInMonth = new Date(year, month, 0).getDate();
    const dailyPanchangams: any[] = [];

    // Get panchangam for each day of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month - 1, day);
      const panchangam = getPanchangam(date, observer);
      
      dailyPanchangams.push({
        date: date.toISOString().split('T')[0],
        day: day,
        tithi: {
          index: panchangam.tithi,
          name: tithiNames[panchangam.tithi] || `Tithi ${panchangam.tithi}`,
          isEkadashi: panchangam.tithi === 11 || panchangam.tithi === 26
        },
        nakshatra: {
          index: panchangam.nakshatra,
          name: nakshatraNames[panchangam.nakshatra] || `Nakshatra ${panchangam.nakshatra}`
        },
        yoga: {
          index: panchangam.yoga,
          name: yogaNames[panchangam.yoga] || `Yoga ${panchangam.yoga}`
        },
        karana: panchangam.karana,
        vara: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][panchangam.vara],
        sunrise: panchangam.sunrise?.toISOString() || null,
        sunset: panchangam.sunset?.toISOString() || null
      });
    }

    return {
      year,
      month,
      location: {
        latitude,
        longitude,
        elevation
      },
      days: dailyPanchangams
    };
  }

  /**
   * Get upcoming Ekadashi dates
   */
  async getEkadashiDates(
    latitude: number,
    longitude: number,
    startDate?: Date,
    count: number = 12,
    elevation: number = 0
  ): Promise<any> {
    if (!latitude || !longitude) {
      throw new CustomError('Latitude and longitude are required', 400);
    }

    const observer = new Observer(latitude, longitude, elevation);
    const start = startDate || new Date();
    const ekadashiDates: any[] = [];
    let currentDate = new Date(start);
    let found = 0;

    // Search for next 365 days to find Ekadashi dates
    while (found < count && ekadashiDates.length < 365) {
      const panchangam = getPanchangam(currentDate, observer);
      
      // Ekadashi is the 11th tithi (Shukla Paksha Ekadashi) or 26th tithi (Krishna Paksha Ekadashi)
      if (panchangam.tithi === 11 || panchangam.tithi === 26) {
        ekadashiDates.push({
          date: currentDate.toISOString().split('T')[0],
          tithi: {
            index: panchangam.tithi,
            name: tithiNames[panchangam.tithi],
            type: panchangam.tithi === 11 ? 'Shukla Paksha Ekadashi' : 'Krishna Paksha Ekadashi'
          },
          nakshatra: {
            index: panchangam.nakshatra,
            name: nakshatraNames[panchangam.nakshatra]
          },
          sunrise: panchangam.sunrise?.toISOString() || null,
          sunset: panchangam.sunset?.toISOString() || null,
          tithiStartTime: panchangam.tithiStartTime?.toISOString() || null,
          tithiEndTime: panchangam.tithiEndTime?.toISOString() || null
        });
        found++;
      }
      
      // Move to next day
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return {
      location: {
        latitude,
        longitude,
        elevation
      },
      ekadashiDates,
      total: ekadashiDates.length
    };
  }

  /**
   * Get daily events and festivals (insights)
   * This can be extended to include festival database
   */
  async getInsights(
    latitude?: number,
    longitude?: number,
    date?: Date
  ): Promise<any[]> {
    const insights: any[] = [];
    const targetDate = date || new Date();

    // If location is provided, get panchangam to check for special days
    if (latitude && longitude) {
      const observer = new Observer(latitude, longitude, 0);
      const panchangam = getPanchangam(targetDate, observer);

      // Check for Ekadashi
      if (panchangam.tithi === 11 || panchangam.tithi === 26) {
        insights.push({
          type: 'ekadashi',
          title: 'Ekadashi',
          subtitle: tithiNames[panchangam.tithi],
          description: panchangam.tithi === 11 
            ? 'Shukla Paksha Ekadashi - Fasting day for Lord Vishnu'
            : 'Krishna Paksha Ekadashi - Fasting day for Lord Vishnu',
          date: targetDate.toISOString().split('T')[0],
          tithiEndTime: panchangam.tithiEndTime?.toISOString() || null
        });
      }

      // Check for Purnima (Full Moon)
      if (panchangam.tithi === 15) {
        insights.push({
          type: 'purnima',
          title: 'Purnima',
          subtitle: 'Full Moon Day',
          description: 'Full moon day - auspicious for worship and rituals',
          date: targetDate.toISOString().split('T')[0]
        });
      }

      // Check for Amavasya (New Moon)
      if (panchangam.tithi === 30 || panchangam.tithi === 0) {
        insights.push({
          type: 'amavasya',
          title: 'Amavasya',
          subtitle: 'New Moon Day',
          description: 'New moon day - important for ancestral worship',
          date: targetDate.toISOString().split('T')[0]
        });
      }

      // Check for special Nakshatras
      const specialNakshatras: { [key: number]: string } = {
        8: 'Pushya - Highly auspicious for all activities',
        17: 'Anuradha - Good for spiritual activities',
        20: 'Moola - Important for religious ceremonies'
      };

      if (specialNakshatras[panchangam.nakshatra]) {
        insights.push({
          type: 'nakshatra',
          title: nakshatraNames[panchangam.nakshatra],
          subtitle: 'Special Nakshatra',
          description: specialNakshatras[panchangam.nakshatra],
          date: targetDate.toISOString().split('T')[0]
        });
      }
    }

    return insights;
  }
}
