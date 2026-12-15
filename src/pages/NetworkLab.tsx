import React, { useState } from 'react';
import { Network, Info, AlertTriangle, CheckCircle, Zap } from 'lucide-react';
import type { NetworkNode, NetworkLink } from '../types';
import clsx from 'clsx';

type Scenario = 'normal' | 'dhcp-failure' | 'dns-failure' | 'vlan-mismatch' | 'port-down';

const BASE_NODES: NetworkNode[] = [
  { id: 'internet', label: 'Internet', type: 'internet', x: 400, y: 30, status: 'online', details: { 'Connection': 'ISP Uplink — 1 Gbps', 'Public IP': '203.0.113.1' } },
  { id: 'firewall', label: 'Firewall/Router', type: 'firewall', x: 400, y: 110, status: 'online', ip: '10.0.0.1', details: { Model: 'FortiGate 100F', 'WAN IP': '203.0.113.2', 'LAN IP': '10.0.0.1', 'Uptime': '45 days', 'VLANs': '10, 20, 30, 40, 99' } },
  { id: 'core-sw', label: 'Core Switch', type: 'switch', x: 400, y: 200, status: 'online', ip: '10.0.99.1', details: { Model: 'Cisco Catalyst 3850', 'Role': 'Core/Distribution', 'VLANs': 'All', 'Uplinks': '10 Gbps to Firewall' } },
  { id: 'dhcp-srv', label: 'DHCP/DNS Server', type: 'server', x: 160, y: 190, status: 'online', ip: '10.0.0.5', details: { OS: 'Windows Server 2022', 'Roles': 'AD DS, DHCP, DNS', 'DHCP Scope': '192.168.10.0/24 — 150 addresses', 'DNS Zones': 'university.edu (Primary)' } },
  { id: 'sw-bldg-a', label: 'Building A Switch', type: 'switch', x: 230, y: 300, status: 'online', ip: '10.0.99.11', vlan: 10, details: { Model: 'Cisco Catalyst 2960', 'VLANs': 'VLAN 10 (Students), VLAN 20 (Faculty), VLAN 30 (Printers)', 'Ports': '48', 'Uplink': 'Gi0/48 Trunk to Core' } },
  { id: 'sw-bldg-b', label: 'Building B Switch', type: 'switch', x: 400, y: 310, status: 'online', ip: '10.0.99.12', vlan: 10, details: { Model: 'Cisco Catalyst 2960', 'VLANs': 'VLAN 10, VLAN 40 (VoIP), VLAN 20', 'Ports': '24', 'Uplink': 'Gi0/24 Trunk to Core' } },
  { id: 'sw-bldg-c', label: 'Computer Lab Switch', type: 'switch', x: 570, y: 300, status: 'online', ip: '10.0.99.13', vlan: 10, details: { Model: 'Cisco Catalyst 2960', 'VLANs': 'VLAN 10 (Students)', 'Ports': '48', 'Connected Devices': '35 lab computers' } },
  { id: 'pc-classroom', label: 'Classroom PCs', type: 'computer', x: 130, y: 400, status: 'online', ip: '192.168.10.x', details: { VLAN: '10 (Students)', 'DHCP': 'Enabled', 'Count': '20 workstations' } },
  { id: 'printer-a', label: 'Printers', type: 'printer', x: 280, y: 410, status: 'online', ip: '192.168.30.x', details: { VLAN: '30 (Printers)', 'Config': 'Static IP', 'Count': '4 printers' } },
  { id: 'pc-office', label: 'Office PCs', type: 'computer', x: 370, y: 410, status: 'online', ip: '192.168.20.x', details: { VLAN: '20 (Faculty/Staff)', 'DHCP': 'Enabled', 'Count': '12 workstations' } },
  { id: 'phone-voip', label: 'VoIP Phones', type: 'phone', x: 450, y: 410, status: 'online', ip: '10.10.40.x', details: { VLAN: '40 (VoIP)', 'Protocol': 'SIP/SCCP', 'Count': '8 phones', 'CUCM': '10.0.0.20' } },
  { id: 'lab-pcs', label: 'Lab Computers', type: 'computer', x: 570, y: 410, status: 'online', ip: '192.168.10.x', details: { VLAN: '10 (Students)', 'DHCP': 'Enabled', 'Count': '35 workstations' } },
  { id: 'ap-wireless', label: 'Wireless APs', type: 'ap', x: 180, y: 300, status: 'online', ip: '10.10.30.x', details: { Model: 'Cisco Meraki MR33', 'SSIDs': 'UniWireless, UniGuest', 'VLAN': '10 (Students), 50 (Guest)', 'Count': '6 APs across campus' } },
];

