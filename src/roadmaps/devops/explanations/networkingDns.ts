import type { TopicExplanation } from '../../../types/explanation';

export const networkingDnsExplanation: TopicExplanation = {
    topicId: 'networking-dns',
    title: 'Networking, DNS, TLS & Load Balancing',
    subtitle:
        'Trace every packet from browser DNS lookup through TCP, TLS 1.3, L4/L7 proxies, Linux firewalls, and encrypted overlays to your application process.',
    readingTimeMinutes: 26,
    mentalModel:
        'Every HTTPS call is a relay across independent layers, each with its own failure modes and timers. First, the stub resolver asks a recursive DNS server to translate a hostname into an IP address (cached by TTL). Next, the client OS kernel establishes a TCP 3-way handshake with the edge load balancer, followed by a TLS 1.3 handshake that verifies the server certificate for the requested SNI hostname. An Anycast/BGP edge and L4 load balancer spray raw packets across a fleet of L7 reverse proxies, which terminate TLS, inspect HTTP headers and paths, inject client-identity headers, and forward the request over a pooled connection (often protected by mTLS or a WireGuard overlay) into a private VPC subnet. Finally, Linux Netfilter/conntrack validates the packet and the kernel places the incoming connection into its SYN and accept socket queues until your application worker reads the bytes and writes the response.',
    architectureFlow: {
        title: 'End-to-End HTTPS Request Path in Production',
        caption:
            'Separating DNS, Anycast L4 edge distribution, L7 TLS termination, and private backend pools keeps latency low and blast radius contained.',
        ascii: `[Browser / API Client]
   |
   | 1. Recursive DNS lookup (UDP/53 or DoH) -> 203.0.113.10
   v
+------------------------------------------------------------------+
|  DNS Hierarchy: Stub -> Recursive -> Root (.) -> TLD -> Auth NS  |
+------------------------------------------------------------------+
   |
   | 2. TCP 3-Way Handshake + TLS 1.3 (1-RTT, SNI: api.acme.io)
   v
+------------------------------------------------------------------+
|  Edge L4 Load Balancer (Anycast BGP / ECMP / Direct Server Ret)  |
|  Forwards packets by 5-tuple (src/dst IP, port, proto) fast      |
+------------------------------------------------------------------+
   |
   | 3. Encrypted TCP stream delivered to healthy L7 proxy node
   v
+------------------------------------------------------------------+
|  L7 Reverse Proxy (Envoy / Nginx / HAProxy)                      |
|  Terminates TLS, routes Host/Path, sets X-Forwarded-*, pools     |
+------------------------------------------------------------------+
   |
   | 4. Reused keepalive HTTP/2 or mTLS -> Private Subnet 10.20/16
   v
+------------------------------------------------------------------+
|  nftables / Conntrack -> Kernel Socket Queue -> App Workers      |
|  10.20.10.11:8080  |  10.20.10.12:8080  |  10.20.10.13:8080      |
+------------------------------------------------------------------+`,
    },
    sections: [
        {
            id: 'ip-cidr-routing',
            title: 'IP Addressing, CIDR Subnetting & Linux Routing Tables',
            level: 'beginner',
            summary:
                'Understand how IPv4/IPv6 CIDR blocks partition cloud VPCs, how private RFC 1918 networks reach the internet, and how the Linux kernel selects the next hop using longest-prefix matching.',
            paragraphs: [
                'Classless Inter-Domain Routing (CIDR) writes a network as an IP address plus a prefix length, such as 10.20.0.0/16. The prefix length tells you how many leading bits are fixed for the network identifier; the remaining bits address individual hosts. In IPv4 (32 bits), a /24 leaves 8 host bits (256 total addresses, 254 usable on standard Ethernet, or 251 usable in AWS VPCs where 5 addresses are reserved). Planning non-overlapping RFC 1918 blocks (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16) early prevents painful re-addressing later when you peer VPCs, attach VPNs, or assign Kubernetes pod CIDRs.',
                'When a Linux host sends a packet, the kernel inspects its Forwarding Information Base (FIB)—shown via ip route show—and applies Longest Prefix Match (LPM). If the destination IP matches both 10.20.10.0/24 and 0.0.0.0/0, the kernel always picks the more specific /24 route, regardless of order. If the destination is on a directly attached subnet, the kernel resolves the next-hop MAC address via ARP (IPv4) or Neighbor Discovery (IPv6). Otherwise, it encapsulates the packet with the gateway router MAC address while keeping the original destination IP intact.',
                'Production cloud architectures split each VPC into public subnets (with a default route 0.0.0.0/0 pointing to an Internet Gateway) and private subnets (whose 0.0.0.0/0 points to a NAT Gateway for outbound package downloads, or has no internet route at all for isolated databases). Because asymmetric routing—where ingress arrives through one gateway and egress leaves through another—breaks stateful firewalls and conntrack, checking the exact kernel route with ip route get is always step one when a host cannot reach a peer.',
            ],
            keyTakeaways: [
                'CIDR prefix length = fixed network bits; every +1 on the prefix halves the subnet size (/24 = 256 IPs, /25 = 128 IPs, /26 = 64 IPs).',
                'Linux selects routes strictly by Longest Prefix Match (most specific CIDR wins), then falls back to lowest route metric.',
                'Public vs. private subnets are defined solely by their route table entries (IGW vs. NAT Gateway or local-only), not by IP range.',
                'Keep VPC, VPN, and Kubernetes Pod/Service CIDRs strictly non-overlapping to avoid unroutable peering collisions.',
            ],
            diagram: {
                title: 'VPC Subnet Partitioning & Longest Prefix Match',
                caption:
                    'A /16 VPC carved into /24 tiers; the kernel picks the /24 route over /16 and 0.0.0.0/0 for 10.20.10.42.',
                ascii: `VPC: 10.20.0.0/16 (65,536 IPs)
├── Public Edge A     10.20.1.0/24  (256 IPs) -> IGW (0.0.0.0/0)
├── Private App A     10.20.10.0/24 (256 IPs) -> NAT GW (egress)
└── Private DB A      10.20.20.0/24 (256 IPs) -> Local VPC only

Linux Kernel Longest-Prefix-Match Lookup for dst 10.20.10.42:
  10.20.10.0/24  dev eth0  proto kernel   <-- MATCH (/24 wins)
  10.20.0.0/16   via 10.20.1.1 dev eth0       (/16 less specific)
  0.0.0.0/0      via 10.20.1.1 dev eth0       (default fallback)`,
            },
            example: {
                title: 'Inspecting Interfaces, Routes & Exact Kernel Path Selection',
                language: 'bash',
                code: `# 1. Compact view of interfaces, link state, and assigned CIDRs
ip -br addr show

# 2. Show the main IPv4 routing table
ip route show

# 3. Ask the kernel which NIC, gateway, and source IP it will use
ip route get 10.20.20.15
# Output:
# 10.20.20.15 via 10.20.10.1 dev eth0 src 10.20.10.42 uid 1000`,
                walkthrough:
                    'Using ip route get eliminates guesswork on multi-homed servers, VPN gateways, and Kubernetes nodes: it executes the exact kernel lookup (including policy routing rules) and prints the chosen egress interface, next-hop gateway, and source IP.',
            },
        },
        {
            id: 'dns-resolution-ttl',
            title: 'DNS Resolution Internals, Record Types & TTL Propagation',
            level: 'beginner',
            summary:
                'Follow how stub and recursive resolvers traverse the Root, TLD, and Authoritative tree, choose the right record types, and plan zero-downtime migrations around TTL caching.',
            paragraphs: [
                'DNS is a globally distributed, hierarchical key-value database. When an application calls getaddrinfo(), the local stub resolver checks /etc/hosts and local caches (such as systemd-resolved on 127.0.0.53) before sending a recursive query to the configured resolver in /etc/resolv.conf (for example, your VPC resolver or 1.1.1.1). If the answer is not cached, the recursive resolver walks the hierarchy iteratively: it asks a Root server (.) for the .io TLD nameservers, asks the .io TLD server for acme.io authoritative nameservers (plus glue A records when needed), and finally queries acme.io authoritative nameservers for api.acme.io.',
                'Production DNS relies on a small core of record types: A maps hostnames to IPv4 addresses and AAAA to IPv6; CNAME aliases one hostname to another canonical name (forbidden at the zone apex like acme.io because apex records must coexist with NS and SOA); ALIAS/ANAME (provider-side flattening) resolves an alias at the authoritative server and returns synthetic A/AAAA records so apex domains can point to cloud load balancers. MX directs email delivery with numeric priorities, TXT stores SPF/DKIM/DMARC and ACME domain verification tokens, CAA restricts which Certificate Authorities may issue TLS certificates for your domain, and PTR maps IPs back to hostnames for reverse DNS.',
                'There is no global "DNS propagation push." What practitioners call propagation is simply cache expiration governed by each record Time-To-Live (TTL) in seconds. Every recursive resolver caches a record until its TTL counts down to zero, and even NXDOMAIN ("does not exist") responses are cached using the SOA record negative-caching TTL. For zero-downtime cutovers—such as migrating traffic to a new load balancer—lower the record TTL from 3600s to 60s at least 3600 seconds beforehand, wait for old caches to drain, perform the swap, verify health, and restore a higher TTL afterward.',
            ],
            keyTakeaways: [
                'Stub resolvers issue recursive queries; recursive resolvers perform iterative lookups (Root -> TLD -> Authoritative) and cache answers.',
                'Never place a CNAME at the zone apex (example.com); use provider ALIAS/ANAME flattening or cloud alias targets instead.',
                'DNS "propagation" is really cache expiry: always lower TTL well in advance (by at least the old TTL duration) before a cutover.',
                'Negative caching (SOA MINIMUM) caches NXDOMAIN answers, so querying a record before creating it can delay visibility on resolvers.',
            ],
            diagram: {
                title: 'Recursive Client Query vs. Iterative Hierarchy Walk',
                caption:
                    'Only the recursive resolver walks Root -> TLD -> Authoritative; subsequent clients hit its TTL cache in ~1 ms.',
                ascii: `App/Stub (/etc/resolv.conf)
  |  (1) Recursive query: "A api.acme.io?"
  v
Recursive Resolver (1.1.1.1 / VPC .2)  <-- Caches answer for TTL
  |-- (2) Iterative: ask Root (.)      --> "Try .io TLD NS"
  |-- (3) Iterative: ask .io TLD NS    --> "Try ns1.acme.io"
  |-- (4) Iterative: ask ns1.acme.io   --> "203.0.113.10 (TTL 300s)"
  v
Returns 203.0.113.10 to App (cached across clients until TTL = 0)`,
            },
            example: {
                title: 'Bypassing Local Caches to Verify Authoritative Records',
                language: 'bash',
                code: `# 1. Find the authoritative nameservers for the zone
dig +short NS acme.io

# 2. Query the authoritative server directly (truth source, full TTL)
dig @ns1.acme.io api.acme.io A +noall +answer

# 3. Compare against a public recursive resolver (shows remaining TTL)
dig @1.1.1.1 api.acme.io A +noall +answer`,
                walkthrough:
                    'Comparing @ns1.acme.io against @1.1.1.1 immediately separates a zone publishing bug from normal TTL cache lag: if the authoritative server returns the new IP with TTL 300 while 1.1.1.1 returns the old IP with TTL 142, you simply need to wait 142 seconds.',
            },
        },
        {
            id: 'tcp-tls13-http3',
            title: 'TCP Handshakes, TLS 1.3, mTLS Certificates & HTTP/2–HTTP/3',
            level: 'intermediate',
            summary:
                'Connect TCP socket queues and connection states with TLS 1.3 1-RTT handshakes, SNI, mTLS certificate chains, and the transport shift from HTTP/2 over TCP to HTTP/3 over QUIC.',
            paragraphs: [
                'A TCP connection begins with a 3-way handshake (SYN, SYN-ACK, ACK) that synchronizes sequence numbers and negotiates window scaling and Maximum Segment Size (MSS). On the server, the Linux kernel holds half-open connections in the SYN queue (tcp_max_syn_backlog) and completed handshakes in the accept queue (bounded by somaxconn and the app listen backlog) until the process calls accept(). Under burst traffic or stalled workers, a full accept queue silently drops incoming ACKs or sends resets. On teardown, the side initiating active close enters TIME_WAIT for 2*MSL (60 seconds on Linux) to protect against delayed packets—meaning high-churn proxies without upstream keepalive pools can rapidly exhaust ephemeral ports (ip_local_port_range).',
                'TLS 1.3 (RFC 8446) strips legacy cipher suites and cuts the cryptographic handshake from 2-RTT down to 1-RTT by sending the client Ephemeral Diffie-Hellman key_share directly inside the ClientHello alongside the Server Name Indication (SNI) extension. SNI tells multi-tenant load balancers which X.509 certificate to serve for that IP address. Servers must send the full certificate chain (leaf + intermediate CAs, omitting the root CA which lives in client trust stores). In zero-trust service meshes and B2B APIs, Mutual TLS (mTLS) adds client certificate verification so both endpoints cryptographically prove workload identity.',
                'At the application layer, HTTP/1.1 forced browsers to open 6 parallel TCP connections because one slow response blocked the socket. HTTP/2 introduced binary framing and stream multiplexing over a single TCP connection, dramatically reducing handshakes—yet a single lost TCP packet still stalls every multiplexed stream in the kernel receive buffer (TCP head-of-line blocking). HTTP/3 solves this by running over QUIC on UDP port 443: QUIC bakes TLS 1.3 directly into the transport handshake (1-RTT combined setup, 0-RTT resumption), isolates packet loss per independent stream, and supports Connection IDs so mobile clients survive Wi-Fi-to-5G IP changes without dropping streams.',
            ],
            keyTakeaways: [
                'TCP accept queue overflows and TIME_WAIT port exhaustion are kernel-level bottlenecks; always enable upstream keepalive pools on proxies.',
                'TLS 1.3 achieves a 1-RTT handshake with mandatory forward secrecy and relies on SNI to select the right virtual-host certificate.',
                'Always serve leaf + intermediate certificates (fullchain.pem); root CAs belong in the client trust store, not on the wire.',
                'HTTP/2 removes HTTP-level head-of-line blocking, while HTTP/3 (QUIC over UDP/443) removes TCP-level head-of-line blocking too.',
            ],
            diagram: {
                title: 'TCP 3-Way + TLS 1.3 1-RTT Handshake Sequence',
                caption:
                    'TLS 1.3 piggybacks key exchange on ClientHello, completing encryption in 1 extra RTT after TCP SYN/SYN-ACK.',
                ascii: `Client                                       Edge L7 Proxy (:443)
  |-- TCP SYN (seq=x) ---------------------------------------->|
  |<-- TCP SYN-ACK (seq=y, ack=x+1) ---------------------------| 1 RTT
  |-- TCP ACK + TLS 1.3 ClientHello (SNI, key_share) --------->|
  |<-- ServerHello + EncryptedExt + FullChain Cert + Fin ------| 2 RTT
  |-- TLS Finished + HTTP/2 GET /v1/orders ------------------->|
  |<-- HTTP/2 200 OK (multiplexed stream #1) ------------------| 3 RTT`,
            },
            example: {
                title: 'Profiling Handshake Phases & Validating TLS 1.3 + SNI',
                language: 'bash',
                code: `# 1. Measure DNS, TCP, TLS, and TTFB timings in a single curl call
curl -o /dev/null -s -w \\
    "dns=%{time_namelookup}s tcp=%{time_connect}s tls=%{time_appconnect}s ttfb=%{time_starttransfer}s total=%{time_total}s\\n" \\
    https://api.acme.io/health

# 2. Verify TLS 1.3 negotiation, SNI cert, and verification status
openssl s_client -connect api.acme.io:443 \\
    -servername api.acme.io -tls1_3 -brief </dev/null

# 3. Test HTTP/3 (QUIC over UDP/443) support if curl has QUIC enabled
curl -I --http3-only https://api.acme.io/health`,
                walkthrough:
                    'Comparing time_connect against time_appconnect isolates network RTT spikes from TLS CPU or OCSP delays, while openssl s_client -brief confirms the exact negotiated TLS version, cipher, SNI match, and chain verification code.',
            },
        },
        {
            id: 'l4-l7-lb-nftables',
            title: 'Reverse Proxies, L4 vs L7 Load Balancing & nftables/NAT',
            level: 'intermediate',
            summary:
                'Design resilient traffic tiers combining high-throughput L4 balancing with intelligent L7 proxies (Nginx, HAProxy, Envoy) while mastering Linux nftables and conntrack limits.',
            paragraphs: [
                'Modern production edge architectures pair Layer 4 and Layer 7 load balancers rather than treating them as mutually exclusive. An L4 load balancer (such as AWS NLB, Linux IPVS, Maglev, or HAProxy in TCP mode) makes forwarding decisions solely on the transport 5-tuple (source IP/port, destination IP/port, protocol) without decrypting TLS or buffering HTTP payloads. Using DNAT or Direct Server Return (DSR), L4 balancers handle millions of packets per second with sub-millisecond overhead and spread traffic across a stateless horizontal fleet of L7 proxies.',
                'Layer 7 reverse proxies—most commonly Nginx, HAProxy, and Envoy—terminate client TCP and TLS connections, parse HTTP/1.1, HTTP/2, HTTP/3, or gRPC frames, and open independent connections to backend pools. This visibility unlocks path- and host-based routing, header rewrites, canary traffic splitting, rate limiting, circuit breaking, and active HTTP health checks. HAProxy excels at ultra-efficient L4/L7 routing and dynamic runtime draining; Nginx dominates lightweight TLS offloading and static/web proxying; Envoy powers cloud-native ingress and service meshes via dynamic xDS control-plane APIs and rich OpenTelemetry/Prometheus telemetry.',
                'Underneath Linux gateways, NAT instances, and Kubernetes nodes sits Netfilter, now configured via nftables (replacing legacy iptables with a unified IPv4/IPv6 inet family, atomic ruleset reloads, and O(1) lookup sets). Stateful firewall rules and SNAT/DNAT masquerading rely on the kernel connection tracking subsystem (conntrack), which stores every active flow in a fixed-size hash table (nf_conntrack_max). During DDoS spikes or heavy short-lived microservice chatter, exhausting conntrack triggers silent packet drops logged as "nf_conntrack: table full, dropping packet"—making conntrack -S monitoring essential on busy Linux routers and worker nodes.',
            ],
            keyTakeaways: [
                'Stack L4 at the outer edge for raw packet throughput and horizontal fan-out, then L7 proxies behind it for TLS, routing, and retries.',
                'Set proxy keepalive timeouts slightly shorter than backend server idle timeouts to eliminate 502 race conditions.',
                'Always forward X-Forwarded-For, X-Forwarded-Proto, and X-Request-ID from trusted edge proxies and strip untrusted client-supplied values.',
                'Monitor nf_conntrack_count vs. nf_conntrack_max (and conntrack -S drop counters) on NAT gateways, LBs, and Kubernetes nodes.',
            ],
            example: {
                title: 'Production Nginx Upstream Keepalive Pool',
                language: 'nginx',
                code: `# --- Nginx L7 Reverse Proxy with Upstream Keepalive Pool ---
upstream app_backend {
    server 10.20.10.11:8080 max_fails=3 fail_timeout=15s;
    server 10.20.10.12:8080 max_fails=3 fail_timeout=15s;
    keepalive 64;             # Reuse idle TCP conns to backends
    keepalive_timeout 55s;    # < backend idle timeout (e.g. 65s)
}

server {
    listen 443 ssl;
    http2 on;
    server_name api.acme.io;

    location / {
        proxy_pass http://app_backend;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}`,
                walkthrough:
                    'Setting proxy_http_version 1.1 and clearing the Connection header is mandatory for Nginx upstream keepalive pools to work; without those two lines, Nginx defaults to HTTP/1.0 and closes every backend TCP socket after one request, causing TIME_WAIT exhaustion.',
            },
        },
        {
            id: 'packet-forensics-bgp-wireguard',
            title: 'Packet Forensics, Anycast BGP/ECMP & WireGuard Overlays',
            level: 'advanced',
            summary:
                'Diagnose subtle wire-level failures with tcpdump and tshark, understand how global edges route traffic via Anycast BGP and consistent-hashing ECMP, and connect private networks with kernel-space WireGuard.',
            paragraphs: [
                'When application logs and metrics disagree, packet captures are the single source of truth. Targeted BPF filters in tcpdump let you separate three look-alike failures in seconds: an immediate TCP [R.] (RST) means the packet reached the destination host and the port is closed or a proxy rejected the flow; repeated [S] (SYN) retransmissions with no reply indicate a silent firewall drop, black-holed route, or exhausted conntrack table; and a completed handshake followed by stalls on large TLS records points straight to an MTU/PMTUD black hole where ICMP Packet Too Big messages are being dropped.',
                'At internet scale, single-IP resilience relies on BGP (Border Gateway Protocol) and Anycast. By advertising the same /24 IPv4 (or /48 IPv6) prefix from multiple global Points of Presence (PoPs), BGP directs each user to the topologically nearest healthy PoP without relying on slow DNS TTL expiry. Inside each PoP, border routers spray flows across L4 load balancers via Equal-Cost Multi-Path (ECMP). Because naive modulo hashing reshuffles flows whenever a node restarts, production L4 balancers pair ECMP with consistent hashing (such as Maglev) so surviving backends continue owning the same TCP 5-tuples.',
                'Between private data centers, multi-cloud VPCs, and administrative bastions, WireGuard has largely replaced complex IPsec daemons with a minimal Linux kernel module using Noise protocol handshakes and ChaCha20-Poly1305 encryption. WireGuard uses Cryptokey Routing: each peer public key is bound to an AllowedIPs CIDR list that acts simultaneously as an outbound routing filter and an inbound source-IP access control list. Because WireGuard encapsulates IP packets inside UDP (adding 60–80 bytes of overhead), sizing the interface MTU (typically 1420 bytes) and clamping TCP MSS on forwarded traffic prevents hidden fragmentation failures across tunnels.',
            ],
            keyTakeaways: [
                'On the wire, TCP RST means rejected by a peer or middlebox, whereas repeated SYNs with zero reply indicate silent drops (firewall, routing, or conntrack full).',
                'Anycast BGP delivers sub-second global failover across PoPs; combine ECMP with consistent hashing (Maglev) so L4 pool changes do not reset active TCP flows.',
                'WireGuard AllowedIPs enforces both outbound route selection and inbound cryptographic source-IP verification in one table.',
                'Always account for tunnel encapsulation overhead (MTU 1420 on WireGuard + TCP MSS clamping) and permit ICMP Fragmentation Needed / Packet Too Big.',
            ],
            diagram: {
                title: 'Global Anycast BGP + ECMP Edge & WireGuard Private Backbone',
                caption:
                    'Users enter the nearest PoP via Anycast BGP; edge PoPs fan out via ECMP/Maglev and connect to private origins over WireGuard.',
                ascii: `Internet Clients (US / EU / APAC)
        |  Anycast VIP 198.51.100.10/32 (advertised via BGP from all PoPs)
        v
+-----------------------+             +-----------------------+
|  PoP-EU Border Router |             |  PoP-US Border Router |
|  ECMP 5-tuple hash    |             |  ECMP 5-tuple hash    |
+-----------+-----------+             +-----------+-----------+
            |                                     |
  +---------+---------+                 +---------+---------+
  | L4 Maglev -> L7   |                 | L4 Maglev -> L7   |
  +---------+---------+                 +---------+---------+
            |  WireGuard wg0 (UDP/51820, MTU 1420)|
            +------------------+------------------+
                               v
                  [Private Core VPC 10.20.0.0/16]`,
            },
            example: {
                title: 'Targeted Wire-Level Fault Isolation with tcpdump & tshark',
                language: 'bash',
                code: `# 1. Capture only TCP SYN, FIN, and RST packets to isolate resets vs silent drops
sudo tcpdump -nn -i any \\
    'host 10.20.10.11 and (tcp[tcpflags] & (tcp-syn|tcp-fin|tcp-rst) != 0)'

# 2. Extract TCP retransmissions and TLS SNI hostnames from a saved pcap
tshark -r /tmp/incident.pcap \\
    -Y 'tcp.analysis.retransmission || tls.handshake.type == 1' \\
    -T fields -e frame.time_relative -e ip.src -e ip.dst \\
    -e tcp.srcport -e tcp.dstport -e tls.handshake.extensions_server_name

# 3. Inspect live WireGuard tunnel handshakes, transfer counters, and AllowedIPs
sudo wg show wg0`,
                walkthrough:
                    'Filtering on TCP control flags keeps capture CPU and disk usage negligible even on saturated 10 Gbps links, while tshark display filters immediately surface retransmissions and exact TLS SNI hostnames without needing a GUI.',
            },
        },
    ],
    commandCheatsheet: [
        {
            id: 'cmd-ip-route',
            command: 'ip route get 10.20.20.15',
            category: 'Sockets & Routing',
            level: 'beginner',
            description:
                'Queries the Linux kernel routing table for the exact egress interface, gateway, and source IP used to reach a target.',
            flags: [
                { flag: 'route show', meaning: 'List all routes in the main table (use table all for policy routing)' },
                { flag: 'route get <ip>', meaning: 'Simulate kernel longest-prefix-match lookup for one destination' },
                { flag: '-br addr', meaning: 'Compact one-line-per-interface IPv4/IPv6 CIDR and link status' },
            ],
            exampleOutput: `10.20.20.15 via 10.20.10.1 dev eth0 src 10.20.10.42 uid 1000
    cache`,
            whenToUse:
                'When traffic leaves through the wrong NIC or VPN tunnel, or when verifying cloud subnet routes and source IP selection.',
        },
        {
            id: 'cmd-ss-sockets',
            command: 'ss -tulnp',
            category: 'Sockets & Routing',
            level: 'beginner',
            description:
                'Queries kernel netlink directly to inspect listening TCP/UDP sockets, bound IP addresses, queue depths, and owning PIDs.',
            flags: [
                { flag: '-t / -u', meaning: 'Filter for TCP (-t) and UDP (-u) sockets' },
                { flag: '-l', meaning: 'Show only listening sockets (omit for active connections)' },
                { flag: '-n', meaning: 'Disable DNS/port-name lookups for fast numeric output' },
                { flag: '-p', meaning: 'Show owning process name and PID (requires root/CAP_NET_ADMIN)' },
            ],
            exampleOutput: `Netid State  Recv-Q Send-Q Local Address:Port  Peer Address:Port Process
tcp   LISTEN 0      4096   0.0.0.0:443         0.0.0.0:*         users:(("envoy",pid=1842,fd=24))
tcp   LISTEN 0      511    127.0.0.1:8080      0.0.0.0:*         users:(("node",pid=2109,fd=19))`,
            whenToUse:
                'When verifying whether a service bound to 127.0.0.1 instead of 0.0.0.0, spotting port conflicts, or checking Recv-Q accept queue saturation.',
        },
        {
            id: 'cmd-dig-query',
            command: 'dig @1.1.1.1 api.acme.io A +noall +answer',
            category: 'DNS',
            level: 'beginner',
            description:
                'Queries a specific DNS resolver for a record type and prints only the clean answer section with remaining TTL.',
            flags: [
                { flag: '@1.1.1.1', meaning: 'Send query directly to this resolver or authoritative NS' },
                { flag: 'A / AAAA / TXT / MX', meaning: 'Specify the exact DNS resource record type' },
                { flag: '+noall +answer', meaning: 'Hide noisy header/stats and show only answer rows' },
                { flag: '+short', meaning: 'Return bare IP/value output for shell scripting' },
            ],
            exampleOutput: `api.acme.io.            247     IN      A       203.0.113.10
api.acme.io.            247     IN      A       203.0.113.11`,
            whenToUse:
                'When checking what IP a domain currently resolves to, comparing two resolvers during a cutover, or inspecting remaining cache TTL.',
        },
        {
            id: 'cmd-curl-timing',
            command:
                'curl -o /dev/null -s -w "dns=%{time_namelookup}s tcp=%{time_connect}s tls=%{time_appconnect}s ttfb=%{time_starttransfer}s total=%{time_total}s\\n" https://api.acme.io/health',
            category: 'TLS & HTTP',
            level: 'beginner',
            description:
                'Measures cumulative latency across DNS lookup, TCP connect, TLS handshake, Time-to-First-Byte, and full transfer.',
            flags: [
                { flag: '-w "<format>"', meaning: 'Print built-in curl timing and status metrics after transfer' },
                { flag: '--resolve host:443:IP', meaning: 'Pin hostname to a test IP while keeping SNI and Host header intact' },
                { flag: '-I / -v', meaning: 'Inspect HTTP status, response headers, and TLS negotiation logs' },
                { flag: '--http3', meaning: 'Attempt HTTP/3 over QUIC (UDP/443) with fallback' },
            ],
            exampleOutput: `dns=0.011s tcp=0.032s tls=0.068s ttfb=0.145s total=0.147s`,
            whenToUse:
                'When an API feels slow and you need to immediately prove whether latency is in DNS, network RTT, TLS negotiation, or backend processing.',
        },
        {
            id: 'cmd-dig-trace',
            command: 'dig +trace api.acme.io A',
            category: 'DNS',
            level: 'intermediate',
            description:
                'Performs an iterative resolution from Root servers through TLD nameservers down to the authoritative zone.',
            flags: [
                { flag: '+trace', meaning: 'Walk delegation chain iteratively from root hints (.)' },
                { flag: '+nodnssec', meaning: 'Omit RRSIG/DS records for cleaner delegation output' },
                { flag: '+tcp', meaning: 'Force TCP/53 instead of UDP/53 when testing firewall rules' },
            ],
            exampleOutput: `.                       518400  IN  NS  a.root-servers.net.
io.                     172800  IN  NS  a0.nic.io.
acme.io.                3600    IN  NS  ns1.acme.io.
api.acme.io.            300     IN  A   203.0.113.10
;; Received 56 bytes from 198.51.100.53#53(ns1.acme.io) in 14 ms`,
            whenToUse:
                'When diagnosing broken NS delegations, missing glue records, SERVFAIL errors, or split-horizon DNS discrepancies.',
        },
        {
            id: 'cmd-openssl-sclient',
            command:
                'openssl s_client -connect api.acme.io:443 -servername api.acme.io -showcerts </dev/null',
            category: 'TLS & HTTP',
            level: 'intermediate',
            description:
                'Initiates a raw TLS handshake with explicit SNI to inspect protocol version, cipher suite, full certificate chain, and mTLS.',
            flags: [
                { flag: '-servername <host>', meaning: 'Send TLS SNI extension so virtual hosts pick the right cert' },
                { flag: '-showcerts', meaning: 'Dump every PEM certificate sent by the server (leaf + intermediates)' },
                { flag: '-brief', meaning: 'Print concise protocol, cipher, and verification summary' },
                { flag: '-cert / -key', meaning: 'Supply client certificate and private key to test mTLS endpoints' },
            ],
            exampleOutput: `CONNECTION ESTABLISHED
Protocol version: TLSv1.3
Ciphersuite: TLS_AES_256_GCM_SHA384
Peer certificate: CN = api.acme.io
Verification: OK`,
            whenToUse:
                'When debugging expired certificates, missing intermediate CA chains, wrong SNI default certs, or mTLS handshake rejections.',
        },
        {
            id: 'cmd-mtr-path',
            command: 'mtr -rwzc 20 --tcp -P 443 api.acme.io',
            category: 'Packet Capture',
            level: 'intermediate',
            description:
                'Runs continuous hop-by-hop traceroute and latency statistics using TCP SYN probes to pinpoint packet loss along a network path.',
            flags: [
                { flag: '-r -w', meaning: 'Output a wide, non-interactive report ideal for incident tickets' },
                { flag: '-z', meaning: 'Display each intermediate hop Autonomous System Number (ASN)' },
                { flag: '-c 20', meaning: 'Send 20 probe cycles per hop for meaningful loss/jitter percentages' },
                { flag: '--tcp -P 443', meaning: 'Probe with TCP/443 SYN packets when ICMP is filtered' },
            ],
            exampleOutput: `HOST: web-edge-01          Loss%   Snt   Last   Avg  Best  Wrst StDev
  1. AS64512 10.20.1.1      0.0%    20    0.4   0.4   0.3   0.6   0.1
  2. AS16509 52.95.62.14    0.0%    20    1.8   2.1   1.6   3.4   0.5
  3. AS13335 203.0.113.10   0.0%    20    9.2   9.5   8.9  11.4   0.7`,
            whenToUse:
                'When isolating intermittent packet loss, high jitter, or asymmetric ISP hops—focus on loss that persists to the final destination.',
        },
        {
            id: 'cmd-ssh-proxyjump',
            command: 'ssh -J bastion.acme.io -L 15432:10.20.20.15:5432 ops@10.20.10.11',
            category: 'Sockets & Routing',
            level: 'intermediate',
            description:
                'Tunnels through a jump host using ProxyJump without exposing your SSH agent and forwards a private remote database port to localhost.',
            flags: [
                { flag: '-J <bastion>', meaning: 'Proxy TCP traffic through the bastion so private keys stay on your workstation' },
                { flag: '-L <local>:<dst>:<port>', meaning: 'Bind a local port and forward connections through the SSH tunnel to dst:port' },
                { flag: '-N -f', meaning: 'Run port forwarding without a remote shell in the background' },
                { flag: '-D 1080', meaning: 'Start a local SOCKS5 proxy for reaching multiple internal HTTP endpoints' },
            ],
            exampleOutput: `Listening on 127.0.0.1:15432 -> forwarded via bastion.acme.io -> 10.20.20.15:5432`,
            whenToUse:
                'When safely reaching private databases, admin UIs, or Prometheus endpoints inside a VPC without opening public firewall ports.',
        },
        {
            id: 'cmd-nft-conntrack',
            command: 'sudo nft -a list ruleset && sudo conntrack -S',
            category: 'Firewalls & VPN',
            level: 'advanced',
            description:
                'Displays active Linux nftables firewall/NAT chains with rule handles alongside Netfilter conntrack table drop counters.',
            flags: [
                { flag: '-a', meaning: 'Show nftables rule handles needed for targeted edits or deletions' },
                { flag: '-n', meaning: 'Print numeric IPs and ports without reverse DNS resolution' },
                { flag: 'conntrack -S', meaning: 'Print per-CPU conntrack stats (insert_failed, drop, early_drop)' },
            ],
            exampleOutput: `table inet filter {
  chain input { # handle 1
    type filter hook input priority filter; policy drop;
    ct state established,related accept # handle 4
    tcp dport { 22, 443 } accept # handle 5
  }
}
cpu=0 found=18420 invalid=12 insert=9421 insert_failed=0 drop=0`,
            whenToUse:
                'When auditing host firewall or NAT masquerade rules, or checking whether conntrack table exhaustion is causing silent packet drops.',
        },
        {
            id: 'cmd-wg-show',
            command: 'sudo wg show wg0',
            category: 'Firewalls & VPN',
            level: 'advanced',
            description:
                'Displays active WireGuard interface status, peer public keys, remote endpoints, AllowedIPs CIDRs, latest handshake age, and byte counters.',
            flags: [
                { flag: 'show <iface>', meaning: 'Inspect a single WireGuard tunnel interface (or omit for all)' },
                { flag: 'latest-handshakes', meaning: 'Print UNIX timestamps of each peer last Noise handshake' },
                { flag: 'transfer', meaning: 'Print raw received and transmitted byte counts per peer' },
            ],
            exampleOutput: `interface: wg0
  listening port: 51820

peer: 8fK2...p9Q=
  endpoint: 198.51.100.44:51820
  allowed ips: 10.99.0.2/32, 10.40.0.0/16
  latest handshake: 28 seconds ago
  transfer: 142.80 MiB received, 318.12 MiB sent`,
            whenToUse:
                'When verifying whether a WireGuard tunnel completed a handshake (older than 3 minutes indicates blockage), checking NAT endpoint roaming, or auditing AllowedIPs.',
        },
        {
            id: 'cmd-tcpdump-capture',
            command: "sudo tcpdump -nn -i any 'host 10.20.10.11 and port 8080' -c 50",
            category: 'Packet Capture',
            level: 'advanced',
            description:
                'Captures live network packets matching a BPF filter to verify handshakes, TCP resets, retransmissions, and MTU drops on the wire.',
            flags: [
                { flag: '-nn', meaning: 'Disable both hostname and port-name resolution (prevents capture lag)' },
                { flag: '-i any', meaning: 'Listen across all Linux network interfaces including loopback and veth' },
                { flag: '-w out.pcap', meaning: 'Write raw packets to a pcap file for deep Wireshark/tshark inspection' },
                { flag: '-c 50', meaning: 'Stop automatically after 50 matching packets to protect disk/CPU' },
            ],
            exampleOutput: `14:02:11.104210 IP 10.20.1.5.51422 > 10.20.10.11.8080: Flags [S], seq 381920112, win 64240
14:02:11.104488 IP 10.20.10.11.8080 > 10.20.1.5.51422: Flags [R.], seq 0, ack 381920113, win 0`,
            whenToUse:
                'When logs disagree between proxy and backend and you need ground-truth packet evidence (e.g., silent drops vs. immediate TCP RST).',
        },
        {
            id: 'cmd-tshark-tls-sni',
            command:
                "tshark -r capture.pcap -Y 'tls.handshake.type == 1 || tcp.analysis.retransmission' -T fields -e frame.time_relative -e ip.src -e ip.dst -e tls.handshake.extensions_server_name",
            category: 'Packet Capture',
            level: 'advanced',
            description:
                'Applies Wireshark protocol dissectors from the CLI to extract TLS ClientHello SNI hostnames and pinpoint TCP retransmissions inside a .pcap file.',
            flags: [
                { flag: '-r capture.pcap', meaning: 'Read packets offline from a saved tcpdump capture file' },
                { flag: '-Y "<filter>"', meaning: 'Apply a Wireshark display filter across parsed protocol fields' },
                { flag: '-T fields -e <f>', meaning: 'Print tab-separated columns for fast awk/sort post-processing' },
                { flag: '-q -z conv,tcp', meaning: 'Summarize top TCP conversations by packet and byte volume' },
            ],
            exampleOutput: `0.012418	10.20.1.5	203.0.113.10	api.acme.io
0.241905	10.20.1.5	203.0.113.10	`,
            whenToUse:
                'When analyzing large packet captures on headless servers to find which SNI virtual host failed, count retransmissions, or spot TLS alert codes.',
        },
    ],
    comparisons: [
        {
            title: 'L4 (Transport) vs. L7 (Application) Load Balancing',
            columns: ['Dimension', 'Layer 4 (TCP / UDP)', 'Layer 7 (HTTP / gRPC)'],
            rows: [
                [
                    'Routing Decision',
                    '5-tuple only: source/dest IP, source/dest port, and protocol',
                    'Full application context: Host, URL path, headers, cookies, gRPC method',
                ],
                [
                    'Connection Model',
                    'Forwards packets via NAT or DSR; single end-to-end client-to-server TCP flow',
                    'Reverse proxy; terminates client TCP/TLS and opens separate upstream pool',
                ],
                [
                    'TLS & Security',
                    'Passes encrypted streams uninspected (TLS passthrough)',
                    'Terminates TLS, enforces WAF rules, mTLS, JWT auth, and rate limiting',
                ],
                [
                    'Throughput & Latency',
                    'Ultra-high packets/sec and lowest CPU/memory overhead',
                    'Higher CPU for TLS + HTTP parsing, offset by connection multiplexing & caching',
                ],
                [
                    'Health Checks',
                    'TCP handshake reachability or basic UDP/HTTP probe',
                    'App-aware HTTP status/body checks plus passive outlier ejection on 5xx',
                ],
                [
                    'Common Tools',
                    'AWS NLB, IPVS, Maglev, MetalLB, HAProxy (mode tcp)',
                    'Envoy, Nginx, HAProxy (mode http), AWS ALB, Traefik',
                ],
            ],
        },
        {
            title: 'DNS CNAME vs. ALIAS / Flattened A Records',
            columns: ['Dimension', 'CNAME Record', 'ALIAS / ANAME (Flattened A/AAAA)'],
            rows: [
                [
                    'Zone Apex Support',
                    'Illegal at zone apex (acme.io) per RFC 1034; breaks NS, SOA, and MX',
                    'Fully valid at zone apex because the wire response is standard A/AAAA',
                ],
                [
                    'Wire Resolution',
                    'Returns target hostname; recursive resolver performs an extra lookup',
                    'Authoritative DNS resolves target server-side and returns IPs directly',
                ],
                [
                    'Coexistence with MX/TXT',
                    'Cannot share the same owner name with any other record type',
                    'Coexists cleanly with MX, TXT (SPF/DMARC), NS, and CAA records',
                ],
                [
                    'GeoDNS / EDNS Client Subnet',
                    'Client resolver queries target directly, preserving ECS geo-routing',
                    'May lose fine-grained client geo-location unless provider supports ECS',
                ],
                [
                    'Portability',
                    'Universal DNS standard supported identically by every provider',
                    'Provider-specific feature (Route 53 Alias, Cloudflare CNAME Flattening)',
                ],
            ],
        },
        {
            title: 'HTTP/2 (over TCP) vs. HTTP/3 (over QUIC / UDP)',
            columns: ['Dimension', 'HTTP/2 (TCP + TLS)', 'HTTP/3 (QUIC / UDP + TLS 1.3)'],
            rows: [
                [
                    'Transport Layer',
                    'Single TCP connection on port 443 with TLS layered on top',
                    'QUIC user-space transport over UDP port 443 with TLS 1.3 built in',
                ],
                [
                    'Connection Setup',
                    'TCP 3-way handshake + TLS 1.3 handshake (2 RTT total)',
                    'Combined QUIC + TLS 1.3 handshake (1 RTT cold, 0 RTT resumed)',
                ],
                [
                    'Head-of-Line Blocking',
                    'Eliminates HTTP HoL, but one lost TCP packet stalls every multiplexed stream',
                    'Per-stream packet recovery; loss in stream A never blocks stream B',
                ],
                [
                    'Network Migration',
                    'Changing IP (Wi-Fi to 5G) breaks the TCP 4-tuple and resets active requests',
                    'Connection IDs keep streams alive seamlessly across client IP changes',
                ],
                [
                    'Firewall & Middleboxes',
                    'Universally permitted everywhere TCP/443 is allowed',
                    'Requires UDP/443 open; clients fall back to HTTP/2 via Alt-Svc when blocked',
                ],
            ],
        },
    ],
    commonPitfalls: [
        {
            mistake:
                'Forgetting to set X-Forwarded-For and X-Forwarded-Proto on L7 reverse proxies (or blindly trusting client-supplied headers).',
            whyItHappens:
                'When TLS terminates at Nginx, Envoy, or an ALB, the backend sees the proxy private IP as the TCP peer and plain HTTP on port 8080. Without forwarding headers, apps log the load balancer IP for every user, rate limiters ban the entire proxy fleet, and HTTPS redirect middleware triggers infinite 301 loops.',
            betterPractice:
                'Configure the outermost trusted edge proxy to overwrite X-Forwarded-Proto and append the real peer IP to X-Forwarded-For, and configure your application framework to trust proxy headers only from known internal proxy CIDRs.',
        },
        {
            mistake:
                'Installing only the leaf TLS certificate on the load balancer and omitting the intermediate CA certificate chain.',
            whyItHappens:
                'Desktop browsers often hide this misconfiguration by caching intermediate CAs or fetching them automatically via AIA (Authority Information Access) URLs. Meanwhile, curl, Go services, Python requests, and mobile SDKs immediately fail with "unable to verify the first certificate."',
            betterPractice:
                'Always deploy fullchain.pem (leaf certificate followed by all intermediates, excluding the root CA) and verify with openssl s_client -showcerts -servername <host> after every certificate renewal.',
        },
        {
            mistake:
                'Using ping (ICMP Echo) as the primary test to decide whether a cloud service or API endpoint is reachable.',
            whyItHappens:
                'Cloud security groups, load balancers, and corporate firewalls routinely drop ICMP packets while allowing TCP/443. Conversely, a server can reply to ICMP Echo even when the web process has crashed and port 443 returns TCP RST.',
            betterPractice:
                'Test the actual transport and application path using curl -v, nc -zv <host> 443, openssl s_client, or mtr --tcp -P 443 to validate reachability on the exact target port.',
        },
        {
            mistake:
                'Setting the reverse proxy upstream keepalive timeout longer than the backend application server idle timeout.',
            whyItHappens:
                'If the backend (for example, Node.js default 5s or Gunicorn/Go idle timeout) closes an idle keepalive socket at the exact millisecond the proxy reuses it for a new request, the proxy receives TCP FIN/RST mid-flight and returns intermittent 502 Bad Gateway errors under load.',
            betterPractice:
                'Always keep the reverse proxy upstream keepalive timeout strictly shorter than the backend server idle keepalive timeout (for example, proxy 55s and backend 65s) and enable safe idempotent retries only where appropriate.',
        },
        {
            mistake:
                'Ignoring Linux conntrack capacity and Kubernetes /etc/resolv.conf ndots:5 DNS search-path amplification on busy nodes.',
            whyItHappens:
                'With ndots:5, every external hostname lookup tries up to four cluster search domains first—multiplying UDP/53 traffic by 5x–10x and triggering Linux Netfilter conntrack SNAT races (5-second timeouts) or silently dropping packets when nf_conntrack_max fills up.',
            betterPractice:
                'Alert on nf_conntrack_count / nf_conntrack_max and conntrack -S drop counters, lower ndots (e.g., ndots:2) or append trailing dots where appropriate, and deploy NodeLocal DNSCache over TCP to eliminate UDP conntrack races.',
        },
    ],
};
