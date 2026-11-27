/**
 * Demo data seed: wipes and rebuilds every collection with linked, realistic data
 * so all four dashboards and the public booking flow have something to show.
 *
 * Usage (from backend/):
 *   MONGODB_URI=... SEED_ADMIN_EMAIL=... SEED_ADMIN_PASSWORD=... SEED_STAFF_PASSWORD=... \
 *     npm run seed -- --confirm-reset
 *
 * Validate everything against the schemas without touching a database:
 *   SEED_ADMIN_EMAIL=a@b.c SEED_ADMIN_PASSWORD=x SEED_STAFF_PASSWORD=y npm run seed -- --dry-run
 *
 * Write the data as Extended JSON files (one per collection) for mongoimport / Compass:
 *   npm run seed -- --export pmsSeed
 * The export leaves out the admin account and gives staff accounts an unusable random
 * password, so no real credential lands in the repo. Set staff passwords from the admin panel.
 *
 * Dates are relative to the day it runs ("today" data for receptionist, doctor and
 * pharmacist queues), so re-run it to refresh the demo.
 */
import "../config/timezone"; // same time zone as the API (default Asia/Kolkata)

import mongoose, { Types } from "mongoose";
import dotenv from "dotenv";
import { Hospital } from "../models/Hospital";
import { User } from "../models/User";
import { Medicine } from "../models/Medicine";
import { Metadata } from "../models/Metadata";
import { Patient } from "../models/Patient";
import { SlotWindow } from "../models/SlotWindow";
import { SlotLock } from "../models/SlotLock";
import { Appointment } from "../models/Appointment";
import { Visit } from "../models/Visit";
import { Token } from "../models/Token";
import Lead from "../models/Lead";
import { hashPassword } from "../utils/passwordHash";
import { applyDnsOverride } from "../utils/dnsOverride";
import { randomBytes } from "crypto";
import fs from "fs";
import path from "path";

dotenv.config();

// Fixed IDs shared with the frontend (booking doctor list, demo lead link)
export const DEMO_LEAD_ID = "65d000000000000000000001";
// Must match DEMO_EMAIL / DEMO_PASSWORD in src/pages/auth/Login.tsx
const DEMO_MANAGER_EMAIL = "manager@hms.demo";
const DEMO_MANAGER_PASSWORD = "manager@123";
const oid = (prefix: string, n: number) =>
  new Types.ObjectId(prefix + n.toString(16).padStart(24 - prefix.length, "0"));

// Deterministic PRNG so every run produces the same shape of data
let seed = 42;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const pick = <T>(arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)];
const pickMany = <T>(arr: readonly T[], min: number, max: number): T[] => {
  const n = min + Math.floor(rand() * (max - min + 1));
  return [...arr].sort(() => rand() - 0.5).slice(0, n);
};
const int = (min: number, max: number) => min + Math.floor(rand() * (max - min + 1));

const DAY = 24 * 60 * 60 * 1000;
const startOfDay = (offsetDays: number) => {
  const d = new Date(Date.now() + offsetDays * DAY);
  d.setHours(0, 0, 0, 0);
  return d;
};
const at = (day: Date, hour: number, minute = 0) => {
  const d = new Date(day);
  d.setHours(hour, minute, 0, 0);
  return d;
};

const HOSPITALS = [
  { _id: oid("65a", 1), name: "Ayurvedic Hospital - Pune", city: "Pune" },
  { _id: oid("65a", 2), name: "Wellness Center - Mumbai", city: "Mumbai" },
  { _id: oid("65a", 3), name: "Holistic Clinic - Nashik", city: "Nashik" },
];

// Must match src/services/mocks/doctorData.ts in the frontend (ids 65b...01 to 65b...0a)
const DOCTORS = [
  ["Dr. Sameer Khan", "Ayurvedic Consultant", "General Medicine", 500],
  ["Dr. Anjali Verma", "Panchakarma Specialist", "Panchakarma", 800],
  ["Dr. Vikram Malhotra", "Ayurvedic Dietician", "Nutrition", 600],
  ["Dr. Priya Sharma", "Skin & Hair Expert", "Dermatology", 700],
  ["Dr. Rajesh Iyer", "Joint & Bone Care", "Orthopedics", 750],
  ["Dr. Sneha Reddy", "Women's Health", "Gynecology", 700],
  ["Dr. Amit Trivedi", "Stress & Anxiety", "Psychiatry", 900],
  ["Dr. Kavita Joshi", "Digestive Health", "Gastroenterology", 650],
  ["Dr. Manoj Gupta", "Respiratory Care", "Pulmonology", 650],
  ["Dr. Meera Nair", "Ayurvedic Neurology", "Neurology", 1000],
] as const;