const BASE_LINKS: NetworkLink[] = [
  { id: 'l1', source: 'internet', target: 'firewall', status: 'active' },
  { id: 'l2', source: 'firewall', target: 'core-sw', status: 'active' },
  { id: 'l3', source: 'core-sw', target: 'dhcp-srv', status: 'active' },
  { id: 'l4', source: 'core-sw', target: 'sw-bldg-a', status: 'active' },
  { id: 'l5', source: 'core-sw', target: 'sw-bldg-b', status: 'active' },
  { id: 'l6', source: 'core-sw', target: 'sw-bldg-c', status: 'active' },
  { id: 'l7', source: 'sw-bldg-a', target: 'pc-classroom', status: 'active' },
  { id: 'l8', source: 'sw-bldg-a', target: 'printer-a', status: 'active' },
  { id: 'l9', source: 'sw-bldg-a', target: 'ap-wireless', status: 'active' },
  { id: 'l10', source: 'sw-bldg-b', target: 'pc-office', status: 'active' },
  { id: 'l11', source: 'sw-bldg-b', target: 'phone-voip', status: 'active' },
  { id: 'l12', source: 'sw-bldg-c', target: 'lab-pcs', status: 'active' },
];

const SCENARIOS: Record<Scenario, { label: string; description: string; nodeOverrides: Partial<Record<string, Partial<NetworkNode>>>; linkOverrides: Partial<Record<string, Partial<NetworkLink>>> }> = {
  normal: { label: 'Normal Operation', description: 'All systems operational. Network is functioning correctly.', nodeOverrides: {}, linkOverrides: {} },
  'dhcp-failure': {
    label: 'DHCP Scope Exhaustion',
    description: 'TKT-003: Lab computers receiving APIPA addresses (169.254.x.x). DHCP pool is exhausted.',
    nodeOverrides: {
      'dhcp-srv': { status: 'degraded' },
      'lab-pcs': { status: 'degraded', ip: '169.254.x.x' },
    },
    linkOverrides: { 'l3': { status: 'degraded' } },
  },
  'dns-failure': {
    label: 'DNS Server Down',
    description: 'TKT-004: DNS server stopped. Name resolution failing for admin building.',
    nodeOverrides: { 'dhcp-srv': { status: 'offline' }, 'pc-office': { status: 'degraded' } },
    linkOverrides: { 'l3': { status: 'down' } },
  },
  'vlan-mismatch': {
    label: 'VLAN Trunk Mismatch',
    description: 'TKT-001: Classroom PCs getting APIPA. Printer (static IP) works. VLAN 10 traffic blocked on trunk.',
    nodeOverrides: { 'pc-classroom': { status: 'degraded', ip: '169.254.x.x' }, 'sw-bldg-a': { status: 'degraded' } },
    linkOverrides: { 'l4': { status: 'degraded' }, 'l7': { status: 'degraded' } },
  },
  'port-down': {
    label: 'VoIP Voice VLAN Missing',
    description: 'TKT-002: Desk phone offline. Voice VLAN not configured on switch port.',
    nodeOverrides: { 'phone-voip': { status: 'offline' } },
    linkOverrides: { 'l11': { status: 'down' } },
  },
};

const NODE_ICONS: Record<NetworkNode['type'], string> = {
  internet: '🌐', router: '🔀', firewall: '🔥', switch: '🔌',
  server: '🖥️', ap: '📶', computer: '💻', printer: '🖨️', phone: '☎️',
};

