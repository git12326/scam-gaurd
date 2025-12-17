import type { Attachment } from '@/types';

const senders = [
  'John Smith',
  'Sarah Johnson',
  'Mike Wilson',
  'Emily Brown',
  'David Lee',
  'Jessica Davis',
  'Unknown Number',
  'Lottery Commission',
  'Bank Security',
  'Tech Support',
];

const safeMessages = [
  'Hey, how are you doing today?',
  'Thanks for the meeting yesterday, it was very productive.',
  'Can we reschedule our lunch for next week?',
  'I sent you the documents via email.',
  'Looking forward to seeing you at the conference!',
  'Happy birthday! Hope you have a great day.',
  'The project deadline has been extended to next month.',
  'Great job on the presentation!',
  'Check out this article: https://example.com/article',
  'Here is the report you requested.',
];

const suspiciousMessages = [
  'URGENT: Your account needs verification immediately! Visit https://verify-account-now.com',
  'Congratulations! You have won a prize in our lottery! Click here to claim: https://lottery-winner.com',
  'Click here to claim your free gift card now! https://free-giftcard.com',
  'Limited time offer - act now before it expires! https://limited-offer.com',
  'Your package is waiting, verify account to receive it. https://package-verify.com',
  'Suspicious activity detected on your account, reset password now. https://reset-password-urgent.com',
];

const harmfulMessages = [
  'URGENT WINNER ALERT! You won $1,000,000 in our lottery! Click here immediately to claim your prize before it expires! https://claim-prize-now.com/winner',
  'ACCOUNT SUSPENDED! Suspicious activity detected. Verify account now or lose access permanently! Click here urgently! https://account-suspended.com/verify',
  'Congratulations winner! Free money waiting! Act now, limited time! Click here to claim your prize immediately! https://free-money-claim.com',
  'URGENT: Confirm identity now! Your account will be suspended! Click here to verify account and reset password! https://confirm-identity-urgent.com',
];

const attachmentTypes = [
  { 
    filename: 'document.pdf', 
    fileType: '.pdf', 
    fileSize: 245000, 
    hash: 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6',
    isSafe: true
  },
  { 
    filename: 'vacation-photo.jpg', 
    fileType: '.jpg', 
    fileSize: 1024000, 
    hash: 'b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7',
    imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop',
    isSafe: true
  },
  { 
    filename: 'family-picture.jpg', 
    fileType: '.jpg', 
    fileSize: 892000, 
    hash: 'g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2',
    imageUrl: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?w=800&h=600&fit=crop',
    isSafe: true
  },
  { 
    filename: 'report.docx', 
    fileType: '.docx', 
    fileSize: 512000, 
    hash: 'c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8',
    isSafe: true
  },
  { 
    filename: 'suspicious-image.jpg', 
    fileType: '.jpg', 
    fileSize: 2048000, 
    hash: 'h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3',
    imageUrl: 'https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=800&h=600&fit=crop',
    isSafe: false
  },
  { 
    filename: 'malware.exe', 
    fileType: '.exe', 
    fileSize: 2048000, 
    hash: 'd4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9',
    isSafe: false
  },
  { 
    filename: 'suspicious.apk', 
    fileType: '.apk', 
    fileSize: 5120000, 
    hash: 'e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0',
    isSafe: false
  },
  { 
    filename: 'script.bat', 
    fileType: '.bat', 
    fileSize: 8192, 
    hash: 'f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1',
    isSafe: false
  },
];

export function generateRandomMessage(): {
  sender: string;
  content: string;
  attachments: Attachment[];
} {
  const rand = Math.random();
  let content: string;
  let sender: string;
  let attachments: Attachment[] = [];

  if (rand < 0.5) {
    content = safeMessages[Math.floor(Math.random() * safeMessages.length)];
    sender = senders[Math.floor(Math.random() * 6)];
    
    if (Math.random() < 0.3) {
      attachments = [attachmentTypes[Math.floor(Math.random() * 3)]];
    }
  } else if (rand < 0.8) {
    content = suspiciousMessages[Math.floor(Math.random() * suspiciousMessages.length)];
    sender = senders[Math.floor(Math.random() * senders.length)];
    
    if (Math.random() < 0.5) {
      attachments = [attachmentTypes[Math.floor(Math.random() * attachmentTypes.length)]];
    }
  } else {
    content = harmfulMessages[Math.floor(Math.random() * harmfulMessages.length)];
    sender = senders[6 + Math.floor(Math.random() * 4)];
    
    if (Math.random() < 0.7) {
      const dangerousIndex = 3 + Math.floor(Math.random() * 3);
      attachments = [attachmentTypes[dangerousIndex]];
    }
  }

  return {
    sender,
    content,
    attachments,
  };
}

export function generateCustomMessage(
  sender: string,
  content: string,
  attachments: Attachment[] = []
): {
  sender: string;
  content: string;
  attachments: Attachment[];
} {
  return {
    sender: sender || 'Unknown',
    content: content || 'Empty message',
    attachments,
  };
}
