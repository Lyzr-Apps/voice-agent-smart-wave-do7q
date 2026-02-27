// SchoolConnect shared types and mock data

export type Screen = 'voice' | 'dashboard' | 'knowledge'

export type QueryType = 'Admissions' | 'Attendance' | 'Fees' | 'Progress' | 'General' | 'Emergency'
export type CallStatus = 'Completed' | 'Escalated' | 'Missed'

export interface CallLog {
  id: string
  dateTime: string
  callerNumber: string
  queryType: QueryType
  duration: string
  status: CallStatus
  transcript: string
  studentName?: string
  studentClass?: string
}

export interface TranscriptEntry {
  role: string
  text: string
  timestamp: string
}

export const QUERY_TYPE_COLORS: Record<QueryType, string> = {
  Admissions: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Attendance: 'bg-blue-100 text-blue-800 border-blue-200',
  Fees: 'bg-amber-100 text-amber-800 border-amber-200',
  Progress: 'bg-purple-100 text-purple-800 border-purple-200',
  General: 'bg-gray-100 text-gray-800 border-gray-200',
  Emergency: 'bg-red-100 text-red-800 border-red-200',
}

export const STATUS_COLORS: Record<CallStatus, string> = {
  Completed: 'bg-emerald-100 text-emerald-700',
  Escalated: 'bg-amber-100 text-amber-700',
  Missed: 'bg-red-100 text-red-700',
}