const MEDICINES = [
  "Triphala Churna", "Ashwagandha Churna", "Brahmi Vati", "Chyawanprash", "Arogyavardhini Vati",
  "Mahasudarshan Churna", "Avipattikar Churna", "Kaishore Guggulu", "Yograj Guggulu", "Punarnava Mandur",
  "Sitopaladi Churna", "Giloy Ghan Vati", "Dashmool Kwath", "Mahanarayan Taila", "Shatavari Churna",
  "Hingvastak Churna", "Chandraprabha Vati", "Kanchanar Guggulu", "Trikatu Churna", "Amla Churna",
];
const DISEASES = [
  "Diabetes", "Hypertension", "Thyroid", "Joint Pain", "Migraine", "Gastritis",
  "Skin Allergy", "Arthritis", "Asthma", "PCOS", "Insomnia", "Hair Fall",
];
const SYMPTOMS = [
  "Fatigue", "Headache", "Joint stiffness", "Acidity", "Bloating", "Itching",
  "Breathlessness", "Poor sleep", "Weight gain", "Low appetite", "Constipation", "Anxiety",
];
const TREATMENTS = [
  "Nadi Pariksha", "Panchakarma", "Shirodhara", "Abhyanga", "Nasya", "Virechana",
  "Basti", "Prakriti Parikshan", "Diet Counselling", "Yoga Therapy",
];
const FIRST = ["Amit", "Priya", "Rahul", "Sneha", "Vijay", "Anita", "Suresh", "Kavita", "Ramesh", "Pooja",
  "Arjun", "Meera", "Vikram", "Riya", "Sanjay", "Neha", "Raj", "Anjali", "Deepak", "Sonal"];
const LAST = ["Sharma", "Patel", "Singh", "Gupta", "Deshmukh", "Joshi", "Kulkarni", "Rao", "Nair",
  "Reddy", "Mehta", "Shah", "Verma", "Kumar", "Yadav"];
const CITIES = [["Pune", "Maharashtra"], ["Mumbai", "Maharashtra"], ["Nashik", "Maharashtra"],
  ["Delhi", "Delhi"], ["Bangalore", "Karnataka"], ["Nagpur", "Maharashtra"]] as const;
const DOSAGES = ["1-0-1", "1-1-1", "0-0-1", "1-0-0", "BD", "OD"];
const KALA = ["Before food", "After food", "Morning", "Night"];
const ANUPANA = ["Warm Water", "Milk", "Honey", "Ghee"];

const SLOT_HOURS = Array.from({ length: 12 }, (_, i) => 9 + i); // 09:00 to 21:00, hourly
const SLOT_CAPACITY = 5;

const usedCodes = new Set<string>();
const publicId = () => {
  // Same format the API generates: 3 uppercase letters + 7 digits
  let code: string;
  do {
    const letters = Array.from({ length: 3 }, () => String.fromCharCode(65 + int(0, 25))).join("");
    code = letters + String(int(0, 9999999)).padStart(7, "0");
  } while (usedCodes.has(code));
  usedCodes.add(code);
  return code;
};

const required = (name: string) => {
  const v = process.env[name];
  if (!v) {
    console.error(`Missing env var ${name}`);
    process.exit(1);
  }
  return v;
};

// Validate through the Mongoose schema, then insert raw so seeded createdAt/updatedAt
// (spread across past days) are kept instead of being overwritten by timestamps.
const exportIdx = process.argv.indexOf("--export");
const EXPORT_DIR = exportIdx > -1 ? path.resolve(process.argv[exportIdx + 1] || "pmsSeed") : "";
const DRY_RUN = process.argv.includes("--dry-run") || Boolean(EXPORT_DIR);
const dryRunCounts: Record<string, number> = {};

