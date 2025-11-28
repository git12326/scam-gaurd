# Message Security Scanner App Requirements Document
\n## 1. App Overview\n
### 1.1 App Name
Message Security Scanner

### 1.2 App Description
A demonstration Android application that simulates message scanning and threat detection capabilities, including keyword analysis, file scanning, VirusTotal integration, real-time notifications, and automatic text blurring for suspicious content.

## 2. Core Features
\n### 2.1 Message Generation Module
- Generate simulated messages with customizable content
- Support text messages with URLs and attachments
- Include sender name, timestamp, and message content
- Allow manual triggering of new message generation\n
### 2.2 Threat Analysis Engine
\n#### 2.2.1 Keyword Matcher
- Scan message text for suspicious keywords: 'urgent', 'lottery', 'click here', 'winner', 'prize', 'verify account'
- Calculate threat score (0-1 scale)
- Flag messages exceeding threshold as suspicious\n- Identify exact positions of suspicious phrases in text

#### 2.2.2 Media/File Analyzer
- Analyze attachment file types (.exe, .apk, .zip, etc.)
- Check file size and metadata
- Generate MD5/SHA256 hash for files
- Identify potentially dangerous file extensions

#### 2.2.3 VirusTotal API Integration
- Send file hashes and URLs to VirusTotal API
- Parse JSON response with detection results
- Display number of engines that flagged content as malicious
- Show detection status: Safe / Suspicious / Malicious

### 2.3 Suspicious Text Blurring Feature
- Automatically detect suspicious phrases in message content
- Apply blur effect to identified suspicious text segments
- Display blur overlay with semi-transparent background
- Provide'Tap to reveal' option for blurred content
- Show warning icon next to blurred text
- Log all blurred phrases for security review
- Allow users to manually blur/unblur specific text segments in settings

### 2.4 Message Classification
- Combine results from all three analysis modules
- Classify messages as: Safe / Suspicious / Harmful
- Apply weighted scoring algorithm
- Trigger notifications for suspicious/harmful content
\n### 2.5 Notification System
- Display real-time alerts for detected threats
- Show message preview with sender and content snippet (with blurred suspicious phrases)
- Include action buttons: Block / Cancel
- Use high-priority notification channel
- Display threat level indicator (color-coded)

### 2.6 Action Handler
- Process user actions from notifications
- Block button: mark sender as blocked and log action\n- Cancel button: dismiss notification without action
- Record all user decisions in database

### 2.7 Message Logging & History
- Store all scanned messages in local database
- Save fields: sender, content, classification, action taken, timestamp, blurred phrases
- Provide history view with filtering options
- Display threat analysis details for each message
- Support search and export functionality

### 2.8 Dashboard
- Show statistics: total messages scanned, threats detected, actions taken, phrases blurred
- Display recent activity feed
- Visualize threat distribution (pie chart or bar graph)\n- Quick access to message history\n
## 3. Technical Implementation

### 3.1 Message Object Structure
```java
class Message {\n    String sender;
    String content;
    List<String> attachments;
    Date timestamp;\n    String classification;
    double threatScore;
    List<BlurredPhrase> blurredPhrases;
}\n\nclass BlurredPhrase {
    String phrase;
    int startIndex;
    int endIndex;\n    boolean isRevealed;
}
```\n
### 3.2 Database Schema
```sql\nCREATE TABLE messages (
    id INTEGER PRIMARY KEY,
    sender TEXT,
    content TEXT,
    classification TEXT,
    action_taken TEXT,
    threat_score REAL,
    blurred_phrases TEXT,
    timestamp DATETIME
);
```

### 3.3 Text Blurring Implementation
- Use SpannableString with custom BlurMaskFilter for blur effect
- Apply ReplacementSpan for clickable blur regions
- Implement touch listener for reveal/hide functionality
- Store blur state in message object

### 3.4 VirusTotal API Response Handling
- Parse JSON response format
- Extract malicious/suspicious flags
- Display detection engine names
- Handle API rate limits and errors

### 3.5 Parallel Processing
- Run keyword matching, file analysis, and VirusTotal scan concurrently
- Aggregate results before classification
- Optimize performance with background threads

## 4. User Interface

### 4.1 Main Screen
- Message generation button
- Real-time message feed with blurred suspicious content
- Threat indicator badges\n- Navigation to history and settings\n
### 4.2 Message Detail View
- Full message content with blurred suspicious phrases
- Tap-to-reveal functionality for blurred text
- Threat analysis breakdown
- VirusTotal scan results
- Action buttons (Block/Allow)
\n### 4.3 History Screen
- Chronological list of scanned messages
- Filter by classification (All/Safe/Suspicious/Harmful)
- Search functionality
- Detailed view on tap
- Visual indicator for messages with blurred content

### 4.4 Settings
- Configure threat detection thresholds
- Manage blocked senders list
- Enable/disable notification types
- VirusTotal API key configuration\n- Toggle automatic text blurring on/off
- Customize blur intensity level

## 5. Design Style

- **Color Scheme**: Primary color #2196F3 (blue) for safe elements, #FF5722 (red-orange) for threats, #FFC107 (amber) for warnings, #9E9E9E (gray) for blurred content overlay, with white background and #F5F5F5 (light gray) for cards
- **Layout**: Card-based design with clear visual hierarchy, floating action button for message generation, bottom navigation for main sections
- **Typography**: Roboto font family, bold headers for threat levels, monospace for technical details like hashes, italic style for blurred text placeholders
- **Icons**: Material Design icons with color-coded threat indicators (green checkmark for safe, yellow warning triangle for suspicious, red shield for malicious), eye icon for reveal/hide blurred content
- **Blur Effect**: Gaussian blur with 10px radius, semi-transparent gray overlay (#9E9E9E with 70% opacity),dashed border around blurred regions, subtle pulse animation on tap
- **Visual Feedback**: Smooth transitions between screens, ripple effects on buttons, progress indicators during VirusTotal scans, toast messages for user actions, fade-in animation when revealing blurred text
- **Notification Design**: Expandable notifications with large icon showing threat level, action buttons with contrasting colors, message preview with sender name highlighted and suspicious phrases blurred