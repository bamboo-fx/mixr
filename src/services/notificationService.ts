import messaging, { FirebaseMessagingTypes } from "@react-native-firebase/messaging";
import { Platform, Alert } from "react-native";
import { ApiResponse, NotificationType } from "../types";
import { authService } from "./authService";

class NotificationService {
  private initialized = false;

  async initialize(): Promise<ApiResponse<void>> {
    try {
      if (this.initialized) {
        return { success: true };
      }

      // Request permission (iOS)
      if (Platform.OS === "ios") {
        const authStatus = await messaging().requestPermission();
        const enabled =
          authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
          authStatus === messaging.AuthorizationStatus.PROVISIONAL;

        if (!enabled) {
          return { success: false, error: "Notification permission denied" };
        }
      }

      // Get FCM token
      const token = await messaging().getToken();
      console.log("FCM Token:", token);

      // Register token with user profile
      const currentUser = await authService.getCurrentUser();
      if (currentUser) {
        await authService.updateFCMToken(currentUser.id, token);
      }

      // Set up message handlers
      this.setupMessageHandlers();

      // Listen for token refresh
      messaging().onTokenRefresh(async (newToken) => {
        console.log("FCM Token refreshed:", newToken);
        const user = await authService.getCurrentUser();
        if (user) {
          await authService.updateFCMToken(user.id, newToken);
        }
      });

      this.initialized = true;
      return { success: true };
    } catch (error: any) {
      console.error("Error initializing notifications:", error);
      return { success: false, error: error.message };
    }
  }

  private setupMessageHandlers(): void {
    // Handle foreground messages
    messaging().onMessage(async (remoteMessage) => {
      console.log("Foreground message received:", remoteMessage);
      this.handleForegroundMessage(remoteMessage);
    });

    // Handle background messages
    messaging().setBackgroundMessageHandler(async (remoteMessage) => {
      console.log("Background message received:", remoteMessage);
      // Handle background message logic here
    });

    // Handle notification opened app
    messaging().onNotificationOpenedApp((remoteMessage) => {
      console.log("Notification opened app:", remoteMessage);
      this.handleNotificationTap(remoteMessage);
    });

    // Check if app was opened from a notification
    messaging()
      .getInitialNotification()
      .then((remoteMessage) => {
        if (remoteMessage) {
          console.log("App opened from notification:", remoteMessage);
          this.handleNotificationTap(remoteMessage);
        }
      });
  }

  private handleForegroundMessage(message: FirebaseMessagingTypes.RemoteMessage): void {
    if (message.notification) {
      // Show alert for foreground notifications
      Alert.alert(
        message.notification.title || "New Notification",
        message.notification.body || "",
        [
          { text: "Dismiss", style: "cancel" },
          { 
            text: "View", 
            onPress: () => this.handleNotificationTap(message) 
          }
        ]
      );
    }
  }

  private handleNotificationTap(message: FirebaseMessagingTypes.RemoteMessage): void {
    if (!message.data) return;

    const notificationType = message.data.type as NotificationType;
    
    switch (notificationType) {
      case NotificationType.MIXER_INVITATION:
        if (typeof message.data.mixerId === "string") {
          this.navigateToMixer(message.data.mixerId);
        }
        break;
      case NotificationType.MIXER_UPDATE:
        if (typeof message.data.mixerId === "string") {
          this.navigateToMixer(message.data.mixerId);
        }
        break;
      case NotificationType.RSVP_UPDATE:
        if (typeof message.data.mixerId === "string") {
          this.navigateToMixer(message.data.mixerId);
        }
        break;
      case NotificationType.GROUP_INVITATION:
        if (typeof message.data.groupId === "string") {
          this.navigateToGroup(message.data.groupId);
        }
        break;
      case NotificationType.RATING_REMINDER:
        if (typeof message.data.mixerId === "string") {
          this.navigateToMixer(message.data.mixerId);
        }
        break;
      case NotificationType.SUPERLATIVE_VOTING:
        if (typeof message.data.mixerId === "string") {
          this.navigateToMixer(message.data.mixerId);
        }
        break;
      default:
        console.log("Unknown notification type:", notificationType);
    }
  }

  private navigateToMixer(mixerId: string): void {
    // This will be implemented when navigation is set up
    console.log("Navigate to mixer:", mixerId);
  }

  private navigateToGroup(groupId: string): void {
    // This will be implemented when navigation is set up
    console.log("Navigate to group:", groupId);
  }

  async subscribeToTopic(topic: string): Promise<ApiResponse<void>> {
    try {
      await messaging().subscribeToTopic(topic);
      return { success: true };
    } catch (error: any) {
      console.error("Error subscribing to topic:", error);
      return { success: false, error: error.message };
    }
  }

  async unsubscribeFromTopic(topic: string): Promise<ApiResponse<void>> {
    try {
      await messaging().unsubscribeFromTopic(topic);
      return { success: true };
    } catch (error: any) {
      console.error("Error unsubscribing from topic:", error);
      return { success: false, error: error.message };
    }
  }

  async subscribeToGroupNotifications(groupId: string): Promise<ApiResponse<void>> {
    return this.subscribeToTopic(`group_${groupId}`);
  }

  async unsubscribeFromGroupNotifications(groupId: string): Promise<ApiResponse<void>> {
    return this.unsubscribeFromTopic(`group_${groupId}`);
  }

  async subscribeToMixerNotifications(mixerId: string): Promise<ApiResponse<void>> {
    return this.subscribeToTopic(`mixer_${mixerId}`);
  }

  async unsubscribeFromMixerNotifications(mixerId: string): Promise<ApiResponse<void>> {
    return this.unsubscribeFromTopic(`mixer_${mixerId}`);
  }

  async getToken(): Promise<string | null> {
    try {
      return await messaging().getToken();
    } catch (error) {
      console.error("Error getting FCM token:", error);
      return null;
    }
  }

  async deleteToken(): Promise<ApiResponse<void>> {
    try {
      await messaging().deleteToken();
      return { success: true };
    } catch (error: any) {
      console.error("Error deleting FCM token:", error);
      return { success: false, error: error.message };
    }
  }

  // Check if notifications are enabled
  async hasPermission(): Promise<boolean> {
    try {
      const authStatus = await messaging().hasPermission();
      return (
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL
      );
    } catch (error) {
      console.error("Error checking notification permission:", error);
      return false;
    }
  }

  // Request permission again
  async requestPermission(): Promise<boolean> {
    try {
      const authStatus = await messaging().requestPermission();
      return (
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL
      );
    } catch (error) {
      console.error("Error requesting notification permission:", error);
      return false;
    }
  }
}

export const notificationService = new NotificationService();