export type UserRole = 'passenger' | 'driver' | 'admin' | 'city_admin';

export type Language = 'en' | 'ta';

export interface BusStop {
  id: string;
  name: string;
  nameTa: string;
  lat: number;
  lng: number;
  isCrowded?: boolean;
}

export interface Route {
  id: string;
  routeNumber: string;
  name: string;
  nameTa: string;
  source: string;
  sourceTa: string;
  destination: string;
  destinationTa: string;
  stops: BusStop[];
  path: [number, number][]; // Lat, Lng polyline
  fare: number;
  totalDistanceKm: number;
  avgTimeMins: number;
}

export interface Bus {
  id: string;
  busNumber: string;
  routeId: string;
  routeName: string;
  driverId?: string;
  driverName?: string;
  currentLat: number;
  currentLng: number;
  speedKmH: number;
  heading: number; // 0-360 degrees
  capacity: number;
  currentPassengers: number;
  occupancyPercent: number;
  status: 'active' | 'breakdown' | 'delayed' | 'idle' | 'off_route';
  nextStopId: string;
  nextStopName: string;
  nextStopEtaMins: number;
  lastUpdated: string;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  licenseNumber: string;
  busId?: string;
  status: 'on_duty' | 'off_duty' | 'on_break';
  rating: number;
}

export interface DigitalPass {
  id: string;
  passengerName: string;
  passType: 'daily' | 'weekly' | 'monthly' | 'student';
  validUntil: string;
  qrCodeData: string;
  status: 'active' | 'expired';
  price: number;
}

export interface Complaint {
  id: string;
  passengerName: string;
  passengerPhone?: string;
  busNumber?: string;
  routeNumber?: string;
  category: 'Delay' | 'Driver behavior' | 'Overcrowding' | 'Safety issue' | 'Cleanliness' | 'Other';
  description: string;
  aiClassification?: string;
  aiPriority?: 'High' | 'Medium' | 'Low';
  aiSuggestedAction?: string;
  status: 'pending' | 'in_progress' | 'resolved';
  createdAt: string;
}

export interface SOSAlert {
  id: string;
  busNumber?: string;
  passengerName: string;
  passengerPhone: string;
  lat: number;
  lng: number;
  timestamp: string;
  status: 'active' | 'dispatched' | 'resolved';
  address?: string;
}

export interface CityAnalyticsData {
  totalBusesActive: number;
  totalPassengersToday: number;
  avgOccupancyRate: number;
  routeUtilization: { routeNumber: string; ridership: number; efficiency: number }[];
  hourlyRidership: { hour: string; passengers: number; predicted: number }[];
  crowdedStops: { stopName: string; crowdLevel: 'Low' | 'Moderate' | 'Heavy'; count: number }[];
  fuelEfficiency: { busNumber: string; kmPerLiter: number; status: string }[];
  aiRecommendations: string[];
}
