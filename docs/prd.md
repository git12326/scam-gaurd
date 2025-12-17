# Message Security Scanner App Requirements Document

## 1. App Overview

### 1.1 App Name
Message Security Scanner

### 1.2 App Description
A demonstration Android application that simulates message scanning and threat detection capabilities, including keyword analysis, file scanning (including image files), VirusTotal integration, real-time notifications, and automatic text blurring for suspicious content. The app continuously generates messages automatically for demonstration purposes.

## 2. Core Features

### 2.1 Message Generation Module\n- Automatically generate simulated messages at regular intervals (every 5-10 seconds)
- Support continuous background message generation
- Generate messages with randomized content including text, URLs, and file attachments
- Include sender name, timestamp, and message content
- Support various file types (.exe, .apk, .zip, .pdf, .doc, .jpg, .png, .gif, .bmp, etc.) in generated messages
- Include URLs with different domains and patterns in generated messages
- Allow users to pause/resume automatic generation
- Provide manual trigger option for immediate message generation
- Ensure generation continues even when app is in background
\n### 2.2 Threat Analysis Engine

#### 2.2.1 Keyword Matcher
- Scan message text for suspicious keywords: 'urgent', 'lottery', 'click here', 'winner', 'prize', 'verify account'\n- Calculate threat score (0-1 scale)
- Flag messages exceeding threshold as suspicious
- Identify exact positions of suspicious phrases in text

#### 2.2.2 Media/File Analyzer
- Analyze attachment file types (.exe, .apk, .zip, .jpg, .png, .gif, .bmp, etc.)
- Check file size and metadata
- Generate MD5/SHA256 hash for files
- Identify potentially dangerous file extensions
- Scan image files (.jpg, .png, .gif, .bmp) for safety
- Classify image files as Safe or Suspicious based on metadata and VirusTotal results
- Automatically scan all files in generated messages
- Process file analysis in real-time as messages are generated

#### 2.2.3 VirusTotal API Integration
- Send file hashes and URLs to VirusTotal API\n- Parse JSON response with detection results
- Display number of engines that flagged content as malicious
- Show detection status: Safe / Suspicious / Malicious
- Automatically scan all URLs and files (including images) from generated messages
- Queue API requests to handle rate limits
- Cache results to avoid duplicate scans

### 2.3 Image File Handling
- Display image file thumbnails in message view
- Show safety status badge on image thumbnails (green checkmark for Safe, yellow warning for Suspicious)\n- Enable download button for images classified as Safe\n- Disable download for Suspicious images with warning message
- DisplayVirusTotal scan results for image files
- Support common image formats: .jpg, .png, .gif, .bmp\n- Show image preview on tap for Safe images

### 2.4 Suspicious Text Blurring Feature
- Automatically detect suspicious phrases in message content
- Apply blur effect to identified suspicious text segments
- Display blur overlay with semi-transparent background\n- Provide 'Tap to reveal' option for blurred content
- Show warning icon next to blurred text
- Log all blurred phrases for security review
- Allow users to manually blur/unblur specific text segments in settings\n
### 2.5 Message Classification
- Combine results from all three analysis modules
- Classify messages as: Safe / Suspicious / Harmful
- Apply weighted scoring algorithm
- Trigger notifications for suspicious/harmful content\n- Process classification for each automatically generated message

### 2.6 Notification System
- Display real-time alerts for detected threats
- Show message preview with sender and content snippet (with blurred suspicious phrases)
- Include action buttons: Block / Cancel
- Use high-priority notification channel
- Display threat level indicator (color-coded)
- Group notifications when multiple threats detected in short time

### 2.7 Action Handler
- Process user actions from notifications
- Block button: mark sender as blocked and log action
- Cancel button: dismiss notification without action\n- Record all user decisions in database
- Handle image download requests for Safe images
- Save downloaded images to device gallery or app folder

### 2.8 Message Logging & History\n- Store all scanned messages in local database
- Save fields: sender, content, classification, action taken, timestamp, blurred phrases, file attachments, URLs, image files with safety status
- Provide history view with filtering options
- Display threat analysis details for each message
- Support search and export functionality
- Show file scan results and URL analysis in history
- Display image thumbnails with safety badges in history

### 2.9 Dashboard
- Show statistics: total messages scanned, threats detected, actions taken, phrases blurred, files scanned, URLs analyzed, images scanned
- Display recent activity feed
- Visualize threat distribution (pie chart or bar graph)\n- Quick access to message history\n- Show automatic generation status (active/paused)
- Display generation rate and total messages generated
\n## 3. Technical Implementation\n
### 3.1 Message Object Structure
```java
class Message {
    String sender;
    String content;\n    List<String> attachments;
    List<ImageFile> imageFiles;
    List<String> urls;
    Date timestamp;
    String classification;
    double threatScore;
    List<BlurredPhrase> blurredPhrases;
    List<FileScanResult> fileScanResults;
    List<URLScanResult> urlScanResults;
}\n
class ImageFile {\n    String fileName;
    String filePath;
    String fileHash;
    String safetyStatus;
    String virusTotalResult;
    int detectionCount;
    boolean isDownloadable;
}

class BlurredPhrase {
    String phrase;
    int startIndex;
    int endIndex;\n    boolean isRevealed;\n}

class FileScanResult {
    String fileName;
    String fileHash;
    String virusTotalResult;\n    int detectionCount;
}

class URLScanResult {
    String url;\n    String virusTotalResult;
    int detectionCount;\n}
```