async function insertValidated(model: mongoose.Model<any>, docs: any[]) {
  const hasTimestamps = Boolean(model.schema.path("createdAt"));
  const objs = docs.map((d) => {
    const doc = new model(d);
    const err = doc.validateSync();
    if (err) throw err;
    const o = doc.toObject({ depopulate: true });
    if (hasTimestamps) {
      o.createdAt = o.createdAt ?? new Date();
      o.updatedAt = o.updatedAt ?? o.createdAt;
    }
    return o;
  });
  if (DRY_RUN) {
    const name = model.collection.collectionName;
    dryRunCounts[name] = objs.length;
    if (EXPORT_DIR && objs.length) {
      const json = mongoose.mongo.BSON.EJSON.stringify(objs, undefined, 2, { relaxed: true });
      fs.writeFileSync(path.join(EXPORT_DIR, `${name}.json`), json + "\n");
    }
    return;
  }
  if (objs.length) await model.collection.insertMany(objs);
}

async function main() {
  if (!DRY_RUN && !process.argv.includes("--confirm-reset")) {
    console.error("This deletes ALL data in the target database. Re-run with --confirm-reset.");
    process.exit(1);
  }
  const uri = DRY_RUN ? "" : required("MONGODB_URI");
  // Export mode: no admin, and staff get a random password nobody knows
  const adminEmail = EXPORT_DIR ? "" : required("SEED_ADMIN_EMAIL").toLowerCase();
  const adminPassword = EXPORT_DIR ? "" : required("SEED_ADMIN_PASSWORD");
  const staffPassword = EXPORT_DIR ? randomBytes(24).toString("base64") : required("SEED_STAFF_PASSWORD");
  if (EXPORT_DIR) fs.mkdirSync(EXPORT_DIR, { recursive: true });

  const models = [Hospital, User, Medicine, Metadata, Patient, SlotWindow, SlotLock, Appointment, Visit, Token, Lead];
  if (!DRY_RUN) {
    applyDnsOverride();
    await mongoose.connect(uri);
    console.log(`Connected to ${mongoose.connection.name}. Resetting collections...`);
    for (const m of models) await (m as mongoose.Model<any>).deleteMany({});
  }

  // --- Hospitals
  await insertValidated(Hospital, HOSPITALS);

  // --- Users
  const staffHash = await hashPassword(staffPassword);
  const doctorDocs = DOCTORS.map(([fullName, specialization, department, fee], i) => ({
    _id: oid("65b", i + 1),
    email: `${fullName.replace(/^Dr\. /, "").toLowerCase().replace(/[^a-z]+/g, ".")}@hms.demo`,
    passwordHash: staffHash,
    fullName,
    departments: [department],
    specializations: [specialization],
    extraLine: `${int(6, 20)} years experience`,
    userRoles: ["doctor"],
    consultationFee: fee,
  }));
  const adminUser = EXPORT_DIR ? [] : [
    { _id: oid("65e", 1), email: adminEmail, passwordHash: await hashPassword(adminPassword),
      fullName: "Hospital Administrator", userRoles: ["admin"], departments: [], specializations: [] },
  ];
  await insertValidated(User, [
    ...adminUser,
    // Public demo account shown on the login page: full doctor/reception/pharmacy access, admin view-only
    { _id: oid("65e", 2), email: DEMO_MANAGER_EMAIL, passwordHash: await hashPassword(DEMO_MANAGER_PASSWORD),
      fullName: "Demo Manager", userRoles: ["manager"], departments: ["Operations"], specializations: [] },
    { _id: oid("65e", 3), email: "reception@hms.demo", passwordHash: staffHash,
      fullName: "Front Desk Reception", userRoles: ["receptionist"], departments: ["Front Office"], specializations: [] },
    { _id: oid("65e", 4), email: "pharmacy@hms.demo", passwordHash: staffHash,
      fullName: "Main Pharmacy", userRoles: ["pharmacist"], departments: ["Pharmacy"], specializations: [] },
    ...doctorDocs,
  ]);

  // --- Medicines (a few deliberately below threshold for the low-stock view)
  const medicineDocs = MEDICINES.map((name, i) => {
    const lowStockThreshold = 20;
    return { _id: oid("65c", i + 1), name, lowStockThreshold, quantity: i % 6 === 0 ? int(2, 15) : int(40, 300) };
  });
  await insertValidated(Medicine, medicineDocs);

  // --- Metadata (single document)
  await insertValidated(Metadata, [{ treatments: TREATMENTS, medicines: MEDICINES, diseases: DISEASES, symptoms: SYMPTOMS }]);

  // --- Patients
  const patients = Array.from({ length: 40 }, (_, i) => {
    const [city, state] = pick(CITIES);
    const first = pick(FIRST);
    const last = pick(LAST);
    return {
      _id: oid("65f", i + 1),
      patientId: publicId(),
      name: `${first} ${last}`,
      email: `${first}.${last}${i + 1}@example.com`.toLowerCase(),
      phoneNo: `98${String(int(0, 99999999)).padStart(8, "0")}`,
      sex: ["Priya", "Sneha", "Anita", "Kavita", "Pooja", "Meera", "Riya", "Neha", "Anjali", "Sonal"].includes(first) ? "female" : "male",
      dob: new Date(Date.UTC(int(1955, 2005), int(0, 11), int(1, 28))),
      referralSource: pick(["Google", "Instagram", "Friend", "Walk-in", "Doctor referral"]),
      address: { city, state, street: `${int(1, 250)}, ${pick(["MG Road", "Station Road", "FC Road", "Link Road", "Main Street"])}` },
    };
  });
  await insertValidated(Patient, patients);

  // --- Slot windows: 14 days back to 30 days ahead, every hospital, hourly
  type SlotDoc = { _id: Types.ObjectId; hospitalId: Types.ObjectId; slotDate: Date; startTime: Date; endTime: Date;
    slotNumber: number; maxCapacity: number; bookedCount: number };
  const slots: SlotDoc[] = [];
  const slotIndex = new Map<string, SlotDoc>();
  for (let d = -14; d <= 30; d++) {
    const day = startOfDay(d);
    for (const h of HOSPITALS) {
      SLOT_HOURS.forEach((hour, i) => {
        const s: SlotDoc = { _id: new Types.ObjectId(), hospitalId: h._id, slotDate: day, startTime: at(day, hour),
          endTime: at(day, hour + 1), slotNumber: i + 1, maxCapacity: SLOT_CAPACITY, bookedCount: 0 };
        slots.push(s);
        slotIndex.set(`${h._id}|${d}|${hour}`, s);
      });
    }
  }

  // --- Appointments, visits, tokens
  const appointments: any[] = [];
  const visits: any[] = [];
  const tokens = new Map<string, { hospitalId: Types.ObjectId; date: Date; currentToken: number }>();
  const nextToken = (hospitalId: Types.ObjectId, day: Date) => {
    const key = `${hospitalId}|${day.toISOString()}`;
    const t = tokens.get(key) ?? { hospitalId, date: day, currentToken: 0 };
    t.currentToken += 1;
    tokens.set(key, t);
    return t.currentToken;
  };

  const prescription = () =>
    pickMany(medicineDocs, 2, 4).map((m) => ({
      medicineId: m._id, medicineName: m.name, quantity: int(1, 3), dosage: pick(DOSAGES),
      kala: pick(KALA), anupana: pick(ANUPANA), duration: pick(["7 days", "15 days", "30 days"]),
      instructions: pick(["Take regularly", "Avoid cold drinks", "With light diet", ""]),
    }));

  const clinicalDetails = () => {
    const vata = int(20, 60);
    const pitta = int(10, 100 - vata - 10);
    const kapha = 100 - vata - pitta;
    const dominant = [["Vata", vata], ["Pitta", pitta], ["Kapha", kapha]].sort((a, b) => Number(b[1]) - Number(a[1]))[0][0];
    const indication = pick(["Acute", "Chronic"] as const);
    return {
      disease: pickMany(DISEASES, 1, 2),
      diseaseDuration: pick(["2 weeks", "3 months", "1 year", "5 years"]),
      presentSymptoms: pickMany(SYMPTOMS, 2, 4),
      previousTreatment: pickMany(["Allopathy", "Homeopathy", "None", "Home remedies"], 1, 1),
      treatmentGiven: pickMany(TREATMENTS, 1, 3),
      vitals: { pulse: int(64, 96), bp: `${int(110, 145)}/${int(70, 95)}`, temperature: Number((97 + rand() * 2).toFixed(1)) },
      nadi: { wrist: pick(["Left", "Right"] as const), gati: pick(["Sarpa", "Manduka", "Hamsa"]),
        bala: pick(["Strong", "Moderate", "Weak"]), tala: pick(["Regular", "Irregular"]), temperature: pick(["Warm", "Normal", "Cool"]) },
      ayurvedicBaseline: {
        dosha: { vata, pitta, kapha, indication, dominant },
        agni: pick(["Sama", "Vishama", "Tikshna", "Manda"]),
        amaStatus: pick(["Nirama", "Sama"]),
        dailyHabits: { sleep: pick(["Sound", "Disturbed", "Late"]), appetite: pick(["Good", "Poor", "Variable"]),
          bowel: pick(["Regular", "Constipated", "Loose"]) },
      },
      dosha: { vata, pitta, kapha, indication },
      otherProblems: { acidity: rand() < 0.3, diabetes: rand() < 0.2, constipation: rand() < 0.3,
        amebiasis: rand() < 0.1, bp: rand() < 0.25, heartProblems: rand() < 0.05 },
      advice: pick(["Light diet, avoid fried food", "Walk 30 minutes daily", "Sleep before 11 PM", "Warm water through the day"]),
      followUpDate: startOfDay(int(7, 30)).toISOString().slice(0, 10),
    };
  };

  const bookSlot = (hospitalId: Types.ObjectId, dayOffset: number) => {
    const hour = pick(SLOT_HOURS);
    const slot = slotIndex.get(`${hospitalId}|${dayOffset}|${hour}`)!;
    if (slot.bookedCount >= slot.maxCapacity) return null;
    slot.bookedCount += 1;
    return slot;
  };

  const makeAppointment = (patient: (typeof patients)[number], hospitalId: Types.ObjectId, dayOffset: number,
    status: "booked" | "cancelled" | "checked_in") => {
    const slot = bookSlot(hospitalId, dayOffset);
    if (!slot) return null;
    if (status === "cancelled") slot.bookedCount -= 1; // cancelled bookings free the seat
    const doc = DOCTORS[int(0, DOCTORS.length - 1)];
    const doctorIdx = DOCTORS.indexOf(doc);
    const appt = {
      appointmentId: publicId(), name: patient.name, email: patient.email, phoneNo: patient.phoneNo,
      healthIssue: pick(DISEASES), hospitalId, mode: pick(["online", "offline"] as const), status,
      amountPaid: doc[3], duration: pick([15, 30]), appointmentDate: slot.slotDate,
      doctorId: oid("65b", doctorIdx + 1), doctorName: doc[0], slotWindowId: slot._id,
      slotNumber: slot.slotNumber, slotStartTime: slot.startTime, slotEndTime: slot.endTime,
      createdAt: new Date(slot.slotDate.getTime() - int(1, 5) * DAY),
    };
    appointments.push(appt);
    return appt;
  };

  const makeVisit = (patient: (typeof patients)[number], hospitalId: Types.ObjectId, day: Date, hour: number,
    opts: { appointment?: any; state: "waiting" | "prescribed" | "dispensed" }) => {
    const createdAt = at(day, hour, int(0, 50));
    const visit: any = {
      visitToken: nextToken(hospitalId, day), patientId: patient._id, hospitalId,
      appointmentId: opts.appointment?.appointmentId,
      doctorId: opts.appointment?.doctorId ?? oid("65b", int(1, DOCTORS.length)),
      isOfflineAppointment: !opts.appointment, createdAt, updatedAt: createdAt,
      status: opts.state === "waiting" ? "waiting" : "done", disease: [], medicineGiven: false,
    };
    if (opts.state !== "waiting") {
      Object.assign(visit, clinicalDetails());
      visit.prescribedMedicines = prescription();
      if (opts.state === "dispensed") {
        visit.medicineGiven = true;
        visit.givenMedicines = visit.prescribedMedicines;
        visit.medicinesGiven = visit.prescribedMedicines.map((m: any) => m.medicineName);
      }
    }
    visits.push(visit);
    return visit;
  };

  // Past 14 days: completed history with appointments, walk-ins, and a few cancellations
  for (let d = -14; d <= -1; d++) {
    const day = startOfDay(d);
    for (const h of HOSPITALS) {
      for (let k = 0; k < int(3, 6); k++) {
        const p = pick(patients);
        const appt = rand() < 0.7 ? makeAppointment(p, h._id, d, "checked_in") : null;
        makeVisit(p, h._id, day, appt ? appt.slotStartTime.getHours() : pick(SLOT_HOURS), { appointment: appt ?? undefined, state: "dispensed" });
      }
      if (rand() < 0.4) makeAppointment(pick(patients), h._id, d, "cancelled");
    }
  }

  // Today: every queue has items
  const today = startOfDay(0);
  for (const h of HOSPITALS) {
    // Receptionist: booked appointments waiting for check-in (online and offline)
    for (let k = 0; k < 5; k++) makeAppointment(pick(patients), h._id, 0, "booked");
    // Checked-in patients: doctor queue (waiting), pharmacist queue (prescribed), finished (dispensed)
    const states = ["dispensed", "dispensed", "prescribed", "prescribed", "waiting", "waiting", "waiting"] as const;
    states.forEach((state, i) => {
      const p = pick(patients);
      const appt = i % 2 === 0 ? makeAppointment(p, h._id, 0, "checked_in") : null;
      makeVisit(p, h._id, today, 9 + i, { appointment: appt ?? undefined, state });
    });
  }

  // Next 7 days: upcoming bookings for the admin appointments view
  for (let d = 1; d <= 7; d++) {
    for (const h of HOSPITALS) {
      for (let k = 0; k < int(2, 5); k++) makeAppointment(pick(patients), h._id, d, "booked");
    }
  }

  await insertValidated(SlotWindow, slots);
  await insertValidated(Appointment, appointments);
  await insertValidated(Visit, visits);
  await insertValidated(Token, [...tokens.values()]);

  // --- Leads: the fixed demo lead for the public booking link, converted leads from appointments, open leads
  const leads: any[] = [
    { _id: new Types.ObjectId(DEMO_LEAD_ID), name: "Demo Patient", email: "demo.patient@example.com",
      phoneNumber: "9800000000", city: "Pune", healthIssue: "Joint Pain", isConverted: false },
  ];
  appointments.slice(0, 15).forEach((a) =>
    leads.push({ name: a.name, email: a.email, phoneNumber: a.phoneNo, city: pick(CITIES)[0], healthIssue: a.healthIssue,
      isConverted: true, createdAt: new Date(a.createdAt.getTime() - DAY) }));
  for (let i = 0; i < 12; i++) {
    const first = pick(FIRST);
    const last = pick(LAST);
    leads.push({ name: `${first} ${last}`, email: `${first}.${last}.lead${i}@example.com`.toLowerCase(),
      phoneNumber: `97${String(int(0, 99999999)).padStart(8, "0")}`, city: pick(CITIES)[0],
      healthIssue: pick(DISEASES), isConverted: false, createdAt: startOfDay(-int(0, 10)) });
  }
  await insertValidated(Lead, leads);

  console.log(EXPORT_DIR ? `Exported to ${EXPORT_DIR} (every document passed schema validation):`
    : DRY_RUN ? "Dry run OK, every document passed schema validation:" : "Seed complete:");
  for (const m of models) {
    const model = m as mongoose.Model<any>;
    const name = model.collection.collectionName;
    const count = DRY_RUN ? dryRunCounts[name] ?? 0 : await model.countDocuments();
    console.log(`  ${name.padEnd(14)} ${count}`);
  }
  console.log("  (slotlocks stays empty by design: locks are short-lived and expire automatically)");
  console.log(`Demo booking link: /book?leadId=${DEMO_LEAD_ID}`);
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error("Seed failed:", err);
  await mongoose.disconnect();
  process.exit(1);
});
