export type PlaceCategory = 'airport' | 'beach' | 'town' | 'sight';

export interface Place {
  id: string;
  name: string;
  parish?: string;
  category?: PlaceCategory;
  lat: number;
  lng: number;
  device?: boolean;
}

export const PLACES: Place[] = [
  { id: 'mbia', name: 'Maurice Bishop International Airport', parish: 'St. George', category: 'airport', lat: 12.0042, lng: -61.7862 },
  { id: 'grand-anse', name: 'Grand Anse Beach', parish: 'St. George', category: 'beach', lat: 12.031, lng: -61.758 },
  { id: 'carenage', name: "St. George's — The Carenage", parish: 'St. George', category: 'town', lat: 12.053, lng: -61.752 },
  { id: 'market-square', name: "St. George's Market Square", parish: 'St. George', category: 'town', lat: 12.056, lng: -61.7495 },
  { id: 'fort-george', name: 'Fort George', parish: 'St. George', category: 'sight', lat: 12.0502, lng: -61.7533 },
  { id: 'port-louis', name: 'Port Louis Marina', parish: 'St. George', category: 'town', lat: 12.048, lng: -61.754 },
  { id: 'morne-rouge', name: 'Morne Rouge Beach (BBC Beach)', parish: 'St. George', category: 'beach', lat: 12.024, lng: -61.77 },
  { id: 'true-blue', name: 'True Blue', parish: 'St. George', category: 'town', lat: 12.008, lng: -61.764 },
  { id: 'sgu', name: "St. George's University", parish: 'St. George', category: 'sight', lat: 11.999, lng: -61.774 },
  { id: 'lance-aux-epines', name: 'Lance aux Épines', parish: 'St. George', category: 'town', lat: 12.005, lng: -61.748 },
  { id: 'westerhall', name: 'Westerhall Point', parish: 'St. David', category: 'town', lat: 12.017, lng: -61.71 },
  { id: 'la-sagesse', name: 'La Sagesse Beach', parish: 'St. David', category: 'beach', lat: 12.028, lng: -61.67 },
  { id: 'annandale', name: 'Annandale Falls', parish: 'St. Andrew', category: 'sight', lat: 12.087, lng: -61.718 },
  { id: 'grand-etang', name: 'Grand Etang Lake', parish: 'St. Andrew', category: 'sight', lat: 12.095, lng: -61.695 },
  { id: 'concord', name: 'Concord Falls', parish: 'St. John', category: 'sight', lat: 12.118, lng: -61.739 },
  { id: 'grenville', name: 'Grenville', parish: 'St. Andrew', category: 'town', lat: 12.122, lng: -61.624 },
  { id: 'gouyave', name: 'Gouyave', parish: 'St. John', category: 'town', lat: 12.164, lng: -61.729 },
  { id: 'belmont', name: 'Belmont Estate', parish: 'St. Patrick', category: 'sight', lat: 12.183, lng: -61.657 },
  { id: 'sauteurs', name: 'Sauteurs', parish: 'St. Patrick', category: 'town', lat: 12.218, lng: -61.639 },
  { id: 'bathway', name: 'Bathway Beach', parish: 'St. Patrick', category: 'beach', lat: 12.212, lng: -61.611 },
  { id: 'levera', name: 'Levera Beach', parish: 'St. Patrick', category: 'beach', lat: 12.227, lng: -61.61 },
];

// Main island of Grenada plus Carriacou & Petite Martinique (generous box).
export function inGrenada(lat: number, lng: number) {
  return lat >= 11.95 && lat <= 12.56 && lng >= -61.84 && lng <= -61.35;
}

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

export type RideType = 'standard' | 'xl';

/** Indicative only — NOT an official taxi tariff. */
export function estimateFare(a: Place, b: Place, type: RideType): { low: number; high: number } {
  const km = distanceKm(a, b);
  const base = type === 'xl' ? 22 : 15;
  const perKm = type === 'xl' ? 5.4 : 4.1;
  const mid = Math.max(type === 'xl' ? 35 : 25, base + km * 1.35 * perKm);
  const r = (n: number) => Math.round(n / 5) * 5;
  return { low: r(mid * 0.9), high: Math.max(r(mid * 1.15), r(mid * 0.9) + 5) };
}

export function formatCoords(p: { lat: number; lng: number }) {
  return `${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}`;
}
