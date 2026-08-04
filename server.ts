import express from "express";
import http from "http";
import path from "path";
import { Server as SocketIOServer } from "socket.io";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const PORT = 3000;
const app = express();
app.use(express.json());

const httpServer = http.createServer(app);
const io = new SocketIOServer(httpServer, {
  cors: { origin: "*" }
});

// Initialize Gemini Client
const aiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (aiKey) {
  ai = new GoogleGenAI({
    apiKey: aiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// In-Memory Database (Initial Data representing Coimbatore Smart Transit Network)
let routes = [
  {
    id: "r101",
    routeNumber: "101",
    name: "Gandhipuram to Airport",
    nameTa: "காந்திபுரம் முதல் விமான நிலையம்",
    source: "Gandhipuram Central",
    sourceTa: "காந்திபுரம் மத்திய பேருந்து நிலையம்",
    destination: "Coimbatore Int. Airport",
    destinationTa: "கோயம்புத்தூர் விமான நிலையம்",
    fare: 25,
    totalDistanceKm: 14.2,
    avgTimeMins: 35,
    stops: [
      { id: "s1", name: "Gandhipuram Bus Stand", nameTa: "காந்திபுரம்", lat: 11.0168, lng: 76.9558, isCrowded: false },
      { id: "s2", name: "Lakshmi Mills", nameTa: "லட்சுமி மில்ஸ்", lat: 11.0092, lng: 76.9734, isCrowded: true },
      { id: "s3", name: "Peelamedu / PSG Tech", nameTa: "பீளமேடு / பி.எஸ்.ஜி", lat: 11.0250, lng: 76.9980, isCrowded: true },
      { id: "s4", name: "TIDEL Park", nameTa: "டைடல் பார்க்", lat: 11.0285, lng: 77.0250, isCrowded: false },
      { id: "s5", name: "SITRA Junction", nameTa: "சித்ரா சந்திப்பு", lat: 11.0330, lng: 77.0390, isCrowded: false },
      { id: "s6", name: "Airport Terminal", nameTa: "விமான நிலையம்", lat: 11.0300, lng: 77.0434, isCrowded: false },
    ],
    path: [
      [11.0168, 76.9558],
      [11.0092, 76.9734],
      [11.0250, 76.9980],
      [11.0285, 77.0250],
      [11.0330, 77.0390],
      [11.0300, 77.0434],
    ] as [number, number][]
  },
  {
    id: "r102",
    routeNumber: "102",
    name: "Ukkadam to Saravanampatti SEZ",
    nameTa: "உக்கடம் முதல் சரவணம்பட்டி SEZ",
    source: "Ukkadam Bus Stand",
    sourceTa: "உக்கடம் பேருந்து நிலையம்",
    destination: "CHIL SEZ IT Park",
    destinationTa: "சில் SEZ ஐடி பார்க்",
    fare: 30,
    totalDistanceKm: 18.5,
    avgTimeMins: 45,
    stops: [
      { id: "s10", name: "Ukkadam Bus Stand", nameTa: "உக்கடம்", lat: 10.9930, lng: 76.9610, isCrowded: true },
      { id: "s11", name: "Town Hall", nameTa: "டவுன் ஹால்", lat: 10.9980, lng: 76.9625, isCrowded: true },
      { id: "s12", name: "Gandhipuram", nameTa: "காந்திபுரம்", lat: 11.0168, lng: 76.9558, isCrowded: true },
      { id: "s13", name: "Ganapathy", nameTa: "கணபதி", lat: 11.0380, lng: 76.9720, isCrowded: false },
      { id: "s14", name: "Saravanampatti Circle", nameTa: "சரவணம்பட்டி", lat: 11.0800, lng: 76.9950, isCrowded: true },
      { id: "s15", name: "CHIL SEZ IT Park", nameTa: "சில் SEZ ஐடி பார்க்", lat: 11.0920, lng: 77.0050, isCrowded: false },
    ],
    path: [
      [10.9930, 76.9610],
      [10.9980, 76.9625],
      [11.0168, 76.9558],
      [11.0380, 76.9720],
      [11.0800, 76.9950],
      [11.0920, 77.0050],
    ] as [number, number][]
  },
  {
    id: "r204",
    routeNumber: "204",
    name: "Singanallur to Railway Station",
    nameTa: "சிங்கநல்லூர் முதல் ரயில் நிலையம்",
    source: "Singanallur Terminal",
    sourceTa: "சிங்கநல்லூர் முனையம்",
    destination: "Coimbatore Junction",
    destinationTa: "கோவை சந்திப்பு ரயில் நிலையம்",
    fare: 20,
    totalDistanceKm: 9.8,
    avgTimeMins: 25,
    stops: [
      { id: "s20", name: "Singanallur Bus Stand", nameTa: "சிங்கநல்லூர்", lat: 10.9980, lng: 77.0250, isCrowded: true },
      { id: "s21", name: "Ramanathapuram", nameTa: "ராமநாதபுரம்", lat: 10.9995, lng: 76.9930, isCrowded: true },
      { id: "s22", name: "Sungam Junction", nameTa: "சுங்கம்", lat: 10.9970, lng: 76.9790, isCrowded: false },
      { id: "s23", name: "Collectorate", nameTa: "ஆட்சியர் அலுவலகம்", lat: 10.9990, lng: 76.9710, isCrowded: false },
      { id: "s24", name: "Railway Station", nameTa: "ரயில் நிலையம்", lat: 10.9950, lng: 76.9650, isCrowded: true },
    ],
    path: [
      [10.9980, 77.0250],
      [10.9995, 76.9930],
      [10.9970, 76.9790],
      [10.9990, 76.9710],
      [10.9950, 76.9650],
    ] as [number, number][]
  },
  {
    id: "r305",
    routeNumber: "305",
    name: "Gandhipuram to Marudhamalai",
    nameTa: "காந்திபுரம் முதல் மருதமலை",
    source: "Gandhipuram Central",
    sourceTa: "காந்திபுரம் மத்திய பேருந்து நிலையம்",
    destination: "Marudhamalai Temple",
    destinationTa: "மருதமலை முருகன் கோவில்",
    fare: 22,
    totalDistanceKm: 15.0,
    avgTimeMins: 40,
    stops: [
      { id: "s30", name: "Gandhipuram", nameTa: "காந்திபுரம்", lat: 11.0168, lng: 76.9558, isCrowded: false },
      { id: "s31", name: "Lawley Road", nameTa: "லவாலி ரோடு", lat: 11.0110, lng: 76.9360, isCrowded: false },
      { id: "s32", name: "Agri University (TNAU)", nameTa: "வேளாண் பல்கலைக்கழகம்", lat: 11.0125, lng: 76.9280, isCrowded: false },
      { id: "s33", name: "Vadavalli", nameTa: "வடவள்ளி", lat: 11.0230, lng: 76.9020, isCrowded: true },
      { id: "s34", name: "Marudhamalai Foothills", nameTa: "மருதமலை அடிவாரம்", lat: 11.0450, lng: 76.8520, isCrowded: true },
    ],
    path: [
      [11.0168, 76.9558],
      [11.0110, 76.9360],
      [11.0125, 76.9280],
      [11.0230, 76.9020],
      [11.0450, 76.8520],
    ] as [number, number][]
  }
];

let buses = [
  {
    id: "b101",
    busNumber: "TN-38-N-1011",
    routeId: "r101",
    routeName: "Route 101 (Gandhipuram - Airport)",
    driverId: "d1",
    driverName: "K. Rajan",
    currentLat: 11.0250,
    currentLng: 76.9980,
    speedKmH: 38,
    heading: 75,
    capacity: 60,
    currentPassengers: 45,
    occupancyPercent: 75,
    status: "active",
    nextStopId: "s4",
    nextStopName: "TIDEL Park",
    nextStopEtaMins: 4,
    lastUpdated: new Date().toISOString(),
    pathProgressIndex: 2,
    pathDirection: 1, // 1 forward, -1 backward
  },
  {
    id: "b102",
    busNumber: "TN-38-N-1012",
    routeId: "r101",
    routeName: "Route 101 (Gandhipuram - Airport)",
    driverId: "d2",
    driverName: "S. Murugan",
    currentLat: 11.0092,
    currentLng: 76.9734,
    speedKmH: 42,
    heading: 60,
    capacity: 60,
    currentPassengers: 18,
    occupancyPercent: 30,
    status: "active",
    nextStopId: "s3",
    nextStopName: "Peelamedu / PSG Tech",
    nextStopEtaMins: 7,
    lastUpdated: new Date().toISOString(),
    pathProgressIndex: 1,
    pathDirection: 1,
  },
  {
    id: "b201",
    busNumber: "TN-38-N-1021",
    routeId: "r102",
    routeName: "Route 102 (Ukkadam - Saravanampatti)",
    driverId: "d3",
    driverName: "M. Selvam",
    currentLat: 11.0380,
    currentLng: 76.9720,
    speedKmH: 30,
    heading: 10,
    capacity: 60,
    currentPassengers: 54,
    occupancyPercent: 90,
    status: "active",
    nextStopId: "s14",
    nextStopName: "Saravanampatti Circle",
    nextStopEtaMins: 6,
    lastUpdated: new Date().toISOString(),
    pathProgressIndex: 3,
    pathDirection: 1,
  },
  {
    id: "b301",
    busNumber: "TN-38-N-2041",
    routeId: "r204",
    routeName: "Route 204 (Singanallur - Railway Stn)",
    driverId: "d4",
    driverName: "V. Kumar",
    currentLat: 10.9995,
    currentLng: 76.9930,
    speedKmH: 28,
    heading: 260,
    capacity: 60,
    currentPassengers: 32,
    occupancyPercent: 53,
    status: "active",
    nextStopId: "s22",
    nextStopName: "Sungam Junction",
    nextStopEtaMins: 3,
    lastUpdated: new Date().toISOString(),
    pathProgressIndex: 1,
    pathDirection: 1,
  },
  {
    id: "b401",
    busNumber: "TN-38-N-3051",
    routeId: "r305",
    routeName: "Route 305 (Gandhipuram - Marudhamalai)",
    driverId: "d5",
    driverName: "A. Vijay",
    currentLat: 11.0230,
    currentLng: 76.9020,
    speedKmH: 35,
    heading: 285,
    capacity: 60,
    currentPassengers: 22,
    occupancyPercent: 36,
    status: "active",
    nextStopId: "s34",
    nextStopName: "Marudhamalai Foothills",
    nextStopEtaMins: 8,
    lastUpdated: new Date().toISOString(),
    pathProgressIndex: 3,
    pathDirection: 1,
  }
];

let drivers = [
  { id: "d1", name: "K. Rajan", phone: "+91 98765 43210", licenseNumber: "TN38-2018-0029", busId: "b101", status: "on_duty", rating: 4.8 },
  { id: "d2", name: "S. Murugan", phone: "+91 98765 43211", licenseNumber: "TN38-2019-0112", busId: "b102", status: "on_duty", rating: 4.6 },
  { id: "d3", name: "M. Selvam", phone: "+91 98765 43212", licenseNumber: "TN38-2016-0482", busId: "b201", status: "on_duty", rating: 4.9 },
  { id: "d4", name: "V. Kumar", phone: "+91 98765 43213", licenseNumber: "TN38-2020-0091", busId: "b301", status: "on_duty", rating: 4.7 },
  { id: "d5", name: "A. Vijay", phone: "+91 98765 43214", licenseNumber: "TN38-2021-0304", busId: "b401", status: "on_duty", rating: 4.5 },
];

let passes = [
  { id: "p1", passengerName: "Mariyammal G.", passType: "monthly", validUntil: "2026-08-31", qrCodeData: "SMART-TRANSIT-PASS-2026-Mariyammal-MONTHLY-88219", status: "active", price: 650 },
  { id: "p2", passengerName: "Ananya R.", passType: "student", validUntil: "2026-12-31", qrCodeData: "SMART-TRANSIT-PASS-2026-ANANYA-STUDENT-99120", status: "active", price: 300 },
];

let complaints = [
  {
    id: "c1",
    passengerName: "Priya V.",
    passengerPhone: "+91 99441 12345",
    busNumber: "TN-38-N-1021",
    routeNumber: "102",
    category: "Overcrowding",
    description: "Bus TN-38-N-1021 on Route 102 was severely overcrowded at Ukkadam stand around 8:30 AM with passengers standing near the door.",
    aiClassification: "Overcrowding",
    aiPriority: "High",
    aiSuggestedAction: "Deploy 1 additional reserve bus on Route 102 during peak morning hours (8:00 AM - 9:30 AM).",
    status: "in_progress",
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: "c2",
    passengerName: "Ramesh K.",
    passengerPhone: "+91 98422 98765",
    busNumber: "TN-38-N-1012",
    routeNumber: "101",
    category: "Delay",
    description: "Bus was delayed by 18 minutes near Peelamedu signal today due to unnotified traffic detour.",
    aiClassification: "Delay",
    aiPriority: "Medium",
    aiSuggestedAction: "Update live ETA parameters for Peelamedu corridor and notify passengers of construction traffic.",
    status: "resolved",
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString()
  }
];

let sosAlerts: any[] = [
  {
    id: "sos-101",
    busNumber: "TN-38-N-1021",
    passengerName: "Sneha M.",
    passengerPhone: "+91 97890 12345",
    lat: 11.0380,
    lng: 76.9720,
    timestamp: new Date(Date.now() - 300000).toISOString(),
    status: "dispatched",
    address: "Near Ganapathy Bus Stand, Sathy Road"
  }
];

// Live Simulation Loop (Moves active buses realistically along route path)
setInterval(() => {
  buses.forEach((bus) => {
    if (bus.status !== "active") return;
    const route = routes.find((r) => r.id === bus.routeId);
    if (!route || route.path.length < 2) return;

    let idx = bus.pathProgressIndex;
    let dir = bus.pathDirection || 1;

    let nextIdx = idx + dir;
    if (nextIdx >= route.path.length) {
      bus.pathDirection = -1;
      nextIdx = idx - 1;
    } else if (nextIdx < 0) {
      bus.pathDirection = 1;
      nextIdx = 1;
    }

    const currentCoord = route.path[idx];
    const targetCoord = route.path[nextIdx];

    // Move 15% towards next waypoint each step
    bus.currentLat = Number((bus.currentLat + (targetCoord[0] - bus.currentLat) * 0.15).toFixed(6));
    bus.currentLng = Number((bus.currentLng + (targetCoord[1] - bus.currentLng) * 0.15).toFixed(6));

    // Calculate heading
    const dLat = targetCoord[0] - bus.currentLat;
    const dLng = targetCoord[1] - bus.currentLng;
    bus.heading = Math.round((Math.atan2(dLng, dLat) * 180) / Math.PI + 360) % 360;

    // Check if reached target
    const distToTarget = Math.hypot(targetCoord[0] - bus.currentLat, targetCoord[1] - bus.currentLng);
    if (distToTarget < 0.001) {
      bus.pathProgressIndex = nextIdx;
      // Update next stop
      const nextStop = route.stops[nextIdx] || route.stops[0];
      bus.nextStopId = nextStop.id;
      bus.nextStopName = nextStop.name;
      bus.nextStopEtaMins = Math.floor(Math.random() * 4) + 1;
    } else {
      bus.nextStopEtaMins = Math.max(1, Math.round(distToTarget * 300));
    }

    bus.lastUpdated = new Date().toISOString();
  });

  io.emit("bus_positions_update", buses);
}, 3000);

// Socket.IO Handlers
io.on("connection", (socket) => {
  socket.emit("init_data", { routes, buses, complaints, sosAlerts });

  socket.on("driver_location_update", (data) => {
    const bus = buses.find((b) => b.id === data.busId || b.busNumber === data.busNumber);
    if (bus) {
      bus.currentLat = data.lat;
      bus.currentLng = data.lng;
      bus.speedKmH = data.speed || bus.speedKmH;
      bus.lastUpdated = new Date().toISOString();
      io.emit("bus_positions_update", buses);
    }
  });

  socket.on("driver_occupancy_update", (data) => {
    const bus = buses.find((b) => b.id === data.busId);
    if (bus) {
      bus.currentPassengers = Math.min(bus.capacity, Math.max(0, data.currentPassengers));
      bus.occupancyPercent = Math.round((bus.currentPassengers / bus.capacity) * 100);
      bus.lastUpdated = new Date().toISOString();
      io.emit("bus_positions_update", buses);
    }
  });

  socket.on("passenger_sos", (data) => {
    const newSOS = {
      id: "sos-" + Date.now(),
      busNumber: data.busNumber || "Unknown Bus",
      passengerName: data.passengerName || "Anonymous Passenger",
      passengerPhone: data.passengerPhone || "Emergency Alert",
      lat: data.lat || 11.0168,
      lng: data.lng || 76.9558,
      timestamp: new Date().toISOString(),
      status: "active",
      address: data.address || "Coimbatore Transit Corridor"
    };
    sosAlerts.unshift(newSOS);
    io.emit("sos_alert_broadcast", newSOS);
    socket.emit("sos_confirmed", newSOS);
  });
});

// REST API Endpoints

// 1. Routes
app.get("/api/routes", (req, res) => {
  res.json(routes);
});

app.post("/api/routes", (req, res) => {
  const newRoute = {
    id: "r" + (routes.length + 100),
    routeNumber: req.body.routeNumber || `R-${routes.length + 1}`,
    name: req.body.name,
    nameTa: req.body.nameTa || req.body.name,
    source: req.body.source,
    sourceTa: req.body.sourceTa || req.body.source,
    destination: req.body.destination,
    destinationTa: req.body.destinationTa || req.body.destination,
    fare: Number(req.body.fare) || 20,
    totalDistanceKm: Number(req.body.totalDistanceKm) || 12,
    avgTimeMins: Number(req.body.avgTimeMins) || 30,
    stops: req.body.stops || [],
    path: req.body.path || [[11.0168, 76.9558], [11.0250, 76.9980]]
  };
  routes.push(newRoute);
  res.status(201).json(newRoute);
});

// 2. Buses
app.get("/api/buses", (req, res) => {
  res.json(buses);
});

app.post("/api/buses", (req, res) => {
  const route = routes.find((r) => r.id === req.body.routeId);
  const newBus = {
    id: "b" + Date.now(),
    busNumber: req.body.busNumber,
    routeId: req.body.routeId,
    routeName: route ? route.name : "Custom Route",
    driverId: req.body.driverId || "",
    driverName: req.body.driverName || "Unassigned",
    currentLat: route ? route.stops[0].lat : 11.0168,
    currentLng: route ? route.stops[0].lng : 76.9558,
    speedKmH: 30,
    heading: 0,
    capacity: Number(req.body.capacity) || 60,
    currentPassengers: 0,
    occupancyPercent: 0,
    status: "active",
    nextStopId: route ? route.stops[0].id : "s1",
    nextStopName: route ? route.stops[0].name : "Depot",
    nextStopEtaMins: 5,
    lastUpdated: new Date().toISOString(),
    pathProgressIndex: 0,
    pathDirection: 1,
  };
  buses.push(newBus as any);
  io.emit("bus_positions_update", buses);
  res.status(201).json(newBus);
});

app.put("/api/buses/:id", (req, res) => {
  const bus = buses.find((b) => b.id === req.params.id);
  if (!bus) return res.status(404).json({ error: "Bus not found" });
  Object.assign(bus, req.body, { lastUpdated: new Date().toISOString() });
  io.emit("bus_positions_update", buses);
  res.json(bus);
});

app.delete("/api/buses/:id", (req, res) => {
  buses = buses.filter((b) => b.id !== req.params.id);
  io.emit("bus_positions_update", buses);
  res.json({ message: "Bus deleted" });
});

// 3. Drivers
app.get("/api/drivers", (req, res) => {
  res.json(drivers);
});

app.post("/api/drivers", (req, res) => {
  const newDriver = {
    id: "d" + (drivers.length + 1),
    name: req.body.name,
    phone: req.body.phone,
    licenseNumber: req.body.licenseNumber,
    busId: req.body.busId || "",
    status: "on_duty",
    rating: 4.8
  };
  drivers.push(newDriver as any);
  res.status(201).json(newDriver);
});

// 4. Digital QR Bus Passes
app.get("/api/passes", (req, res) => {
  res.json(passes);
});

app.post("/api/passes/generate", (req, res) => {
  const passType = req.body.passType || "daily";
  const days = passType === "daily" ? 1 : passType === "weekly" ? 7 : passType === "monthly" ? 30 : 90;
  const price = passType === "daily" ? 50 : passType === "weekly" ? 250 : passType === "monthly" ? 650 : 300;
  const validUntil = new Date(Date.now() + days * 86400000).toISOString().split("T")[0];

  const newPass = {
    id: "p" + Date.now(),
    passengerName: req.body.passengerName || "Passenger",
    passType,
    validUntil,
    qrCodeData: `SMART-TRANSIT-PASS-${passType.toUpperCase()}-${Date.now()}`,
    status: "active",
    price
  };
  passes.unshift(newPass as any);
  res.status(201).json(newPass);
});

// 5. Complaints & AI Auto-Classification
app.get("/api/complaints", (req, res) => {
  res.json(complaints);
});

app.post("/api/complaints", async (req, res) => {
  const { passengerName, passengerPhone, busNumber, routeNumber, category, description } = req.body;

  let aiClassification = category || "General Issue";
  let aiPriority = "Medium";
  let aiSuggestedAction = "Investigate complaint details with operations supervisor.";

  // Call Gemini AI for automated complaint triage if key available
  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: `Analyze this public transport passenger complaint and classify it:
Description: "${description}"
Category stated: "${category}"
Bus Number: "${busNumber}"

Respond ONLY with JSON format:
{
  "classification": "Delay | Driver behavior | Overcrowding | Safety issue | Cleanliness | Fare issue",
  "priority": "High | Medium | Low",
  "suggestedAction": "Brief 1-sentence recommended action for transport authority"
}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              classification: { type: Type.STRING },
              priority: { type: Type.STRING },
              suggestedAction: { type: Type.STRING },
            },
            required: ["classification", "priority", "suggestedAction"],
          },
        },
      });

      if (response.text) {
        const parsed = JSON.parse(response.text);
        aiClassification = parsed.classification || aiClassification;
        aiPriority = parsed.priority || aiPriority;
        aiSuggestedAction = parsed.suggestedAction || aiSuggestedAction;
      }
    } catch (err) {
      console.error("Gemini AI Complaint Classification Error:", err);
    }
  }

  const newComplaint = {
    id: "c" + Date.now(),
    passengerName: passengerName || "Anonymous",
    passengerPhone: passengerPhone || "",
    busNumber: busNumber || "",
    routeNumber: routeNumber || "",
    category: category || aiClassification,
    description: description || "",
    aiClassification,
    aiPriority,
    aiSuggestedAction,
    status: "pending",
    createdAt: new Date().toISOString()
  };

  complaints.unshift(newComplaint as any);
  io.emit("new_complaint_alert", newComplaint);
  res.status(201).json(newComplaint);
});

// 6. Safety SOS Emergency Endpoint
app.get("/api/sos", (req, res) => {
  res.json(sosAlerts);
});

app.post("/api/sos", (req, res) => {
  const newSOS = {
    id: "sos-" + Date.now(),
    busNumber: req.body.busNumber || "General Transit",
    passengerName: req.body.passengerName || "Emergency User",
    passengerPhone: req.body.passengerPhone || "+91 Emergency SOS",
    lat: Number(req.body.lat) || 11.0168,
    lng: Number(req.body.lng) || 76.9558,
    timestamp: new Date().toISOString(),
    status: "active",
    address: req.body.address || "Coimbatore Transit Location"
  };
  sosAlerts.unshift(newSOS);
  io.emit("sos_alert_broadcast", newSOS);
  res.status(201).json(newSOS);
});

app.put("/api/sos/:id/resolve", (req, res) => {
  const alert = sosAlerts.find((s) => s.id === req.params.id);
  if (alert) {
    alert.status = "resolved";
    io.emit("sos_resolved", alert);
  }
  res.json(alert || { error: "Not found" });
});

// 7. City Analytics
app.get("/api/analytics", (req, res) => {
  const activeCount = buses.filter((b) => b.status === "active").length;
  const totalPass = buses.reduce((acc, b) => acc + b.currentPassengers, 0) + 4820;

  res.json({
    totalBusesActive: activeCount,
    totalPassengersToday: totalPass,
    avgOccupancyRate: 64,
    routeUtilization: [
      { routeNumber: "101", ridership: 1850, efficiency: 92 },
      { routeNumber: "102", ridership: 2400, efficiency: 96 },
      { routeNumber: "204", ridership: 1200, efficiency: 84 },
      { routeNumber: "305", ridership: 1100, efficiency: 88 }
    ],
    hourlyRidership: [
      { hour: "06:00", passengers: 120, predicted: 130 },
      { hour: "08:00", passengers: 850, predicted: 900 },
      { hour: "10:00", passengers: 420, predicted: 400 },
      { hour: "12:00", passengers: 310, predicted: 330 },
      { hour: "14:00", passengers: 280, predicted: 290 },
      { hour: "17:00", passengers: 920, predicted: 950 },
      { hour: "19:00", passengers: 610, predicted: 600 },
      { hour: "21:00", passengers: 220, predicted: 210 }
    ],
    crowdedStops: [
      { stopName: "Ukkadam Bus Stand", crowdLevel: "Heavy", count: 185 },
      { stopName: "Gandhipuram Stand", crowdLevel: "Heavy", count: 160 },
      { stopName: "Peelamedu / PSG", crowdLevel: "Heavy", count: 140 },
      { stopName: "Saravanampatti", crowdLevel: "Moderate", count: 95 },
      { stopName: "Singanallur", crowdLevel: "Moderate", count: 88 }
    ],
    fuelEfficiency: [
      { busNumber: "TN-38-N-1011", kmPerLiter: 5.8, status: "Optimal" },
      { busNumber: "TN-38-N-1012", kmPerLiter: 6.1, status: "Optimal" },
      { busNumber: "TN-38-N-1021", kmPerLiter: 4.9, status: "Needs Servicing" },
      { busNumber: "TN-38-N-2041", kmPerLiter: 5.5, status: "Good" },
      { busNumber: "TN-38-N-3051", kmPerLiter: 5.7, status: "Good" }
    ],
    aiRecommendations: [
      "Deploy 2 additional buses on Route 102 between 08:00 AM and 09:30 AM to relieve 90%+ overcrowding.",
      "Re-route Route 101 via Avinashi Road elevated corridor during evening peak to save ~8 mins per trip.",
      "Bus TN-38-N-1021 showing 15% lower fuel efficiency; recommend engine sensor check at depot."
    ]
  });
});

// 8. AI Specific Endpoints (Powered by Gemini Server-Side SDK)

// AI ETA Prediction
app.post("/api/ai/eta", async (req, res) => {
  const { routeNumber, sourceStop, destStop, currentLat, currentLng } = req.body;

  if (!ai) {
    return res.json({
      predictedEtaMins: 12,
      confidenceScore: 88,
      trafficFactor: "Moderate Traffic",
      explanation: "Estimated ETA based on distance and historical traffic corridor data."
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `Calculate real-time public transit bus ETA for:
Route Number: ${routeNumber || "101"}
Source Stop: ${sourceStop || "Gandhipuram"}
Destination Stop: ${destStop || "Airport"}
Current Coordinates: (${currentLat || 11.0168}, ${currentLng || 76.9558})

Consider typical city traffic, signal delays, and stop dwell times. Return JSON:
{
  "predictedEtaMins": number,
  "confidenceScore": number (0-100),
  "trafficFactor": "Light Traffic" | "Moderate Traffic" | "Heavy Congestion",
  "explanation": "Short 1-sentence breakdown"
}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            predictedEtaMins: { type: Type.NUMBER },
            confidenceScore: { type: Type.NUMBER },
            trafficFactor: { type: Type.STRING },
            explanation: { type: Type.STRING },
          },
          required: ["predictedEtaMins", "confidenceScore", "trafficFactor", "explanation"],
        },
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (err) {
    console.error("AI ETA Error:", err);
    res.json({
      predictedEtaMins: 14,
      confidenceScore: 82,
      trafficFactor: "Moderate Traffic",
      explanation: "Fallback estimation active."
    });
  }
});

// AI Crowd Prediction
app.post("/api/ai/crowd", async (req, res) => {
  const { routeNumber, hourOfDay } = req.body;

  if (!ai) {
    return res.json({
      crowdLevel: "Heavy",
      occupancyPercent: 85,
      peakWindow: "08:00 AM - 10:00 AM",
      advice: "Consider catching the next bus in 10 mins or pre-booking digital pass."
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `Predict passenger crowd levels for Bus Route ${routeNumber || "102"} at time ${hourOfDay || "08:30"}.
Return JSON:
{
  "crowdLevel": "Low" | "Moderate" | "Heavy" | "Overcrowded",
  "occupancyPercent": number (0-100),
  "peakWindow": "string description",
  "advice": "1-sentence advice for passengers"
}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            crowdLevel: { type: Type.STRING },
            occupancyPercent: { type: Type.NUMBER },
            peakWindow: { type: Type.STRING },
            advice: { type: Type.STRING },
          },
          required: ["crowdLevel", "occupancyPercent", "peakWindow", "advice"],
        },
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (err) {
    res.json({
      crowdLevel: "Moderate",
      occupancyPercent: 65,
      peakWindow: "05:00 PM - 07:30 PM",
      advice: "Seats available in rear section."
    });
  }
});

// AI Dynamic Fleet Scheduling & AI Demand Forecasting
app.post("/api/ai/dynamic-schedule", async (req, res) => {
  if (!ai) {
    return res.json({
      recommendations: [
        { route: "102", action: "Add 2 Buses", period: "08:00 AM - 09:30 AM", reason: "IT SEZ commuter surge" },
        { route: "204", action: "Reduce interval by 5 mins", period: "05:00 PM - 07:00 PM", reason: "Railway station train arrival alignment" }
      ],
      estimatedFuelSavedLiters: 45,
      passengerWaitTimeReducedMins: 7
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `Generate smart city dynamic transit scheduling recommendations based on current fleet occupancy:
Routes: Route 101 (Gandhipuram-Airport, 75% load), Route 102 (Ukkadam-Saravanampatti, 90% load), Route 204 (Singanallur-Railway Stn, 53% load).

Return JSON:
{
  "recommendations": [
    { "route": "string", "action": "string", "period": "string", "reason": "string" }
  ],
  "estimatedFuelSavedLiters": number,
  "passengerWaitTimeReducedMins": number
}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  route: { type: Type.STRING },
                  action: { type: Type.STRING },
                  period: { type: Type.STRING },
                  reason: { type: Type.STRING },
                }
              }
            },
            estimatedFuelSavedLiters: { type: Type.NUMBER },
            passengerWaitTimeReducedMins: { type: Type.NUMBER },
          },
          required: ["recommendations", "estimatedFuelSavedLiters", "passengerWaitTimeReducedMins"],
        }
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (err) {
    res.json({
      recommendations: [
        { route: "102", action: "Add 1 Bus", period: "Morning Peak", reason: "High demand corridor" }
      ],
      estimatedFuelSavedLiters: 30,
      passengerWaitTimeReducedMins: 5
    });
  }
});