### 3.2 Database Schema
```sql
CREATE TABLE messages (
    id INTEGER PRIMARY KEY,
    sender TEXT,
    content TEXT,
    classification TEXT,\n    action_taken TEXT,\n    threat_score REAL,
    blurred_phrases TEXT,
    attachments TEXT,
    image_files TEXT,
    urls TEXT,
    file_scan_results TEXT,
    url_scan_results TEXT,
    timestamp DATETIME
);\n```

### 3.3 Automatic Generation Service
- Implement background service for continuous message generation
- Use WorkManager for reliable background execution
- Configure generation interval (default 5-10 seconds, adjustable in settings)
- Ensure service persists across app restarts
- Implement wake locks for consistent generation timing\n- Handle battery optimization restrictions

### 3.4 Text Blurring Implementation
- Use SpannableString with custom BlurMaskFilter for blur effect
- Apply ReplacementSpan for clickable blur regions
- Implement touch listener for reveal/hide functionality
- Store blur state in message object

### 3.5 Image Processing Implementation
- Generate thumbnail images for preview
- Calculate image file hashes for VirusTotal scanning
- Implement download manager for Safe images
- Store downloaded images with proper permissions
- Display image preview dialog with zoom functionality

### 3.6 VirusTotal API Response Handling
- Parse JSON response format
- Extract malicious/suspicious flags
- Display detection engine names
- Handle API rate limits and errors
- Implement request queue for automatic scanning
- Cache results to optimize API usage
- Process image file scan results\n
### 3.7 Parallel Processing
- Run keyword matching, file analysis, image scanning, URL scanning, and VirusTotal scan concurrently
- Aggregate results before classification
- Optimize performance with background threads
- Process multiple generated messages simultaneously

## 4. User Interface

### 4.1 Main Screen
- Message generation toggle button (Start/Pause automatic generation)
- Real-time message feed with blurred suspicious content
- Image thumbnails with safety badges
- Threat indicator badges
- Navigation to history and settings
- Generation status indicator showing active/paused state\n- Message counter showing total generated messages

### 4.2 Message Detail View
- Full message content with blurred suspicious phrases
- Tap-to-reveal functionality for blurred text
- Image gallery view with thumbnails
- Safety status badge on each image (green for Safe, yellow for Suspicious)
- Download button for Safe images (disabled for Suspicious images)
- Threat analysis breakdown
- VirusTotal scan results for files, images, and URLs
- Action buttons (Block/Allow)
- Display file attachment details and scan results
- Show URL analysis results
- Image preview on tap for Safe images

### 4.3 History Screen
- Chronological list of scanned messages
- Filter by classification (All/Safe/Suspicious/Harmful)
- Search functionality
- Detailed view on tap
- Visual indicator for messages with blurred content
- Show file and URL scan status icons
- Display image thumbnails with safety badges

### 4.4 Settings
- Configure threat detection thresholds
- Manage blocked senders list
- Enable/disable notification types
- VirusTotal API key configuration
- Toggle automatic text blurring on/off
- Customize blur intensity level
- Adjust automatic generation interval (5-30 seconds)\n- Enable/disable automatic generation on app start
- Configure file types to include in generated messages
- Set URL generation frequency
- Set image download location (Gallery/App folder)
- Enable/disable automatic image scanning

## 5. Design Style

- **Color Scheme**: Primary color #2196F3 (blue) for safe elements, #FF5722 (red-orange) for threats, #FFC107 (amber) for warnings, #9E9E9E (gray) for blurred content overlay, #4CAF50 (green) for active generation status and safe images, with white background and #F5F5F5 (light gray) for cards
- **Layout**: Card-based design with clear visual hierarchy, floating action button for generation control (play/pause icon), bottom navigation for main sections, grid layout for image thumbnails
- **Typography**: Roboto font family, bold headers for threat levels, monospace for technical details like hashes and URLs, italic style for blurred text placeholders\n- **Icons**: Material Design icons with color-coded threat indicators (green checkmark for safe, yellow warning triangle for suspicious, red shield for malicious), eye icon for reveal/hide blurred content, play/pause icons for generation control, file and link icons for attachments and URLs, download icon for safe images, image icon for image files
- **Image Display**: Rounded corner thumbnails (8dp radius), safety badge overlay on top-right corner, download button with icon on safe images, disabled state with gray overlay for suspicious images, zoom animation on tap
- **Blur Effect**: Gaussian blur with 10px radius, semi-transparent gray overlay (#9E9E9E with 70% opacity), dashed border around blurred regions, subtle pulse animation on tap
- **Visual Feedback**: Smooth transitions between screens, ripple effects on buttons, progress indicators during VirusTotal scans, toast messages for user actions, fade-in animation when revealing blurred text, pulsing indicator for active message generation, download progress bar for images
- **Notification Design**: Expandable notifications with large icon showing threat level, action buttons with contrasting colors, message preview with sender name highlighted and suspicious phrases blurred, batch notifications for multiple threats