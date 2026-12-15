import type { InterviewQuestion2 } from '../types';

export const interviewQuestions: InterviewQuestion2[] = [
  // Network Admin - Technical
  {
    id: 'na-t-01',
    role: ['network-admin'],
    category: 'technical',
    question: 'Explain the difference between a switch and a router. When would you use each?',
    keyPoints: ['switch operates at Layer 2', 'router operates at Layer 3', 'switch uses MAC addresses', 'router uses IP addresses', 'switch for LAN', 'router for connecting networks'],
    sampleAnswer: 'A switch operates at Layer 2 (Data Link) of the OSI model and forwards traffic based on MAC addresses within a local network. It creates a separate collision domain for each port, improving performance over older hubs. A router operates at Layer 3 (Network) and uses IP addresses to forward traffic between different networks — such as connecting your LAN to the internet or separating VLANs. In a university environment, I\'d use switches to connect end devices (computers, phones, printers) in classrooms and offices, and routers at the network edge to handle traffic between subnets and to the internet.',
  },
  {
    id: 'na-t-02',
    role: ['network-admin'],
    category: 'technical',
    question: 'What is a VLAN and why are they used in a university network?',
    keyPoints: ['virtual lan', 'logical segmentation', 'broadcast domain', 'security', 'performance', '802.1Q', 'trunk port'],
    sampleAnswer: 'A VLAN (Virtual LAN) logically segments a physical network into separate broadcast domains using 802.1Q tagging. In a university, we\'d use VLANs to separate students, faculty, printers, VoIP phones, and servers into their own segments. This provides security (students can\'t access admin servers), reduces broadcast traffic, and allows different subnets to have different DHCP and security policies. Traffic between VLANs requires inter-VLAN routing, which the firewall or Layer 3 switch provides.',
  },
  {
    id: 'na-t-03',
    role: ['network-admin'],
    category: 'technical',
    question: 'Walk me through the DHCP process. What happens when a computer first connects to the network?',
    keyPoints: ['DORA', 'discover', 'offer', 'request', 'acknowledge', 'broadcast', 'lease', 'APIPA'],
    sampleAnswer: 'When a computer first connects, it goes through the DORA process. First, it sends a DHCP Discover broadcast (from 0.0.0.0 to 255.255.255.255) saying it needs an IP address. The DHCP server responds with a DHCP Offer proposing an available IP, subnet mask, gateway, and DNS. The client broadcasts a DHCP Request saying it accepts the offer. Finally, the server sends a DHCP Acknowledge confirming the lease. If no DHCP server responds, the client assigns itself an APIPA address in the 169.254.x.x range, which signals a DHCP failure.',
  },
  {
    id: 'na-t-04',
    role: ['network-admin'],
    category: 'technical',
    question: 'What is DNS and what are the most common DNS record types you would work with?',
    keyPoints: ['domain name system', 'name resolution', 'A record', 'CNAME', 'MX', 'PTR', 'nslookup'],
    sampleAnswer: 'DNS (Domain Name System) translates human-readable domain names into IP addresses. Without it, users would need to remember IP addresses. The most common records I work with are: A records (hostname to IPv4), AAAA records (hostname to IPv6), CNAME records (alias pointing to another hostname, like www pointing to the main domain), MX records (mail servers for a domain), and PTR records (reverse lookup from IP to hostname). In university environments, internal DNS records for servers, printers, and services are managed on the Windows Server DNS service. I use nslookup to diagnose DNS issues.',
  },
  {
    id: 'na-t-05',
    role: ['network-admin'],
    category: 'technical',
    question: 'What is the difference between a trunk port and an access port on a switch?',
    keyPoints: ['access port', 'single vlan', 'untagged', 'trunk port', 'multiple vlans', '802.1Q', 'tagged', 'native vlan'],
    sampleAnswer: 'An access port is configured for a single VLAN and carries untagged traffic. It\'s used to connect end devices like computers, phones, and printers. A trunk port carries traffic for multiple VLANs simultaneously using 802.1Q tagging. Each frame is tagged with its VLAN ID so the receiving device knows which VLAN it belongs to. Trunk ports are used between switches, and between switches and routers or firewalls. The native VLAN on a trunk is the one VLAN whose traffic is not tagged — a mismatch in native VLAN configuration between two switches is a common cause of connectivity issues.',
  },
  // Network Admin - Scenario/Troubleshooting
  {
    id: 'na-s-01',
    role: ['network-admin'],
    category: 'troubleshooting',
    question: 'A user reports that their computer cannot access the internet, but the printer in the same room works fine. How do you troubleshoot this?',
    keyPoints: ['ipconfig', 'apipa', 'dhcp', 'vlan', 'ping gateway', 'ping dns', 'check switch port', 'different vlans'],
    sampleAnswer: 'First I\'d run ipconfig on the computer to check its IP address. If it shows a 169.254.x.x APIPA address, DHCP has failed. The fact that the printer works tells me the network is physically connected, but the printer likely has a static IP or is on a different VLAN. I\'d check the switch port configuration to verify the VLAN assignment is correct for the data VLAN. I\'d also run ipconfig /release and /renew to attempt a fresh DHCP lease. If DHCP still fails, I\'d check the DHCP server logs and scope utilization. If the IP is valid but internet fails, I\'d ping the default gateway and DNS server to narrow down where the breakdown is.',
  },
  {
    id: 'na-s-02',
    role: ['network-admin'],
    category: 'troubleshooting',
    question: 'Half the computers in a computer lab suddenly cannot get IP addresses. What do you investigate?',
    keyPoints: ['dhcp scope exhaustion', 'check server', 'event log', 'scope statistics', 'lease time', 'expand scope'],
    sampleAnswer: 'The pattern of "some work, some don\'t" with APIPA addresses strongly suggests DHCP scope exhaustion. Computers that were already on and had valid leases keep them; new ones can\'t get addresses. I\'d check the DHCP server immediately — look at scope statistics and the event log. If the pool is at or near 100%, I need to either expand the scope range, reduce lease duration to free up IPs faster, or clean up stale leases. I\'d also investigate whether new devices were recently added to the lab. Long-term, I\'d recommend DHCP utilization monitoring and alerts.',
  },
  {
    id: 'na-s-03',
    role: ['network-admin'],
    category: 'troubleshooting',
    question: 'Websites stop loading for everyone in the admin building, but they work if you type an IP address. What is the problem?',
    keyPoints: ['dns failure', 'nslookup', 'dns server', 'check service', 'ping dns server', 'windows server'],
    sampleAnswer: 'This is a classic DNS failure. The fact that IP addresses work but names don\'t tells me network connectivity is fine — only name resolution is broken. I\'d run nslookup to confirm the DNS server isn\'t responding. Then I\'d check the DNS server itself — verify the DNS Server service is running on the Windows Server (get a 500 word response). If it stopped, I\'d investigate the event logs for the cause before simply restarting it. After restoring service, I\'d also recommend configuring a secondary DNS server for redundancy so a single DNS server failure doesn\'t take down the whole building.',
  },
  // Behavioral
  {
    id: 'beh-01',
    role: ['network-admin', 'help-desk', 'sys-admin'],
    category: 'behavioral',
    question: 'Tell me about a time you had to troubleshoot a problem you hadn\'t encountered before. How did you approach it?',
    keyPoints: ['systematic approach', 'research', 'documentation', 'asking for help', 'learning', 'escalation'],
    sampleAnswer: 'During my IT internship, I encountered a classroom where the interactive display wouldn\'t connect to the teacher\'s laptop despite using the correct cable. I started by isolating variables — tested different cables, different laptops, and checked the display settings. I researched the specific display model and found it had a known firmware issue affecting certain connection types. I escalated to my supervisor with my findings already documented, and we worked together to update the firmware. The key was not panicking, working methodically, and knowing when to ask for help rather than spending excessive time stuck.',
  },
  {
    id: 'beh-02',
    role: ['network-admin', 'help-desk', 'sys-admin'],
    category: 'behavioral',
    question: 'How do you prioritize multiple urgent support tickets at once?',
    keyPoints: ['impact', 'number of users affected', 'business criticality', 'communication', 'escalation'],
    sampleAnswer: 'I prioritize based on impact — how many users are affected and how critical the system is. A server outage affecting 200 people takes precedence over a single user\'s printer issue. I also consider time sensitivity — a professor mid-class with no projector needs faster response than a request for a software install. I communicate estimated response times to all affected parties so they know I\'m aware of their issue. If I\'m overwhelmed, I escalate or ask for help rather than letting issues sit unacknowledged.',
  },
  // Help Desk
  {
    id: 'hd-t-01',
    role: ['help-desk'],
    category: 'technical',
    question: 'A user calls saying they can\'t log into their computer. How do you handle this?',
    keyPoints: ['account lockout', 'password', 'caps lock', 'network issue', 'active directory', 'communication'],
    sampleAnswer: 'First I\'d ask a few quick questions: Is this a new issue or has the account ever worked? Are they getting a specific error message? Have they tried recently changed passwords? If the account is locked out, I\'d unlock it in Active Directory. If they\'re receiving "incorrect password," I\'d ask about Caps Lock and recent password changes. If the error is about connecting to the domain, I\'d check network connectivity — can they ping the domain controller? Throughout, I keep the user informed and calm, avoiding technical jargon when possible.',
  },
  {
    id: 'hd-t-02',
    role: ['help-desk'],
    category: 'troubleshooting',
    question: 'A user\'s computer is running very slowly. What is your troubleshooting process?',
    keyPoints: ['task manager', 'cpu memory disk usage', 'startup programs', 'malware', 'disk space', 'hardware'],
    sampleAnswer: 'I start with Task Manager to see what\'s consuming resources — CPU, memory, disk, or network. High disk usage often indicates a background update, malware scan, or low storage. High CPU might be a runaway process. I\'d check startup programs and disable unnecessary ones. I\'d run a disk cleanup and check available storage. If it persists, I\'d run a malware scan. I\'d also check if the system is overheating by looking at event logs. If hardware is failing (especially the hard drive), I\'d check the SMART status. Throughout, I\'d gather information about when it started and any recent changes.',
  },
  // Systems Admin
  {
    id: 'sa-t-01',
    role: ['sys-admin'],
    category: 'technical',
    question: 'What is Active Directory and what are its core components?',
    keyPoints: ['directory service', 'domain', 'forest', 'OU', 'users', 'groups', 'GPO', 'domain controller'],
    sampleAnswer: 'Active Directory is Microsoft\'s directory service for Windows environments. It centralizes authentication, authorization, and policy management. Core components include: Domains (the basic administrative unit), Forests (a collection of domains sharing a schema), and Organizational Units (OUs) for organizing users, computers, and groups. Domain Controllers host AD and authenticate users. Group Policy Objects (GPOs) enforce settings and configurations across the domain. AD integrates with DNS — it requires DNS to function. In a university, AD manages user accounts for students and staff, computer accounts, and applies consistent security policies.',
  },
];

export const interviewRoles = [
  { id: 'network-admin', title: 'Network Administrator', icon: 'Network' },
  { id: 'help-desk', title: 'IT Help Desk', icon: 'Headphones' },
  { id: 'sys-admin', title: 'Systems Administrator', icon: 'Server' },
  { id: 'desktop-support', title: 'Desktop Support Technician', icon: 'Monitor' },
  { id: 'cybersecurity', title: 'Cybersecurity Analyst', icon: 'Shield' },
];