export const MOCK_CALL_LOGS: CallLog[] = [
  {
    id: '1',
    dateTime: '2026-02-27 09:15 AM',
    callerNumber: '+1 (555) 234-5678',
    queryType: 'Admissions',
    duration: '4m 12s',
    status: 'Completed',
    transcript: 'Parent: Hi, I would like to know about the admission process for Grade 5.\nAssistant: Welcome to SchoolConnect Academy! For Grade 5 admissions, we require the following documents: birth certificate, previous school records, and two passport-sized photographs. The admission window is open from March 1st to April 15th.\nParent: What about the entrance test?\nAssistant: Yes, there is an aptitude assessment scheduled for the last week of March. I can help you register for a slot. Would you like to proceed?',
    studentName: 'Aiden Parker',
    studentClass: 'Grade 5',
  },
  {
    id: '2',
    dateTime: '2026-02-27 09:42 AM',
    callerNumber: '+1 (555) 345-6789',
    queryType: 'Attendance',
    duration: '2m 05s',
    status: 'Completed',
    transcript: 'Parent: Good morning, I am calling to report my daughter Maya absent today. She has a fever.\nAssistant: I have noted the absence for Maya. Could you please confirm her class and section?\nParent: She is in Grade 3, Section B.\nAssistant: Thank you. Maya in Grade 3B has been marked absent for today, February 27th. I hope she recovers soon.',
    studentName: 'Maya Thompson',
    studentClass: 'Grade 3B',
  },
  {
    id: '3',
    dateTime: '2026-02-27 10:08 AM',
    callerNumber: '+1 (555) 456-7890',
    queryType: 'Fees',
    duration: '3m 30s',
    status: 'Completed',
    transcript: 'Parent: I wanted to check on the fee payment deadline for this semester.\nAssistant: The fee payment deadline for the Spring 2026 semester is March 15th. The total amount due is $2,450. Would you like me to share the payment options?\nParent: Yes, please.\nAssistant: You can pay via bank transfer, online portal, or at the school office. A 5% early payment discount is available until March 5th.',
    studentName: 'Liam Chen',
    studentClass: 'Grade 7A',
  },
  {
    id: '4',
    dateTime: '2026-02-27 10:30 AM',
    callerNumber: '+1 (555) 567-8901',
    queryType: 'Emergency',
    duration: '1m 45s',
    status: 'Escalated',
    transcript: 'Parent: This is urgent! My child has a severe peanut allergy and I just found out the cafeteria is serving peanut dishes today.\nAssistant: I understand the urgency. I am escalating this immediately to the school nurse and cafeteria supervisor. Your child is in which class?\nParent: Grade 2, Section A. Her name is Sophie.\nAssistant: I have flagged this with the health team. They will ensure Sophie is kept safe. Someone from the school will call you back within 5 minutes.',
    studentName: 'Sophie Martin',
    studentClass: 'Grade 2A',
  },
  {
    id: '5',
    dateTime: '2026-02-27 11:05 AM',
    callerNumber: '+1 (555) 678-9012',
    queryType: 'Progress',
    duration: '5m 18s',
    status: 'Completed',
    transcript: 'Parent: Hi, I would like to get an update on my son Jake progress in Mathematics this term.\nAssistant: Let me check Jake records. Jake in Grade 6B has scored an average of 82% in Mathematics this term, up from 76% last term. His teacher noted strong improvement in algebra.\nParent: That is great. Any areas for improvement?\nAssistant: The teacher recommends more practice in geometry and word problems. I can share the detailed progress report via email if you would like.',
    studentName: 'Jake Wilson',
    studentClass: 'Grade 6B',
  },
  {
    id: '6',
    dateTime: '2026-02-27 11:35 AM',
    callerNumber: '+1 (555) 789-0123',
    queryType: 'General',
    duration: '1m 52s',
    status: 'Completed',
    transcript: 'Parent: What time does the school close on Fridays?\nAssistant: SchoolConnect Academy closes at 1:30 PM on Fridays. The regular closing time for Monday through Thursday is 3:00 PM.\nParent: And when is the next parent-teacher meeting?\nAssistant: The next parent-teacher conference is scheduled for March 14th, from 9:00 AM to 1:00 PM.',
  },
  {
    id: '7',
    dateTime: '2026-02-26 02:15 PM',
    callerNumber: '+1 (555) 890-1234',
    queryType: 'Admissions',
    duration: '3m 08s',
    status: 'Completed',
    transcript: 'Parent: We are relocating from another city. Can my child join mid-term?\nAssistant: Yes, we do accept mid-term transfers subject to seat availability. For which grade?\nParent: Grade 4.\nAssistant: We currently have openings in Grade 4. You will need to submit transfer certificate, previous report cards, and fill the lateral entry form. Shall I email you the checklist?',
    studentName: 'Emma Rodriguez',
    studentClass: 'Grade 4',
  },
  {
    id: '8',
    dateTime: '2026-02-26 03:40 PM',
    callerNumber: '+1 (555) 901-2345',
    queryType: 'Fees',
    duration: '2m 22s',
    status: 'Completed',
    transcript: 'Parent: I made the fee payment last week but have not received a receipt.\nAssistant: Let me check on that. Could you provide the student name and payment reference?\nParent: Noah Kim, Grade 8A. Reference number FP-2026-4521.\nAssistant: I found the payment. The receipt was generated but there was an email delivery issue. I am resending it now to your registered email address.',
    studentName: 'Noah Kim',
    studentClass: 'Grade 8A',
  },
  {
    id: '9',
    dateTime: '2026-02-26 04:10 PM',
    callerNumber: '+1 (555) 012-3456',
    queryType: 'Attendance',
    duration: '1m 30s',
    status: 'Completed',
    transcript: 'Parent: My son will be absent for the next three days due to a family function.\nAssistant: Noted. Could you confirm the student details?\nParent: Ryan Patel, Grade 5C.\nAssistant: Ryan Patel, Grade 5C has been marked for planned absence from February 27 to March 1. Please submit a written leave application when he returns.',
    studentName: 'Ryan Patel',
    studentClass: 'Grade 5C',
  },
  {
    id: '10',
    dateTime: '2026-02-25 09:30 AM',
    callerNumber: '+1 (555) 123-4567',
    queryType: 'General',
    duration: '2m 48s',
    status: 'Missed',
    transcript: 'Call was not answered. Voicemail left by parent requesting callback regarding school bus route changes.',
  },
  {
    id: '11',
    dateTime: '2026-02-25 11:20 AM',
    callerNumber: '+1 (555) 234-5679',
    queryType: 'Emergency',
    duration: '2m 10s',
    status: 'Escalated',
    transcript: 'Parent: My child fell during PE class and the school has not called me yet.\nAssistant: I sincerely apologize for the delay. Let me connect you with the school nurse immediately. Which child are you inquiring about?\nParent: Olivia Grant, Grade 6A.\nAssistant: I am transferring you to the nurse station now. Please stay on the line.',
    studentName: 'Olivia Grant',
    studentClass: 'Grade 6A',
  },
  {
    id: '12',
    dateTime: '2026-02-25 01:45 PM',
    callerNumber: '+1 (555) 345-6780',
    queryType: 'Progress',
    duration: '4m 05s',
    status: 'Completed',
    transcript: 'Parent: Can you share the mid-term results for my daughter in Science?\nAssistant: Sure. Zara Ahmed in Grade 9B scored 88% in Physics, 91% in Chemistry, and 85% in Biology. Her overall Science average is 88%, placing her in the top 15% of her class.\nParent: Wonderful, thank you!\nAssistant: You are welcome! Her teachers also recommend she consider the upcoming Science Olympiad tryouts.',
    studentName: 'Zara Ahmed',
    studentClass: 'Grade 9B',
  },
]

export const MOCK_STATS = {
  totalCalls: 147,
  totalChange: '+12%',
  admissions: 43,
  admissionsChange: '+8%',
  attendance: 38,
  attendanceChange: '-3%',
  fees: 31,
  feesChange: '+15%',
  escalations: 7,
  escalationsChange: '-20%',
}
