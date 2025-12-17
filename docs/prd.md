# Message Security Scanner App Requirements Document

## 1. App Overview

### 1.1 App Name
Message Security Scanner

### 1.2 App Description
A demonstration Android application that simulates message scanning and threat detection capabilities, including keyword analysis, file scanning, VirusTotal integration, real-time notifications, and automatic text blurring for suspicious content. The app continuously generates messages automatically for demonstration purposes.

## 2. Core Features

### 2.1 Message Generation Module
- Automatically generate simulated messages at regular intervals (every 5-10 seconds)
- Support continuous background message generation
- Generate messages with randomized content including text, URLs, and file attachments
- Include sender name, timestamp, and message content
- Support various file types (.exe, .apk, .zip, .pdf, .doc, etc.) in generated messages
- Include URLs with different domains and patterns in generated messages
- Allow users to pause/resume automatic generation
- Provide manual trigger option for immediate message generation
- Ensure generation continues even when app is in background

### 2.2 Threat Analysis Engine\n
#### 2.2.1 Keyword Matcher\n- Scan message text for suspicious keywords: 'urgent', 'lottery', 'click here', 'winner', 'prize', 'verify account'
- Calculate threat score (0-1 scale)\n- Flag messages exceeding threshold as suspicious
- Identify exact positions of suspicious phrases in text
\n#### 2.2.2 Media/File Analyzer
- Analyze attachment file types (.exe, .apk, .zip, etc.)
- Check file size and metadata
- Generate MD5/SHA256 hash for files\n- Identify potentially dangerous file extensions
- Automatically scan all files in generated messages
- Process file analysis in real-time as messages are generated

#### 2.2.3 VirusTotal API Integration
- Send file hashes and URLs to VirusTotal API
- Parse JSON response with detection results
- Display number of engines that flagged content as malicious
- Show detection status: Safe / Suspicious / Malicious
- Automatically scan all URLs and files from generated messages
- Queue API requests to handle rate limits
- Cache results to avoid duplicate scans

### 2.3 Suspicious Text Blurring Feature
- Automatically detect suspicious phrases in message content\n- Apply blur effect to identified suspicious text segments
- Display blur overlay with semi-transparent background
- Provide 'Tap to reveal' option for blurred content
- Show warning icon next to blurred text
- Log all blurred phrases for security review
- Allow users to manually blur/unblur specific text segments in settings
\n### 2.4 Message Classification
- Combine results from all three analysis modules
- Classify messages as: Safe / Suspicious / Harmful
- Apply weighted scoring algorithm
- Trigger notifications for suspicious/harmful content
- Process classification for each automatically generated message

### 2.5 Notification System\n- Display real-time alerts for detected threats
- Show message preview with sender and content snippet (with blurred suspicious phrases)
- Include action buttons: Block / Cancel
- Use high-priority notification channel
- Display threat level indicator (color-coded)
- Group notifications when multiple threats detected in short time

### 2.6 Action Handler
- Process user actions from notifications
- Block button: mark sender as blocked and log action
- Cancel button: dismiss notification without action
- Record all user decisions in database
\n### 2.7 Message Logging & History
- Store all scanned messages in local database\n- Save fields: sender, content, classification, action taken, timestamp, blurred phrases, file attachments, URLs
- Provide history view with filtering options
- Display threat analysis details for each message
- Support search and export functionality
- Show file scan results and URL analysis in history

### 2.8 Dashboard
- Show statistics: total messages scanned, threats detected, actions taken, phrases blurred, files scanned, URLs analyzed
- Display recent activity feed
- Visualize threat distribution (pie chart or bar graph)\n- Quick access to message history\n- Show automatic generation status (active/paused)
- Display generation rate and total messages generated

## 3. Technical Implementation

### 3.1 Message Object Structure\n```java
class Message {
    String sender;
    String content;
    List<String> attachments;
    List<String> urls;
    Date timestamp;
    String classification;
    double threatScore;
    List<BlurredPhrase> blurredPhrases;
    List<FileScanResult> fileScanResults;
    List<URLScanResult> urlScanResults;\n}\n\nclass BlurredPhrase {
    String phrase;
    int startIndex;
    int endIndex;
    boolean isRevealed;
}

