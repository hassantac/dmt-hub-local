# DMT HUB

## Prerequisites

- React Native: `0.74.3`
- Node.js: `v20.11.0`

## Installation

After cloning the repository to your system, follow these steps to install the project:

```bash
npm install
```

## Running the Project

### Android
```bash
npm run android
```

### iOS
```bash
npm run ios
```

## Over-the-Air (OTA) Updates

### Pushing Updates
To push over-the-air updates to your app:

```bash
eas update --channel CHANNELNAME --message "MESSAGE HERE"
```

### Environment-Specific Build Instructions

#### iOS
For the first build on iOS:
1. Delete the `ios` folder
2. Run the appropriate command based on your environment:
   - Test Environment: `npm run ios:preview`
   - Production Environment: `npm run ios:prod`
3. Proceed with the build using Xcode

#### Android
Build through EAS using:
```bash
eas build --profile PROFILE --platform android --local
```
Where `PROFILE` is:
- `preview` for test environment
- `production` for production environment