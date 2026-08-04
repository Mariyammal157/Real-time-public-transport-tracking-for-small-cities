import { Language } from './types';

export const translations = {
  en: {
    appTitle: 'SmartTransit AI',
    appSubtitle: 'Real-Time Smart Transit & Safety System',
    roles: {
      passenger: 'Passenger',
      driver: 'Bus Driver',
      admin: 'Transport Admin',
      city_admin: 'City Administrator',
    },
    nav: {
      routes: 'Live Routes',
      tracking: 'Bus Tracking',
      qrPass: 'Digital Pass',
      complaints: 'Complaints',
      sos: 'Women SOS',
      analytics: 'City Analytics',
      fleet: 'Fleet Control',
      voice: 'Tamil/Eng Voice AI',
      offline: 'Low-Net Mode',
    },
    passenger: {
      searchRoute: 'Search Route / Stop Name',
      source: 'Source Stop',
      destination: 'Destination Stop',
      findBuses: 'Find Available Buses',
      liveOccupancy: 'Live Occupancy',
      nextStop: 'Next Stop',
      eta: 'Predicted ETA',
      addToFav: 'Add to Favorites',
      favorites: 'Favorite Routes',
      routeHistory: 'Trip History',
      bookPass: 'Get Digital Bus Pass',
      reportIssue: 'Report Complaint (AI Classified)',
      emergencySOS: 'WOMEN SAFETY SOS',
      crowdLevel: 'Crowd Forecast',
      low: 'Low Crowd',
      moderate: 'Moderate Crowd',
      heavy: 'Heavy Crowd',
    },
    driver: {
      tripControl: 'Driver Trip Console',
      startTrip: 'Start Active Trip',
      endTrip: 'End Active Trip',
      updateOccupancy: 'Update Live Passenger Count',
      reportBreakdown: 'Report Vehicle Breakdown',
      currentLocation: 'Broadcasting Live Location',
      gpsActive: 'GPS Simulator Active',
    },
    admin: {
      fleetTitle: 'Transport Fleet Management',
      addBus: 'Add New Bus',
      addRoute: 'Add New Route',
      drivers: 'Driver Assignment',
      complaints: 'Passenger Complaints & AI Triage',
      notifications: 'Broadcast Emergency Alert',
      activeBuses: 'Active Fleet Count',
    },
    cityAdmin: {
      analyticsTitle: 'Smart City Transit Command Center',
      totalPassengers: 'Total Daily Passengers',
      activeBusesCount: 'Active Fleet Buses',
      peakHour: 'Peak Hour Load Analysis',
      crowdHeatmap: 'Crowded Bus Stops Heatmap',
      fuelEfficiency: 'Fleet Fuel Efficiency (km/l)',
      aiDynamicSchedule: 'AI Dynamic Fleet Re-scheduling Recommendations',
      aiDemandForecast: 'AI Passenger Demand Forecasting',
    },
    sos: {
      panicTitle: 'EMERGENCY SOS DISPATCH',
      panicDesc: 'Live GPS location will be broadcast immediately to City Transit Security, Police & Emergency Contacts.',
      pressToTrigger: 'HOLD PANIC BUTTON FOR 2 SECONDS',
      dispatched: 'EMERGENCY DISPATCHED! Help is on the way.',
    }
  },
  ta: {
    appTitle: 'ஸ்மார்ட் டிரான்சிட் AI',
    appSubtitle: 'நேரடி பேருந்து கண்காணிப்பு & பாதுகாப்பு அமைப்பு',
    roles: {
      passenger: 'பயணி',
      driver: 'பேருந்து ஓட்டுநர்',
      admin: 'போக்குவரத்து நிர்வாகி',
      city_admin: 'நகர தலைமை நிர்வாகி',
    },
    nav: {
      routes: 'நேரடி பாதைகள்',
      tracking: 'பேருந்து கண்காணிப்பு',
      qrPass: 'டிஜிட்டல் பாஸ்',
      complaints: 'புகார்கள்',
      sos: 'பெண்கள் SOS',
      analytics: 'நகர பகுப்பாய்வு',
      fleet: 'பேருந்து மேலாண்மை',
      voice: 'தமிழ் குரல் உதவி',
      offline: 'குறைந்த இணைய முறை',
    },
    passenger: {
      searchRoute: 'பேருந்து எண் / நிறுத்தம் தேடுக',
      source: 'புறப்படும் இடம்',
      destination: 'சென்றடையும் இடம்',
      findBuses: 'பேருந்துகளைக் காண்',
      liveOccupancy: 'நேரடி பயணிகள் அளவு',
      nextStop: 'அடுத்த நிறுத்தம்',
      eta: 'எதிர்பார்க்கப்படும் நேரம் (ETA)',
      addToFav: 'விருப்பமான பாதை',
      favorites: 'விருப்பமான பாதைகள்',
      routeHistory: 'பயண வரலாறு',
      bookPass: 'டிஜிட்டல் பாஸ் பெறுக',
      reportIssue: 'புகார் அளிக்கவும் (AI பகுப்பாய்வு)',
      emergencySOS: 'பெண்கள் அவசர SOS',
      crowdLevel: 'கூட்ட நெரிசல் கணிப்பு',
      low: 'குறைந்த கூட்டம்',
      moderate: 'மிதமான கூட்டம்',
      heavy: 'அதிக நெரிசல்',
    },
    driver: {
      tripControl: 'ஓட்டுநர் பயணக் கட்டுப்பாடு',
      startTrip: 'பயணத்தைத் தொடங்கு',
      endTrip: 'பயணத்தை முடி',
      updateOccupancy: 'பயணிகள் எண்ணிக்கையைப் புதுப்பி',
      reportBreakdown: 'பழுது அறிக்கையிடு',
      currentLocation: 'நேரடி இருப்பிடம் அனுப்பப்படுகிறது',
      gpsActive: 'GPS செயலில் உள்ளது',
    },
    admin: {
      fleetTitle: 'போக்குவரத்து வாகன மேலாண்மை',
      addBus: 'புதிய பேருந்து சேர்',
      addRoute: 'புதிய பாதை சேர்',
      drivers: 'ஓட்டுநர்கள் ஒதுக்கீடு',
      complaints: 'பயணிகள் புகார்கள் & AI வகைப்பாடு',
      notifications: 'அவசர அறிவிப்பு அனுப்பு',
      activeBuses: 'செயலில் உள்ள பேருந்துகள்',
    },
    cityAdmin: {
      analyticsTitle: 'ஸ்மார்ட் சிட்டி போக்குவரத்து பகுப்பாய்வு மையம்',
      totalPassengers: 'இன்றைய மொத்த பயணிகள்',
      activeBusesCount: 'செயலில் உள்ள பேருந்துகள்',
      peakHour: 'அதிக நெரிசல் நேர பகுப்பாய்வு',
      crowdHeatmap: 'கூட்ட நெரிசல் நிறுத்த வரைபடம்',
      fuelEfficiency: 'எரிபொருள் திறன் (கிமீ/லிட்டர்)',
      aiDynamicSchedule: 'AI தானியங்கி கூடுதல் பேருந்து பரிந்துரை',
      aiDemandForecast: 'AI எதிர்கால பயணிகள் தேவை கணிப்பு',
    },
    sos: {
      panicTitle: 'அவசர நிலை SOS',
      panicDesc: 'உங்கள் நேரடி இருப்பிடம் உடனடியாக காவல்துறை மற்றும் அவசர உதவி மையத்திற்கு அனுப்பப்படும்.',
      pressToTrigger: '2 வினாடிகள் அழுத்தவும்',
      dispatched: 'அவசர உதவி அனுப்பப்பட்டது! பாதுகாப்புப் படை விரைந்து வருகிறது.',
    }
  }
};

export function getTranslation(lang: Language, keyPath: string): string {
  const keys = keyPath.split('.');
  let current: any = translations[lang] || translations.en;
  for (const k of keys) {
    if (current && current[k] !== undefined) {
      current = current[k];
    } else {
      return keyPath;
    }
  }
  return typeof current === 'string' ? current : keyPath;
}