export default function NetworkLab() {
  const [selectedNode, setSelectedNode] = useState<NetworkNode | null>(null);
  const [scenario, setScenario] = useState<Scenario>('normal');
  const [showLesson, setShowLesson] = useState<string | null>(null);

  const scenarioData = SCENARIOS[scenario];
  const nodes = BASE_NODES.map(n => ({
    ...n,
    ...(scenarioData.nodeOverrides[n.id] ?? {}),
  }));
  const links = BASE_LINKS.map(l => ({
    ...l,
    ...(scenarioData.linkOverrides[l.id] ?? {}),
  }));

  const getNode = (id: string) => nodes.find(n => n.id === id);
  const statusColor: Record<string, string> = {
    online: '#10b981',
    degraded: '#f59e0b',
    offline: '#ef4444',
  };
  const linkColor: Record<string, string> = {
    active: '#10b981',
    degraded: '#f59e0b',
    down: '#ef4444',
  };

  const lessons = [
    { id: 'dhcp', title: 'How DHCP Works', content: 'When a device connects, it broadcasts a DHCP Discover. The server responds with an Offer, the client sends a Request, and the server confirms with an Acknowledge (DORA). The server assigns an IP, subnet mask, gateway, and DNS. If no DHCP response is received, the client self-assigns an APIPA address (169.254.x.x).' },
    { id: 'dns', title: 'How DNS Resolution Works', content: 'When you type "google.com", your OS checks the local cache first. If not found, it queries your configured DNS server (e.g., 10.0.0.5). If the DNS server doesn\'t know, it queries the DNS hierarchy: Root → TLD → Authoritative server. The final answer (IP address) is returned and cached. If the DNS server is unreachable, name resolution fails but IP-based communication still works.' },
    { id: 'vlan', title: 'How VLANs Segment Networks', content: 'VLANs logically separate physical network traffic. Each VLAN has its own IP subnet and broadcast domain. Access ports connect end devices to one VLAN (untagged). Trunk ports carry multiple VLANs between switches using 802.1Q tags. Traffic between VLANs requires inter-VLAN routing (a router or Layer 3 switch). Native VLAN mismatches on trunks can silently drop traffic.' },
    { id: 'switching', title: 'How Traffic Moves Through a Switch', content: 'A switch learns MAC addresses by monitoring which port each frame arrives on (MAC address table). When a frame arrives, the switch checks its MAC table for the destination MAC. If found, it forwards only to that port (unicast). If not found, it floods to all ports except the source (unknown unicast). Broadcasts go to all ports in the same VLAN. Switches forward based on Layer 2 (MAC), not IP.' },
  ];

  return (
    <div className="p-6 animate-fade-in">
      <div className="mb-5">
        <h1 className="text-white text-xl font-bold">Network Topology Lab</h1>
        <p className="text-slate-400 text-sm mt-0.5">Interactive campus network simulation. Click devices to inspect them.</p>
      </div>

      <div className="flex gap-5 flex-col lg:flex-row">
        {/* Topology SVG */}
        <div className="flex-1">
          {/* Scenario selector */}
          <div className="flex gap-2 mb-4 flex-wrap">
            {(Object.keys(SCENARIOS) as Scenario[]).map(s => (
              <button key={s} onClick={() => { setScenario(s); setSelectedNode(null); }}
                className={clsx('px-3 py-1.5 rounded-lg text-xs font-medium border transition-all',
                  scenario === s ? 'bg-cyber-blue/20 border-cyber-blue text-cyber-blue' :
                  'border-navy-400 text-slate-400 hover:text-white hover:border-slate-500')}>
                {s !== 'normal' && <span className="mr-1">⚠</span>}{SCENARIOS[s].label}
              </button>
            ))}
          </div>

          {scenario !== 'normal' && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 mb-4 flex items-start gap-2">
              <AlertTriangle size={15} className="text-amber-400 flex-shrink-0 mt-0.5" />
              <p className="text-amber-200 text-sm">{scenarioData.description}</p>
            </div>
          )}

          {/* SVG Topology */}
          <div className="bg-navy-900 border border-navy-400 rounded-xl overflow-hidden" style={{ height: 480 }}>
            <svg width="100%" height="100%" viewBox="0 0 760 450" className="select-none">
              {/* Grid background */}
              <defs>
                <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                  <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(59,130,246,0.04)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="760" height="450" fill="url(#grid)" />

              {/* Links */}
              {links.map(link => {
                const src = getNode(link.source);
                const tgt = getNode(link.target);
                if (!src || !tgt) return null;
                return (
                  <line key={link.id}
                    x1={src.x} y1={src.y} x2={tgt.x} y2={tgt.y}
                    stroke={linkColor[link.status]} strokeWidth={link.status === 'active' ? 1.5 : 2}
                    strokeDasharray={link.status === 'down' ? '6 4' : link.status === 'degraded' ? '8 2' : undefined}
                    opacity={0.7}
                    className="network-link"
                  />
                );
              })}

              {/* Nodes */}
              {nodes.map(node => (
                <g key={node.id}
                  className="network-node"
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={() => setSelectedNode(node.id === selectedNode?.id ? null : node)}
                  style={{ filter: node.id === selectedNode?.id ? 'drop-shadow(0 0 8px rgba(59,130,246,0.8))' : undefined }}>
                  {/* Node background */}
                  <circle r={node.type === 'internet' ? 24 : 20}
                    fill={node.id === selectedNode?.id ? '#1a2235' : '#111827'}
                    stroke={node.id === selectedNode?.id ? '#3b82f6' : '#2a3550'}
                    strokeWidth={node.id === selectedNode?.id ? 2 : 1.5}
                  />
                  {/* Status indicator */}
                  <circle r={5} cx={14} cy={-14}
                    fill={statusColor[node.status]}
                    stroke="#050a15" strokeWidth={1.5}
                  />
                  {/* Icon */}
                  <text textAnchor="middle" dominantBaseline="central" fontSize={node.type === 'internet' ? 16 : 14}>
                    {NODE_ICONS[node.type]}
                  </text>
                  {/* Label */}
                  <text y={node.type === 'internet' ? 32 : 28} textAnchor="middle"
                    fill={node.id === selectedNode?.id ? '#93c5fd' : '#94a3b8'}
                    fontSize={9} fontFamily="Inter, sans-serif">
                    {node.label}
                  </text>
                  {node.ip && (
                    <text y={node.type === 'internet' ? 42 : 38} textAnchor="middle"
                      fill={node.status === 'degraded' ? '#f59e0b' : '#4b5563'}
                      fontSize={7.5} fontFamily="monospace">
                      {node.ip}
                    </text>
                  )}
                </g>
              ))}
            </svg>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-4 mt-3 flex-wrap text-xs text-slate-500">
            {[['online', '#10b981', 'Online'], ['degraded', '#f59e0b', 'Degraded'], ['offline', '#ef4444', 'Offline']].map(([, color, label]) => (
              <div key={label} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color as string }} />
                <span>{label}</span>
              </div>
            ))}
            <div className="flex items-center gap-1.5"><div className="w-5 h-0.5 border-b border-dashed" style={{ borderColor: '#ef4444' }} /><span>Link Down</span></div>
          </div>
        </div>

        {/* Right panel */}
        <div className="w-72 flex-shrink-0 space-y-4">
          {/* Device inspector */}
          <div className="card">
            <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
              <Info size={15} className="text-cyan-400" />
              {selectedNode ? 'Device Inspector' : 'Select a Device'}
            </h3>
            {selectedNode ? (
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="text-2xl">{NODE_ICONS[selectedNode.type]}</div>
                  <div>
                    <p className="text-white font-semibold">{selectedNode.label}</p>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: statusColor[selectedNode.status] }} />
                      <span className="text-slate-400 text-xs capitalize">{selectedNode.status}</span>
                    </div>
                  </div>
                </div>
                {selectedNode.ip && <p className="text-cyan-400 text-xs font-mono mb-3">{selectedNode.ip}</p>}
                <div className="space-y-2">
                  {Object.entries(selectedNode.details ?? {}).map(([k, v]) => (
                    <div key={k}>
                      <p className="text-slate-500 text-xs">{k}</p>
                      <p className={clsx('text-xs font-mono', v.includes('⚠') ? 'text-amber-400' : v.includes('stopped') || v.includes('APIPA') ? 'text-red-400' : 'text-slate-300')}>{v}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-slate-500 text-sm">Click any device on the topology to inspect its configuration and status.</p>
            )}
          </div>

          {/* Learning Labs */}
          <div className="card">
            <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
              <Zap size={15} className="text-amber-400" /> Learning Labs
            </h3>
            <div className="space-y-2">
              {lessons.map(lesson => (
                <button key={lesson.id} onClick={() => setShowLesson(showLesson === lesson.id ? null : lesson.id)}
                  className={clsx('w-full text-left p-2.5 rounded-lg border transition-all text-sm',
                    showLesson === lesson.id ? 'border-cyber-blue bg-cyber-blue/10 text-white' : 'border-navy-400 text-slate-300 hover:border-slate-500 hover:text-white')}>
                  {lesson.title}
                  {showLesson === lesson.id && (
                    <p className="text-slate-400 text-xs mt-2 leading-relaxed font-normal">{lesson.content}</p>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Scenario tip */}
          {scenario !== 'normal' && (
            <div className="card border border-amber-500/30 bg-amber-500/5">
              <p className="text-amber-400 text-xs font-semibold mb-1">🔍 Diagnosis Challenge</p>
              <p className="text-amber-200 text-xs leading-relaxed">Can you identify what changed? Look for degraded/offline nodes and try to trace the problem back to its root cause.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
