import storage from "@react-native-firebase/storage";
import { ApiResponse } from "../types";

class StorageService {
  private profilePicturesRef = storage().ref("profile-pictures");
  private mixerPhotosRef = storage().ref("mixer-photos");

  async uploadProfilePicture(userId: string, imageUri: string): Promise<ApiResponse<string>> {
    try {
      const filename = `${userId}_${Date.now()}.jpg`;
      const reference = this.profilePicturesRef.child(filename);
      
      // Upload the file
      const task = reference.putFile(imageUri);
      
      // Wait for upload to complete
      await task;
      
      // Get download URL
      const downloadURL = await reference.getDownloadURL();
      
      return { success: true, data: downloadURL };
    } catch (error: any) {
      console.error("Error uploading profile picture:", error);
      return { success: false, error: error.message || "Failed to upload image" };
    }
  }

  async uploadMixerPhoto(mixerId: string, imageUri: string): Promise<ApiResponse<string>> {
    try {
      const filename = `${mixerId}_${Date.now()}.jpg`;
      const reference = this.mixerPhotosRef.child(mixerId).child(filename);
      
      // Upload the file
      const task = reference.putFile(imageUri);
      
      // Wait for upload to complete
      await task;
      
      // Get download URL
      const downloadURL = await reference.getDownloadURL();
      
      return { success: true, data: downloadURL };
    } catch (error: any) {
      console.error("Error uploading mixer photo:", error);
      return { success: false, error: error.message || "Failed to upload image" };
    }
  }

  async uploadMixerPhotos(mixerId: string, imageUris: string[]): Promise<ApiResponse<string[]>> {
    try {
      const uploadPromises = imageUris.map(uri => this.uploadMixerPhoto(mixerId, uri));
      const results = await Promise.allSettled(uploadPromises);
      
      const successfulUploads: string[] = [];
      const errors: string[] = [];
      
      results.forEach((result, index) => {
        if (result.status === "fulfilled" && result.value.success) {
          successfulUploads.push(result.value.data!);
        } else {
          errors.push(`Failed to upload image ${index + 1}`);
        }
      });
      
      if (successfulUploads.length === 0) {
        return { success: false, error: "Failed to upload any images" };
      }
      
      if (errors.length > 0) {
        console.warn("Some uploads failed:", errors);
      }
      
      return { success: true, data: successfulUploads };
    } catch (error: any) {
      console.error("Error uploading mixer photos:", error);
      return { success: false, error: error.message || "Failed to upload images" };
    }
  }

  async deleteImage(imageUrl: string): Promise<ApiResponse<void>> {
    try {
      const reference = storage().refFromURL(imageUrl);
      await reference.delete();
      return { success: true };
    } catch (error: any) {
      console.error("Error deleting image:", error);
      return { success: false, error: error.message || "Failed to delete image" };
    }
  }

  async deleteProfilePicture(imageUrl: string): Promise<ApiResponse<void>> {
    try {
      const reference = storage().refFromURL(imageUrl);
      await reference.delete();
      return { success: true };
    } catch (error: any) {
      console.error("Error deleting profile picture:", error);
      return { success: false, error: error.message || "Failed to delete profile picture" };
    }
  }

  async deleteMixerPhotos(imageUrls: string[]): Promise<ApiResponse<void>> {
    try {
      const deletePromises = imageUrls.map(url => {
        const reference = storage().refFromURL(url);
        return reference.delete();
      });
      
      await Promise.allSettled(deletePromises);
      return { success: true };
    } catch (error: any) {
      console.error("Error deleting mixer photos:", error);
      return { success: false, error: error.message || "Failed to delete photos" };
    }
  }

  // Get upload progress for profile picture
  uploadProfilePictureWithProgress(
    userId: string, 
    imageUri: string,
    onProgress?: (progress: number) => void
  ): Promise<ApiResponse<string>> {
    return new Promise((resolve) => {
      const filename = `${userId}_${Date.now()}.jpg`;
      const reference = this.profilePicturesRef.child(filename);
      
      const task = reference.putFile(imageUri);
      
      if (onProgress) {
        task.on("state_changed", (taskSnapshot) => {
          const progress = (taskSnapshot.bytesTransferred / taskSnapshot.totalBytes) * 100;
          onProgress(progress);
        });
      }
      
      task
        .then(async () => {
          const downloadURL = await reference.getDownloadURL();
          resolve({ success: true, data: downloadURL });
        })
        .catch((error) => {
          console.error("Error uploading profile picture:", error);
          resolve({ success: false, error: error.message || "Failed to upload image" });
        });
    });
  }

  // Get upload progress for mixer photo
  uploadMixerPhotoWithProgress(
    mixerId: string, 
    imageUri: string,
    onProgress?: (progress: number) => void
  ): Promise<ApiResponse<string>> {
    return new Promise((resolve) => {
      const filename = `${mixerId}_${Date.now()}.jpg`;
      const reference = this.mixerPhotosRef.child(mixerId).child(filename);
      
      const task = reference.putFile(imageUri);
      
      if (onProgress) {
        task.on("state_changed", (taskSnapshot) => {
          const progress = (taskSnapshot.bytesTransferred / taskSnapshot.totalBytes) * 100;
          onProgress(progress);
        });
      }
      
      task
        .then(async () => {
          const downloadURL = await reference.getDownloadURL();
          resolve({ success: true, data: downloadURL });
        })
        .catch((error) => {
          console.error("Error uploading mixer photo:", error);
          resolve({ success: false, error: error.message || "Failed to upload image" });
        });
    });
  }

  // List all photos for a mixer
  async listMixerPhotos(mixerId: string): Promise<ApiResponse<string[]>> {
    try {
      const listResult = await this.mixerPhotosRef.child(mixerId).listAll();
      const urlPromises = listResult.items.map(item => item.getDownloadURL());
      const urls = await Promise.all(urlPromises);
      
      return { success: true, data: urls };
    } catch (error: any) {
      console.error("Error listing mixer photos:", error);
      return { success: false, error: error.message || "Failed to list photos" };
    }
  }
}

export const storageService = new StorageService();