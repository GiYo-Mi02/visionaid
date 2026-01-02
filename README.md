# VisionAid - AI-Powered Mobile OCR Assistant 👁️

VisionAid is a mobile application designed to help visually impaired users read text and understand their surroundings through AI-powered image recognition and text-to-speech capabilities.

## ✨ Features

- **Text Recognition (OCR)** - Scan documents, signs, labels, and any printed text
- **Scene Description** - AI-powered scene analysis to describe surroundings
- **Voice Output** - Automatic text-to-speech for all recognized content
- **Voice Commands** - Control the app using voice input
- **Real-time Camera** - Live camera with visual guides for text alignment
- **History** - Access previously scanned content
- **Accessibility First** - Designed with screen readers and haptic feedback

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app on your mobile device (iOS/Android)

### Installation

1. **Clone and install dependencies**
   ```bash
   cd visionaid
   npm install
   ```

2. **Set up environment variables** (Optional - enables full AI features)
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your Google Cloud Vision API key:
   ```
   EXPO_PUBLIC_GOOGLE_VISION_API_KEY=your_api_key_here
   ```

3. **Start the development server**
   ```bash
   npx expo start
   ```

4. **Run on your device**
   - Scan the QR code with Expo Go (Android) or Camera app (iOS)
   - Or press `a` for Android emulator, `i` for iOS simulator

## 🔑 API Setup (Required for Full Functionality)

### Google Cloud Vision API

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable the **Cloud Vision API**:
   - Navigate to APIs & Services > Library
   - Search for "Cloud Vision API"
   - Click Enable
4. Create credentials:
   - Go to APIs & Services > Credentials
   - Click "Create Credentials" > "API Key"
   - Copy the API key
5. Add the key to your `.env` file or enter it in the app's Settings screen

**Note:** The app works in "Demo Mode" without an API key, showing sample data for testing the UI.

## 📱 Usage

### Main Features

1. **Read Text**
   - Tap "Read Text" on home screen
   - Point camera at text
   - Tap capture button
   - Text will be read aloud automatically

2. **Describe Scene**
   - Tap "Describe Scene" on home screen
   - Point camera at the scene
   - Tap capture button
   - AI will describe what it sees

3. **Voice Commands**
   - Tap the microphone button
   - Speak a command like "read text" or "describe scene"

4. **Settings**
   - Adjust speech rate and volume
   - Configure language
   - Enable/disable haptic feedback
   - Add or update API key

## 🏗️ Project Structure

```
visionaid/
├── app/                    # Expo Router screens
│   ├── _layout.tsx        # Root layout with providers
│   ├── index.tsx          # Welcome screen
│   ├── home.tsx           # Main menu
│   ├── camera.tsx         # Camera with OCR/scene mode
│   ├── result.tsx         # Result display with TTS
│   ├── history.tsx        # Scan history
│   └── settings.tsx       # App settings
├── components/            # Reusable UI components
│   └── ui/
├── context/              # React Context providers
│   └── VisionAidContext.tsx
├── services/             # Business logic services
│   ├── TTSService.ts     # Text-to-speech
│   ├── OCRService.ts     # OCR & scene recognition
│   ├── VoiceRecordingService.ts
│   ├── StorageService.ts # Persistent storage
│   └── index.ts
└── assets/               # Images, fonts
```

## 🛠️ Technology Stack

- **Framework**: React Native with Expo SDK 54
- **Language**: TypeScript (strict mode)
- **Navigation**: Expo Router (file-based routing)
- **Styling**: NativeWind (TailwindCSS for React Native)
- **State Management**: React Context + AsyncStorage
- **Camera**: expo-camera
- **Speech**: expo-speech (TTS), expo-av (recording)
- **AI/ML**: Google Cloud Vision API

## 🧪 Development

### Running Tests
```bash
npm test
```

### Building for Production
```bash
# Create development build
npx expo prebuild

# Build for Android
npx expo run:android

# Build for iOS  
npx expo run:ios
```

### EAS Build (Recommended for production)
```bash
npm install -g eas-cli
eas build --platform android
eas build --platform ios
```

## ♿ Accessibility Features

- Full VoiceOver (iOS) and TalkBack (Android) support
- All interactive elements have accessibility labels
- Haptic feedback for actions
- High contrast mode option
- Adjustable speech rate (0.5x - 2x)
- Large touch targets (minimum 44x44 points)

## 📋 Known Limitations

- Handwriting recognition not supported
- Best results with printed text
- Requires adequate lighting
- Scene descriptions work best with clear subjects
- Offline mode uses demo data only

## 🔒 Privacy

- **On-device processing**: All camera data is processed locally
- **No data collection**: No analytics or tracking
- **API calls**: Only image data sent to Google Cloud Vision (if configured)
- **History storage**: Stored locally on device only
- **GDPR/CCPA compliant**: No personal data collected

## 🤝 Contributing

Contributions are welcome! Please read our contributing guidelines before submitting PRs.

## 📄 License

This project is created for educational purposes as part of an AI Engineering capstone project.

## 🙏 Acknowledgments

- [Expo](https://expo.dev) - Amazing React Native platform
- [Google Cloud Vision](https://cloud.google.com/vision) - Powerful OCR API
- [NativeWind](https://www.nativewind.dev/) - TailwindCSS for React Native
- [Lucide Icons](https://lucide.dev/) - Beautiful icons

---

**VisionAid** - Making the world more accessible, one scan at a time. 👁️