class FileScanResult {
    String fileName;
    String fileHash;
    String virusTotalResult;
    int detectionCount;
}\n
class URLScanResult {
    String url;
    String virusTotalResult;\n    int detectionCount;
}
```

### 3.2 Database Schema\n```sql
CREATE TABLE messages (
    id INTEGER PRIMARY KEY,
    sender TEXT,
    content TEXT,
    classification TEXT,
    action_taken TEXT,
    threat_score REAL,\n    blurred_phrases TEXT,
    attachments TEXT,
    urls TEXT,
    file_scan_results TEXT,
    url_scan_results TEXT,
    timestamp DATETIME
);
```

### 3.3 Automatic Generation Service
- Implement background service for continuous message generation
- Use WorkManager for reliable background execution
- Configure generation interval (default 5-10 seconds, adjustable in settings)
- Ensure service persists across app restarts
- Implement wake locks for consistent generation timing
- Handle battery optimization restrictions

### 3.4 Text Blurring Implementation
- Use SpannableString with custom BlurMaskFilter for blur effect\n- Apply ReplacementSpan for clickable blur regions
- Implement touch listener for reveal/hide functionality
- Store blur state in message object

### 3.5 VirusTotal API Response Handling
- Parse JSON response format
- Extract malicious/suspicious flags
- Display detection engine names
- Handle API rate limits and errors
- Implement request queue for automatic scanning
- Cache results to optimize API usage

### 3.6 Parallel Processing
- Run keyword matching, file analysis, URL scanning, and VirusTotal scan concurrently
- Aggregate results before classification
- Optimize performance with background threads
- Process multiple generated messages simultaneously

## 4. User Interface

### 4.1 Main Screen
- Message generation toggle button (Start/Pause automatic generation)
- Real-time message feed with blurred suspicious content
- Threat indicator badges
- Navigation to history and settings
- Generation status indicator showing active/paused state
- Message counter showing total generated messages

### 4.2 Message Detail View
- Full message content with blurred suspicious phrases
- Tap-to-reveal functionality for blurred text\n- Threat analysis breakdown
- VirusTotal scan results for files and URLs
- Action buttons (Block/Allow)
- Display file attachment details and scan results
- Show URL analysis results

### 4.3 History Screen
- Chronological list of scanned messages\n- Filter by classification (All/Safe/Suspicious/Harmful)\n- Search functionality
- Detailed view on tap
- Visual indicator for messages with blurred content\n- Show file and URL scan status icons

### 4.4 Settings
- Configure threat detection thresholds
- Manage blocked senders list
- Enable/disable notification types
- VirusTotal API key configuration\n- Toggle automatic text blurring on/off
- Customize blur intensity level
- Adjust automatic generation interval (5-30 seconds)
- Enable/disable automatic generation on app start
- Configure file types to include in generated messages
- Set URL generation frequency

## 5. Design Style

- **Color Scheme**: Primary color #2196F3 (blue) for safe elements, #FF5722 (red-orange) for threats, #FFC107 (amber) for warnings, #9E9E9E (gray) for blurred content overlay, #4CAF50 (green) for active generation status, with white background and #F5F5F5 (light gray) for cards
- **Layout**: Card-based design with clear visual hierarchy, floating action button for generation control (play/pause icon), bottom navigation for main sections
- **Typography**: Roboto font family, bold headers for threat levels, monospace for technical details like hashes and URLs, italic style for blurred text placeholders
- **Icons**: Material Design icons with color-coded threat indicators (green checkmark for safe, yellow warning triangle for suspicious, red shield for malicious), eye icon for reveal/hide blurred content, play/pause icons for generation control, file and link icons for attachments and URLs
- **Blur Effect**: Gaussian blur with 10px radius, semi-transparent gray overlay (#9E9E9E with 70% opacity), dashed border around blurred regions, subtle pulse animation on tap
- **Visual Feedback**: Smooth transitions between screens, ripple effects on buttons, progress indicators during VirusTotal scans, toast messages for user actions, fade-in animation when revealing blurred text, pulsing indicator for active message generation
- **Notification Design**: Expandable notifications with large icon showing threat level, action buttons with contrasting colors, message preview with sender name highlighted and suspicious phrases blurred, batch notifications for multiple threats