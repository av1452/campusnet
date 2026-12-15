import type { Ticket } from '../types';

export const tickets: Ticket[] = [
  {
    id: 'TKT-001',
    title: 'Classroom 214: No Internet Access',
    priority: 'high',
    status: 'open',
    category: 'Network Connectivity',
    location: 'Building A – Room 214',
    reportedBy: 'Prof. Sandra Reyes',
    description:
      'Instructor reports that all classroom computers cannot access the internet. Students are unable to complete the online lab assignment. The instructor notes the classroom printer still works fine and can print locally. Issue started approximately 20 minutes ago.',
    createdAt: new Date(Date.now() - 20 * 60000).toISOString(),
    difficulty: 'beginner',
    xpReward: 150,
    careerPaths: ['network-admin', 'help-desk', 'education-it'],
    tags: ['network', 'vlan', 'switch', 'classroom'],
    scenario: {
      devices: [
        {
          id: 'sw-214',
          name: 'Access Switch SW-A214',
          type: 'switch',
          status: 'online',
          ip: '10.0.1.14',
          mac: 'AA:BB:CC:11:22:33',
          details: {
            Model: 'Cisco Catalyst 2960',
            Uptime: '0d 00:22:14',
            'Port Gi0/1': 'Connected — PC-01 — VLAN 10',
            'Port Gi0/2': 'Connected — PC-02 — VLAN 10',
            'Port Gi0/3': 'Connected — Printer — VLAN 20',
            'Port Gi0/4': 'Connected — AP — VLAN 30',
            Uplink: 'Gi0/24 — VLAN 10 Trunk — ⚠ Native VLAN mismatch detected',
          },
        },
        {
          id: 'pc-214-01',
          name: 'Workstation PC-01',
          type: 'computer',
          status: 'degraded',
          ip: '169.254.42.17',
          mac: 'DE:AD:BE:EF:01:01',
          details: {
            OS: 'Windows 11 Pro',
            'IP Address': '169.254.42.17 (APIPA)',
            'Subnet Mask': '255.255.0.0',
            'Default Gateway': 'Not set',
            'DNS Server': 'Not configured',
            'Last DHCP Attempt': 'Failed – No DHCP response',
          },
        },
        {
          id: 'pc-214-02',
          name: 'Workstation PC-02',
          type: 'computer',
          status: 'degraded',
          ip: '169.254.11.98',
          mac: 'DE:AD:BE:EF:01:02',
          details: {
            OS: 'Windows 11 Pro',
            'IP Address': '169.254.11.98 (APIPA)',
            'Subnet Mask': '255.255.0.0',
            'Default Gateway': 'Not set',
            'DNS Server': 'Not configured',
            'Last DHCP Attempt': 'Failed – No DHCP response',
          },
        },
        {
          id: 'printer-214',
          name: 'HP LaserJet Printer',
          type: 'printer',
          status: 'online',
          ip: '192.168.20.45',
          details: {
            'IP Address': '192.168.20.45 (Static)',
            VLAN: '20 (Printers)',
            Status: 'Ready — Online',
          },
        },
      ],
      interviewQuestions: [
        {
          id: 'q1',
          question: 'When did the issue start?',
          answer:
            "It started about 20 minutes ago — right after the morning IT team was in the building. They were doing some work in the network closet.",
          follow: 'Did anything change in the network closet before this happened?',
        },
        {
          id: 'q2',
          question: 'Can you print from the classroom computers?',
          answer:
            'Yes! Printing works totally fine. The printer can print documents, but we cannot open any websites or access the university portal.',
        },
        {
          id: 'q3',
          question: "Can you ping the printer from one of the classroom computers?",
          answer:
            "I'm not sure how to do that — but the printer shows as connected when I try to print.",
        },
        {
          id: 'q4',
          question: 'What IP address is showing on the classroom computers?',
          answer:
            "It says something like 169.254.42.17 on this one — I think that's not a normal IP.",
        },
      ],
      rootCause:
        'VLAN trunk misconfiguration on the uplink port of SW-A214 caused VLAN 10 (student computers) to lose connectivity to the DHCP server. VLAN 20 (printers with static IPs) was unaffected.',
      resolutionSteps: [
        {
          id: 'r1',
          label: 'Verify the VLAN trunk configuration on SW-A214 uplink port',
          isCorrect: true,
          explanation:
            'Correct first step. The 169.254.x.x APIPA addresses indicate DHCP is unreachable, and the printer still working on a different VLAN points to a trunk/VLAN issue.',
          xpModifier: 1.0,
        },
        {
          id: 'r2',
          label: 'Restart the DHCP service on the Windows Server',
          isCorrect: false,
          explanation:
            'Not the root cause here. The DHCP server itself is fine — it is serving other VLANs. The problem is that VLAN 10 traffic is not reaching the DHCP server due to a trunk misconfiguration.',
          xpModifier: 0.5,
        },
        {
          id: 'r3',
          label: 'Run ipconfig /release and /renew on each workstation',
          isCorrect: false,
          explanation:
            'This is a valid diagnostic step, but renewing will also fail since DHCP discovery packets are not reaching the server. It does not fix the root cause.',
          xpModifier: 0.3,
        },
        {
          id: 'r4',
          label: 'Correct the native VLAN mismatch on the SW-A214 trunk uplink',
          isCorrect: true,
          explanation:
            'This is the best resolution. The native VLAN mismatch on the trunk is causing VLAN 10 traffic to be dropped. Correcting it restores DHCP and internet access.',
          xpModifier: 1.2,
        },
      ],
      hints: [
        'The printer uses a static IP on VLAN 20. The computers are on VLAN 10. Only internet-dependent services are down.',
        '169.254.x.x addresses are APIPA — the computer could not reach DHCP. Why might DHCP be unreachable?',
        'Look at the switch uplink port. The IT team was in the network closet just before the issue started.',
      ],
      commandOutputs: {
        ipconfig:
          'Windows IP Configuration\n\nEthernet adapter Local Area Connection:\n   Connection-specific DNS Suffix  . :\n   Link-local IPv6 Address . . . . . : fe80::a1b2:c3d4:e5f6:a7b8%4\n   Autoconfiguration IPv4 Address. . : 169.254.42.17\n   Subnet Mask . . . . . . . . . . . : 255.255.0.0\n   Default Gateway . . . . . . . . . :',
        'ipconfig /all':
          'Windows IP Configuration\n\n   Host Name . . . . . . . . . . . . : CLASSROOM214-01\n   Primary Dns Suffix  . . . . . . . :\n   Node Type . . . . . . . . . . . . : Hybrid\n   IP Routing Enabled. . . . . . . . : No\n   WINS Proxy Enabled. . . . . . . . : No\n\nEthernet adapter Local Area Connection:\n   Connection-specific DNS Suffix  . :\n   Description . . . . . . . . . . . : Intel(R) Ethernet Connection\n   Physical Address. . . . . . . . . : DE-AD-BE-EF-01-01\n   DHCP Enabled. . . . . . . . . . . : Yes\n   Autoconfiguration Enabled . . . . : Yes\n   Autoconfiguration IPv4 Address. . : 169.254.42.17\n   Subnet Mask . . . . . . . . . . . : 255.255.0.0\n   Default Gateway . . . . . . . . . :\n   DHCP Server . . . . . . . . . . . :\n   DNS Servers . . . . . . . . . . . :',
        'ping 8.8.8.8':
          'Pinging 8.8.8.8 with 32 bytes of data:\nRequest timed out.\nRequest timed out.\nRequest timed out.\nRequest timed out.\n\nPing statistics for 8.8.8.8:\n    Packets: Sent = 4, Received = 0, Lost = 4 (100% loss)',
        'ping 192.168.20.45':
          'Pinging 192.168.20.45 with 32 bytes of data:\nRequest timed out.\nRequest timed out.\n\nNote: Cross-VLAN ping blocked by default. Devices on different VLANs cannot communicate without inter-VLAN routing.',
        nslookup:
          "Server:  Unknown\nAddress:  Unknown\n\n*** Unknown can't find google.com: No response from server",
        'ipconfig /release':
          'Windows IP Configuration\n\nNo operation can be performed on Local Area Connection while it has its media disconnected.\n\nNote: DHCP release succeeded (address was APIPA, no DHCP lease to release).',
        'ipconfig /renew':
          'Windows IP Configuration\n\nAn error occurred while renewing interface Local Area Connection: unable to contact your DHCP server. Request has timed out.\n\nNote: DHCP discover sent 4 times with no response. DHCP server appears unreachable from this VLAN.',
        tracert:
          'Tracing route to 8.8.8.8 over a maximum of 30 hops:\n\n  1     *        *        *     Request timed out.\n  2     *        *        *     Request timed out.\n\nTrace complete.\n\nNote: No gateway reachable — consistent with missing default gateway from DHCP failure.',
        arp:
          'Interface: 169.254.42.17 --- 0x4\n  Internet Address      Physical Address      Type\n  169.254.255.255       ff-ff-ff-ff-ff-ff     Static\n  224.0.0.22            01-00-5e-00-00-16     Static\n\nNote: No gateway ARP entry — DHCP never completed so no default gateway was assigned.',
      },
      successMessage:
        'Root cause identified: Native VLAN mismatch on SW-A214 uplink port Gi0/24. After correcting the trunk configuration, all classroom computers successfully obtained DHCP leases from the university DHCP server and regained full internet access. VLAN 20 (printers) was unaffected throughout. Ticket resolved.',
    },
  },
  {
    id: 'TKT-002',
    title: 'Office 108: Desk Phone Offline',
    priority: 'medium',
    status: 'open',
    category: 'VoIP',
    location: 'Building B – Office 108',
    reportedBy: 'Mark Chen',
    description:
      "Employee reports their desk phone shows 'No Service' and cannot make or receive calls. The phone was working yesterday. Their computer works fine. No physical changes were made to the workspace.",
    createdAt: new Date(Date.now() - 45 * 60000).toISOString(),
    difficulty: 'beginner',
    xpReward: 120,
    careerPaths: ['network-admin', 'help-desk'],
    tags: ['voip', 'vlan', 'poe', 'phone'],
    scenario: {
      devices: [
        {
          id: 'phone-108',
          name: 'Cisco IP Phone 7962',
          type: 'phone',
          status: 'offline',
          details: {
            Model: 'Cisco 7962G',
            Status: 'No Service — Unable to contact CUCM',
            'Power Source': 'PoE (802.3af)',
            'Last Registration': '14 hours ago',
            'Error on Screen': 'Registering... (looping)',
            'VLAN Assignment': 'Should be VLAN 40 (Voice)',
          },
        },
        {
          id: 'sw-b01',
          name: 'Access Switch SW-B01',
          type: 'switch',
          status: 'online',
          ip: '10.0.2.1',
          details: {
            Model: 'Cisco Catalyst 3650',
            'Port Gi1/0/8': 'Connected — Phone Gi1/0/8',
            'Voice VLAN Gi1/0/8': 'Not configured (should be VLAN 40)',
            'Data VLAN Gi1/0/8': 'VLAN 10',
            'CDP Status': 'Enabled — Phone detected',
          },
        },
        {
          id: 'pc-108',
          name: 'Workstation Office-108',
          type: 'computer',
          status: 'online',
          ip: '10.10.1.45',
          details: {
            OS: 'Windows 11',
            'IP Address': '10.10.1.45',
            'Default Gateway': '10.10.1.1',
            Status: 'Normal — DHCP lease active',
          },
        },
      ],
      interviewQuestions: [
        {
          id: 'q1',
          question: 'When did the phone stop working?',
          answer: 'It was fine when I left yesterday. This morning it just shows "Registering..." and nothing happens.',
        },
        {
          id: 'q2',
          question: 'Is your computer working normally?',
          answer: 'Yes, my computer is completely fine — email, internet, everything works.',
        },
        {
          id: 'q3',
          question: 'Did you move any cables or make any changes to your desk?',
          answer: 'No, I didn\'t touch anything. The cleaning staff came through last night though.',
        },
        {
          id: 'q4',
          question: 'Is the phone receiving power — do any lights show on it?',
          answer: 'Yes the screen lights up and shows "Registering..." in a loop. The light on the top is orange.',
        },
      ],
      rootCause:
        'The voice VLAN (VLAN 40) was not configured on switch port Gi1/0/8. The phone is trying to register with the Call Manager but is on the data VLAN instead of the voice VLAN. This may have occurred if someone accidentally removed the voice VLAN configuration or if the port was reset.',
      resolutionSteps: [
        {
          id: 'r1',
          label: 'Configure the voice VLAN (VLAN 40) on switch port Gi1/0/8',
          isCorrect: true,
          explanation:
            'Correct resolution. Adding "switchport voice vlan 40" to port Gi1/0/8 will allow the phone to receive the correct VLAN tag and register with the Call Manager.',
          xpModifier: 1.2,
        },
        {
          id: 'r2',
          label: 'Reboot the phone by unplugging and re-plugging the cable',
          isCorrect: false,
          explanation:
            'Rebooting will not help because the voice VLAN is not configured on the switch port. The phone will still be on the wrong VLAN after restart.',
          xpModifier: 0.2,
        },
        {
          id: 'r3',
          label: 'Check if the Cisco Unified Communications Manager (CUCM) service is running',
          isCorrect: false,
          explanation:
            'The CUCM could be checked, but since only one phone has the issue (not all phones), the problem is port-specific, not a server-wide issue.',
          xpModifier: 0.4,
        },
        {
          id: 'r4',
          label: 'Check the switch port configuration and add "switchport voice vlan 40"',
          isCorrect: true,
          explanation:
            'Best answer. Investigating the port configuration reveals the missing voice VLAN, and the fix is a one-line command on the switch.',
          xpModifier: 1.3,
        },
      ],
      hints: [
        'The computer on the same port works fine, but the phone does not. What is different about how phones and computers use VLANs?',
        'VoIP phones typically require a dedicated voice VLAN configured separately from the data VLAN on the switch port.',
        'Check the switch port configuration — look for the voice VLAN assignment on the port the phone is connected to.',
      ],
      commandOutputs: {
        ipconfig:
          'Note: This command runs on the workstation, not the phone.\n\nWindows IP Configuration\n\nEthernet adapter Ethernet:\n   IPv4 Address. . . . . . . . . . . : 10.10.1.45\n   Subnet Mask . . . . . . . . . . . : 255.255.255.0\n   Default Gateway . . . . . . . . . : 10.10.1.1\n\nNote: Workstation connectivity is normal. Issue is isolated to the VoIP phone.',
        'ping 10.10.1.1':
          'Pinging 10.10.1.1 with 32 bytes of data:\nReply from 10.10.1.1: bytes=32 time=1ms TTL=64\nReply from 10.10.1.1: bytes=32 time<1ms TTL=64\n\nPing statistics for 10.10.1.1:\n    Packets: Sent = 2, Received = 2, Lost = 0 (0% loss)',
        'ping 10.0.2.1':
          'Pinging 10.0.2.1 with 32 bytes of data:\nReply from 10.0.2.1: bytes=32 time=2ms TTL=64\nReply from 10.0.2.1: bytes=32 time=1ms TTL=64\n\nPing statistics for 10.0.2.1:\n    Packets: Sent = 2, Received = 2, Lost = 0 (0% loss)\n\nNote: Switch management IP reachable. Network infrastructure is online.',
        tracert:
          'Tracing route to 8.8.8.8\n  1   1ms    10.10.1.1\n  2   3ms    172.16.0.1\n  3   8ms    203.0.113.1\n  4  12ms    8.8.8.8\n\nTrace complete.\n\nNote: Internet routing is functioning normally from workstation.',
      },
      successMessage:
        'Root cause confirmed: Voice VLAN 40 was not configured on switch port Gi1/0/8. After adding "switchport voice vlan 40" to the port configuration, the Cisco IP phone automatically received a VLAN 40 DHCP lease and successfully registered with the Cisco Unified Communications Manager. Phone is fully operational.',
    },
  },
  {
    id: 'TKT-003',
    title: 'Computer Lab C: DHCP Failure',
    priority: 'high',
    status: 'open',
    category: 'DHCP',
    location: 'Building C – Computer Lab C101',
    reportedBy: 'Lab Technician Jamie Park',
    description:
      "Multiple computers in the lab are showing APIPA addresses (169.254.x.x) and cannot access the network. The issue affects about 12 of the 20 machines. Some machines that were turned on earlier in the day appear to still have valid IP addresses.",
    createdAt: new Date(Date.now() - 65 * 60000).toISOString(),
    difficulty: 'intermediate',
    xpReward: 200,
    careerPaths: ['network-admin', 'sys-admin'],
    tags: ['dhcp', 'windows-server', 'network', 'lab'],
    scenario: {
      devices: [
        {
          id: 'dhcp-server',
          name: 'DHCP Server (WIN-DC01)',
          type: 'server',
          status: 'degraded',
          ip: '10.0.0.5',
          details: {
            OS: 'Windows Server 2022',
            Role: 'Active Directory, DHCP, DNS',
            'DHCP Status': '⚠ DHCP Server service stopped',
            'Free Space C:': '45 GB',
            'DHCP Scope 192.168.10.0/24': 'Configured — 150 addresses — 149 leases active',
            'Pool Exhaustion': 'Scope 192.168.10.0/24 is at 99.3% — ONLY 1 ADDRESS REMAINING',
            'Event Log': 'Event 1020: DHCP Server has exhausted the address pool for scope 192.168.10.0/24',
          },
        },
        {
          id: 'lab-pc-01',
          name: 'Lab Workstation C101-01',
          type: 'computer',
          status: 'degraded',
          ip: '169.254.88.12',
          details: {
            Status: 'APIPA — DHCP failed',
            'Last Boot': '30 minutes ago',
          },
        },
        {
          id: 'lab-pc-05',
          name: 'Lab Workstation C101-05',
          type: 'computer',
          status: 'online',
          ip: '192.168.10.52',
          details: {
            Status: 'Valid DHCP lease (turned on 6 hours ago)',
            'Lease Expires': 'In 18 hours',
          },
        },
      ],
      interviewQuestions: [
        {
          id: 'q1',
          question: 'When did you first notice the problem?',
          answer: "About an hour ago when students started their lab session. When they turned on the computers, about half of them couldn't get online.",
        },
        {
          id: 'q2',
          question: 'Are the computers that were already on also affected?',
          answer: "No — the ones that were already running when students arrived seem to be working fine.",
        },
        {
          id: 'q3',
          question: 'Has anything changed in the lab recently? New equipment added?',
          answer: "We added 15 new computers to the lab last week — brought us from 20 to 35 machines total.",
        },
        {
          id: 'q4',
          question: 'What IP addresses are the broken computers showing?',
          answer: "They all show 169.254-something addresses.",
        },
      ],
      rootCause:
        'The DHCP scope for the lab subnet (192.168.10.0/24) was exhausted after 15 new computers were added to the lab without expanding the IP pool. Computers with existing leases kept working, but newly booted machines could not obtain a lease.',
      resolutionSteps: [
        {
          id: 'r1',
          label: 'Expand the DHCP scope range on WIN-DC01 to accommodate more clients',
          isCorrect: true,
          explanation:
            'Correct. The scope is exhausted. Expanding the scope range (e.g., to 192.168.10.0/23 or adding a second scope) will allow new clients to obtain leases.',
          xpModifier: 1.2,
        },
        {
          id: 'r2',
          label: 'Restart all computers in the lab',
          isCorrect: false,
          explanation:
            'Restarting will make things worse — currently-working computers will lose their leases and also fail to get IPs from the exhausted pool.',
          xpModifier: 0.1,
        },
        {
          id: 'r3',
          label: 'Check the DHCP server logs and scope statistics on WIN-DC01',
          isCorrect: true,
          explanation:
            'Good diagnostic step. The event log on the DHCP server will show scope exhaustion errors, confirming the root cause before making changes.',
          xpModifier: 1.0,
        },
        {
          id: 'r4',
          label: 'Reduce DHCP lease time and add additional IP ranges to the scope',
          isCorrect: true,
          explanation:
            'Best long-term solution. Shortening lease times allows unused IPs to be reclaimed faster, while adding IP ranges addresses the immediate shortage.',
          xpModifier: 1.3,
        },
      ],
      hints: [
        'Some computers work, some do not. What is the difference between the working and non-working computers?',
        '15 new computers were recently added. How many IPs does the DHCP scope provide?',
        'Check the DHCP server — look at the scope utilization and event logs.',
      ],
      commandOutputs: {
        ipconfig:
          'Windows IP Configuration\n\nEthernet adapter Ethernet:\n   Autoconfiguration IPv4 Address. . : 169.254.88.12\n   Subnet Mask . . . . . . . . . . . : 255.255.0.0\n   Default Gateway . . . . . . . . . :\n\n⚠ APIPA address detected — DHCP server did not respond.',
        'ipconfig /all':
          'Windows IP Configuration\n\n   Host Name . . . . . . . . . . . . : LABC101-01\n   DHCP Enabled. . . . . . . . . . . : Yes\n   Autoconfiguration Enabled . . . . : Yes\n   Autoconfiguration IPv4 Address. . : 169.254.88.12\n   DHCP Server . . . . . . . . . . . : (No server found)\n   Lease Obtained. . . . . . . . . . : (Failed)',
        'ipconfig /renew':
          'Windows IP Configuration\n\nAn error occurred while renewing interface Ethernet:\n    unable to contact your DHCP server.\n    Request has timed out.\n\n⚠ DHCP server responded but reported: Address pool exhausted. No available IPs in scope.',
        'ping 10.0.0.5':
          'Pinging 10.0.0.5 (DHCP Server) with 32 bytes of data:\nRequest timed out.\nRequest timed out.\n\nNote: DHCP server is reachable at network layer but DHCP service may be stopped or pool is exhausted.',
        nslookup:
          'Server: Unknown\n*** No server address available\n\nNote: DNS resolution unavailable — no default DNS assigned (DHCP failure).',
      },
      successMessage:
        'Root cause confirmed: DHCP scope exhaustion. The 192.168.10.0/24 scope had 150 addresses and was 99.3% full before 15 new computers were added. After expanding the scope to include the 192.168.11.0/24 range and restarting the DHCP service, all computers successfully obtained IP leases. Recommended: Monitor DHCP utilization and implement alerts for >80% pool usage.',
    },
  },
  {
    id: 'TKT-004',
    title: 'Admin Office: DNS Resolution Failure',
    priority: 'high',
    status: 'open',
    category: 'DNS',
    location: 'Building A – Admin Suite',
    reportedBy: 'Office Manager Tara Singh',
    description:
      "Staff report that websites are not loading — the browser shows 'Server not found' errors. However, one tech-savvy user confirmed that accessing sites by IP address (like entering 8.8.8.8 instead of google.com) does work. Email and internal applications are also affected.",
    createdAt: new Date(Date.now() - 30 * 60000).toISOString(),
    difficulty: 'intermediate',
    xpReward: 180,
    careerPaths: ['network-admin', 'sys-admin', 'help-desk'],
    tags: ['dns', 'windows-server', 'name-resolution'],
    scenario: {
      devices: [
        {
          id: 'dns-server',
          name: 'DNS Server (WIN-DC01)',
          type: 'server',
          status: 'degraded',
          ip: '10.0.0.5',
          details: {
            OS: 'Windows Server 2022',
            'DNS Service': '⚠ Stopped (DNS Server service not running)',
            'Last Started': '48 hours ago',
            'Event Log': 'Event 4015: DNS server encountered a critical error from the Active Directory and was unable to load the zone data',
            'AD Status': 'Active Directory running normally',
            'DHCP Status': 'Running',
          },
        },
        {
          id: 'admin-pc-01',
          name: 'Admin Workstation A-101',
          type: 'computer',
          status: 'degraded',
          ip: '10.10.2.15',
          details: {
            'IP Address': '10.10.2.15 (DHCP — valid lease)',
            'Default Gateway': '10.10.2.1',
            'DNS Server': '10.0.0.5 (Primary DNS — not responding)',
            'Alternate DNS': 'Not configured',
          },
        },
      ],
      interviewQuestions: [
        {
          id: 'q1',
          question: 'What exactly happens when you try to open a website?',
          answer: "Chrome shows 'ERR_NAME_NOT_RESOLVED' or 'This site can't be reached'. But if I type in a numeric IP address in the address bar, it loads fine.",
        },
        {
          id: 'q2',
          question: 'Is email working?',
          answer: "No, Outlook shows 'Cannot connect to server'. Our email uses mail.university.edu which is a name, not an IP.",
        },
        {
          id: 'q3',
          question: 'Is this affecting everyone in the office, or just some people?',
          answer: "Everyone in the entire admin building. And I called a friend in the IT wing and they're fine.",
        },
        {
          id: 'q4',
          question: 'Did anything change recently — any updates, server maintenance?',
          answer: "The IT team did server updates on WIN-DC01 last night, around 2 AM.",
        },
      ],
      rootCause:
        'The DNS Server service on WIN-DC01 stopped after a Windows Server update caused a zone data loading failure. Because admin workstations are configured to use WIN-DC01 as their only DNS server and no secondary DNS was configured, all name resolution failed.',
      resolutionSteps: [
        {
          id: 'r1',
          label: 'Start the DNS Server service on WIN-DC01',
          isCorrect: true,
          explanation:
            'Correct immediate fix. Starting the DNS service will restore name resolution for the admin building.',
          xpModifier: 1.1,
        },
        {
          id: 'r2',
          label: 'Change DNS settings on affected workstations to use 8.8.8.8',
          isCorrect: false,
          explanation:
            'Using Google DNS (8.8.8.8) would restore public internet but would break internal name resolution (university.edu records). Not appropriate for a production environment.',
          xpModifier: 0.4,
        },
        {
          id: 'r3',
          label: 'Run nslookup on an affected workstation to confirm DNS is not responding',
          isCorrect: true,
          explanation:
            'Good diagnostic step. nslookup will confirm whether the DNS server is reachable and responding, narrowing the problem to the server side.',
          xpModifier: 1.0,
        },
        {
          id: 'r4',
          label: 'Start DNS service and configure a secondary DNS server for redundancy',
          isCorrect: true,
          explanation:
            'Best complete resolution. Fix the immediate issue (start DNS) and prevent future outages (add secondary DNS or configure redundancy).',
          xpModifier: 1.3,
        },
      ],
      hints: [
        'IP addresses work but names do not. What system translates names to IP addresses?',
        'The issue affects the entire admin building but not other buildings. What DNS server do admin workstations use?',
        'Server updates ran last night. Check the DNS Server service status on WIN-DC01.',
      ],
      commandOutputs: {
        ipconfig:
          'Windows IP Configuration\n\nEthernet adapter Ethernet:\n   IPv4 Address. . . . . . . . . . . : 10.10.2.15\n   Subnet Mask . . . . . . . . . . . : 255.255.255.0\n   Default Gateway . . . . . . . . . : 10.10.2.1\n   DNS Servers . . . . . . . . . . . : 10.0.0.5\n\nNote: IP address and gateway look normal. DNS server is configured.',
        'ping 10.10.2.1':
          'Reply from 10.10.2.1: bytes=32 time=1ms TTL=64\nReply from 10.10.2.1: bytes=32 time<1ms TTL=64\n\nNote: Default gateway reachable — network connectivity is fine.',
        'ping 8.8.8.8':
          'Reply from 8.8.8.8: bytes=32 time=12ms TTL=116\nReply from 8.8.8.8: bytes=32 time=11ms TTL=116\n\nNote: Internet connectivity confirmed by IP. DNS name resolution is the issue.',
        'ping google.com':
          'Ping request could not find host google.com.\nPlease check the name and try again.\n\n⚠ Name resolution failed — confirms DNS problem.',
        nslookup:
          'Default Server:  Unknown\nAddress:  10.0.0.5\n\n> google.com\nServer:  Unknown\nAddress:  10.0.0.5\n\n*** 10.0.0.5 can\'t find google.com: No response from server\n\n⚠ DNS server 10.0.0.5 is not responding to queries. The DNS Server service may be stopped.',
        'nslookup google.com':
          'Server:  Unknown\nAddress:  10.0.0.5\n\n*** 10.0.0.5 can\'t find google.com: No response from server\n\n⚠ Confirmed: DNS server 10.0.0.5 is not resolving names. Check if DNS service is running on WIN-DC01.',
        tracert:
          'Tracing route to google.com...\n\nUnable to resolve target system name google.com.\n\nNote: tracert requires DNS resolution for domain names. Try tracert 8.8.8.8 instead.',
        'tracert 8.8.8.8':
          'Tracing route to 8.8.8.8 over a maximum of 30 hops:\n  1    <1ms   10.10.2.1\n  2    2ms    172.16.0.1\n  3    8ms    203.0.113.1\n  4   11ms    8.8.8.8\n\nTrace complete.\n\nNote: Routing works fine. Issue is DNS only.',
      },
      successMessage:
        'Root cause confirmed: DNS Server service stopped on WIN-DC01 following a Windows Server update. After starting the DNS Server service (net start dns / services.msc), all admin workstations regained full name resolution. Additional action: Configured a secondary DNS server (10.0.0.6) on all admin workstations via DHCP options to prevent future single-point-of-failure DNS outages.',
    },
  },
];
