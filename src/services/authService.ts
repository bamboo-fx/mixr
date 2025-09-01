import auth, { FirebaseAuthTypes } from "@react-native-firebase/auth";
import firestore from "@react-native-firebase/firestore";
import { User, LoginForm, RegisterForm, ApiResponse } from "../types";

class AuthService {
  private usersCollection = firestore().collection("users");

  async signUp(data: RegisterForm): Promise<ApiResponse<User>> {
    try {
      if (data.password !== data.confirmPassword) {
        return { success: false, error: "Passwords do not match" };
      }

      // Create Firebase Auth user
      const userCredential = await auth().createUserWithEmailAndPassword(
        data.email,
        data.password
      );

      if (!userCredential.user) {
        return { success: false, error: "Failed to create user account" };
      }

      // Create user document in Firestore
      const userData: Omit<User, "id"> = {
        email: data.email,
        firstName: data.firstName,
        lastInitial: data.lastInitial,
        phoneNumber: data.phoneNumber,
        createdAt: new Date(),
        updatedAt: new Date(),
        fcmTokens: [],
      };

      await this.usersCollection.doc(userCredential.user.uid).set(userData);

      const user: User = {
        id: userCredential.user.uid,
        ...userData,
      };

      return { success: true, data: user };
    } catch (error: any) {
      return { success: false, error: this.getErrorMessage(error) };
    }
  }

  async signIn(data: LoginForm): Promise<ApiResponse<User>> {
    try {
      const userCredential = await auth().signInWithEmailAndPassword(
        data.email,
        data.password
      );

      if (!userCredential.user) {
        return { success: false, error: "Failed to sign in" };
      }

      const userDoc = await this.usersCollection
        .doc(userCredential.user.uid)
        .get();

      if (!userDoc.exists) {
        return { success: false, error: "User profile not found" };
      }

      const userData = userDoc.data() as Omit<User, "id">;
      const user: User = {
        id: userCredential.user.uid,
        ...userData,
        createdAt: userData.createdAt instanceof Date ? userData.createdAt : (userData.createdAt as any).toDate(),
        updatedAt: userData.updatedAt instanceof Date ? userData.updatedAt : (userData.updatedAt as any).toDate(),
      };

      return { success: true, data: user };
    } catch (error: any) {
      return { success: false, error: this.getErrorMessage(error) };
    }
  }

  async signOut(): Promise<ApiResponse<void>> {
    try {
      await auth().signOut();
      return { success: true };
    } catch (error: any) {
      return { success: false, error: this.getErrorMessage(error) };
    }
  }

  async resetPassword(email: string): Promise<ApiResponse<void>> {
    try {
      await auth().sendPasswordResetEmail(email);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: this.getErrorMessage(error) };
    }
  }

  async getCurrentUser(): Promise<User | null> {
    try {
      const currentUser = auth().currentUser;
      if (!currentUser) return null;

      const userDoc = await this.usersCollection.doc(currentUser.uid).get();
      if (!userDoc.exists) return null;

      const userData = userDoc.data() as Omit<User, "id">;
      return {
        id: currentUser.uid,
        ...userData,
        createdAt: userData.createdAt instanceof Date ? userData.createdAt : (userData.createdAt as any).toDate(),
        updatedAt: userData.updatedAt instanceof Date ? userData.updatedAt : (userData.updatedAt as any).toDate(),
      };
    } catch (error) {
      console.error("Error getting current user:", error);
      return null;
    }
  }

  async updateProfile(userId: string, updates: Partial<User>): Promise<ApiResponse<User>> {
    try {
      const updateData = {
        ...updates,
        updatedAt: new Date(),
      };

      await this.usersCollection.doc(userId).update(updateData);

      const updatedDoc = await this.usersCollection.doc(userId).get();
      const userData = updatedDoc.data() as Omit<User, "id">;

      const user: User = {
        id: userId,
        ...userData,
        createdAt: userData.createdAt instanceof Date ? userData.createdAt : (userData.createdAt as any).toDate(),
        updatedAt: userData.updatedAt instanceof Date ? userData.updatedAt : (userData.updatedAt as any).toDate(),
      };

      return { success: true, data: user };
    } catch (error: any) {
      return { success: false, error: this.getErrorMessage(error) };
    }
  }

  async updateFCMToken(userId: string, token: string): Promise<ApiResponse<void>> {
    try {
      await this.usersCollection.doc(userId).update({
        fcmTokens: firestore.FieldValue.arrayUnion(token),
        updatedAt: new Date(),
      });
      return { success: true };
    } catch (error: any) {
      return { success: false, error: this.getErrorMessage(error) };
    }
  }

  async removeFCMToken(userId: string, token: string): Promise<ApiResponse<void>> {
    try {
      await this.usersCollection.doc(userId).update({
        fcmTokens: firestore.FieldValue.arrayRemove(token),
        updatedAt: new Date(),
      });
      return { success: true };
    } catch (error: any) {
      return { success: false, error: this.getErrorMessage(error) };
    }
  }

  onAuthStateChanged(callback: (user: User | null) => void): () => void {
    return auth().onAuthStateChanged(async (firebaseUser: FirebaseAuthTypes.User | null) => {
      if (firebaseUser) {
        const user = await this.getCurrentUser();
        callback(user);
      } else {
        callback(null);
      }
    });
  }

  private getErrorMessage(error: any): string {
    if (error.code) {
      switch (error.code) {
        case "auth/email-already-in-use":
          return "This email address is already registered";
        case "auth/invalid-email":
          return "Please enter a valid email address";
        case "auth/operation-not-allowed":
          return "Email/password accounts are not enabled";
        case "auth/weak-password":
          return "Password should be at least 6 characters";
        case "auth/user-disabled":
          return "This account has been disabled";
        case "auth/user-not-found":
          return "No account found with this email";
        case "auth/wrong-password":
          return "Incorrect password";
        case "auth/invalid-credential":
          return "Invalid email or password";
        case "auth/too-many-requests":
          return "Too many failed attempts. Please try again later";
        default:
          return error.message || "An error occurred";
      }
    }
    return error.message || "An unexpected error occurred";
  }
}

export const authService = new AuthService();