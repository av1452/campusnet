import type { TrainingModule } from '../types';

export const trainingModules: TrainingModule[] = [
  {
    id: 'ip-addressing-basics',
    title: 'IP Addressing Fundamentals',
    description: 'Learn how IP addresses work, the difference between public and private IPs, and what subnets are.',
    careerPaths: ['network-admin', 'sys-admin', 'help-desk', 'cybersecurity'],
    difficulty: 'beginner',
    duration: 20,
    xpReward: 150,
    prerequisites: [],
    tags: ['ip', 'networking', 'subnetting', 'fundamentals'],
    icon: 'Network',
    sections: [
      {
        id: 'what-is-ip',
        title: 'What Is an IP Address?',
        type: 'lesson',
        content: `An IP address (Internet Protocol address) is a unique numerical label assigned to every device on a network. Think of it like a home address — without it, data packets wouldn't know where to go.

**IPv4 Format**
An IPv4 address consists of four groups of numbers separated by dots:
\`\`\`
192.168.1.100
 ↑    ↑  ↑  ↑
 Octet 1–4 (each 0–255)
\`\`\`

**IPv6 Format**
IPv6 uses 128-bit addresses written as eight groups of hexadecimal:
\`\`\`
2001:0db8:85a3:0000:0000:8a2e:0370:7334
\`\`\`
IPv6 was created because IPv4's ~4 billion addresses are running out.

**Why Does This Matter?**
Every device on your network — computers, phones, printers, servers — needs an IP address to communicate. When you troubleshoot connectivity issues, the IP address is almost always your starting point.

**Real-World Example**
When a user says "I can't get online," your first command is usually:
- **Windows:** \`ipconfig\`
- **Linux:** \`ip addr\`

These reveal what IP the device has — or doesn't have.`,
      },
      {
        id: 'private-vs-public',
        title: 'Private vs. Public IP Addresses',
        type: 'lesson',
        content: `Not all IP addresses are the same. Some are for use inside your network (private), and some identify devices on the public internet.

**Private IP Ranges (RFC 1918)**
| Range | Subnet | Common Use |
|-------|--------|------------|
| 10.0.0.0 – 10.255.255.255 | /8 | Large enterprise networks |
| 172.16.0.0 – 172.31.255.255 | /12 | Medium networks |
| 192.168.0.0 – 192.168.255.255 | /16 | Home/small office |

These addresses are **not routable on the internet**. Your router uses NAT (Network Address Translation) to convert private IPs to your one public IP when accessing the internet.

**APIPA – Automatic Private IP Addressing**
If a device cannot reach a DHCP server, Windows automatically assigns an APIPA address:
\`\`\`
169.254.x.x  (subnet: 255.255.0.0)
\`\`\`
Seeing a 169.254.x.x address is a critical clue — it means **DHCP has failed**. This is one of the most common things you'll encounter in IT support.

**Practical Application**
When you see these IPs during troubleshooting:
- **10.x.x.x, 172.16-31.x.x, 192.168.x.x** → Valid private IP, DHCP worked
- **169.254.x.x** → DHCP failed — investigate the DHCP server or network connectivity
- **0.0.0.0** → Interface is unconfigured`,
      },
      {
        id: 'subnet-basics',
        title: 'Subnet Masks and CIDR Notation',
        type: 'lesson',
        content: `A subnet mask tells your device which part of an IP address is the network and which part identifies the specific host.

**Example: 192.168.1.100 / 255.255.255.0**
\`\`\`
IP:   192.168.  1.100
Mask: 255.255.255.  0
      ─────────────  ───
      Network part   Host part
\`\`\`
This means all devices on 192.168.1.x are on the same network.

**CIDR Notation**
Instead of writing out the full mask, we use slash notation:
- 255.255.255.0 = /24 (24 bits for network)
- 255.255.0.0 = /16 (16 bits for network)
- 255.0.0.0 = /8 (8 bits for network)

**Common Subnet Sizes**
| CIDR | Subnet Mask | Usable Hosts | Common Use |
|------|-------------|--------------|------------|
| /24  | 255.255.255.0 | 254 | Standard office/lab subnet |
| /25  | 255.255.255.128 | 126 | Split a /24 in half |
| /16  | 255.255.0.0 | 65,534 | Large campus or enterprise |
| /30  | 255.255.255.252 | 2 | Point-to-point router links |

**Default Gateway**
The default gateway is the router's IP address on your subnet. It's the "exit" for traffic going outside your local network. Without it configured, your device can only talk to other devices on the same subnet.`,
      },
      {
        id: 'quiz-ip',
        title: 'Knowledge Check: IP Addressing',
        type: 'quiz',
        content: 'Test your understanding of IP addressing concepts.',
        questions: [
          {
            id: 'q1',
            question: 'A workstation shows an IP of 169.254.44.12. What does this indicate?',
            options: [
              'The device has a valid static IP address',
              'DHCP failed — the device self-assigned an APIPA address',
              'The device is on a private network segment',
              'The IPv6 address was not configured',
            ],
            correctIndex: 1,
            explanation: '169.254.x.x is an APIPA (Automatic Private IP Addressing) address. Windows assigns this automatically when it cannot reach a DHCP server. It means DHCP has failed and you need to investigate why.',
          },
          {
            id: 'q2',
            question: 'Which of the following is a valid private IP address?',
            options: [
              '8.8.8.8',
              '203.0.113.45',
              '172.20.5.100',
              '1.1.1.1',
            ],
            correctIndex: 2,
            explanation: '172.20.5.100 falls within the 172.16.0.0–172.31.255.255 range, which is one of the three private IP ranges defined by RFC 1918. The others listed are public IPs.',
          },
          {
            id: 'q3',
            question: 'A /24 subnet mask (255.255.255.0) allows how many usable host addresses?',
            options: ['256', '254', '128', '512'],
            correctIndex: 1,
            explanation: 'A /24 gives 256 addresses (2^8), but two are reserved: the network address (.0) and broadcast address (.255). So 254 usable host addresses.',
          },
          {
            id: 'q4',
            question: 'What is the purpose of the default gateway?',
            options: [
              'It assigns IP addresses to devices on the network',
              'It translates domain names to IP addresses',
              'It routes traffic from your local network to other networks or the internet',
              'It filters unauthorized network traffic',
            ],
            correctIndex: 2,
            explanation: 'The default gateway is the router on your local subnet. When a device needs to communicate with something outside its subnet (like the internet), it sends the traffic to the default gateway, which forwards it toward the destination.',
          },
        ],
      },
    ],
  },
  {
    id: 'dhcp-explained',
    title: 'DHCP: How IP Addresses Are Assigned',
    description: 'Understand the DHCP process, DORA handshake, scopes, leases, and common failure scenarios.',
    careerPaths: ['network-admin', 'sys-admin'],
    difficulty: 'beginner',
    duration: 25,
    xpReward: 175,
    prerequisites: ['ip-addressing-basics'],
    tags: ['dhcp', 'networking', 'windows-server'],
    icon: 'RefreshCw',
    sections: [
      {
        id: 'what-is-dhcp',
        title: 'What Is DHCP?',
        type: 'lesson',
        content: `DHCP (Dynamic Host Configuration Protocol) is a network service that automatically assigns IP addresses and other network configuration to devices when they connect.

Without DHCP, every device would need a manually configured IP address — imagine managing 500 devices by hand.

**What DHCP Provides**
When a device successfully gets a DHCP lease, it receives:
1. **IP Address** – The device's unique address on the network
2. **Subnet Mask** – Which part is the network vs. host
3. **Default Gateway** – The router's IP to reach other networks
4. **DNS Servers** – For name resolution
5. **Lease Duration** – How long the IP is valid

**The DORA Process**
DHCP uses a four-step handshake called DORA:

**D — Discover**
The client broadcasts: "Is there a DHCP server? I need an IP address."
(Source: 0.0.0.0, Destination: 255.255.255.255)

**O — Offer**
The DHCP server responds: "I'll offer you 192.168.1.50 for 24 hours."

**R — Request**
The client broadcasts: "I accept the offer from server 192.168.1.1 for 192.168.1.50."
(Broadcast so other servers know the offer was accepted)

**A — Acknowledge**
The server confirms: "192.168.1.50 is yours for 24 hours. Lease starts now."

**Why This Matters for Troubleshooting**
If DHCP fails at any step, the client ends up with a 169.254.x.x APIPA address.
Common causes:
- DHCP server is down or service stopped
- DHCP scope is exhausted (all IPs in use)
- VLAN misconfiguration blocking DHCP broadcasts
- DHCP relay not configured for remote subnets`,
      },
      {
        id: 'dhcp-scopes',
        title: 'DHCP Scopes and Leases',
        type: 'lesson',
        content: `A DHCP scope is a range of IP addresses that the DHCP server can assign to clients on a specific subnet.

**Scope Configuration Example**
\`\`\`
Scope Name:    Faculty Computers
Network:       192.168.10.0/24
IP Range:      192.168.10.100 – 192.168.10.200  (101 addresses)
Subnet Mask:   255.255.255.0
Gateway:       192.168.10.1
DNS:           10.0.0.5, 10.0.0.6
Lease Time:    8 hours
\`\`\`

**Exclusions and Reservations**
- **Exclusions**: IPs within the range that DHCP will never assign (e.g., 192.168.10.1 for the router)
- **Reservations**: A specific IP always assigned to a specific MAC address (e.g., printers, servers)

**Lease Renewal**
Clients attempt to renew their lease at 50% of the lease duration. If they can't renew by 87.5%, they release the IP and restart the DHCP process.

**Common DHCP Problems**
| Symptom | Likely Cause |
|---------|-------------|
| 169.254.x.x APIPA | DHCP server unreachable or down |
| Some devices no IP, others fine | Scope exhaustion (pool full) |
| All devices in one building fail | VLAN trunk issue blocking DHCP |
| Specific device always wrong IP | IP conflict or stale reservation |`,
      },
      {
        id: 'quiz-dhcp',
        title: 'Knowledge Check: DHCP',
        type: 'quiz',
        content: 'Test your DHCP knowledge.',
        questions: [
          {
            id: 'q1',
            question: 'What does DORA stand for in the DHCP process?',
            options: [
              'Detect, Offer, Receive, Assign',
              'Discover, Offer, Request, Acknowledge',
              'Discover, Obtain, Reserve, Activate',
              'Dynamic, Offer, Route, Assign',
            ],
            correctIndex: 1,
            explanation: 'DORA stands for Discover, Offer, Request, Acknowledge — the four-step process a DHCP client goes through to obtain an IP address lease.',
          },
          {
            id: 'q2',
            question: 'Half the computers in a lab have APIPA addresses after new machines were added. What is the most likely cause?',
            options: [
              'The network switch is misconfigured',
              'The DHCP server service has stopped',
              'The DHCP scope is exhausted — all IPs in the pool are in use',
              'The computers have incorrect subnet masks',
            ],
            correctIndex: 2,
            explanation: 'When new devices are added to a network and some get APIPA while others (already on with valid leases) continue working, scope exhaustion is the most likely cause. The DHCP pool ran out of available addresses.',
          },
          {
            id: 'q3',
            question: 'What is a DHCP reservation?',
            options: [
              'An IP address that is excluded from the scope entirely',
              'A specific IP address always assigned to a specific MAC address',
              'A backup DHCP server that activates when the primary fails',
              'A range of IPs set aside for static configuration',
            ],
            correctIndex: 1,
            explanation: 'A DHCP reservation binds a specific IP address to a specific device\'s MAC address. The device always gets the same IP through DHCP. Commonly used for printers, servers, and devices that need a consistent IP.',
          },
        ],
      },
    ],
  },
  {
    id: 'dns-explained',
    title: 'DNS: The Internet\'s Phone Book',
    description: 'Learn how DNS resolves domain names to IP addresses, record types, and how to diagnose DNS failures.',
    careerPaths: ['network-admin', 'sys-admin', 'help-desk'],
    difficulty: 'beginner',
    duration: 20,
    xpReward: 150,
    prerequisites: ['ip-addressing-basics'],
    tags: ['dns', 'networking', 'name-resolution'],
    icon: 'Globe',
    sections: [
      {
        id: 'what-is-dns',
        title: 'How DNS Works',
        type: 'lesson',
        content: `DNS (Domain Name System) translates human-readable domain names like \`google.com\` into IP addresses like \`142.250.80.46\`.

Computers communicate using IP addresses, not names. DNS is the system that makes the internet human-friendly.

**The DNS Resolution Process**
When you type \`google.com\` in your browser:

1. Your computer checks its **local DNS cache** (has it looked this up before?)
2. If not cached, asks the **local DNS resolver** (usually your DNS server at 10.0.0.5)
3. If the resolver doesn't know, it asks a **Root DNS Server** (\`.\`)
4. Root refers to a **TLD Server** (\`.com\`)
5. TLD refers to **Google's Authoritative Server**
6. Answer returns: google.com → 142.250.80.46
7. Result cached and returned to your browser

**Common DNS Record Types**
| Record | Purpose | Example |
|--------|---------|---------|
| A | Maps hostname to IPv4 | university.edu → 10.0.0.100 |
| AAAA | Maps hostname to IPv6 | university.edu → 2001:db8::1 |
| CNAME | Alias for another hostname | www → university.edu |
| MX | Mail server for domain | mail.university.edu |
| PTR | Reverse lookup (IP → name) | 10.0.0.100 → server01.edu |
| NS | Authoritative name servers | — |
| SOA | Zone authority record | — |

**DNS Troubleshooting**
Classic DNS failure symptom: **"Websites don't load, but they work if I type the IP address."**

Diagnostic commands:
- \`nslookup google.com\` — query your DNS server
- \`nslookup google.com 8.8.8.8\` — query a specific DNS server
- \`ipconfig /flushdns\` — clear cached DNS records (Windows)`,
      },
      {
        id: 'quiz-dns',
        title: 'Knowledge Check: DNS',
        type: 'quiz',
        content: 'Test your DNS knowledge.',
        questions: [
          {
            id: 'q1',
            question: 'A user reports websites won\'t load, but pinging an IP address like 8.8.8.8 works. What does this indicate?',
            options: [
              'The user\'s network cable is faulty',
              'DNS resolution is failing — name lookups are not working',
              'The DHCP server is down',
              'The default gateway is unreachable',
            ],
            correctIndex: 1,
            explanation: 'If IP-based communication works but name-based doesn\'t, DNS is the problem. The network layer is functioning, but the system converting names to IPs has failed.',
          },
          {
            id: 'q2',
            question: 'Which DNS record type maps a hostname to an IPv4 address?',
            options: ['CNAME', 'MX', 'A', 'PTR'],
            correctIndex: 2,
            explanation: 'An A record (Address record) maps a hostname to an IPv4 address. This is the most common DNS record type. Example: server01.university.edu → 10.0.0.50.',
          },
          {
            id: 'q3',
            question: 'What command would you use to query a specific DNS server to verify it is responding correctly?',
            options: [
              'ping 8.8.8.8',
              'nslookup google.com 8.8.8.8',
              'ipconfig /all',
              'tracert google.com',
            ],
            correctIndex: 1,
            explanation: 'nslookup allows you to specify which DNS server to query. "nslookup google.com 8.8.8.8" asks Google\'s DNS (8.8.8.8) to resolve google.com. This lets you test if a specific DNS server is working.',
          },
        ],
      },
    ],
  },
  {
    id: 'vlan-fundamentals',
    title: 'VLANs: Network Segmentation',
    description: 'Understand what VLANs are, why they\'re used, how trunk ports work, and how to identify VLAN-related issues.',
    careerPaths: ['network-admin'],
    difficulty: 'intermediate',
    duration: 30,
    xpReward: 200,
    prerequisites: ['ip-addressing-basics', 'dhcp-explained'],
    tags: ['vlan', 'switching', 'networking', 'trunking'],
    icon: 'Network',
    sections: [
      {
        id: 'what-is-vlan',
        title: 'What Is a VLAN?',
        type: 'lesson',
        content: `A VLAN (Virtual Local Area Network) logically segments a physical network into separate broadcast domains. Devices on different VLANs cannot communicate without a router (inter-VLAN routing), even if they're connected to the same physical switch.

**Why Use VLANs?**
1. **Security** — Separate sensitive systems (finance, servers) from general users
2. **Performance** — Reduce broadcast traffic by limiting broadcast domains
3. **Organization** — Group devices by function (students, faculty, VoIP, printers)
4. **Flexibility** — Move users between logical groups without physical rewiring

**University VLAN Example**
| VLAN ID | Name | Subnet | Used For |
|---------|------|--------|---------|
| 10 | Students | 192.168.10.0/24 | Student computers |
| 20 | Faculty | 192.168.20.0/24 | Faculty workstations |
| 30 | Printers | 192.168.30.0/24 | All printers |
| 40 | VoIP | 10.10.40.0/24 | Desk phones |
| 99 | Management | 10.0.99.0/24 | Switch management |

**Access Ports vs. Trunk Ports**
- **Access port**: Connects one device to one VLAN (a PC or printer). Carries untagged traffic.
- **Trunk port**: Carries multiple VLANs between switches or to routers. Uses 802.1Q tagging.

\`\`\`
PC ──── [Access Port, VLAN 10] ──── SWITCH ──── [Trunk Port] ──── SWITCH/ROUTER
         (untagged)                              (tagged: 802.1Q)
\`\`\`

**Native VLAN**
The native VLAN on a trunk is the one VLAN whose traffic is NOT tagged. Mismatching native VLANs on a trunk link is a common cause of connectivity issues.`,
      },
      {
        id: 'quiz-vlan',
        title: 'Knowledge Check: VLANs',
        type: 'quiz',
        content: 'Test your VLAN knowledge.',
        questions: [
          {
            id: 'q1',
            question: 'A classroom has computers (VLAN 10) and a printer (VLAN 30). The computers cannot print. Inter-VLAN routing is configured. What is the most likely cause?',
            options: [
              'The computers have incorrect IP addresses',
              'The printer is on VLAN 30 and needs to be moved to VLAN 10',
              'The inter-VLAN routing configuration or firewall policy is blocking VLAN 10 to VLAN 30 traffic',
              'VLANs cannot communicate even with a router',
            ],
            correctIndex: 2,
            explanation: 'VLANs can communicate through inter-VLAN routing, but the router/firewall must have the correct routes and policies allowing traffic between VLANs. The most likely cause is a missing or incorrect routing rule or ACL.',
          },
          {
            id: 'q2',
            question: 'What is the purpose of a trunk port on a switch?',
            options: [
              'To provide higher bandwidth for a single device',
              'To carry traffic from multiple VLANs between switches',
              'To block unauthorized VLAN traffic',
              'To assign an IP address to the switch',
            ],
            correctIndex: 1,
            explanation: 'Trunk ports carry traffic from multiple VLANs using 802.1Q tagging. Each frame is tagged with its VLAN ID so the receiving switch knows which VLAN the traffic belongs to.',
          },
          {
            id: 'q3',
            question: 'A VoIP phone shows "No Service." The switch port is connected and the phone receives power (PoE). What should you check first?',
            options: [
              'Replace the phone',
              'Check if the voice VLAN is configured on the switch port',
              'Restart the network switch',
              'Check if DNS is working',
            ],
            correctIndex: 1,
            explanation: 'VoIP phones require a voice VLAN configured on the switch port ("switchport voice vlan X"). Without it, the phone joins the data VLAN and may not reach the call manager. This is the most common cause of a single phone showing "No Service."',
          },
        ],
      },
    ],
  },
];
