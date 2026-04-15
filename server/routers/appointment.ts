import { router, publicProcedure } from "../_core/trpc";
import { z } from "zod";
import {
  createAppointment,
  getUserAppointments,
  getAppointmentByCode,
  updateAppointmentStatus,
  cancelAppointment,
  getAvailableTimeSlots,
} from "../services/appointment-service";

export const appointmentRouter = router({
  /**
   * Book a new appointment
   */
  bookAppointment: publicProcedure
    .input(
      z.object({
        userAccountId: z.number(),
        vendorId: z.number(),
        vendorLocationId: z.number(),
        procedureCode: z.string(),
        procedureName: z.string(),
        appointmentDate: z.date(),
        appointmentTime: z.string(),
        patientFirstName: z.string(),
        patientLastName: z.string(),
        patientPhone: z.string(),
        patientEmail: z.string(),
        insuranceCarrier: z.string().optional(),
        memberId: z.string().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ input }: any) => {
      const result = await createAppointment(input);
      return result;
    }),

  /**
   * Get user's appointments
   */
  getUserAppointments: publicProcedure
    .input(z.object({ userAccountId: z.number() }))
    .query(async ({ input }: any) => {
      return await getUserAppointments(input.userAccountId);
    }),

  /**
   * Get appointment by confirmation code
   */
  getAppointmentByCode: publicProcedure
    .input(z.object({ confirmationCode: z.string() }))
    .query(async ({ input }: any) => {
      return await getAppointmentByCode(input.confirmationCode);
    }),

  /**
   * Update appointment status
   */
  updateAppointmentStatus: publicProcedure
    .input(
      z.object({
        appointmentId: z.number(),
        status: z.enum(["pending", "confirmed", "completed", "cancelled"]),
      })
    )
    .mutation(async ({ input }: any) => {
      await updateAppointmentStatus(input.appointmentId, input.status);
      return { success: true };
    }),

  /**
   * Cancel appointment
   */
  cancelAppointment: publicProcedure
    .input(z.object({ appointmentId: z.number() }))
    .mutation(async ({ input }: any) => {
      await cancelAppointment(input.appointmentId);
      return { success: true };
    }),

  /**
   * Get available time slots for a location and date
   */
  getAvailableTimeSlots: publicProcedure
    .input(
      z.object({
        vendorLocationId: z.number(),
        date: z.date(),
      })
    )
    .query(async ({ input }: any) => {
      return await getAvailableTimeSlots(input.vendorLocationId, input.date);
    }),
});
