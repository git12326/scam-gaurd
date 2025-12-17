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
];

const suspiciousMessages = [
  'URGENT: Your account needs verification immediately!',
  'Congratulations! You have won a prize in our lottery!',
  'Click here to claim your free gift card now!',
  'Limited time offer - act now before it expires!',
  'Your package is waiting, verify account to receive it.',
  'Suspicious activity detected on your account, reset password now.',
];

const harmfulMessages = [
  'URGENT WINNER ALERT! You won $1,000,000 in our lottery! Click here immediately to claim your prize before it expires!',
  'ACCOUNT SUSPENDED! Suspicious activity detected. Verify account now or lose access permanently! Click here urgently!',
  'Congratulations winner! Free money waiting! Act now, limited time! Click here to claim your prize immediately!',
  'URGENT: Confirm identity now! Your account will be suspended! Click here to verify account and reset password!',
];

const attachmentTypes = [
  { filename: 'document.pdf', fileType: '.pdf', fileSize: 245000 },
  { filename: 'image.jpg', fileType: '.jpg', fileSize: 1024000 },
  { filename: 'report.docx', fileType: '.docx', fileSize: 512000 },
  { filename: 'malware.exe', fileType: '.exe', fileSize: 2048000 },
  { filename: 'suspicious.apk', fileType: '.apk', fileSize: 5120000 },
  { filename: 'script.bat', fileType: '.bat', fileSize: 8192 },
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
