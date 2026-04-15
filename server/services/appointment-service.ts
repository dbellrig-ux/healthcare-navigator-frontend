import { appointments, vendorLocations } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";
import { getDb } from "../db";

/**
 * Generate a unique confirmation code for appointments
 */
function generateConfirmationCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

/**
 * Create a new appointment booking
 */
export async function createAppointment(data: {
  userAccountId: number;
  vendorId: number;
  vendorLocationId: number;
  procedureCode: string;
  procedureName: string;
  appointmentDate: Date;
  appointmentTime: string;
  patientFirstName: string;
  patientLastName: string;
  patientPhone: string;
  patientEmail: string;
  insuranceCarrier?: string;
  memberId?: string;
  notes?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const confirmationCode = generateConfirmationCode();

  await db.insert(appointments).values({
    ...data,
    status: "pending",
    confirmationCode,
    reminderSent: false,
  });

  return {
    confirmationCode,
  };
}

/**
 * Get user's appointments
 */
export async function getUserAppointments(userAccountId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const userAppointments = await db
    .select()
    .from(appointments)
    .where(eq(appointments.userAccountId, userAccountId));

  return userAppointments;
}

/**
 * Get appointment by confirmation code
 */
export async function getAppointmentByCode(confirmationCode: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const appointment = await db
    .select()
    .from(appointments)
    .where(eq(appointments.confirmationCode, confirmationCode));

  return appointment[0] || null;
}

/**
 * Update appointment status
 */
export async function updateAppointmentStatus(
  appointmentId: number,
  status: "pending" | "confirmed" | "completed" | "cancelled"
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .update(appointments)
    .set({ status })
    .where(eq(appointments.id, appointmentId));
}

/**
 * Cancel appointment
 */
export async function cancelAppointment(appointmentId: number) {
  await updateAppointmentStatus(appointmentId, "cancelled");
}

/**
 * Get available time slots for a location and date
 */
export async function getAvailableTimeSlots(
  vendorLocationId: number,
  date: Date
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  // Get all appointments for this location on this date
  const dateStr = date.toISOString().split("T")[0];
  const dayStart = new Date(`${dateStr}T00:00:00Z`);
  const dayEnd = new Date(`${dateStr}T23:59:59Z`);

  const bookedAppointments = await db
    .select()
    .from(appointments)
    .where(
      and(
        eq(appointments.vendorLocationId, vendorLocationId),
        eq(appointments.status, "confirmed")
      )
    );

  // Filter for appointments on this date
  const bookedTimes = bookedAppointments
    .filter((apt: typeof appointments.$inferSelect) => {
      const aptDate = new Date(apt.appointmentDate);
      return aptDate >= dayStart && aptDate <= dayEnd;
    })
    .map((apt) => apt.appointmentTime);

  // Generate available slots (9 AM to 5 PM, 30-minute intervals)
  const slots = [];
  for (let hour = 9; hour < 17; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      const timeStr = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
      if (!bookedTimes.includes(timeStr)) {
        slots.push(timeStr);
      }
    }
  }

  return slots;
}

/**
 * Mark reminder as sent
 */
export async function markReminderSent(appointmentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .update(appointments)
    .set({ reminderSent: true })
    .where(eq(appointments.id, appointmentId));
}

/**
 * Get upcoming appointments that need reminders (24 hours before)
 */
export async function getAppointmentsNeedingReminders() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  const upcomingAppointments = await db
    .select()
    .from(appointments)
    .where(
      and(
        eq(appointments.reminderSent, false),
        eq(appointments.status, "confirmed")
      )
    );

  return upcomingAppointments.filter((apt: typeof appointments.$inferSelect) => {
    const aptDate = new Date(apt.appointmentDate);
    return aptDate >= now && aptDate <= tomorrow;
  });
}
