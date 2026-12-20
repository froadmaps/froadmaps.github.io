import type { RoadmapTopic } from '../../../types/roadmap';

export const networkingDnsTopic: RoadmapTopic = {
    id: 'networking-dns',
    order: 4,
    phase: 'Phase 1 · Foundations',
    title: 'Networking, DNS, TLS & Load Balancing',
    shortTitle: 'Networking & DNS',
    tagline:
        'Trace packets from client to backend, operate resilient DNS & TLS/mTLS, and run production L4/L7 proxies, firewalls, and encrypted overlays.',
    estimatedWeeks: '3–4 weeks',
    overview:
        'Most production incidents initially blamed on "the application" or "the cloud" turn out to be networking, DNS, TLS, firewall, or load-balancing issues. Mastering how packets traverse CIDR subnets, how resolvers cache DNS records, how TLS 1.3 and HTTP/2–HTTP/3 negotiate connections, and how Nginx, HAProxy, Envoy, nftables, WireGuard, and BGP control traffic lets you isolate root causes in minutes instead of guessing.',
    foundationalOutcome:
        'Calculate CIDR subnets, inspect Linux routing tables and socket states, trace DNS resolution with dig, validate HTTP and TLS 1.3 handshakes with curl and openssl, and configure a TLS-terminating reverse proxy.',
    intermediateOutcome:
        'Use SSH ProxyJump and port forwarding safely, operate production L4/L7 load balancing with Nginx, HAProxy, and Envoy (health checks, keep-alive pools, rate limits), and author stateful default-deny nftables firewalls while monitoring NAT and conntrack.',
    advancedOutcome:
        'Design zero-trust mTLS and private PKI workflows, perform wire-level forensics with tcpdump and tshark to resolve conntrack drops and PMTUD black holes, and reason about BGP/Anycast ECMP edge routing and WireGuard encrypted overlays.',
    prerequisites: [
        'Linux CLI comfort, systemd service management, and process/file-descriptor basics',
        'Basic understanding of IP addresses, ports, and client-server web requests',
    ],
    coreTools: [
        'ip',
        'ss',
        'dig',
        'curl',
        'openssl',
        'ssh',
        'Nginx',
        'HAProxy',
        'Envoy',
        'nftables',
        'conntrack',
        'mtr',
        'tcpdump',
        'tshark / Wireshark',
        'WireGuard',
        'Certbot / ACME',
    ],
    skills: [
        {
            id: 'tcp-ip-cidr-subnetting',
            title: 'IP Addressing, CIDR Subnetting, Routing & Socket States',
            level: 'beginner',
            estimatedHours: 8,
            summary:
                'Understand how IP packets route across CIDR subnets, how TCP guarantees delivery, and what Linux socket states reveal under load.',
            keyPoints: [
                'Calculate IPv4 CIDR blocks, subnet masks, network/broadcast addresses, RFC 1918 private ranges, and recognize IPv6 addressing basics.',
                'Read Linux routing tables (longest-prefix match), ARP/NDP neighbor caches, default gateways, and diagnose MTU/MSS fragmentation black holes.',
                'Trace the TCP 3-way handshake (SYN, SYN-ACK, ACK), graceful teardown (FIN/ACK), abrupt resets (RST), and UDP tradeoffs.',
                'Interpret kernel socket states (LISTEN, SYN_RECV, ESTABLISHED, TIME_WAIT, CLOSE_WAIT) to distinguish connection churn from socket leaks.',
            ],
            commandsOrTools: ['ip -br addr', 'ip route get', 'ip neigh', 'ss -tulnp', 'ss -s', 'ping -M do -s 1472'],
        },
        {
            id: 'dns-resolution-records',
            title: 'DNS Resolution Lifecycle, Record Types, TTL & DNSSEC',
            level: 'beginner',
            estimatedHours: 7,
            summary:
                'Operate authoritative and recursive DNS confidently, plan zero-downtime migrations with TTLs, and debug stub-resolver quirks.',
            keyPoints: [
                'Distinguish stub resolvers, recursive resolvers (CoreDNS, Unbound, 1.1.1.1), root hints, TLD servers, and authoritative nameservers.',
                'Manage A, AAAA, CNAME, ALIAS/ANAME (zone apex flattening), MX, TXT (SPF/DKIM/DMARC, ACME), NS, SRV, SOA, PTR, and CAA records.',
                'Plan DNS cutovers by lowering TTLs ahead of change windows and understand negative caching governed by the SOA minimum/TTL field.',
                'Verify DNSSEC chains of trust (DNSKEY, DS, RRSIG) and diagnose Linux /etc/resolv.conf search-domain and ndots amplification.',
            ],
            commandsOrTools: ['dig +trace', 'dig +noall +answer', 'dig +dnssec', 'resolvectl status', '/etc/resolv.conf'],
        },
        {
            id: 'http-tls-acme-lifecycle',
            title: 'HTTP/1.1–HTTP/3 (QUIC), TLS 1.3 & ACME Certificates',
            level: 'beginner',
            estimatedHours: 8,
            summary:
                'Master modern web transport protocols, TLS 1.3 handshakes, X.509 trust chains, and automated certificate renewal.',
            keyPoints: [
                'Contrast HTTP/1.1 persistent connections with HTTP/2 stream multiplexing (TCP head-of-line blocking) and HTTP/3 over QUIC/UDP.',
                'Trace TLS 1.3 1-RTT handshakes, forward secrecy (ECDHE / X25519), SNI (multiple certs per IP), ALPN protocol negotiation, and cipher hygiene.',
                'Verify X.509 leaf, intermediate, and root CA trust chains, Subject Alternative Names (SANs), OCSP stapling, and HSTS headers.',
                'Automate certificate issuance and renewal using Let\'s Encrypt / ACME HTTP-01 and DNS-01 challenges and monitor certificate expiry.',
            ],
            commandsOrTools: ['curl -v --http2', 'curl --http3-only', 'openssl s_client', 'openssl x509', 'certbot'],
        },
        {
            id: 'ssh-tunneling-bastion',
            title: 'SSH Hardening, ProxyJump, Tunneling & Bastion Access',
            level: 'intermediate',
            estimatedHours: 5,
            summary:
                'Access private networks securely without exposing internal databases or admin panels to the public internet.',
            keyPoints: [
                'Harden SSH with Ed25519 keys, disabled root/password login, AllowUsers/AllowGroups, and short-lived SSH certificates.',
                'Chain through hardened jump hosts using ProxyJump (-J) instead of SSH agent forwarding (-A) to prevent agent hijacking on compromised hops.',
                'Use local (-L), remote (-R), and dynamic SOCKS5 (-D) port forwarding for temporary administrative access to private services.',
                'Evaluate zero-trust access alternatives such as WireGuard mesh tunnels, AWS SSM Session Manager, and identity-aware proxies.',
            ],
            commandsOrTools: ['ssh -J', 'ssh -L', 'ssh -R', 'ssh -D', '~/.ssh/config', 'sshd -T'],
        },
        {
            id: 'reverse-proxies-load-balancing',
            title: 'Reverse Proxies & L4/L7 Load Balancing (Nginx, HAProxy, Envoy)',
            level: 'intermediate',
            estimatedHours: 10,
            summary:
                'Design and tune production traffic routing with Nginx, HAProxy, and Envoy across L4 balancers and L7 reverse proxies.',
            keyPoints: [
                'Choose between L4 load balancing (TCP/UDP, IPVS, NLB, TLS passthrough, DSR) and L7 (HTTP/gRPC routing, TLS termination, header rewrites).',
                'Configure load-balancing algorithms (roundrobin, leastconn, EWMA, consistent hash), active/passive health checks, and graceful connection draining.',
                'Tune upstream keep-alive pools, timeouts, buffering, circuit breakers, and token-bucket rate limiting to prevent cascading failures.',
                'Configure trusted X-Forwarded-For, X-Forwarded-Proto, and PROXY protocol headers so backends see real client identity without spoofing.',
            ],
            commandsOrTools: ['nginx -t', 'haproxy -c -f', 'socat (HAProxy admin sock)', 'Envoy admin API', 'PROXY protocol'],
        },
        {
            id: 'firewalls-nftables-nat',
            title: 'Linux Firewalls (nftables), Stateful NAT & Conntrack',
            level: 'intermediate',
            estimatedHours: 8,
            summary:
                'Enforce default-deny host security, understand Netfilter hook traversal, and troubleshoot NAT and connection tracking bottlenecks.',
            keyPoints: [
                'Author atomic nftables rulesets using unified inet tables, input/forward/output hooks, O(1) lookup sets, and stateful ct state rules.',
                'Translate legacy iptables concepts (filter/nat/mangle tables, MASQUERADE, DNAT/SNAT) into modern nftables equivalents.',
                'Monitor and tune Linux conntrack table utilization (nf_conntrack_max, hashsize) and recognize silent packet drops when conntrack fills up.',
                'Understand how container runtimes and Kubernetes CNI plugins inject Netfilter/NAT rules that can interact unexpectedly with host firewalls.',
            ],
            commandsOrTools: ['nft list ruleset', 'nft -c -f /etc/nftables.conf', 'conntrack -S', 'conntrack -L', 'sysctl net.netfilter'],
        },
        {
            id: 'mtls-pki-zero-trust-edge',
            title: 'Mutual TLS (mTLS), Private PKI & CDN/WAF Edge Architecture',
            level: 'advanced',
            estimatedHours: 8,
            summary:
                'Authenticate workloads cryptographically with mTLS, operate short-lived private PKI, and protect origins behind CDN/WAF edges.',
            keyPoints: [
                'Implement mutual TLS (mTLS) between edge proxies and internal services so both peers verify X.509 client and server certificates.',
                'Design private CA hierarchies (offline root CA, online intermediate CAs, short-lived leaf certs, SPIFFE/SPIRE or step-ca automation).',
                'Handle zero-downtime CA and leaf certificate rotation using overlapping trust bundles and hot reload / xDS SDS delivery.',
                'Harden public edges with CDN caching semantics (Cache-Control, Vary, stale-while-revalidate), WAF rate rules, and strict origin cloaking.',
            ],
            commandsOrTools: ['openssl req/x509/verify', 'step-ca / cfssl', 'Envoy SDS', 'Nginx ssl_verify_client', 'curl --cert --key'],
        },
        {
            id: 'packet-level-debugging',
            title: 'Packet Capture, Wire-Level Forensics & Latency Profiling',
            level: 'advanced',
            estimatedHours: 9,
            summary:
                'Prove whether an outage is DNS, routing, firewall, conntrack, TLS, proxy, or application code using live sockets and packet captures.',
            keyPoints: [
                'Break down request latency phase-by-phase (DNS, TCP connect, TLS handshake, TTFB, download) with curl -w format templates.',
                'Use mtr with TCP/UDP probes to distinguish real end-to-end packet loss from intermediate router ICMP control-plane rate-limiting.',
                'Write targeted BPF filters in tcpdump to isolate DNS queries, TCP SYN/RST/retransmissions, and TLS ClientHello SNI with minimal overhead.',
                'Analyze .pcap traces in tshark and Wireshark to uncover TCP retransmissions, zero-window stalls, asymmetric routing, and PMTUD black holes.',
            ],
            commandsOrTools: ['tcpdump -nnvv', 'tshark -Y', 'Wireshark', 'curl -w', 'mtr -rwzc 20 --tcp', 'ss -tin'],
        },
        {
            id: 'bgp-anycast-wireguard-overlay',
            title: 'BGP, Anycast Edge Routing, ECMP & WireGuard Overlays',
            level: 'advanced',
            estimatedHours: 8,
            summary:
                'Understand how internet-scale routing distributes global traffic across PoPs and how modern WireGuard tunnels interconnect private networks.',
            keyPoints: [
                'Explain Autonomous Systems (ASNs), eBGP vs. iBGP peering, prefix announcements, AS-PATH selection, and RPKI route origin validation.',
                'Design Anycast + Equal-Cost Multi-Path (ECMP) edge ingress and understand consistent hashing (Maglev) to prevent TCP flow resets on node churn.',
                'Deploy kernel-space WireGuard site-to-site and mesh VPNs with Cryptokey Routing (AllowedIPs), persistent keepalives, and clean MTU sizing.',
                'Combine Linux policy routing (ip rule / custom routing tables) with WireGuard and BGP (FRR / BIRD) for resilient multi-region connectivity.',
            ],
            commandsOrTools: ['wg show', 'wg-quick', 'ip rule', 'ip route show table', 'vtysh (FRR)', 'birdc'],
        },
    ],
    examples: [
        {
            id: 'network-dns-tls-debug-cheatsheet',
            title: 'Production DNS, Routing, Latency & Socket Triage Cheat-Sheet',
            level: 'beginner',
            language: 'bash',
            filename: 'net-debug-cheatsheet.sh',
            description:
                'Essential diagnostic commands to verify routing paths, compare recursive vs. authoritative DNS records, measure per-phase HTTP latency, and inspect Linux socket states.',
            code: `#!/usr/bin/env bash
# 1. Routing & Interfaces: verify NICs, CIDRs, and exact kernel route selection
ip -br addr show
ip route get 203.0.113.10

# 2. DNS: Compare recursive resolver vs authoritative delegation + check TTL
dig +noall +answer +ttlid api.example.com A
dig +trace api.example.com A
dig @1.1.1.1 +dnssec api.example.com A

# 3. HTTP timing breakdown (DNS -> TCP -> TLS -> TTFB -> Total)
curl -sS -o /dev/null -w "\\
    dns_lookup:    %{time_namelookup}s\\n\\
    tcp_connect:   %{time_connect}s\\n\\
    tls_handshake: %{time_appconnect}s\\n\\
    ttfb:          %{time_starttransfer}s\\n\\
    total:         %{time_total}s\\n\\
    http_code:     %{http_code} (HTTP/%{http_version})\\n" \\
    https://api.example.com/healthz

# 4. Sockets: Listening services + TCP socket state summary (spot TIME_WAIT / CLOSE_WAIT)
ss -tulnp
ss -tan | awk 'NR>1 {states[$1]++} END {for (s in states) print s, states[s]}'`,
        },
        {
            id: 'tls-certificate-mtls-inspection',
            title: 'TLS 1.3 Handshake, X.509 Chain, SAN & mTLS Inspection',
            level: 'beginner',
            language: 'bash',
            filename: 'tls-cert-inspect.sh',
            description:
                'Verify negotiated TLS version and cipher suite, inspect leaf and intermediate certificate chains with SNI, check SANs and expiry dates, and test mutual TLS endpoints.',
            code: `#!/usr/bin/env bash
TARGET="api.example.com"
PORT="443"

# 1. Concise TLS 1.3 negotiation, cipher, SNI match, and chain verification
openssl s_client -connect "\${TARGET}:\${PORT}" -servername "\${TARGET}" \\
    -tls1_3 -brief </dev/null

# 2. Inspect subject, issuer, SANs, and validity dates of the leaf certificate
openssl s_client -connect "\${TARGET}:\${PORT}" -servername "\${TARGET}" </dev/null 2>/dev/null \\
    | openssl x509 -noout -subject -issuer -dates -ext subjectAltName

# 3. Verify every certificate presented in the server chain (leaf + intermediates)
openssl s_client -connect "\${TARGET}:\${PORT}" -servername "\${TARGET}" \\
    -showcerts </dev/null 2>/dev/null \\
    | awk '/BEGIN CERT/,/END CERT/{ if(/BEGIN CERT/){a++}; out="/tmp/cert_"a".pem"; print >out }'
for cert in /tmp/cert_*.pem; do
    echo "--- \${cert} ---"
    openssl x509 -in "\${cert}" -noout -subject -issuer -enddate
done
rm -f /tmp/cert_*.pem

# 4. Test an mTLS endpoint by presenting a client certificate and private key
curl -fsS --cacert /etc/pki/internal-ca.pem \\
    --cert /etc/pki/client.crt --key /etc/pki/client.key \\
    "https://\${TARGET}/internal/healthz"`,
        },
        {
            id: 'nginx-tls13-reverse-proxy',
            title: 'Hardened Nginx TLS 1.3, HTTP/2 & HTTP/3 Reverse Proxy',
            level: 'intermediate',
            language: 'nginx',
            filename: '/etc/nginx/conf.d/api.example.com.conf',
            description:
                'Production Nginx 1.25.1+ L7 reverse proxy featuring Mozilla Intermediate TLS 1.2/1.3 settings, HTTP/2 + HTTP/3 (QUIC), upstream keep-alive pooling, rate limiting, and modular /etc/nginx layout.',
            fileTree: {
                title: 'Production /etc/nginx Directory Layout',
                root: '/etc/nginx',
                caption: 'Separating global tuning, reusable TLS/proxy snippets, and per-site virtual hosts keeps reloads safe and auditable.',
                nodes: [
                    { name: 'nginx.conf', kind: 'file', comment: 'Global worker_processes, events, log_format, includes' },
                    {
                        name: 'snippets',
                        kind: 'folder',
                        children: [
                            { name: 'tls-intermediate.conf', kind: 'file', comment: 'Shared TLS 1.2/1.3 ciphers, curves, HSTS' },
                            { name: 'proxy-headers.conf', kind: 'file', comment: 'Host, X-Real-IP, X-Forwarded-* headers' },
                        ],
                    },
                    {
                        name: 'conf.d',
                        kind: 'folder',
                        children: [
                            { name: '00-default-drop.conf', kind: 'file', comment: 'Reject unknown Host/SNI with 444 / ssl_reject_handshake' },
                            { name: 'api.example.com.conf', kind: 'file', highlight: true, comment: 'TLS 1.3 + HTTP/2/3 reverse proxy & rate limits' },
                            { name: 'upstreams.conf', kind: 'file', comment: 'Shared backend pools with keepalive directives' },
                        ],
                    },
                    {
                        name: 'certs',
                        kind: 'folder',
                        children: [
                            { name: 'internal-client-ca.pem', kind: 'file', comment: 'Trusted CA bundle for optional mTLS verification' },
                        ],
                    },
                ],
            },
            code: `# Define shared rate-limiting zone (10 req/s per client IP, ~160k states in 10MB)
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;

upstream api_backend {
    least_conn;
    server 10.20.1.11:8080 max_fails=3 fail_timeout=15s;
    server 10.20.1.12:8080 max_fails=3 fail_timeout=15s;

    # Reuse persistent TCP connections to backends to prevent ephemeral port exhaustion
    keepalive 32;
    keepalive_timeout 55s;
}

# Redirect plain HTTP to HTTPS (308 preserves HTTP method & body)
server {
    listen 80;
    listen [::]:80;
    server_name api.example.com;

    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }

    location / {
        return 308 https://$host$request_uri;
    }
}

server {
    listen 443 ssl;
    listen [::]:443 ssl;
    http2 on;

    # HTTP/3 over QUIC (UDP 443 must be open in nftables/security groups)
    listen 443 quic reuseport;
    listen [::]:443 quic reuseport;

    server_name api.example.com;

    # Always serve fullchain (leaf + intermediates), never leaf-only
    ssl_certificate     /etc/letsencrypt/live/api.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.example.com/privkey.pem;

    # Mozilla Intermediate TLS profile
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ecdh_curve X25519:prime256v1:secp384r1;
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-ECDSA-CHACHA20-POLY1305:ECDHE-RSA-CHACHA20-POLY1305;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:TLS:10m;
    ssl_session_timeout 1d;
    ssl_session_tickets off;

    # Security & HTTP/3 advertisement headers
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains" always;
    add_header Alt-Svc 'h3=":443"; ma=86400' always;

    location / {
        limit_req zone=api_limit burst=20 nodelay;
        limit_req_status 429;

        proxy_pass http://api_backend;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        proxy_connect_timeout 3s;
        proxy_send_timeout 15s;
        proxy_read_timeout 30s;
        proxy_next_upstream error timeout http_502 http_503;
    }
}`,
        },
        {
            id: 'haproxy-l4-l7-load-balancer',
            title: 'HAProxy L7 HTTP & L4 TCP Load Balancer with Tuned Health Checks',
            level: 'intermediate',
            language: 'haproxy',
            filename: '/etc/haproxy/haproxy.cfg',
            description:
                'Dual-mode HAProxy configuration pairing L7 HTTP routing and /healthz checks with L4 TCP load balancing for non-HTTP database pools and a restricted Prometheus/admin socket.',
            code: `global
    log /dev/log local0
    maxconn 20000
    stats socket /run/haproxy/admin.sock mode 660 level admin expose-fd listeners
    ssl-default-bind-options ssl-min-ver TLSv1.2 no-tls-tickets
    ssl-default-bind-ciphersuites TLS_AES_128_GCM_SHA256:TLS_AES_256_GCM_SHA384:TLS_CHACHA20_POLY1305_SHA256

defaults
    log global
    option dontlognull
    retries 3
    timeout connect 4s
    timeout client  30s
    timeout server  30s
    timeout check   2s

# Restricted observability endpoint for ops & Prometheus scraping
listen stats
    bind 10.20.0.5:8404
    mode http
    stats enable
    stats uri /stats
    stats refresh 10s
    http-request use-service prometheus-exporter if { path /metrics }

# --- L7 HTTP Frontend & Backend ---
frontend https_in
    bind *:443 ssl crt /etc/haproxy/certs/api.example.com.pem alpn h2,http/1.1
    mode http
    option httplog
    option forwardfor

    acl is_api path_beg /api/
    use_backend api_l7_pool if is_api
    default_backend web_l7_pool

backend api_l7_pool
    mode http
    balance leastconn
    option httpchk
    http-check send meth GET uri /healthz hdr Host api.example.com
    http-check expect status 200

    # inter=3s check cadence, fall=3 failures to mark DOWN, rise=2 successes to recover
    server api-1 10.20.1.11:8080 check inter 3s fall 3 rise 2 maxconn 500
    server api-2 10.20.1.12:8080 check inter 3s fall 3 rise 2 maxconn 500

backend web_l7_pool
    mode http
    balance roundrobin
    option httpchk
    http-check send meth GET uri /healthz
    http-check expect status 200
    server web-1 10.20.1.21:3000 check inter 3s fall 3 rise 2

# --- L4 TCP Frontend & Backend (PostgreSQL read replicas) ---
frontend pg_ro_in
    bind 10.20.0.5:5432
    mode tcp
    option tcplog
    default_backend pg_ro_pool

backend pg_ro_pool
    mode tcp
    balance leastconn
    option tcp-check
    server pg-ro-1 10.20.2.11:5432 check inter 5s fall 3 rise 2
    server pg-ro-2 10.20.2.12:5432 check inter 5s fall 3 rise 2`,
        },
        {
            id: 'nftables-server-firewall',
            title: 'Atomic nftables Default-Deny Edge Firewall, Sets & NAT Masquerade',
            level: 'advanced',
            language: 'nftables',
            filename: '/etc/nftables.conf',
            description:
                'Unified IPv4/IPv6 nftables ruleset with atomic reload, dynamic rate-limiting meters, strict management-only SSH, HTTP/3 QUIC ingress, and outbound NAT masquerade for private subnets.',
            code: `#!/usr/sbin/nft -f

# Atomic reload: replaces the entire ruleset without leaving an unprotected window
flush ruleset

define WAN_IF   = "eth0"
define VPN_IF   = "wg0"
define MGMT_NET = { 10.20.0.0/24, 198.51.100.25/32 }
define PRIV_NET = 10.30.0.0/16

table inet filter {
    set ssh_ratelimit {
        type ipv4_addr
        flags dynamic,timeout
        timeout 1m
    }

    chain input {
        type filter hook input priority filter; policy drop;

        # Always permit loopback traffic
        iifname "lo" accept

        # Fast-path stateful inspection; drop malformed/out-of-state packets early
        ct state established,related accept
        ct state invalid drop

        # Allow essential ICMPv4 & ICMPv6 (Neighbor Discovery, Path MTU Discovery)
        ip protocol icmp icmp type { echo-request, destination-unreachable, time-exceeded } limit rate 10/second accept
        ip6 nexthdr icmpv6 icmpv6 type { echo-request, destination-unreachable, packet-too-big, time-exceeded, nd-router-advert, nd-neighbor-solicit, nd-neighbor-advert } limit rate 10/second accept

        # Restrict SSH & HAProxy metrics to management CIDRs with per-IP burst cap
        ip saddr $MGMT_NET tcp dport 22 ct state new add @ssh_ratelimit { ip saddr limit rate 6/minute burst 3 packets } accept
        ip saddr $MGMT_NET tcp dport 8404 ct state new accept

        # Public ingress: HTTP (80), HTTPS TCP (443), HTTP/3 QUIC UDP (443), WireGuard (51820)
        tcp dport { 80, 443 } ct state new accept
        udp dport { 443, 51820 } ct state new accept

        # Rate-limited logging of dropped packets to avoid flooding journald
        limit rate 5/minute log prefix "nft-input-drop: " flags all counter drop
    }

    chain forward {
        type filter hook forward priority filter; policy drop;

        ct state established,related accept
        ct state invalid drop

        # Permit routed WireGuard overlay traffic into private subnet only
        iifname $VPN_IF oifname "eth1" ip saddr $PRIV_NET accept
    }

    chain output {
        type filter hook output priority filter; policy accept;
    }
}

table ip nat {
    chain postrouting {
        type nat hook postrouting priority srcnat; policy accept;
        ip saddr $PRIV_NET oifname $WAN_IF masquerade
    }
}`,
        },
        {
            id: 'wireguard-site-to-site-vpn',
            title: 'WireGuard Site-to-Site Encrypted Overlay & Kernel MTU/Policy Setup',
            level: 'advanced',
            language: 'ini',
            filename: '/etc/wireguard/wg0.conf',
            description:
                'Production WireGuard gateway configuration using Cryptokey Routing (AllowedIPs), tuned 1420-byte MTU to prevent PMTUD black holes, persistent keepalives across NAT, and automated sysctl forwarding.',
            code: `# /etc/wireguard/wg0.conf (chmod 600 — contains node private key)
[Interface]
Address = 10.99.0.1/24, fd99:0:0:1::1/64
ListenPort = 51820
PrivateKey = <REDACTED_BASE64_NODE_PRIVATE_KEY>

# 1500 Ethernet MTU - 60 IPv6/WireGuard overhead - 20 safety margin = 1420
MTU = 1420

# Enable kernel IP forwarding and clamp TCP MSS to PMTU on tunnel egress
PostUp = sysctl -w net.ipv4.ip_forward=1
PostUp = nft add table ip wg_mss; nft add chain ip wg_mss forward '{ type filter hook forward priority mangle; }'; nft add rule ip wg_mss forward oifname "%i" tcp flags syn tcp option maxseg size set rt mtu
PostDown = nft delete table ip wg_mss

# Peer 1: Remote VPC gateway (routes 10.40.0.0/16 across the encrypted tunnel)
[Peer]
PublicKey = <REMOTE_GW_BASE64_PUBLIC_KEY>
PresharedKey = <OPTIONAL_POST_QUANTUM_PSK>
Endpoint = vpn-eu.example.com:51820
AllowedIPs = 10.99.0.2/32, 10.40.0.0/16, fd99:0:0:1::2/128
PersistentKeepalive = 25

# Peer 2: On-call operator workstation (single-host /32 access)
[Peer]
PublicKey = <OPERATOR_BASE64_PUBLIC_KEY>
AllowedIPs = 10.99.0.10/32`,
        },
    ],
    labs: [
        {
            title: 'Build a Local TLS-Terminating Reverse Proxy & Inspect Every Protocol Layer',
            level: 'beginner',
            duration: '90 minutes',
            objective:
                'Stand up two local HTTP backends behind an Nginx TLS 1.3 reverse proxy, map a local domain, and verify DNS, TCP, TLS, and HTTP/2 behavior end to end.',
            steps: [
                'Start two lightweight HTTP backends on 127.0.0.1:8081 and 127.0.0.1:8082 returning distinct hostnames and a 200 OK /healthz endpoint.',
                'Generate a local CA and leaf TLS certificate with SANs for app.local using mkcert (or openssl x509 -extfile) so you can inspect a real leaf + issuer chain.',
                'Configure Nginx with an upstream block pointing to both backends, enable HTTP/2 (http2 on;), configure TLS 1.2/1.3, redirect port 80 to 443 with 308, and forward X-Forwarded-For and X-Forwarded-Proto headers.',
                'Add 127.0.0.1 app.local to /etc/hosts, validate syntax with sudo nginx -t, and reload Nginx.',
                'Run repeated curl requests to observe load distribution, inspect the TLS chain with openssl s_client, and measure per-phase latency using curl -w.',
            ],
            verification:
                'Run `curl -I http://app.local` (expect 308 redirect to https://app.local/), `curl -w "%{http_version} %{http_code} %{time_appconnect}\\n" -o /dev/null -s https://app.local` (expect HTTP/2 and 200), `openssl s_client -connect 127.0.0.1:443 -servername app.local </dev/null` (expect TLSv1.3 and Verify return code 0 when passing -CAfile), and `ss -tulnp | grep -E ":(80|443|8081|8082)"`.',
        },
        {
            title: 'Zero-Downtime DNS TTL Cutover & Mutual TLS (mTLS) Service Hardening',
            level: 'intermediate',
            duration: '2 hours',
            objective:
                'Practice authoritative vs. recursive DNS troubleshooting, TTL-driven traffic cutovers, and cryptographic client-certificate enforcement with Nginx mTLS.',
            steps: [
                'Use a local CoreDNS or Unbound instance (or Mess With DNS) to serve an A record with TTL 300s, query it through a caching resolver with `dig +ttlid`, and observe TTL countdown and SOA negative caching on NXDOMAIN.',
                'Execute a simulated cutover: lower the TTL to 15s, wait for the old cache entry to expire, swap the A record to a second backend IP, and verify traffic shifts with zero failed requests.',
                'Generate an internal Root CA, a server certificate for internal.local, and two client certificates (valid-client and untrusted-client from a different CA) using openssl.',
                'Configure an Nginx server block with `ssl_client_certificate /etc/nginx/certs/internal-ca.pem;` and `ssl_verify_client on;`, forwarding `$ssl_client_s_dn` in a custom header to the backend.',
                'Test requests with no client cert, the untrusted client cert, and the valid client cert using `curl --cert --key --cacert`.',
            ],
            verification:
                'Unauthenticated and untrusted-CA requests return HTTP 400/TLS alert from Nginx, valid client-cert requests return 200 OK with the verified subject DN echoed by the backend, and `dig` shows TTL ticking down consistently across recursive queries.',
        },
        {
            title: 'HAProxy Failover, nftables Origin Isolation & tcpdump Fault Forensics',
            level: 'intermediate',
            duration: '2.5 hours',
            objective:
                'Combine HAProxy active health checks, nftables backend isolation, and tcpdump packet captures to observe and diagnose real transport-layer failures.',
            steps: [
                'Provision three Linux hosts or network-isolated containers/VMs on a private subnet: lb (10.30.0.10), app-1 (10.30.0.11:8080), and app-2 (10.30.0.12:8080) exposing /healthz.',
                'Configure HAProxy on lb with an L7 backend using balance leastconn, option httpchk GET /healthz, http-check expect status 200, and inter 2s fall 2 rise 2, plus the admin Unix socket.',
                'Apply an atomic nftables ruleset on app-1 and app-2 that defaults input to drop and permits TCP 8080 strictly from 10.30.0.10 (lb), blocking direct client requests to backend port 8080.',
                'Start a continuous curl loop against lb while running `sudo tcpdump -ni any -w /tmp/failover.pcap "port 8080"` on lb. Simulate two distinct faults: (a) stop the app process on app-1 (produces TCP RST), and (b) add a temporary nftables drop rule on app-2 (produces silent SYN retransmissions and L4TOUT).',
                'Inspect HAProxy server states via `echo "show stat" | sudo socat /run/haproxy/admin.sock -` and analyze /tmp/failover.pcap with tcpdump -r or tshark to differentiate RST (refused) from silent firewall drops (retransmitted SYNs).',
            ],
            verification:
                'Direct requests from a non-LB host to 10.30.0.11:8080 time out (blocked by nftables), `show stat` reports `L7OK` when healthy and `L4CON`/`L4TOUT` during injected faults, and `tcpdump -nn -r /tmp/failover.pcap` clearly shows TCP [R.] flags for the stopped service versus repeated [S] retransmissions for the firewall drop.',
        },
        {
            title: 'WireGuard Encrypted Overlay, MTU Black-Hole Injection & Conntrack Forensics',
            level: 'advanced',
            duration: '3 hours',
            objective:
                'Build a routed WireGuard site-to-site tunnel between two isolated Linux networks, intentionally trigger a Path MTU Discovery black hole and conntrack exhaustion, and resolve both using wire-level evidence.',
            steps: [
                'Create two Linux network namespaces or VMs (`gw-a` and `gw-b`) connected over a simulated WAN link with an artificially reduced MTU (e.g., `ip link set wan0 mtu 1380`).',
                'Configure a WireGuard tunnel (`wg0`) between `gw-a` and `gw-b` with default 1420 MTU, add static routes for each peer private subnet, and verify small ICMP pings succeed while large HTTPS/TLS transfers stall.',
                'Capture the stalled handshake with `tcpdump -nn -i any` and run `ping -M do -s <size>` to pinpoint the exact MTU ceiling; then apply proper `wg0` MTU sizing and nftables TCP MSS clamping (`tcp option maxseg size set rt mtu`).',
                'Temporarily lower `net.netfilter.nf_conntrack_max` in a lab VM/namespace, drive concurrent connections with a load generator, and observe `conntrack -S` `insert_failed`/`drop` counters alongside kernel dmesg logs.',
                'Restore safe conntrack limits and document the exact `tshark` display filters and sysctl metrics that detect both failure modes in production.',
            ],
            verification:
                'After MTU tuning and MSS clamping, full TLS transfers and `ping -M do` succeed cleanly with zero fragmentation stalls, `wg show` confirms active handshakes and bidirectional byte counters, and `conntrack -S` shows zero `insert_failed` and `drop` increments under sustained load.',
        },
    ],
    troubleshooting: [
        {
            id: 'tls-missing-intermediate-cert',
            title: 'TLS Verification Fails in CLI & Mobile Clients While Browsers Work',
            level: 'beginner',
            symptom:
                'Chrome and Firefox load the HTTPS site cleanly, but curl, Go/Python HTTP clients, webhooks, and Android apps fail with "unable to verify the first certificate" or "x509: certificate signed by unknown authority".',
            rootCause:
                'The reverse proxy or load balancer serves only the leaf certificate (cert.pem) without the intermediate CA certificate(s). Desktop browsers mask the misconfiguration via cached intermediates or AIA (Authority Information Access) fetching, whereas CLI tools and server-side TLS stacks strictly validate the presented chain.',
            diagnosticSteps: [
                'Run `openssl s_client -connect api.example.com:443 -servername api.example.com -showcerts </dev/null` and count the certificates returned in the chain.',
                'Check the bottom of the output for `Verify return code: 21 (unable to verify the first certificate)`.',
                'Verify `curl -vI https://api.example.com` reproduces the certificate verification failure.',
                'Inspect the proxy configuration (`ssl_certificate` in Nginx or `crt` bundle in HAProxy) to see whether it points to `cert.pem` instead of `fullchain.pem`.',
            ],
            resolution:
                'Update the proxy configuration to serve `fullchain.pem` (leaf certificate followed by intermediate CA certificates in order, omitting the self-signed root CA), reload the proxy, and confirm `Verify return code: 0 (ok)` with `openssl s_client`.',
        },
        {
            id: 'nginx-502-504-upstream',
            title: 'Intermittent 502 Bad Gateway & 504 Gateway Timeout Behind Nginx',
            level: 'intermediate',
            symptom:
                'Users see sporadic 502 Bad Gateway errors under moderate load and occasional 504 Gateway Timeouts on slow endpoints, while backend CPU and RAM look normal.',
            rootCause:
                'Two common misconfigurations: (1) The backend app server has a shorter HTTP keep-alive timeout (e.g., Node.js default 5s) than Nginx\'s upstream keepalive_timeout (60s), causing a race where the backend sends FIN/RST just as Nginx reuses the socket (502); or (2) missing upstream keepalive causes ephemeral port / TIME_WAIT exhaustion, while slow queries exceed proxy_read_timeout (504).',
            diagnosticSteps: [
                'Inspect /var/log/nginx/error.log for "upstream prematurely closed connection while reading response header" (502 keep-alive race) vs "upstream timed out (110: Connection timed out)" (504).',
                'Check socket pressure on the Nginx host with `ss -s` and `ss -tan state time-wait | wc -l`.',
                'Compare Nginx `keepalive_timeout` and `proxy_read_timeout` against the backend application\'s server keep-alive and request timeouts.',
                'Capture backend traffic with `sudo tcpdump -ni any "port 8080 and (tcp[tcpflags] & (tcp-fin|tcp-rst) != 0)"` to confirm which peer initiates the reset.',
            ],
            resolution:
                'Configure `keepalive 32;` in the Nginx upstream block with `proxy_http_version 1.1;` and `proxy_set_header Connection "";`. Set the backend server\'s keep-alive timeout strictly higher than Nginx\'s (e.g., backend 65s vs Nginx 55s), and align `proxy_read_timeout` with realistic application SLOs.',
        },
        {
            id: 'dns-latency-ndots-stale-ttl',
            title: '5-Second DNS Latency Spikes & Stale Traffic After Failover',
            level: 'intermediate',
            symptom:
                'Microservices hit intermittent 5-second timeouts or EAI_AGAIN errors when calling external APIs, or continue sending traffic to a retired IP long after a DNS switch.',
            rootCause:
                'In Linux/Kubernetes environments, `/etc/resolv.conf` with `options ndots:5` forces any hostname with fewer than 5 dots to query multiple internal search domains first, quadrupling UDP DNS traffic and triggering Linux conntrack UDP SNAT race drops (5s retry timeout). For stale IPs, either the previous DNS record had a long TTL not lowered ahead of cutover, or the application runtime caches DNS indefinitely.',
            diagnosticSteps: [
                'Inspect `/etc/resolv.conf` inside the affected host/container for `search` domains and `options ndots:5`.',
                'Capture UDP/TCP port 53 with `sudo tcpdump -ni any port 53` to see multiplied NXDOMAIN search-path queries or unanswered UDP retries spaced 5 seconds apart.',
                'Check conntrack drop counters with `conntrack -S` (look for non-zero `insert_failed` or `drop`).',
                'Compare remaining TTLs across resolvers using `dig +ttlid example.com` and `dig @8.8.8.8 +ttlid example.com`.',
            ],
            resolution:
                'Lower DNS TTLs to 60s at least 2x the old TTL prior to migrations, and audit application/JVM DNS cache TTLs. Reduce `ndots` (e.g., `ndots:2`), use trailing dots for external FQDNs where appropriate, or deploy NodeLocal DNSCache using TCP upstream connections to eliminate UDP conntrack races.',
        },
        {
            id: 'conntrack-table-exhaustion-drops',
            title: 'Silent Packet Drops & Random Connection Timeouts Under High Traffic',
            level: 'advanced',
            symptom:
                'During traffic bursts on a NAT gateway, reverse proxy, or Kubernetes node, new TCP connections and DNS lookups fail randomly with timeouts while CPU, memory, and NIC bandwidth still have ample headroom.',
            rootCause:
                'Linux Netfilter stateful firewalling and NAT track every active flow in a bounded kernel hash table (`nf_conntrack_max`). Short-lived connections, UDP bursts, or DDoS SYN floods fill the table to 100%, causing the kernel to silently drop every new packet that cannot allocate a conntrack entry.',
            diagnosticSteps: [
                'Check current usage against the limit: `sysctl net.netfilter.nf_conntrack_count net.netfilter.nf_conntrack_max`.',
                'Inspect per-CPU drop counters with `sudo conntrack -S` (look for rising `insert_failed`, `drop`, or `early_drop`).',
                'Search kernel logs with `dmesg -T | grep -i conntrack` for `nf_conntrack: table full, dropping packet`.',
                'Profile which protocols or ports dominate the table using `sudo conntrack -L | awk \'{print $1, $4}\' | sort | uniq -c | sort -rn | head`.',
            ],
            resolution:
                'Increase `net.netfilter.nf_conntrack_max` and scale the hash bucket count (`nf_conntrack_buckets` to roughly max/4), enable upstream HTTP keep-alive pooling to cut connection churn, and apply `notrack` raw-table rules for stateless high-volume traffic where stateful inspection is unnecessary.',
        },
        {
            id: 'mtu-blackhole-asymmetric-routing',
            title: 'Small Requests Succeed While TLS Handshakes & Large Payloads Hang',
            level: 'advanced',
            symptom:
                'ICMP pings, SSH logins, and small `/healthz` responses work over a VPN or overlay network, but TLS ServerHello certificates and large API responses stall indefinitely until client timeout.',
            rootCause:
                'Encapsulation overhead (WireGuard, VXLAN, IPsec, or GRE) shrinks the effective path MTU below 1500 bytes, while an intermediate firewall blindly drops ICMP `Fragmentation Needed` (IPv4 Type 3 Code 4) or ICMPv6 `Packet Too Big` messages—breaking Path MTU Discovery (PMTUD) and black-holing every full-sized packet.',
            diagnosticSteps: [
                'Probe path MTU with the Don\'t Fragment bit set: `ping -M do -s 1472 <target>` and binary-search down (e.g., 1392, 1372) until replies return.',
                'Check interface MTUs on both endpoints and tunnel devices with `ip -br link show`.',
                'Capture traffic with `sudo tcpdump -nn -i any "host <target> and (icmp or icmp6 or tcp)"` to observe large packets retransmitting repeatedly with no ACK and missing ICMP Too Big replies.',
                'Verify whether routing is asymmetric (`ip route get <target>` on both peers) so stateful firewalls do not drop out-of-window packets.',
            ],
            resolution:
                'Permit essential ICMP `destination-unreachable` / ICMPv6 `packet-too-big` types in nftables and cloud security groups, set tunnel interface MTUs accurately (e.g., 1420 for WireGuard over 1500 Ethernet), and clamp TCP MSS on tunnel egress (`tcp option maxseg size set rt mtu`).',
        },
    ],
    interviewQuestions: [
        {
            id: 'iq-curl-network-lifecycle',
            level: 'beginner',
            question:
                'Walk through every network step from running `curl https://api.example.com/health` until receiving `200 OK`.',
            answer:
                '1) Stub resolver checks /etc/hosts and local DNS cache, then queries a recursive resolver for A/AAAA records (which traverses root -> TLD -> authoritative NS if uncached). 2) OS checks the routing table (and ARP/NDP for the next-hop MAC) and initiates a TCP 3-way handshake (SYN, SYN-ACK, ACK) to port 443. 3) Client and server perform a TLS 1.3 1-RTT handshake—client sends SNI (api.example.com) and ALPN (h2, http/1.1), verifies the server\'s X.509 certificate chain against its trust store, and derives symmetric session keys. 4) curl sends the encrypted HTTP/2 GET /health request, reads the 200 OK response, and closes or reuses the connection.',
            followUp:
                'If `curl -w` shows DNS took 4ms, TCP connect 12ms, TLS handshake 30ms, and TTFB 4.1s, which layer is responsible and what do you check next?',
        },
        {
            id: 'iq-l4-vs-l7-lb',
            level: 'beginner',
            question:
                'How do Layer 4 and Layer 7 load balancers differ, and when should you pick one over the other?',
            answer:
                'An L4 load balancer routes packets based solely on transport metadata (IP, TCP/UDP port) without decrypting or parsing HTTP payloads—making it ultra-low latency and suitable for non-HTTP protocols (PostgreSQL, Redis, MQTT) or end-to-end TLS passthrough. An L7 load balancer terminates TLS and inspects HTTP/gRPC requests, enabling path/host-based routing, header injection (X-Forwarded-For), HTTP /healthz checks, rate limiting, and WAF rules. Many production stacks pair both: an L4 edge balancer (or Anycast/NLB) fanning out to an L7 Envoy/Nginx/HAProxy tier.',
            followUp:
                'When an L4 load balancer sits in front of Nginx, how does Nginx recover the original client IP address?',
        },
        {
            id: 'iq-time-wait-vs-close-wait',
            level: 'intermediate',
            question:
                'During an outage, host A has 18,000 sockets in TIME_WAIT and host B has 4,000 sockets in CLOSE_WAIT. What does each indicate?',
            answer:
                'TIME_WAIT (lasting ~60s / 2x MSL on Linux) occurs on the side that initiates the active TCP close; high counts usually mean high short-lived connection churn (such as a proxy opening a fresh TCP connection to backends per request instead of using HTTP keep-alive pools). CLOSE_WAIT means the remote peer already sent FIN and the local kernel ACKed it, but the local application has not called close() on the socket—almost always indicating a bug such as leaked HTTP response bodies, blocked worker threads, or missing timeouts.',
            followUp:
                'Why was `net.ipv4.tcp_tw_recycle` removed from the Linux kernel, and what is the safe way to resolve TIME_WAIT exhaustion?',
        },
        {
            id: 'iq-http2-http3-tls13',
            level: 'intermediate',
            question:
                'Why does HTTP/2 still suffer from head-of-line blocking, and how do HTTP/3 (QUIC) and TLS 1.3 improve real-world tail latency?',
            answer:
                'HTTP/2 multiplexes many logical streams over a single TCP connection. Because TCP guarantees strict in-order byte delivery at the kernel level, losing a single packet stalls delivery of every unrelated HTTP/2 stream until that segment is retransmitted. HTTP/3 runs over QUIC on UDP/443, implementing independent per-stream delivery in user space so packet loss only delays the affected stream. QUIC also embeds TLS 1.3 directly into its transport setup (1-RTT combined handshake, 0-RTT resumption) and uses Connection IDs so mobile clients migrate seamlessly across IP changes.',
            followUp:
                'What firewall or network middlebox issues commonly cause HTTP/3 clients to fall back to HTTP/2 over TCP?',
        },
        {
            id: 'iq-zero-downtime-dns-mtls',
            level: 'advanced',
            question:
                'How would you migrate a high-traffic API to a new load balancer IP with zero downtime while guaranteeing backends only accept traffic from authorized load balancers?',
            answer:
                'For DNS cutover: lower the record TTL (e.g., to 60s) at least 1–2x the previous TTL before the migration window, pre-warm and verify health checks on the new LB, shift traffic gradually via weighted DNS (or dual-active LBs behind Anycast/BGP), and keep the old LB draining until access logs drop to zero—because some resolvers ignore short TTLs. For backend trust: combine network-layer enforcement (nftables or cloud security groups allowing ingress only from LB IPs) with mTLS so backends cryptographically authenticate the load balancer\'s client certificate.',
            followUp:
                'How do you handle certificate rotation for mTLS between load balancers and backends without dropping live connections?',
        },
        {
            id: 'iq-anycast-bgp-ecmp-failover',
            level: 'advanced',
            question:
                'How do Anycast BGP and ECMP distribute traffic across global edge PoPs, and why can naive ECMP break active TCP connections during node failures?',
            answer:
                'Anycast advertises the exact same IP prefix via BGP from multiple global Points of Presence so internet routers naturally direct users to the topologically closest healthy PoP. Inside a PoP, routers use ECMP to hash each packet\'s 5-tuple across a pool of L4 load balancers. Naive modulo hashing (`hash % N`) remaps almost every active flow whenever one LB is added or removed, sending mid-stream TCP packets to a different LB that lacks state and causing mass TCP RSTs. Production edges solve this with consistent hashing (e.g., Maglev) at the L4 tier and graceful BGP route withdrawal (graceful shutdown / health-checked route announcements) during maintenance.',
            followUp:
                'How does Direct Server Return (DSR) bypass the load balancer on the return path, and what requirement does it impose on backend loopback interfaces?',
        },
    ],
    resources: [
        {
            title: 'Cloudflare Learning Center — DNS, TLS & BGP Fundamentals',
            url: 'https://www.cloudflare.com/learning/dns/what-is-dns/',
            type: 'article',
            description:
                'Visual, practical walkthroughs of recursive vs. authoritative DNS, DNSSEC, TLS 1.3 handshakes, Anycast, and BGP routing.',
        },
        {
            title: 'Mess With DNS & Networking Zines (Julia Evans)',
            url: 'https://messwithdns.net/',
            type: 'lab',
            description:
                'Interactive sandbox for experimenting with live DNS records, TTLs, and CNAMEs alongside Julia Evans\' clear networking and DNS guides.',
        },
        {
            title: 'High Performance Browser Networking (Ilya Grigorik)',
            url: 'https://hpbn.co/',
            type: 'book',
            description:
                'Free online book deep-diving into TCP congestion control, TLS overhead, HTTP/2 multiplexing, and modern web transport performance.',
        },
        {
            title: 'RFC 9110 — HTTP Semantics',
            url: 'https://www.rfc-editor.org/rfc/rfc9110',
            type: 'spec',
            description:
                'Authoritative IETF specification defining HTTP methods, status codes, idempotency, caching, content negotiation, and proxy behavior.',
        },
        {
            title: 'SSL Labs — SSL and TLS Deployment Best Practices',
            url: 'https://github.com/ssllabs/research/wiki/SSL-and-TLS-Deployment-Best-Practices',
            type: 'docs',
            description:
                'Industry-standard reference for TLS 1.3 cipher hygiene, certificate chain validation, OCSP stapling, and HSTS deployment.',
        },
        {
            title: 'NGINX Admin Guide — HTTP Load Balancing',
            url: 'https://docs.nginx.com/nginx/admin-guide/load-balancer/http-load-balancer/',
            type: 'docs',
            description:
                'Official documentation for Nginx upstream pools, load-balancing algorithms, keep-alive tuning, and passive/active health checks.',
        },
        {
            title: 'HAProxy Official Documentation',
            url: 'https://docs.haproxy.org/',
            type: 'docs',
            description:
                'Comprehensive configuration reference for L4 TCP and L7 HTTP proxying, ACLs, stick tables, health checks, and the runtime admin socket.',
        },
        {
            title: 'Netfilter nftables Wiki',
            url: 'https://wiki.nftables.org/',
            type: 'docs',
            description:
                'Official documentation for nftables tables, chains, sets, maps, stateful connection tracking, and NAT ruleset design.',
        },
        {
            title: 'WireGuard Quick Start & Protocol Documentation',
            url: 'https://www.wireguard.com/quickstart/',
            type: 'docs',
            description:
                'Official guide to WireGuard key management, Cryptokey Routing (AllowedIPs), kernel interface setup, and site-to-site tunnels.',
        },
    ],
};
