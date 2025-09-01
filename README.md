# Social Mixer App

A React Native app for organizing and participating in social mixers between groups. Built with Firebase backend integration for authentication, database, cloud storage, and push notifications.

## Features

- **User Authentication**: Email/password registration and login with Firebase Auth
- **Group Management**: Create and join groups, manage members and availability
- **Mixer Creation**: Propose and organize social events between groups
- **Real-time Updates**: Live synchronization of group and mixer data
- **RSVP System**: Track attendance and group participation
- **Rating & Superlatives**: Rate mixers and vote on superlatives
- **Push Notifications**: Get notified about mixer invitations, updates, and reminders
- **Cloud Storage**: Upload and share profile pictures and mixer photos

## Tech Stack

- **Frontend**: React Native with Expo SDK 53
- **Navigation**: React Navigation v7 with native stack and bottom tabs
- **State Management**: Zustand with AsyncStorage persistence
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **Backend**: Firebase (Auth, Firestore, Storage, Cloud Messaging)
- **Icons**: Expo Vector Icons (Ionicons)

## Project Structure

```
src/
├── api/                    # External API integrations (AI services)
├── components/             # Reusable UI components
├── navigation/             # Navigation configuration
├── screens/               # Screen components
│   ├── auth/              # Authentication screens
│   ├── groups/            # Group management screens
│   ├── home/              # Home dashboard screen
│   ├── mixers/            # Mixer screens
│   └── account/           # Account and settings screens
├── services/              # Business logic and API services
│   ├── authService.ts     # Firebase Auth operations
│   ├── firestoreService.ts # Firestore database operations
│   ├── storageService.ts  # Firebase Storage operations
│   └── notificationService.ts # Push notifications
├── state/                 # Zustand stores
│   ├── authStore.ts       # Authentication state
│   ├── groupsStore.ts     # Groups state
│   └── mixersStore.ts     # Mixers state
├── types/                 # TypeScript type definitions
└── utils/                 # Utility functions
```

## Setup Instructions

### 1. Prerequisites

- Node.js 18+ and bun package manager
- Expo CLI: `npm install -g @expo/cli`
- iOS Simulator (for iOS development)
- Android Studio and emulator (for Android development)

### 2. Firebase Project Setup

1. Create a new Firebase project at [Firebase Console](https://console.firebase.google.com/)

2. Enable the following Firebase services:
   - **Authentication**: Enable Email/Password provider
   - **Firestore Database**: Create in production mode
   - **Storage**: Set up with default rules
   - **Cloud Messaging**: Enable for push notifications

3. Create iOS and Android apps in your Firebase project:
   - iOS Bundle ID: `com.vibecode.socialmixer`
   - Android Package Name: `com.vibecode.socialmixer`

4. Download configuration files:
   - Download `GoogleService-Info.plist` for iOS
   - Download `google-services.json` for Android

5. Replace the placeholder files in the project root:
   - Replace `/GoogleService-Info.plist` with your downloaded file
   - Replace `/google-services.json` with your downloaded file

### 3. Install Dependencies

```bash
bun install
```

### 4. iOS Setup (if developing for iOS)

```bash
cd ios && pod install && cd ..
```

### 5. Run the App

For iOS:
```bash
bun run ios
```

For Android:
```bash
bun run android
```

For web (development):
```bash
bun run web
```

## Firebase Security Rules

### Firestore Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own profile
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Group members can read group data, creators can modify
    match /groups/{groupId} {
      allow read: if request.auth != null && 
        request.auth.uid in resource.data.members;
      allow write: if request.auth != null && 
        request.auth.uid == resource.data.createdBy;
    }
    
    // Mixer participants can read/write mixer data
    match /mixers/{mixerId} {
      allow read, write: if request.auth != null;
      
      // RSVP subcollection
      match /rsvps/{rsvpId} {
        allow read, write: if request.auth != null;
      }
      
      // Ratings subcollection
      match /ratings/{ratingId} {
        allow read, write: if request.auth != null;
      }
      
      // Superlatives subcollection
      match /superlatives/{superlativeId} {
        allow read, write: if request.auth != null;
      }
    }
  }
}
```

### Storage Rules

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Profile pictures - users can upload their own
    match /profile-pictures/{userId}_{timestamp} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Mixer photos - authenticated users can upload
    match /mixer-photos/{mixerId}/{filename} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

## Environment Variables

The app uses Firebase configuration files instead of environment variables for security. Make sure your `google-services.json` and `GoogleService-Info.plist` files are properly configured.

## Development

### Running Tests

```bash
bun test
```

### Linting

```bash
bun run lint
```

### Type Checking

```bash
bun run typecheck
```

## Key Features Implementation

### Authentication Flow
- Users register with email, first name, and last initial
- Firebase Auth handles authentication with automatic token refresh
- User profiles stored in Firestore with additional metadata

### Group Management
- Users can create groups and invite others
- Groups have availability schedules for mixer planning
- Real-time updates when group data changes

### Mixer System
- Groups can propose mixers with themes and dates
- Auto-scheduling based on group availability
- RSVP tracking for each participating group
- Photo sharing and rating system

### Push Notifications
- Mixer invitations and updates
- RSVP reminders and confirmations
- Group activity notifications
- Superlative voting reminders

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the GitHub repository.