import firestore from "@react-native-firebase/firestore";
import { 
  User, 
  Group, 
  Mixer, 
  RSVP, 
  Rating, 
  SuperlativeVote,
  ApiResponse,
  CreateGroupForm,
  CreateMixerForm,
  MixerStatus
} from "../types";

class FirestoreService {
  private usersCollection = firestore().collection("users");
  private groupsCollection = firestore().collection("groups");
  private mixersCollection = firestore().collection("mixers");

  // User operations
  async getUser(userId: string): Promise<User | null> {
    try {
      const doc = await this.usersCollection.doc(userId).get();
      if (!doc.exists) return null;
      
      const data = doc.data() as Omit<User, "id">;
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt instanceof Date ? data.createdAt : (data.createdAt as any).toDate(),
        updatedAt: data.updatedAt instanceof Date ? data.updatedAt : (data.updatedAt as any).toDate(),
      };
    } catch (error) {
      console.error("Error getting user:", error);
      return null;
    }
  }

  async getUsers(userIds: string[]): Promise<User[]> {
    try {
      if (userIds.length === 0) return [];
      
      const chunks = this.chunkArray(userIds, 10); // Firestore 'in' query limit
      const users: User[] = [];
      
      for (const chunk of chunks) {
        const snapshot = await this.usersCollection
          .where(firestore.FieldPath.documentId(), "in", chunk)
          .get();
        
        snapshot.forEach(doc => {
          const data = doc.data() as Omit<User, "id">;
          users.push({
            id: doc.id,
            ...data,
            createdAt: data.createdAt instanceof Date ? data.createdAt : (data.createdAt as any).toDate(),
            updatedAt: data.updatedAt instanceof Date ? data.updatedAt : (data.updatedAt as any).toDate(),
          });
        });
      }
      
      return users;
    } catch (error) {
      console.error("Error getting users:", error);
      return [];
    }
  }

  // Group operations
  async createGroup(userId: string, data: CreateGroupForm): Promise<ApiResponse<Group>> {
    try {
      const groupData: Omit<Group, "id"> = {
        name: data.name,
        description: data.description,
        profilePictureUrl: data.profilePicture,
        createdBy: userId,
        members: [userId],
        createdAt: new Date(),
        availableTimes: [],
        mixerScore: 0,
      };

      const docRef = await this.groupsCollection.add(groupData);
      
      const group: Group = {
        id: docRef.id,
        ...groupData,
      };

      return { success: true, data: group };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async getUserGroups(userId: string): Promise<Group[]> {
    try {
      const snapshot = await this.groupsCollection
        .where("members", "array-contains", userId)
        .orderBy("createdAt", "desc")
        .get();

      const groups: Group[] = [];
      snapshot.forEach(doc => {
        const data = doc.data() as Omit<Group, "id">;
        groups.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt instanceof Date ? data.createdAt : (data.createdAt as any).toDate(),
        });
      });

      return groups;
    } catch (error) {
      console.error("Error getting user groups:", error);
      return [];
    }
  }

  async getGroup(groupId: string): Promise<Group | null> {
    try {
      const doc = await this.groupsCollection.doc(groupId).get();
      if (!doc.exists) return null;
      
      const data = doc.data() as Omit<Group, "id">;
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt instanceof Date ? data.createdAt : (data.createdAt as any).toDate(),
      };
    } catch (error) {
      console.error("Error getting group:", error);
      return null;
    }
  }

  async joinGroup(groupId: string, userId: string): Promise<ApiResponse<void>> {
    try {
      await this.groupsCollection.doc(groupId).update({
        members: firestore.FieldValue.arrayUnion(userId),
      });
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async leaveGroup(groupId: string, userId: string): Promise<ApiResponse<void>> {
    try {
      await this.groupsCollection.doc(groupId).update({
        members: firestore.FieldValue.arrayRemove(userId),
      });
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  // Mixer operations
  async createMixer(userId: string, data: CreateMixerForm): Promise<ApiResponse<Mixer>> {
    try {
      const mixerData: Omit<Mixer, "id"> = {
        name: data.name,
        theme: data.theme,
        description: data.description,
        date: data.preferredDate || new Date(),
        status: MixerStatus.PROPOSED,
        createdBy: userId,
        participatingGroups: data.participatingGroups,
        location: data.location,
        photos: [],
        averageRating: 0,
        superlatives: {},
        createdAt: new Date(),
      };

      const docRef = await this.mixersCollection.add(mixerData);
      
      const mixer: Mixer = {
        id: docRef.id,
        ...mixerData,
      };

      return { success: true, data: mixer };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async getUserMixers(userId: string): Promise<{ upcoming: Mixer[]; past: Mixer[]; proposals: Mixer[] }> {
    try {
      // Get user's groups first
      const userGroups = await this.getUserGroups(userId);
      const groupIds = userGroups.map(g => g.id);

      if (groupIds.length === 0) {
        return { upcoming: [], past: [], proposals: [] };
      }

      const now = new Date();
      const snapshot = await this.mixersCollection
        .where("participatingGroups", "array-contains-any", groupIds)
        .orderBy("date", "desc")
        .get();

      const upcoming: Mixer[] = [];
      const past: Mixer[] = [];
      const proposals: Mixer[] = [];

      snapshot.forEach(doc => {
        const data = doc.data() as Omit<Mixer, "id">;
        const mixer: Mixer = {
          id: doc.id,
          ...data,
          date: data.date instanceof Date ? data.date : (data.date as any).toDate(),
          createdAt: data.createdAt instanceof Date ? data.createdAt : (data.createdAt as any).toDate(),
        };

        if (mixer.status === MixerStatus.PROPOSED) {
          proposals.push(mixer);
        } else if (mixer.date > now) {
          upcoming.push(mixer);
        } else {
          past.push(mixer);
        }
      });

      return { upcoming, past, proposals };
    } catch (error) {
      console.error("Error getting user mixers:", error);
      return { upcoming: [], past: [], proposals: [] };
    }
  }

  async getMixer(mixerId: string): Promise<Mixer | null> {
    try {
      const doc = await this.mixersCollection.doc(mixerId).get();
      if (!doc.exists) return null;
      
      const data = doc.data() as Omit<Mixer, "id">;
      return {
        id: doc.id,
        ...data,
        date: data.date instanceof Date ? data.date : (data.date as any).toDate(),
        createdAt: data.createdAt instanceof Date ? data.createdAt : (data.createdAt as any).toDate(),
      };
    } catch (error) {
      console.error("Error getting mixer:", error);
      return null;
    }
  }

  // RSVP operations
  async updateRSVP(mixerId: string, groupId: string, rsvp: Omit<RSVP, "updatedAt">): Promise<ApiResponse<void>> {
    try {
      const rsvpData: RSVP = {
        ...rsvp,
        updatedAt: new Date(),
      };

      await this.mixersCollection
        .doc(mixerId)
        .collection("rsvps")
        .doc(groupId)
        .set(rsvpData);

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async getRSVPs(mixerId: string): Promise<RSVP[]> {
    try {
      const snapshot = await this.mixersCollection
        .doc(mixerId)
        .collection("rsvps")
        .get();

      const rsvps: RSVP[] = [];
      snapshot.forEach(doc => {
        const data = doc.data() as Omit<RSVP, "updatedAt"> & { updatedAt: any };
        rsvps.push({
          ...data,
          updatedAt: data.updatedAt instanceof Date ? data.updatedAt : data.updatedAt.toDate(),
        });
      });

      return rsvps;
    } catch (error) {
      console.error("Error getting RSVPs:", error);
      return [];
    }
  }

  // Rating operations
  async addRating(mixerId: string, rating: Omit<Rating, "createdAt">): Promise<ApiResponse<void>> {
    try {
      const ratingData: Rating = {
        ...rating,
        createdAt: new Date(),
      };

      await this.mixersCollection
        .doc(mixerId)
        .collection("ratings")
        .doc(rating.userId)
        .set(ratingData);

      // Update average rating
      await this.updateMixerAverageRating(mixerId);

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async getRatings(mixerId: string): Promise<Rating[]> {
    try {
      const snapshot = await this.mixersCollection
        .doc(mixerId)
        .collection("ratings")
        .get();

      const ratings: Rating[] = [];
      snapshot.forEach(doc => {
        const data = doc.data() as Omit<Rating, "createdAt"> & { createdAt: any };
        ratings.push({
          ...data,
          createdAt: data.createdAt instanceof Date ? data.createdAt : data.createdAt.toDate(),
        });
      });

      return ratings;
    } catch (error) {
      console.error("Error getting ratings:", error);
      return [];
    }
  }

  private async updateMixerAverageRating(mixerId: string): Promise<void> {
    try {
      const ratings = await this.getRatings(mixerId);
      if (ratings.length === 0) return;

      const average = ratings.reduce((sum, rating) => sum + rating.rating, 0) / ratings.length;
      
      await this.mixersCollection.doc(mixerId).update({
        averageRating: Math.round(average * 10) / 10, // Round to 1 decimal place
      });
    } catch (error) {
      console.error("Error updating average rating:", error);
    }
  }

  // Superlative operations
  async addSuperlativeVote(
    mixerId: string, 
    category: string, 
    vote: Omit<SuperlativeVote, "createdAt">
  ): Promise<ApiResponse<void>> {
    try {
      const voteData: SuperlativeVote = {
        ...vote,
        createdAt: new Date(),
      };

      await this.mixersCollection
        .doc(mixerId)
        .collection("superlatives")
        .doc(category)
        .collection("votes")
        .doc(vote.voterId)
        .set(voteData);

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  // Real-time listeners
  onGroupsChanged(userId: string, callback: (groups: Group[]) => void): () => void {
    return this.groupsCollection
      .where("members", "array-contains", userId)
      .orderBy("createdAt", "desc")
      .onSnapshot(
        (snapshot) => {
          const groups: Group[] = [];
          snapshot.forEach(doc => {
            const data = doc.data() as Omit<Group, "id">;
            groups.push({
              id: doc.id,
              ...data,
              createdAt: data.createdAt instanceof Date ? data.createdAt : (data.createdAt as any).toDate(),
            });
          });
          callback(groups);
        },
        (error) => {
          console.error("Error in groups listener:", error);
          callback([]);
        }
      );
  }

  onMixerChanged(mixerId: string, callback: (mixer: Mixer | null) => void): () => void {
    return this.mixersCollection.doc(mixerId).onSnapshot(
      (doc) => {
        if (!doc.exists) {
          callback(null);
          return;
        }
        
        const data = doc.data() as Omit<Mixer, "id">;
        const mixer: Mixer = {
          id: doc.id,
          ...data,
          date: data.date instanceof Date ? data.date : (data.date as any).toDate(),
          createdAt: data.createdAt instanceof Date ? data.createdAt : (data.createdAt as any).toDate(),
        };
        callback(mixer);
      },
      (error) => {
        console.error("Error in mixer listener:", error);
        callback(null);
      }
    );
  }

  // Utility methods
  private chunkArray<T>(array: T[], size: number): T[][] {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }
}

export const firestoreService = new FirestoreService();