// AI Tamil & English Voice Assistant Endpoint
app.post("/api/ai/voice-assistant", async (req, res) => {
  const { query, language } = req.body;

  if (!ai) {
    return res.json({
      answerEn: `Bus 102 from Ukkadam to Saravanampatti is currently 4 minutes away from Ganapathy stop with 90% crowd level.`,
      answerTa: `உக்கடத்திலிருந்து சரவணம்பட்டி செல்லும் பேருந்து 102 தற்போது கணபதி நிறுத்தத்திற்கு 4 நிமிடங்களில் வரும்.`,
      suggestedRoute: "Route 102",
      nextBusEta: "4 Mins"
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `You are the SmartTransit AI Voice Assistant for Smart City Transport.
User Query: "${query}"
Selected Preferred Language: ${language || "ta"}

System Context:
Active Routes:
- Route 101: Gandhipuram to Airport (Bus TN-38-N-1011 ETA 4 mins)
- Route 102: Ukkadam to Saravanampatti SEZ (Bus TN-38-N-1021 ETA 6 mins, 90% full)
- Route 204: Singanallur to Railway Station (Bus TN-38-N-2041 ETA 3 mins)
- Route 305: Gandhipuram to Marudhamalai (Bus TN-38-N-3051 ETA 8 mins)

Provide helpful, friendly travel guidance in BOTH English and Tamil.
Return JSON:
{
  "answerEn": "Clear concise English response",
  "answerTa": "Clear concise natural Tamil script response",
  "suggestedRoute": "e.g. Route 102",
  "nextBusEta": "e.g. 4 Mins"
}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            answerEn: { type: Type.STRING },
            answerTa: { type: Type.STRING },
            suggestedRoute: { type: Type.STRING },
            nextBusEta: { type: Type.STRING },
          },
          required: ["answerEn", "answerTa", "suggestedRoute", "nextBusEta"],
        }
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (err) {
    res.json({
      answerEn: "Next bus on Route 101 to Airport departs Gandhipuram in 5 minutes.",
      answerTa: "விமான நிலையம் செல்லும் பேருந்து 101 அடுத்த 5 நிமிடங்களில் காந்திபுரத்திலிருந்து புறப்படும்.",
      suggestedRoute: "Route 101",
      nextBusEta: "5 Mins"
    });
  }
});

// Vite middleware integration for Development & Static for Production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`SmartTransit AI Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
