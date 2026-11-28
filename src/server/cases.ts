import type { CaseData } from '../shared/types.ts';

// Every case: 5 suspects, 4 pieces of evidence. Evidence 1 is free.
// Design rule: each piece narrows the field, and all four together point to exactly one person.
export const CASES: CaseData[] = [
  {
    title: 'The Midnight Payroll Switch',
    location: 'Harlow & Finch Accounting',
    briefing:
      "At 11:52 PM someone changed the CFO's direct deposit to an unknown bank account. The change was made over the company VPN using the shared payroll login.",
    suspects: [
      { id: 'a', name: 'Dana Reyes', role: 'Payroll Clerk', note: 'Knows the shared payroll password.' },
      { id: 'b', name: 'Marcus Webb', role: 'IT Administrator', note: 'Says he only logged in to restart a server.' },
      { id: 'c', name: 'Priya Nair', role: 'Finance Intern', note: 'Has no VPN account yet.' },
      { id: 'd', name: 'Tom Okafor', role: 'Night Security', note: 'Works on-site; never uses the VPN.' },
      { id: 'e', name: 'Lena Fischer', role: "CFO's Assistant", note: "Handles the CFO's paperwork." },
    ],
    evidence: [
      {
        kind: 'log',
        title: 'VPN Sessions Started',
        source: 'Firewall log, 11:30 PM to midnight',
        columns: ['Time', 'User'],
        rows: [
          ['11:41 PM', 'dreyes'],
          ['11:48 PM', 'mwebb'],
          ['11:50 PM', 'lfischer'],
        ],
      },
      {
        kind: 'meta',
        title: 'Payroll Change Record',
        source: 'HR system audit trail',
        rows: [
          ['Field', 'Direct deposit account'],
          ['Changed at', '11:52:07 PM'],
          ['Account used', 'payroll_svc (shared)'],
          ['Source IP', '10.8.0.23'],
        ],
      },
      {
        kind: 'log',
        title: 'VPN Address Assignments',
        source: 'VPN server lease table',
        columns: ['IP', 'User', 'Held'],
        rows: [
          ['10.8.0.14', 'dreyes', '11:41 PM – 12:20 AM'],
          ['10.8.0.23', 'mwebb', '11:48 PM – 11:49 PM'],
          ['10.8.0.23', 'lfischer', '11:50 PM – 12:14 AM'],
        ],
      },
      {
        kind: 'chat',
        title: 'Recovered Messages',
        source: "Deleted texts from a work phone",
        lines: [
          { from: 'Lena', time: '11:53 PM', text: "it's done. new account is in.", deleted: true },
          { from: 'Unknown', time: '11:55 PM', text: 'payday is friday. delete this.', deleted: true },
        ],
      },
    ],
    culprit: 'e',
    solution:
      'Only Dana, Marcus and Lena were on the VPN. The change came from 10.8.0.23, but Marcus gave that address back at 11:49. At 11:52 it belonged to Lena, and her deleted texts confirm it.',
  },
  {
    title: 'The Leaked Final Exam',
    location: 'Ridgemont College, Science Building',
    briefing:
      'A photo of the chemistry final appeared in a class group chat at 9:14 PM, the night before the exam. The photo was taken in the copy room, Room 214.',
    suspects: [
      { id: 'a', name: 'Ava Brooks', role: 'Student', note: 'Was failing the class.' },
      { id: 'b', name: 'Jordan Kim', role: 'Teaching Assistant', note: 'Printed exam copies that evening.' },
      { id: 'c', name: 'Ray Duncan', role: 'Building Custodian', note: 'Cleans the second floor at night.' },
      { id: 'd', name: 'Grace Lin', role: 'Department Admin', note: 'Has a key to every room.' },
      { id: 'e', name: 'Leo Martins', role: 'Student', note: 'Posted the photo first, says it was forwarded to him.' },
    ],
    evidence: [
      {
        kind: 'meta',
        title: 'Photo Metadata (EXIF)',
        source: 'Original image file',
        rows: [
          ['Taken', '6:42 PM'],
          ['Camera', 'iPhone 13'],
          ['GPS', 'Science Building, 2nd floor'],
          ['Edited', 'No'],
        ],
      },
      {
        kind: 'log',
        title: 'Room 214 Badge Access',
        source: 'Door controller',
        columns: ['Name', 'In', 'Out'],
        rows: [
          ['Grace Lin', '5:55 PM', '6:10 PM'],
          ['Jordan Kim', '6:30 PM', '6:50 PM'],
          ['Ray Duncan', '6:38 PM', '7:20 PM'],
        ],
      },
      {
        kind: 'log',
        title: 'Campus Wi-Fi Devices, 6:40–6:45 PM',
        source: 'Access point AP-SCI-2F',
        columns: ['Device', 'Owner'],
        rows: [
          ['iPhone 13', 'jkim (Jordan Kim)'],
          ['Galaxy S23', 'rduncan (Ray Duncan)'],
          ['iPad Air', 'ebrooks (Ava Brooks), library wing'],
        ],
      },
      {
        kind: 'chat',
        title: 'Group Chat Export',
        source: 'Chem 201 study group',
        lines: [
          { from: 'j.k.labs', time: '9:13 PM', text: '(account created 9:10 PM)' },
          { from: 'j.k.labs', time: '9:14 PM', text: '[image] you did not get this from me', deleted: true },
          { from: 'Leo', time: '9:16 PM', text: 'reposting before it gets deleted lol' },
        ],
      },
    ],
    culprit: 'b',
    solution:
      'The photo was taken at 6:42 PM. Only Jordan and Ray were inside Room 214 then. The camera was an iPhone 13, and the only iPhone 13 on that floor belonged to Jordan. The "j.k.labs" account was made minutes before the leak.',
  },
  {
    title: 'The Deleted Camera Footage',
    location: 'Delmar Logistics Warehouse',
    briefing:
      'A truckload of electronics went missing overnight, and 30 minutes of security footage (2:00–2:30 AM) was deleted at 3:05 AM from inside the warehouse office.',
    suspects: [
      { id: 'a', name: 'Carla Diaz', role: 'Night Manager', note: 'Was doing paperwork in the office.' },
      { id: 'b', name: 'Ben Ortiz', role: 'Forklift Driver', note: 'Clocked out at 2:45 AM.' },
      { id: 'c', name: 'Sam Patel', role: 'IT Contractor', note: 'Installed the camera system. Works remotely.' },
      { id: 'd', name: 'Nora Quinn', role: 'Security Guard', note: 'Does rounds every hour.' },
      { id: 'e', name: 'Kyle Brandt', role: "Owner's Nephew", note: 'Dropped by "to grab his jacket."' },
    ],
    evidence: [
      {
        kind: 'log',
        title: 'Camera Recorder Admin Log',
        source: 'NVR system',
        columns: ['Time', 'Action', 'From'],
        rows: [
          ['3:04 AM', 'Login: admin', '192.168.1.50 (office Wi-Fi)'],
          ['3:05 AM', 'Delete 02:00–02:30', '192.168.1.50'],
          ['3:06 AM', 'Logout', '192.168.1.50'],
        ],
      },
      {
        kind: 'log',
        title: 'Office Door Badges',
        source: 'Access control',
        columns: ['Name', 'In', 'Out'],
        rows: [
          ['Carla Diaz', '2:58 AM', '3:12 AM'],
          ['Nora Quinn', '3:01 AM', '3:03 AM'],
          ['Kyle Brandt', '3:02 AM', '3:09 AM'],
        ],
      },
      {
        kind: 'log',
        title: 'Office Wi-Fi Clients',
        source: 'Router DHCP table, 3:00–3:10 AM',
        columns: ['IP', 'Device name'],
        rows: [
          ['192.168.1.44', 'Carla-iPhone'],
          ['192.168.1.50', 'KB-Galaxy-S22'],
          ['192.168.1.61', 'NQ-Pixel7'],
        ],
      },
      {
        kind: 'chat',
        title: 'Recovered Messages',
        source: 'Cloud backup of a phone',
        lines: [
          { from: 'Kyle', time: '3:15 AM', text: 'footage is gone. relax about the truck', deleted: true },
          { from: 'Mikey', time: '3:16 AM', text: 'good. same spot saturday' },
        ],
      },
    ],
    culprit: 'e',
    solution:
      'The deletion happened at 3:05 from 192.168.1.50 on office Wi-Fi. Nora had left at 3:03, so only Carla and Kyle were in the office. The router shows .50 was "KB-Galaxy-S22," which is Kyle\'s phone.',
  },
  {
    title: 'The Hijacked Bakery Instagram',
    location: 'Sugarloaf Bakery, Fishtown',
    briefing:
      "At 4:20 PM the bakery's Instagram started posting crypto scams. Someone logged in at 4:02 PM and changed the password using the account's recovery email.",
    suspects: [
      { id: 'a', name: 'Mia Tran', role: 'Cashier', note: 'Only brings her iPhone to work.' },
      { id: 'b', name: 'Derek Shaw', role: 'Former Employee', note: 'Quit in August after an argument.' },
      { id: 'c', name: 'Omar Haddad', role: 'Marketing Freelancer', note: 'In Chicago all week for a client.' },
      { id: 'd', name: 'Jake Ruiz', role: 'Delivery Driver', note: 'Never had any account passwords.' },
      { id: 'e', name: 'Linda Choi', role: 'Rival Bakery Owner', note: 'Left a 1-star review last month.' },
    ],
    evidence: [
      {
        kind: 'meta',
        title: 'Instagram Login Alert',
        source: "Owner's email inbox",
        rows: [
          ['Time', '4:02 PM'],
          ['Device', 'Chrome on Windows'],
          ['IP', '98.114.22.7'],
          ['Location', 'Philadelphia, PA'],
        ],
      },
      {
        kind: 'note',
        title: 'Recovery Email Check',
        source: 'Account settings',
        text: 'The password reset went to sugarloaf.orders@gmail.com, an old inbox nobody updated. Only three people ever had that password: Mia, Derek, and Omar.',
      },
      {
        kind: 'log',
        title: 'Bakery Wi-Fi Devices, 3:55–4:10 PM',
        source: 'Router (public IP 98.114.22.7)',
        columns: ['Network', 'Device', 'Connected'],
        rows: [
          ['Staff', 'POS-Terminal-1', 'all day'],
          ['Staff', "Mia's iPhone", '9:00 AM – now'],
          ['Guest', 'DESKTOP-DS77 (Windows)', '3:58 – 4:06 PM'],
        ],
      },
      {
        kind: 'chat',
        title: 'Recovered Messages',
        source: 'Screenshot sent to the owner by a friend',
        lines: [
          { from: 'Derek', time: '4:07 PM', text: 'parked out front. their guest wifi password is still the same lol' },
          { from: 'Derek', time: '4:21 PM', text: 'check their insta' },
        ],
      },
    ],
    culprit: 'b',
    solution:
      "The login came from the bakery's own internet connection, so Omar in Chicago is out. Only Mia, Derek and Omar knew the recovery inbox password. The login used a Windows PC on the guest Wi-Fi, and Mia only had her iPhone. That leaves Derek, sitting in his car out front.",
  },
  {
    title: 'The Anonymous Printout',
    location: 'Kessler Insurance, 9th Floor',
    briefing:
      'A threatening note was found on the shared office printer at 8:47 AM. It was printed from hot-desk workstation WS-114, which anyone on the floor can use.',
    suspects: [
      { id: 'a', name: 'Rachel Moore', role: 'Claims Adjuster', note: 'Recently passed over for promotion.' },
      { id: 'b', name: 'Victor Hale', role: 'Sales Lead', note: 'Booked desk 114 for the morning.' },
      { id: 'c', name: 'Paul Becker', role: 'Team Manager', note: 'Arrives early most days.' },
      { id: 'd', name: 'Simone Okoye', role: 'Analyst', note: 'Filed an HR complaint last week.' },
      { id: 'e', name: 'Hana Sato', role: 'Receptionist', note: 'Opens the front desk at 9.' },
    ],
    evidence: [
      {
        kind: 'log',
        title: 'Printer Queue',
        source: 'Floor 9 printer',
        columns: ['Time', 'Document', 'From'],
        rows: [
          ['8:31 AM', 'Q3_claims.xlsx', 'WS-102'],
          ['8:47 AM', 'note.docx (1 page)', 'WS-114'],
        ],
      },
      {
        kind: 'log',
        title: 'Building Entry Badges',
        source: 'Lobby turnstiles',
        columns: ['Name', 'Entered'],
        rows: [
          ['Paul Becker', '8:20 AM'],
          ['Rachel Moore', '8:40 AM'],
          ['Simone Okoye', '8:45 AM'],
          ['Hana Sato', '9:05 AM'],
          ['Victor Hale', '9:15 AM'],
        ],
      },
      {
        kind: 'meta',
        title: 'Calendar Entry',
        source: "Paul Becker's Outlook",
        rows: [
          ['Event', 'Weekly claims review'],
          ['Time', '8:30 – 9:30 AM'],
          ['Room', 'Conference B (6 attendees)'],
          ['Recording', 'Paul on camera the whole time'],
        ],
      },
      {
        kind: 'meta',
        title: 'Document Properties',
        source: 'note.docx, recovered from WS-114 temp folder',
        rows: [
          ['Created', '8:44 AM'],
          ['Author', 'S. Okoye'],
          ['Last modified by', 'S. Okoye'],
          ['Template', 'Normal.dotm (synced from OneDrive)'],
        ],
      },
    ],
    culprit: 'd',
    solution:
      "At 8:47 only Paul, Rachel and Simone were in the building. Paul was on camera in a meeting. The note's file properties carry the author name from Simone's synced Word settings.",
  },
  {
    title: 'The Stolen Game Skins',
    location: 'Apartment 3F, Spruce Street',
    briefing:
      "Overnight, Noah's rare game items worth $2,300 were traded away to a stranger. The trade was confirmed at 1:13 AM with the authenticator app on Noah's own phone, which was charging in the living room.",
    suspects: [
      { id: 'a', name: 'Ethan Walsh', role: 'Roommate', note: 'Knows Noah\'s phone PIN.' },
      { id: 'b', name: 'Zoe Park', role: 'Roommate', note: 'Was up late studying.' },
      { id: 'c', name: 'Carlos Vega', role: 'Friend sleeping on the couch', note: 'Stayed over after game night.' },
      { id: 'd', name: 'Mei Chen', role: 'Friend', note: 'Left the apartment at 11 PM.' },
      { id: 'e', name: 'Dev Raman', role: 'Neighbor', note: 'Works night shifts at the hospital.' },
    ],
    evidence: [
      {
        kind: 'log',
        title: 'Trade History',
        source: 'Game platform',
        columns: ['Time', 'Event'],
        rows: [
          ['1:11 AM', 'Trade offer to xX_n1ghtowl_Xx'],
          ['1:13 AM', 'Confirmed on mobile authenticator'],
          ['1:13 AM', '14 items sent'],
        ],
      },
      {
        kind: 'note',
        title: 'Building Door Log',
        source: 'Front door smart lock',
        text: 'Front door opened at 11:02 PM (Mei leaving) and 6:40 AM (Dev coming home from his shift). No other entries overnight, so only the people inside the apartment could have touched the phone.',
      },
      {
        kind: 'log',
        title: "Noah's Phone: Screen Time",
        source: 'iOS usage report, 1:05–1:20 AM',
        columns: ['Time', 'App'],
        rows: [
          ['1:09 AM', 'Unlocked'],
          ['1:12 AM', 'Authenticator'],
          ['1:15 AM', 'Instagram: switched to @carlos.vega.ph'],
          ['1:16 AM', 'Locked'],
        ],
      },
      {
        kind: 'meta',
        title: 'Buyer Account Info',
        source: 'Platform response to police request',
        rows: [
          ['Account', 'xX_n1ghtowl_Xx'],
          ['Created', '3 days ago'],
          ['Email', 'c.vega.alt@proton.me'],
          ['Items listed for sale', '14 (same items)'],
        ],
      },
    ],
    culprit: 'c',
    solution:
      "Mei had left and Dev wasn't home, so it was someone inside. On Noah's phone, right after the trade, someone switched Instagram to @carlos.vega.ph. Carlos forgot to log out of his own account. The buyer email matches.",
  },
  {
    title: 'The Fake Vendor Invoice',
    location: 'Northgate Supply Co.',
    briefing:
      'Accounts payable paid an $8,400 invoice that looked like it came from Brightline Supplies. It came from a lookalike domain, brightline-supp1ies.com.',
    suspects: [
      { id: 'a', name: 'Nina Patel', role: 'Accounts Payable Clerk', note: 'Only uses her office Windows PC.' },
      { id: 'b', name: 'Gus Romero', role: 'Office Manager', note: 'Approves invoices over $5,000.' },
      { id: 'c', name: 'Holly Grant', role: 'Brightline Sales Rep', note: 'At a trade show in Las Vegas.' },
      { id: 'd', name: 'Ivan Petrov', role: 'IT Administrator', note: 'Manages the mail server.' },
      { id: 'e', name: 'Tariq Ali', role: 'Intern', note: 'Started on Monday.' },
    ],
    evidence: [
      {
        kind: 'note',
        title: 'Finance Memo',
        source: 'Internal review',
        text: "The fake invoice copied Brightline's real template and quoted purchase order #4471 exactly. PO #4471 was only ever emailed to Nina, Gus, and Holly.",
      },
      {
        kind: 'meta',
        title: 'Invoice PDF Properties',
        source: 'Attachment metadata',
        rows: [
          ['Created', 'Nov 4, 11:48 PM'],
          ['Creator app', 'Pages 13.1'],
          ['OS', 'macOS 14'],
          ['Author', '(blank)'],
        ],
      },
      {
        kind: 'log',
        title: "Holly's Laptop Power Log",
        source: 'Provided by Brightline IT',
        columns: ['Time', 'Event'],
        rows: [
          ['Nov 4, 10:52 PM', 'Sleep (lid closed)'],
          ['Nov 5, 6:41 AM', 'Wake'],
        ],
      },
      {
        kind: 'meta',
        title: 'Receiving Bank Account',
        source: 'Bank fraud department',
        rows: [
          ['Opened', 'Nov 2'],
          ['Bank', 'Lakeview Credit Union'],
          ['Holder', 'Gustavo Romero, DBA "Brightline Supply"'],
        ],
      },
    ],
    culprit: 'b',
    solution:
      "Only Nina, Gus and Holly had PO #4471. The PDF was made on a Mac, and Nina only uses Windows. Holly's laptop was asleep when the file was created. That leaves Gus, and the bank account is in his name.",
  },
  {
    title: 'The Smart Lock Burglary',
    location: 'Unit 5B, Graduate Hospital',
    briefing:
      "Jess's laptop vanished from her apartment on Tuesday afternoon. The smart lock shows the door was opened from the outside keypad at 2:14 PM and locked again at 2:31 PM.",
    suspects: [
      { id: 'a', name: 'Fiona Burke', role: 'Dog Walker', note: 'Walks Jess\'s dog every weekday afternoon.' },
      { id: 'b', name: 'Gabe Moss', role: 'House Cleaner', note: 'Cleans on Thursdays.' },
      { id: 'c', name: 'Hector Ruiz', role: 'Neighbor', note: 'Watered her plants in the summer.' },
      { id: 'd', name: 'Iris Cole', role: 'Ex-girlfriend', note: 'Her personal code was deleted in September.' },
      { id: 'e', name: 'Jim Kowalski', role: 'Landlord', note: 'Has a physical master key only.' },
    ],
    evidence: [
      {
        kind: 'log',
        title: 'Smart Lock History',
        source: 'Lock app',
        columns: ['Time', 'Event', 'Method'],
        rows: [
          ['2:14 PM', 'Unlocked', 'Keypad: code "Helpers"'],
          ['2:31 PM', 'Locked', 'Keypad'],
        ],
      },
      {
        kind: 'note',
        title: 'Code Sharing History',
        source: "Jess's text messages",
        text: 'Jess created the "Helpers" code in June and texted it to Fiona, Gabe, and Hector. She never changed it.',
      },
      {
        kind: 'meta',
        title: 'Dog Walk GPS Report',
        source: "Fiona's walking app",
        rows: [
          ['Walk start', '1:58 PM, picked up dog'],
          ['Route', 'Fairmount Park loop, 2.1 mi away'],
          ['Walk end', '2:52 PM'],
          ['Photos', '3 photos at the park, 2:20 PM'],
        ],
      },
      {
        kind: 'meta',
        title: 'Pawn Shop Record',
        source: 'Lucky Pawn, Passyunk Ave',
        rows: [
          ['Item', 'MacBook Pro 14" (serial matches)'],
          ['Received', 'Tuesday, 4:05 PM'],
          ['Seller ID', 'PA license, Gabriel Moss'],
        ],
      },
    ],
    culprit: 'b',
    solution:
      'The door was opened with the "Helpers" code, which only Fiona, Gabe and Hector had. Fiona was in the park with the dog at the time. The laptop showed up at a pawn shop two hours later, sold by Gabriel Moss.',
  },
  {
    title: 'The Midnight Grade Change',
    location: 'Ridgemont College',
    briefing:
      "At 3:12 AM, Brandon Lee's failing Calculus grade was changed from 61 to 94 in the learning system. The change used TA Tess Kaplan's account.",
    suspects: [
      { id: 'a', name: 'Tess Kaplan', role: 'Teaching Assistant', note: 'Lives off campus. Fell for a phishing email last week.' },
      { id: 'b', name: 'Brandon Lee', role: 'Student (grade changed)', note: 'Lives in Hall B, Room 312.' },
      { id: 'c', name: 'Cole Rivera', role: "Brandon's Roommate", note: 'Computer science major.' },
      { id: 'd', name: 'Dr. Diane Shaw', role: 'Professor', note: 'Was at a conference in Denver.' },
      { id: 'e', name: 'Marco Bell', role: 'Resident Assistant', note: 'Lives in Hall B, Room 108.' },
    ],
    evidence: [
      {
        kind: 'meta',
        title: 'Learning System Audit',
        source: 'Gradebook change log',
        rows: [
          ['Changed', 'Brandon Lee: 61 → 94'],
          ['Time', '3:12 AM'],
          ['Account', 'tkaplan'],
          ['Source IP', '10.40.17.88 (Hall B dorm network)'],
        ],
      },
      {
        kind: 'log',
        title: 'Hall B Network Ports',
        source: 'Campus IT, 3:00–3:20 AM',
        columns: ['IP', 'Connection'],
        rows: [
          ['10.40.17.88', 'Wired port, Room 312'],
          ['10.40.17.21', 'Wired port, Room 108'],
        ],
      },
      {
        kind: 'log',
        title: 'Student ID Swipes',
        source: '24-hour fitness center',
        columns: ['Name', 'In', 'Out'],
        rows: [['Brandon Lee', '2:50 AM', '3:40 AM']],
      },
      {
        kind: 'chat',
        title: 'Recovered Messages',
        source: "Brandon's phone (handed over)",
        lines: [
          { from: 'Cole', time: '3:13 AM', text: 'done. 94. nobody checks the audit log' },
          { from: 'Cole', time: '3:13 AM', text: 'you owe me $200' },
          { from: 'Brandon', time: '3:41 AM', text: 'legend' },
        ],
      },
    ],
    culprit: 'c',
    solution:
      "The change came from the Hall B dorm network, so it was Brandon, Cole or Marco. The address was the wired port in Room 312, Brandon and Cole's room. Brandon was swiping in and out of the gym, so Cole was alone at the keyboard.",
  },
  {
    title: 'The Hackathon Sabotage',
    location: 'Liberty Hacks, Convention Hall C',
    briefing:
      "With an hour left before the deadline, Team Byteforce's GitHub repo was wiped by a force-push at 10:02 PM. It came from a login token saved on team lead Devlin's old laptop, which he left at Table 15.",
    suspects: [
      { id: 'a', name: 'Devlin Kerr', role: 'Byteforce Team Lead', note: 'Says he was in the dinner line.' },
      { id: 'b', name: 'Ruby Sato', role: 'Byteforce Teammate', note: 'Argued with Devlin about the demo.' },
      { id: 'c', name: 'Chloe Park', role: 'Byteforce Teammate', note: 'Went to grab food with Ruby.' },
      { id: 'd', name: 'Amir Hassan', role: 'Rival Team Lead', note: 'His team sits at Table 14.' },
      { id: 'e', name: 'Felix Wu', role: 'Event Organizer', note: 'Was hosting a workshop.' },
    ],
    evidence: [
      {
        kind: 'log',
        title: 'GitHub Audit Log',
        source: 'Byteforce organization',
        columns: ['Time', 'Event', 'Token'],
        rows: [
          ['10:02 PM', 'Force-push to main', '"thinkpad-old" (Devlin)'],
          ['10:02 PM', 'History rewritten', '"thinkpad-old"'],
        ],
      },
      {
        kind: 'log',
        title: 'Dinner Line Camera',
        source: 'Catering area, timestamps',
        columns: ['Person', 'In line'],
        rows: [
          ['Devlin Kerr', '9:35 – 10:20 PM'],
          ['Chloe Park', '9:45 – 10:10 PM'],
          ['Ruby Sato', '9:50 – 10:30 PM'],
        ],
      },
      {
        kind: 'meta',
        title: 'Livestream Schedule',
        source: 'Event YouTube channel',
        rows: [
          ['Session', 'Intro to APIs workshop'],
          ['Host', 'Felix Wu, live on stage'],
          ['On air', '9:45 – 10:15 PM'],
        ],
      },
      {
        kind: 'chat',
        title: 'Recovered Messages',
        source: 'Event Discord, deleted from #table-14',
        lines: [
          { from: 'amir_h', time: '10:04 PM', text: 'byteforce is not demoing tonight 💀', deleted: true },
          { from: 'amir_h', time: '10:05 PM', text: 'he left his laptop unlocked, not my fault', deleted: true },
        ],
      },
    ],
    culprit: 'd',
    solution:
      "All three Byteforce members are on camera in the dinner line at 10:02. Felix was live on stage. That leaves Amir, whose team sits right next to Table 15, and he bragged about it on Discord.",
  },
  {
    title: 'The Secret Sauce Leak',
    location: 'Marlowe Kitchen & Bar',
    briefing:
      "The restaurant's secret sauce recipe was emailed to a rival grill at 11:47 PM Saturday. It was sent from the shared kitchen email on the wall-mounted kitchen iPad.",
    suspects: [
      { id: 'a', name: 'Paolo Ricci', role: 'Sous Chef', note: 'Closed the kitchen Saturday.' },
      { id: 'b', name: 'Keisha Brown', role: 'Line Cook', note: 'Was offered a job at the rival grill.' },
      { id: 'c', name: 'Brett Lyons', role: 'General Manager', note: 'Handles the restaurant\'s accounts.' },
      { id: 'd', name: 'Luis Ortega', role: 'Dishwasher', note: 'Usually the last one out.' },
      { id: 'e', name: 'Sofia Marlowe', role: "Owner's Daughter", note: 'Was not working Saturday.' },
    ],
    evidence: [
      {
        kind: 'meta',
        title: 'Sent Email',
        source: 'kitchen@marlowekitchen.com',
        rows: [
          ['To', 'info@ember-grill.com'],
          ['Sent', 'Sat 11:47 PM'],
          ['Attachment', 'Sauce_v7.pdf'],
          ['Sent from', 'Kitchen iPad (Mail app)'],
        ],
      },
      {
        kind: 'log',
        title: 'Clock-Out Times',
        source: 'Time clock, Saturday',
        columns: ['Name', 'Clocked out'],
        rows: [
          ['Keisha Brown', '11:20 PM'],
          ['Brett Lyons', '11:50 PM'],
          ['Paolo Ricci', '11:55 PM'],
          ['Luis Ortega', '12:10 AM'],
        ],
      },
      {
        kind: 'note',
        title: 'iPad Passcode Change',
        source: 'Manager group chat, last Monday',
        text: 'Brett: "Changed the kitchen iPad passcode. Only Paolo and I have it now, please don\'t share." The iPad log shows it was unlocked with the passcode at 11:45 PM.',
      },
      {
        kind: 'log',
        title: 'Phone Call Records',
        source: "Brett's work phone",
        columns: ['Time', 'Number', 'Length'],
        rows: [
          ['11:52 PM', 'Ember Grill (owner cell)', '6 min'],
          ['11:58 PM', 'Ember Grill (owner cell)', '1 min'],
        ],
      },
    ],
    culprit: 'c',
    solution:
      "Keisha had already clocked out. Sofia wasn't working. Of the three still there, only Paolo and Brett knew the new iPad passcode. Five minutes after the email went out, Brett called the rival owner.",
  },
  {
    title: 'The Stadium Drone',
    location: 'Lincoln Field, Lot K',
    briefing:
      'During the home game, a drone flew over the stadium at 7:41 PM and the game was paused for 12 minutes. Police recovered the drone. Its flight log shows takeoff from parking Lot K.',
    suspects: [
      { id: 'a', name: 'Nate Fowler', role: 'Tailgater', note: 'Season ticket holder.' },
      { id: 'b', name: 'Olivia Grant', role: 'Drone Photographer', note: 'Sold some old gear in October.' },
      { id: 'c', name: 'Quentin Ross', role: 'College Student', note: 'Posts aerial videos online.' },
      { id: 'd', name: 'Priscilla Wade', role: 'Stadium Vendor', note: 'Working the concession stand.' },
      { id: 'e', name: 'Russ Kemp', role: 'Parking Attendant', note: 'Assigned to Lot A all night.' },
    ],
    evidence: [
      {
        kind: 'meta',
        title: 'Drone Flight Log',
        source: 'Recovered drone',
        rows: [
          ['Model', 'DJI Mini 3'],
          ['Serial', '…4F2'],
          ['Takeoff', '7:41 PM, Lot K, row 9'],
          ['Pilot app account', 'q_flyer'],
        ],
      },
      {
        kind: 'log',
        title: 'Lot K Parking Scans',
        source: 'Parking app, 7:00–7:45 PM',
        columns: ['Time', 'Plate owner'],
        rows: [
          ['7:05 PM', 'Nate Fowler'],
          ['7:18 PM', 'Olivia Grant'],
          ['7:22 PM', 'Quentin Ross'],
        ],
      },
      {
        kind: 'note',
        title: 'Marketplace Listing',
        source: 'Facebook Marketplace',
        text: 'Olivia Grant sold a "DJI Mini 3, serial ending 4F2, like new" on Oct 12. She says the buyer paid with Venmo under the name "q_flyer" and picked it up in person.',
      },
      {
        kind: 'meta',
        title: 'App Account Lookup',
        source: 'DJI response to police request',
        rows: [
          ['Account', 'q_flyer'],
          ['Email', 'quentin.ross.films@gmail.com'],
          ['Last login', '7:39 PM, Lincoln Field'],
        ],
      },
    ],
    culprit: 'c',
    solution:
      'Only Nate, Olivia and Quentin parked in Lot K. The drone is the one Olivia sold in October, and the buyer\'s account, "q_flyer," belongs to Quentin, who logged in two minutes before takeoff.',
  },
  {
    title: 'The Café Evil Twin',
    location: 'Bean There Café, University City',
    briefing:
      'Customers reported stolen logins after using café Wi-Fi. IT found a fake hotspot called "BeanThere_Guest" (the real one is "BeanThereCafe_Guest") that went live at 8:05 AM.',
    suspects: [
      { id: 'a', name: 'Victor Lam', role: 'Regular Customer', note: 'Always sits at booth 2 with a laptop.' },
      { id: 'b', name: 'Wen Zhao', role: 'Grad Student', note: 'Rows for the university crew team.' },
      { id: 'c', name: 'Yara Haddad', role: 'Barista', note: 'Behind the counter all morning.' },
      { id: 'd', name: 'Zara Price', role: 'Freelance Designer', note: 'Came in with a friend.' },
      { id: 'e', name: 'Abe Turner', role: 'Café Owner', note: 'Installed the real Wi-Fi himself.' },
    ],
    evidence: [
      {
        kind: 'meta',
        title: 'Wi-Fi Scan',
        source: 'IT technician',
        rows: [
          ['Network', 'BeanThere_Guest (fake)'],
          ['Hardware', 'Raspberry Pi (MAC B8:27:EB…)'],
          ['First seen', '8:05 AM'],
          ['Strongest signal', 'Booth 4'],
        ],
      },
      {
        kind: 'log',
        title: 'Booth 4 Orders',
        source: 'Table-order receipts, 7:50–8:15 AM',
        columns: ['Time', 'Name on order'],
        rows: [
          ['7:58 AM', 'Victor L.'],
          ['8:01 AM', 'Wen Z.'],
          ['8:03 AM', 'Zara P.'],
        ],
      },
      {
        kind: 'note',
        title: 'Security Camera Still',
        source: 'Ceiling camera, 8:04 AM',
        text: 'Someone at booth 4 plugs a small black box into the wall outlet under the table. Their face is hidden by a hood, but the sweatshirt clearly reads "UNIVERSITY CREW — ROWING."',
      },
      {
        kind: 'log',
        title: 'Fake Hotspot Captures',
        source: 'Recovered from the Raspberry Pi SD card',
        columns: ['File', 'Created'],
        rows: [
          ['captured_logins.txt', '8:05 AM onward'],
          ['config set up by user "wzhao"', 'Nov 20'],
        ],
      },
    ],
    culprit: 'b',
    solution:
      'The fake hotspot was strongest at booth 4, where Victor, Wen and Zara ordered. The camera shows someone in a university rowing sweatshirt plugging in the device, and Wen rows for the crew team. The Pi was set up under the username "wzhao."',
  },
  {
    title: 'The Vanished Thesis',
    location: 'Bio-Imaging Lab, Room 340',
    briefing:
      "Two days before her deadline, Amara's thesis file was deleted from the lab's shared drive at 6:18 PM, along with every backup copy on the drive. The deletion came from lab computer PC-3.",
    suspects: [
      { id: 'a', name: 'Ivy Larson', role: 'Lab Mate', note: 'Competing with Amara for the same fellowship.' },
      { id: 'b', name: 'Jun Tanaka', role: 'Lab Manager', note: 'Runs the cold room experiments.' },
      { id: 'c', name: 'Kofi Mensah', role: 'Lab Mate', note: 'Amara criticized his data in group meeting.' },
      { id: 'd', name: 'Dr. Lucia Ferro', role: 'Advisor', note: 'Was teaching a 5–7 PM class.' },
      { id: 'e', name: 'Max Ober', role: 'Undergrad Assistant', note: 'Only works mornings.' },
    ],
    evidence: [
      {
        kind: 'log',
        title: 'File Server Audit',
        source: 'Lab shared drive',
        columns: ['Time', 'Action', 'Host'],
        rows: [
          ['6:16 PM', 'Copy Thesis_Final_v12.docx', 'PC-3'],
          ['6:18 PM', 'Delete Thesis_Final_v12.docx', 'PC-3'],
          ['6:18 PM', 'Delete /Backups/Amara/*', 'PC-3'],
        ],
      },
      {
        kind: 'log',
        title: 'Lab Door Badges',
        source: 'Room 340, 5:45–6:30 PM',
        columns: ['Name', 'In'],
        rows: [
          ['Ivy Larson', '5:50 PM'],
          ['Jun Tanaka', '6:05 PM'],
          ['Kofi Mensah', '6:12 PM'],
        ],
      },
      {
        kind: 'log',
        title: 'Cold Room Door Sensor',
        source: 'Room 340-B',
        columns: ['Opened', 'Closed', 'Badge'],
        rows: [
          ['6:08 PM', '6:41 PM', 'Jun Tanaka'],
          ['6:09 PM', '6:40 PM', 'Ivy Larson (helping Jun)'],
        ],
      },
      {
        kind: 'meta',
        title: 'PC-3 USB History',
        source: 'Windows device log',
        rows: [
          ['Inserted', '6:15 PM'],
          ['Device', 'SanDisk 32GB'],
          ['Volume name', 'KOFI_32GB'],
          ['Removed', '6:19 PM'],
        ],
      },
    ],
    culprit: 'c',
    solution:
      'Only Ivy, Jun and Kofi were in the lab. Ivy and Jun were in the cold room from 6:08 to 6:40. Someone copied the thesis to a USB drive named KOFI_32GB at 6:16, then deleted everything.',
  },
];

export const getCase = (n: number): CaseData => {
  const idx = (((n - 1) % CASES.length) + CASES.length) % CASES.length;
  const c = CASES[idx];
  if (!c) throw new Error('No cases configured');
  return c;
};
