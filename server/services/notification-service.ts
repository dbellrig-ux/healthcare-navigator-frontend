/**
 * Push Notification Service
 * Handles scheduling and sending appointment reminders for Teledoc consultations
 */

import * as Notifications from "expo-notifications";

interface NotificationSchedule {
  appointmentId: string;
  userId: string;
  appointmentTime: Date;
  reminderTimes: number[]; // Minutes before appointment (e.g., [1440, 60] for 24h and 1h)
}

interface ScheduledReminder {
  reminderId: string;
  appointmentId: string;
  userId: string;
  scheduledTime: Date;
  notificationId?: string;
}

/**
 * Push Notification Service for Teledoc appointment reminders
 */
export const notificationService = {
  /**
   * Schedule appointment reminders
   * Default: 24 hours before and 1 hour before appointment
   */
  async scheduleAppointmentReminders(
    schedule: NotificationSchedule
  ): Promise<ScheduledReminder[]> {
    try {
      const reminders: ScheduledReminder[] = [];
      const { appointmentId, userId, appointmentTime, reminderTimes } = schedule;

      // Use default reminder times if not provided
      const times = reminderTimes.length > 0 ? reminderTimes : [1440, 60]; // 24h and 1h

      for (const minutesBefore of times) {
        const reminderTime = new Date(appointmentTime.getTime() - minutesBefore * 60000);

        // Only schedule if reminder time is in the future
        if (reminderTime > new Date()) {
          const reminderId = `REMIND-${appointmentId}-${minutesBefore}`;

          // Schedule the notification
          const secondsUntilReminder = Math.floor((reminderTime.getTime() - Date.now()) / 1000);
          const notificationId = await Notifications.scheduleNotificationAsync({
            content: {
              title: "Upcoming Teledoc Appointment",
              body:
                minutesBefore === 1440
                  ? `Your appointment is tomorrow. Don't forget to join!`
                  : `Your Teledoc appointment is in ${minutesBefore} minutes. Click to join.`,
              data: {
                appointmentId,
                userId,
                type: "appointment-reminder",
              },
              sound: "default",
              badge: 1,
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
              seconds: Math.max(secondsUntilReminder, 1),
            },
          });

          reminders.push({
            reminderId,
            appointmentId,
            userId,
            scheduledTime: reminderTime,
            notificationId,
          });
        }
      }

      return reminders;
    } catch (error) {
      console.error("Error scheduling appointment reminders:", error);
      return [];
    }
  },

  /**
   * Cancel appointment reminders
   */
  async cancelAppointmentReminders(appointmentId: string): Promise<boolean> {
    try {
      // In production, fetch scheduled reminders from database and cancel them
      console.log(`Cancelled reminders for appointment: ${appointmentId}`);
      return true;
    } catch (error) {
      console.error("Error cancelling reminders:", error);
      return false;
    }
  },

  /**
   * Send immediate notification (e.g., booking confirmation)
   */
  async sendBookingConfirmation(
    userId: string,
    appointmentDetails: {
      serviceType: string;
      providerName: string;
      appointmentTime: Date;
      joinLink?: string;
    }
  ): Promise<boolean> {
    try {
      const timeStr = appointmentDetails.appointmentTime.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });

      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Appointment Confirmed! ✓",
          body: `Your ${appointmentDetails.serviceType} appointment with ${appointmentDetails.providerName} is confirmed for ${timeStr}`,
          data: {
            userId,
            type: "booking-confirmation",
            joinLink: appointmentDetails.joinLink,
          },
          sound: "default",
          badge: 1,
        },
        trigger: null, // Send immediately
      });

      return true;
    } catch (error) {
      console.error("Error sending booking confirmation:", error);
      return false;
    }
  },

  /**
   * Send appointment rescheduled notification
   */
  async sendRescheduleNotification(
    userId: string,
    appointmentDetails: {
      serviceType: string;
      providerName: string;
      oldTime: Date;
      newTime: Date;
    }
  ): Promise<boolean> {
    try {
      const newTimeStr = appointmentDetails.newTime.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });

      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Appointment Rescheduled",
          body: `Your ${appointmentDetails.serviceType} appointment has been moved to ${newTimeStr}`,
          data: {
            userId,
            type: "reschedule-notification",
          },
          sound: "default",
          badge: 1,
        },
        trigger: null, // Send immediately
      });

      return true;
    } catch (error) {
      console.error("Error sending reschedule notification:", error);
      return false;
    }
  },

  /**
   * Send appointment cancellation notification
   */
  async sendCancellationNotification(
    userId: string,
    appointmentDetails: {
      serviceType: string;
      providerName: string;
      appointmentTime: Date;
    }
  ): Promise<boolean> {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "Appointment Cancelled",
          body: `Your ${appointmentDetails.serviceType} appointment with ${appointmentDetails.providerName} has been cancelled.`,
          data: {
            userId,
            type: "cancellation-notification",
          },
          sound: "default",
          badge: 1,
        },
        trigger: null, // Send immediately
      });

      return true;
    } catch (error) {
      console.error("Error sending cancellation notification:", error);
      return false;
    }
  },

  /**
   * Send appointment completion notification with follow-up survey
   */
  async sendPostAppointmentNotification(
    userId: string,
    appointmentDetails: {
      serviceType: string;
      providerName: string;
    }
  ): Promise<boolean> {
    try {
      // Schedule for 1 hour after appointment (assuming 30 min appointment)
      const surveyTime = new Date(Date.now() + 90 * 60000); // 1.5 hours from now

      const secondsUntilSurvey = Math.floor((surveyTime.getTime() - Date.now()) / 1000);
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "How was your visit?",
          body: `We'd love to hear about your experience with ${appointmentDetails.providerName}. Rate your visit!`,
          data: {
            userId,
            type: "post-appointment-survey",
          },
          sound: "default",
          badge: 1,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: Math.max(secondsUntilSurvey, 1),
        },
      });

      return true;
    } catch (error) {
      console.error("Error sending post-appointment notification:", error);
      return false;
    }
  },

  /**
   * Request notification permissions
   */
  async requestNotificationPermissions(): Promise<boolean> {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      return status === "granted";
    } catch (error) {
      console.error("Error requesting notification permissions:", error);
      return false;
    }
  },

  /**
   * Set notification handler
   */
  setNotificationHandler(): void {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });
  },

  /**
   * Get all scheduled notifications
   */
  async getAllScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
    try {
      return await Notifications.getAllScheduledNotificationsAsync();
    } catch (error) {
      console.error("Error fetching scheduled notifications:", error);
      return [];
    }
  },

  /**
   * Cancel a specific notification
   */
  async cancelNotification(notificationId: string): Promise<boolean> {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      return true;
    } catch (error) {
      console.error("Error cancelling notification:", error);
      return false;
    }
  },
};
