import type { RoadmapTopic } from '../../../types/roadmap';

export const linuxOsTopic: RoadmapTopic = {
    id: 'linux-os',
    order: 2,
    phase: 'Phase 1 · Foundations',
    title: 'Linux & OS Internals',
    shortTitle: 'Linux & OS',
    tagline:
        'Master users, filesystems, systemd, storage, virtual memory, cgroups v2, kernel tuning, and eBPF performance triage.',
    estimatedWeeks: '3–4 weeks',
    overview:
        'Every container, Kubernetes node, CI runner, and cloud VM runs on a Linux kernel. Building true operational mastery means moving from basic command-line navigation to a deep mental model of how user-space processes interact with the kernel through syscalls, virtual memory, filesystems, systemd, cgroups v2, Pressure Stall Information (PSI), and modern low-overhead observability primitives like perf and eBPF.',
    foundationalOutcome:
        'Navigate the Linux filesystem confidently, manage users, groups, packages, POSIX permissions/ACLs, inspect processes and memory/disk health, and resolve everyday startup, port-conflict, and permission failures.',
    intermediateOutcome:
        'Author and harden systemd services and timers with drop-in overrides and bounded journald logs, manage LVM volumes and resilient fstab mounts online, and diagnose cgroups v2 limits, inode exhaustion, and OOM kills.',
    advancedOutcome:
        'Tune Linux TCP/IP, virtual memory, and file-descriptor sysctl parameters with clear subsystem justification, diagnose CPU throttling and D-state I/O stalls using PSI and the USE method, and profile live workloads with perf and eBPF/bpftrace.',
    prerequisites: [
        'Basic command-line navigation (cd, ls, cat, grep, pipes, redirection)',
        'Familiarity with SSH, text editors (vim/nano), and basic package managers (apt/dnf)',
        'High-level understanding of processes, files, and TCP/IP ports',
    ],
    coreTools: [
        'systemd / journalctl',
        'LVM / xfs / ext4',
        'cgroups v2 / PSI',
        'ss / lsof',
        'sysctl',
        'vmstat / iostat / pidstat',
        'strace / perf',
        'bpftrace / eBPF',
    ],
    skills: [
        {
            id: 'linux-users-packages-shell',
            title: 'Users, Groups, Packages & Everyday Shell Navigation',
            level: 'beginner',
            estimatedHours: 6,
            summary:
                'Manage local accounts, least-privilege sudo access, OS packages, SSH key authentication, and text-stream pipelines cleanly.',
            keyPoints: [
                'Inspect and manage local users, groups, and UID/GID mappings (/etc/passwd, /etc/group, id, useradd, usermod) and create non-login service accounts.',
                'Configure scoped privilege escalation safely with visudo and /etc/sudoers.d/ drop-ins instead of running daily tasks as root.',
                'Install, audit, pin, and clean up system packages with apt or dnf, and inspect which package owns a binary or config file.',
                'Combine core text and file tools (find, grep, awk, sed, cut, sort, uniq, xargs) with stdout/stderr redirection for fast log inspection.',
            ],
            commandsOrTools: ['id', 'useradd / usermod', 'visudo', 'apt / dnf', 'find', 'grep / awk / sed', 'ssh-keygen'],
        },
        {
            id: 'linux-fs-permissions',
            title: 'Filesystem Hierarchy, POSIX Permissions & ACLs',
            level: 'beginner',
            estimatedHours: 6,
            summary:
                'Understand standard Linux directories, ownership, permission bits, special modes, links, and fine-grained POSIX ACLs.',
            keyPoints: [
                'Navigate the FHS (/etc, /var, /usr, /opt, /run, /proc, /sys) and distinguish pseudo-filesystems (/proc, /sys, tmpfs) from persistent mounts.',
                'Apply user/group/other bits, numeric octal modes, default umask behavior, and special bits (SUID, SGID on shared dirs, sticky bit on /tmp).',
                'Differentiate hard links (shared inode on one filesystem) from symbolic links (path pointer across filesystems).',
                'Grant granular multi-user or multi-group access with POSIX ACLs (setfacl/getfacl) and verify full path traversal with namei -l.',
            ],
            commandsOrTools: ['chmod', 'chown', 'umask', 'stat', 'namei -l', 'ln -s', 'setfacl', 'getfacl'],
        },
        {
            id: 'linux-processes-memory',
            title: 'Process States, Signals, Virtual Memory & OOM Behavior',
            level: 'beginner',
            estimatedHours: 8,
            summary:
                'Inspect process lifecycles, signal handling, memory accounting, and how the Linux kernel reclaims memory under pressure.',
            keyPoints: [
                'Interpret process states (R runnable, S interruptible sleep, D uninterruptible I/O sleep, Z zombie, T stopped) and inspect /proc/<pid> metadata.',
                'Send graceful shutdown signals (SIGTERM, SIGHUP reload) before resorting to SIGKILL, and understand why SIGKILL cannot reap zombies.',
                'Distinguish VSZ (virtual address space), RSS (resident pages), PSS (proportional shared pages), and kernel page cache ("available" vs "free" RAM).',
                'Understand swap, overcommit, and how the kernel OOM killer scores candidates via oom_score and oom_score_adj.',
            ],
            commandsOrTools: ['ps auxf', 'top / htop', 'free -h', 'kill', 'lsof', '/proc/<pid>/status', 'dmesg -T'],
        },
        {
            id: 'linux-systemd-journald',
            title: 'systemd Services, Timers, Hardening & journalctl',
            level: 'intermediate',
            estimatedHours: 8,
            summary:
                'Author, override, schedule, sandbox, and troubleshoot systemd units while querying structured journald logs cleanly.',
            keyPoints: [
                'Write service and timer units with proper ordering (After=, Wants=, Requires=), safe restart policies (Restart=on-failure, StartLimitBurst), and OnCalendar schedules replacing brittle crontabs.',
                'Use drop-in overrides (systemctl edit <unit>) instead of mutating vendor units under /usr/lib/systemd/system.',
                'Apply sandboxing directives (DynamicUser=yes, ProtectSystem=strict, PrivateTmp=yes, NoNewPrivileges=yes) and audit exposure with systemd-analyze security.',
                'Filter journald logs by unit, priority, boot ID, and time window, and bound disk usage via /etc/systemd/journald.conf.d/.',
            ],
            commandsOrTools: [
                'systemctl',
                'journalctl',
                'systemd-analyze security',
                'systemd-analyze blame',
                'systemd-cat',
                'logrotate',
            ],
        },
        {
            id: 'linux-storage-lvm-inodes',
            title: 'Block Devices, Filesystems, Inodes & Online LVM',
            level: 'intermediate',
            estimatedHours: 8,
            summary:
                'Provision, resize, mount, and troubleshoot block storage, filesystems, and inode allocations without downtime.',
            keyPoints: [
                'Inspect block topology, partitions, UUIDs, and active mounts (lsblk, blkid, findmnt) and write resilient /etc/fstab entries using UUID= and nofail.',
                'Track both block capacity (df -h) and inode exhaustion (df -i), and locate open-but-deleted files consuming disk space (lsof +L1).',
                'Grow cloud volumes online with LVM (pvresize, lvextend -r) and native filesystem tools (resize2fs for ext4, xfs_growfs for XFS).',
                'Understand mount options that impact durability and performance (noatime, nodiratime, discard vs periodic fstrim).',
            ],
            commandsOrTools: ['lsblk -f', 'findmnt', 'df -h / df -i', 'du -shx', 'lvextend -r', 'xfs_growfs', 'resize2fs'],
        },
        {
            id: 'linux-cgroups-namespaces',
            title: 'cgroups v2, Namespaces & Container Foundations',
            level: 'intermediate',
            estimatedHours: 10,
            summary:
                'Master the kernel isolation and resource-control primitives that power systemd slices, Docker, and Kubernetes pods.',
            keyPoints: [
                'Understand the cgroups v2 unified hierarchy under /sys/fs/cgroup and how systemd maps slices, scopes, and services to cgroup trees.',
                'Diagnose CPU throttling via cpu.max and cpu.stat (nr_throttled, throttled_usec) and memory pressure via memory.high, memory.max, and memory.events.',
                'Monitor Pressure Stall Information (PSI) in /proc/pressure/{cpu,memory,io} to detect resource starvation before saturation causes outages.',
                'Use Linux namespaces (pid, net, mnt, ipc, uts, user, cgroup) via unshare, lsns, and nsenter to inspect or debug isolated container environments.',
            ],
            commandsOrTools: [
                'systemd-cgls',
                'systemd-cgtop',
                'systemd-run',
                '/sys/fs/cgroup',
                '/proc/pressure/*',
                'unshare',
                'nsenter',
            ],
        },
        {
            id: 'linux-sysctl-tuning',
            title: 'Kernel Parameters & Production sysctl Tuning',
            level: 'advanced',
            estimatedHours: 8,
            summary:
                'Tune TCP/IP buffers, virtual memory writeback, and file descriptor limits deliberately based on workload bottlenecks.',
            keyPoints: [
                'Persist kernel settings cleanly in /etc/sysctl.d/*.conf and validate active values with sysctl --system instead of editing /etc/sysctl.conf.',
                'Tune networking queues and TCP behavior (net.core.somaxconn, net.ipv4.tcp_max_syn_backlog, tcp_congestion_control=bbr, ip_local_port_range) for high-concurrency services.',
                'Control virtual memory writeback stalls (vm.dirty_background_ratio, vm.dirty_ratio), swappiness, and mmap limits (vm.max_map_count for JVM/OpenSearch/databases).',
                'Raise system-wide and per-service file descriptor and watch limits (fs.file-max, fs.inotify.max_user_watches, systemd LimitNOFILE=, prlimit).',
            ],
            commandsOrTools: ['sysctl -a', 'sysctl --system', '/etc/sysctl.d/', 'ulimit -n', 'prlimit'],
        },
        {
            id: 'linux-perf-tracing',
            title: 'USE Method, Syscall Tracing & CPU/Off-CPU Profiling',
            level: 'advanced',
            estimatedHours: 10,
            summary:
                'Apply Brendan Gregg’s USE method with Linux performance counters, targeted syscall tracing, and flame graphs.',
            keyPoints: [
                'Check Utilization, Saturation, and Errors across CPU, memory, storage, and network using vmstat, mpstat, pidstat, iostat -xz, and ss.',
                'Use strace carefully (preferring targeted filters like -e trace=network,file -yy -f -T -c) and know its ptrace overhead on hot production processes.',
                'Sample CPU cycles and hardware counters with perf stat and perf record -F 99 -g to generate on-CPU flame graphs without recompiling code.',
                'Correlate user time, kernel syscall time, lock contention, and disk wait to separate CPU-bound bottlenecks from off-CPU stalls.',
            ],
            commandsOrTools: ['vmstat', 'iostat -xz', 'mpstat', 'pidstat', 'ss -s / ss -tulpn', 'strace', 'perf'],
        },
        {
            id: 'linux-ebpf-psi-observability',
            title: 'eBPF/bpftrace Kernel Tracing & PSI-Driven Resilience',
            level: 'advanced',
            estimatedHours: 10,
            summary:
                'Trace live kernel and user-space latency safely with eBPF programs, bpftrace probes, and per-cgroup PSI telemetry.',
            keyPoints: [
                'Understand the eBPF execution model: bytecode verified by the in-kernel verifier, JIT-compiled, attached to tracepoints, kprobes, and uprobes with negligible overhead.',
                'Use BCC and bpftrace tools (execsnoop, opensnoop, biolatency, runqlat, tcpconnect, tcpdrop, offcputime) to build latency histograms on live hosts.',
                'Write concise bpftrace scripts aggregating histograms and counts by process name, cgroup, or syscall return code without deploying debug builds.',
                'Pair per-cgroup PSI thresholds with systemd-oomd and alerting rules so memory or I/O thrashing triggers controlled shedding before host lockup.',
            ],
            commandsOrTools: ['bpftrace', 'bpftool', 'biolatency', 'runqlat', 'execsnoop', 'tcpdrop', 'systemd-oomd'],
        },
    ],
    examples: [
        {
            id: 'linux-permissions-fstab-checklist',
            title: 'Shared SGID Directory, POSIX ACLs & Safe fstab Mount',
            level: 'beginner',
            language: 'bash',
            filename: 'setup-shared-volume.sh',
            description:
                'Foundational administration workflow: configure a shared team directory with SGID group inheritance and default POSIX ACLs, then validate a UUID-based mount entry in /etc/fstab.',
            code: `#!/usr/bin/env bash
set -euo pipefail

# 1. Create a dedicated group and a non-login service account
sudo groupadd -f appdeploy
sudo useradd --system --no-create-home --shell /usr/sbin/nologin -G appdeploy appworker || true

# 2. Create a shared directory with SGID (2775) so new files inherit the group
sudo install -d -o root -g appdeploy -m 2775 /srv/releases

# 3. Grant a read-only auditor account granular access via POSIX ACLs (without chmod o+rx)
sudo setfacl -m u:auditor:rX /srv/releases
sudo setfacl -d -m g:appdeploy:rwX,u:auditor:rX /srv/releases

# 4. Inspect full path traversal permissions and effective ACLs
namei -l /srv/releases
getfacl /srv/releases

# 5. Discover block device UUID and test /etc/fstab syntax before rebooting
lsblk -f
# Example resilient /etc/fstab line (UUID + noatime + nofail prevents boot hangs):
# UUID=8f4c1a2e-9b3d-4e7f-a123-456789abcdef /srv/releases ext4 defaults,noatime,nofail 0 2
sudo findmnt --verify`,
        },
        {
            id: 'linux-triage-60s',
            title: 'First-60-Seconds Production Triage Script',
            level: 'beginner',
            language: 'bash',
            filename: 'triage-60s.sh',
            description:
                'Read-only incident snapshot script adapting Brendan Gregg’s 60-second checklist with modern ss, journalctl, and cgroups v2 PSI counters.',
            code: `#!/usr/bin/env bash
set -euo pipefail

echo "=== 1. Uptime & Load Average ==="
uptime

echo "=== 2. Pressure Stall Information (PSI) ==="
for res in cpu memory io; do
    if [ -r "/proc/pressure/$res" ]; then
        echo "--- $res ---"
        cat "/proc/pressure/$res"
    fi
done

echo "=== 3. Recent Kernel Errors / OOM Events ==="
dmesg -T --level=err,crit,alert,emerg | tail -n 20 || true

echo "=== 4. CPU & Memory Utilization (3 samples, 1s) ==="
vmstat 1 3
free -h

echo "=== 5. Disk Capacity, Inodes & I/O Saturation ==="
df -hT -x tmpfs -x devtmpfs
df -i -x tmpfs -x devtmpfs
iostat -xz 1 2 || true

echo "=== 6. Listening Sockets & TCP State Summary ==="
ss -s
ss -tulpn | head -n 25

echo "=== 7. Failed systemd Units ==="
systemctl --failed --no-pager`,
        },
        {
            id: 'journald-logrotate-config',
            title: 'Bounded journald Storage, logrotate & systemd Maintenance Timer',
            level: 'intermediate',
            language: 'ini',
            filename: '/etc/systemd/journald.conf.d/99-retention.conf',
            description:
                'Cap journald disk usage, rotate flat-file application logs safely without breaking open file descriptors, and schedule recurring maintenance with a persistent systemd timer instead of cron.',
            code: `# --- File 1: /etc/systemd/journald.conf.d/99-retention.conf ---
# Apply with: sudo systemctl restart systemd-journald
[Journal]
Storage=persistent
Compress=yes
SystemMaxUse=2G
SystemKeepFree=4G
SystemMaxFileSize=128M
MaxRetentionSec=14day
RateLimitIntervalSec=30s
RateLimitBurst=10000

# --- File 2: /etc/systemd/system/db-backup.timer ---
# Enable with: sudo systemctl enable --now db-backup.timer
# Inspect schedule: systemctl list-timers --all
# [Unit]
# Description=Nightly PostgreSQL logical backup timer
#
# [Timer]
# OnCalendar=*-*-* 02:15:00 UTC
# RandomizedDelaySec=10m
# Persistent=true
# Unit=db-backup.service
#
# [Install]
# WantedBy=timers.target

# --- File 3: /etc/logrotate.d/app-logs ---
# Dry-run test: sudo logrotate -d /etc/logrotate.d/app-logs
# /var/log/my-app/*.log {
#     daily
#     rotate 14
#     maxsize 200M
#     missingok
#     notifempty
#     compress
#     delaycompress
#     create 0640 my-app my-app
#     sharedscripts
#     postrotate
#         systemctl reload my-app.service >/dev/null 2>&1 || true
#     endscript
# }`,
        },
        {
            id: 'systemd-hardened-service',
            title: 'Hardened systemd Service with cgroups v2 Limits',
            level: 'intermediate',
            language: 'ini',
            filename: '/etc/systemd/system/payments-api.service',
            description:
                'Production-grade systemd unit combining ephemeral user isolation, strict read-only filesystem sandboxing, graceful cgroups v2 memory throttling before OOM, and explicit CPU/FD caps.',
            code: `[Unit]
Description=Payments API HTTP Service
Documentation=https://internal.docs.example.com/payments-api
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
ExecStart=/usr/local/bin/payments-api --config /etc/payments-api/config.yaml
Restart=on-failure
RestartSec=3s
TimeoutStopSec=30s

# cgroups v2 resource controls (MemoryHigh throttles before MemoryMax triggers OOM)
CPUQuota=200%
MemoryHigh=768M
MemoryMax=1G
OOMPolicy=kill
TasksMax=256
LimitNOFILE=65536

# Security sandboxing (verify score with: systemd-analyze security payments-api.service)
DynamicUser=yes
StateDirectory=payments-api
RuntimeDirectory=payments-api
ConfigurationDirectory=payments-api
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
PrivateDevices=yes
NoNewPrivileges=yes
CapabilityBoundingSet=
AmbientCapabilities=
RestrictAddressFamilies=AF_INET AF_INET6 AF_UNIX
RestrictNamespaces=yes
LockPersonality=yes
MemoryDenyWriteExecute=yes
SystemCallArchitectures=native
SystemCallFilter=@system-service
SystemCallFilter=~@privileged @resources

# Structured journald tagging
StandardOutput=journal
StandardError=journal
SyslogIdentifier=payments-api

[Install]
WantedBy=multi-user.target`,
            fileTree: {
                title: 'Linux Configuration & Unified cgroups v2 Layout',
                root: '/',
                caption:
                    'How custom systemd units, drop-in overrides, sysctl tuning, and live cgroups v2 controllers map across /etc and /sys/fs/cgroup.',
                nodes: [
                    {
                        name: 'etc',
                        kind: 'folder',
                        children: [
                            {
                                name: 'systemd',
                                kind: 'folder',
                                children: [
                                    {
                                        name: 'system',
                                        kind: 'folder',
                                        children: [
                                            {
                                                name: 'payments-api.service',
                                                kind: 'file',
                                                highlight: true,
                                                comment: 'Custom service unit definition',
                                            },
                                            {
                                                name: 'payments-api.service.d',
                                                kind: 'folder',
                                                children: [
                                                    {
                                                        name: 'override.conf',
                                                        kind: 'file',
                                                        comment: 'Drop-in overrides via systemctl edit',
                                                    },
                                                ],
                                            },
                                        ],
                                    },
                                    {
                                        name: 'journald.conf.d',
                                        kind: 'folder',
                                        children: [
                                            {
                                                name: '99-retention.conf',
                                                kind: 'file',
                                                comment: 'Bounded journald disk & retention limits',
                                            },
                                        ],
                                    },
                                ],
                            },
                            {
                                name: 'sysctl.d',
                                kind: 'folder',
                                children: [
                                    {
                                        name: '99-production-tuning.conf',
                                        kind: 'file',
                                        comment: 'Persistent kernel TCP/VM/FD settings',
                                    },
                                ],
                            },
                            {
                                name: 'fstab',
                                kind: 'file',
                                comment: 'Persistent UUID-based filesystem mounts',
                            },
                        ],
                    },
                    {
                        name: 'sys/fs/cgroup',
                        kind: 'folder',
                        children: [
                            {
                                name: 'system.slice',
                                kind: 'folder',
                                children: [
                                    {
                                        name: 'payments-api.service',
                                        kind: 'folder',
                                        highlight: true,
                                        children: [
                                            {
                                                name: 'cpu.max',
                                                kind: 'file',
                                                comment: '200000 100000 (200% CPUQuota)',
                                            },
                                            {
                                                name: 'cpu.stat',
                                                kind: 'file',
                                                comment: 'nr_throttled & throttled_usec counters',
                                            },
                                            {
                                                name: 'memory.high',
                                                kind: 'file',
                                                comment: '768M reclaim throttle threshold',
                                            },
                                            {
                                                name: 'memory.max',
                                                kind: 'file',
                                                comment: '1G hard cgroup OOM ceiling',
                                            },
                                            {
                                                name: 'memory.pressure',
                                                kind: 'file',
                                                comment: 'Per-service PSI stall telemetry',
                                            },
                                        ],
                                    },
                                ],
                            },
                        ],
                    },
                ],
            },
        },
        {
            id: 'sysctl-production-tuning',
            title: 'Production Kernel Tuning via sysctl.d',
            level: 'advanced',
            language: 'ini',
            filename: '/etc/sysctl.d/99-production-tuning.conf',
            description:
                'Targeted sysctl overrides for high-concurrency API and Kubernetes nodes. Apply without rebooting via `sudo sysctl --system` after benchmarking defaults.',
            code: `# /etc/sysctl.d/99-production-tuning.conf
# Apply with: sudo sysctl --system

# --- Networking: accept queues, ephemeral ports, and BBR congestion control ---
net.core.somaxconn = 4096
net.core.netdev_max_backlog = 16384
net.ipv4.tcp_max_syn_backlog = 8192
net.ipv4.ip_local_port_range = 10240 65535
net.ipv4.tcp_tw_reuse = 1
net.core.default_qdisc = fq
net.ipv4.tcp_congestion_control = bbr

# Keep idle connections alive behind cloud NAT/LBs that drop silent flows
net.ipv4.tcp_keepalive_time = 600
net.ipv4.tcp_keepalive_intvl = 30
net.ipv4.tcp_keepalive_probes = 5

# --- Virtual Memory: avoid bursty dirty-page writeback stalls ---
vm.swappiness = 10
vm.dirty_background_ratio = 5
vm.dirty_ratio = 15
# Required by OpenSearch/Elasticsearch, Kafka, and large mmap-heavy runtimes
vm.max_map_count = 262144

# --- Filesystem: file descriptors and inotify watchers (CI runners, log shippers) ---
fs.file-max = 2097152
fs.inotify.max_user_watches = 524288
fs.inotify.max_user_instances = 1024`,
        },
        {
            id: 'ebpf-bpftrace-latency-audit',
            title: 'Low-Overhead Disk I/O & Syscall Error Tracing with bpftrace',
            level: 'advanced',
            language: 'bash',
            filename: 'io-and-errors.bt',
            description:
                'Kernel-side eBPF tracing script using bpftrace to build a real-time block I/O latency histogram (microseconds) and count failing openat() syscalls without pausing production threads.',
            code: `#!/usr/bin/env bpftrace
# Run for 30s on a Linux 5.x+ host: sudo timeout 30 bpftrace io-and-errors.bt

BEGIN
{
    printf("Tracing block I/O latency (us) and openat() errors... Ctrl-C to print summary.\\n");
}

tracepoint:block:block_rq_issue
{
    @start[args->dev, args->sector] = nsecs;
}

tracepoint:block:block_rq_complete
/@start[args->dev, args->sector]/
{
    $lat_us = (nsecs - @start[args->dev, args->sector]) / 1000;
    @io_latency_us = hist($lat_us);
    delete(@start[args->dev, args->sector]);
}

tracepoint:syscalls:sys_exit_openat
/args->ret < 0/
{
    @openat_errors[comm, -args->ret] = count();
}

END
{
    clear(@start);
}`,
        },
    ],
    labs: [
        {
            title: 'Configure Least-Privilege Users, SGID Directories, ACLs & Resilient Mounts',
            level: 'beginner',
            duration: '30–45 min',
            objective:
                'Practice core Linux access control and storage fundamentals safely using a non-login service account, shared SGID group directory, POSIX ACLs, and a loopback ext4 volume.',
            steps: [
                'Create a group `ops-team` and a system user `svc-reader` (`--system --no-create-home --shell /usr/sbin/nologin`).',
                'Create `/tmp/shared-lab`, assign ownership `root:ops-team`, set mode `2770` (SGID), and verify that newly created files automatically inherit the `ops-team` group.',
                'Use `setfacl -m u:svc-reader:rX` and `setfacl -d -m u:svc-reader:rX` to grant `svc-reader` read-only traversal without opening permissions to `others`, then inspect with `getfacl` and `namei -l /tmp/shared-lab`.',
                'Create a 64 MiB loopback ext4 filesystem (`truncate -s 64M /tmp/data.img && mkfs.ext4 /tmp/data.img`), inspect its UUID with `blkid /tmp/data.img`, mount it on `/mnt/data-lab` with `noatime`, and inspect the active mount with `lsblk -f` and `findmnt /mnt/data-lab`.',
                'Clean up by unmounting `/mnt/data-lab` and removing `/tmp/data.img` and `/tmp/shared-lab`.',
            ],
            verification:
                '`getfacl /tmp/shared-lab` displays both effective and default ACL entries for `svc-reader`, `sudo -u svc-reader ls /tmp/shared-lab` succeeds while write attempts fail with EACCES, and `findmnt -o TARGET,SOURCE,FSTYPE,OPTIONS /mnt/data-lab` shows `ext4` with `noatime`.',
        },
        {
            title: 'Deploy, Sandbox & Audit a Hardened systemd Service and Timer',
            level: 'intermediate',
            duration: '45–60 min',
            objective:
                'Create a persistent HTTP worker and recurring health-check timer managed by systemd, harden the service security exposure score, enforce memory/CPU limits, and verify automatic recovery and structured log filtering.',
            steps: [
                'Create a minimal local service unit `/etc/systemd/system/demo-worker.service` running `python3 -m http.server 8088 --bind 127.0.0.1` with `Restart=on-failure` and `RestartSec=2s`.',
                'Run `sudo systemctl daemon-reload && sudo systemctl enable --now demo-worker.service` and confirm it listens on port 8088 using `ss -tulpn | grep 8088`.',
                'Baseline its security score with `systemd-analyze security demo-worker.service` (typically ~9.5 UNSAFE by default).',
                'Use `sudo systemctl edit demo-worker.service` to add a drop-in override with `DynamicUser=yes`, `ProtectSystem=strict`, `ProtectHome=yes`, `PrivateTmp=yes`, `NoNewPrivileges=yes`, `CapabilityBoundingSet=`, `MemoryMax=128M`, and `CPUQuota=50%`.',
                'Reload and restart the unit, send `SIGKILL` (`sudo kill -9 $(systemctl show -p MainPID --value demo-worker.service)`), observe automatic restart in `journalctl -u demo-worker.service -n 20 --no-pager`, and pair it with a 1-minute `demo-health.timer` unit verified via `systemctl list-timers`.',
            ],
            verification:
                '`systemd-analyze security demo-worker.service` drops below 2.5 (SAFE/OK), `systemctl show demo-worker.service -p MemoryMax -p CPUQuotaPerSecUSec` shows the configured limits, `ss -tulpn` confirms a new PID is serving on 127.0.0.1:8088 after SIGKILL, `/etc/systemd/system/demo-worker.service.d/override.conf` exists, and `systemctl list-timers` displays the next trigger for `demo-health.timer`.',
        },
        {
            title: 'Reproduce & Diagnose cgroups v2 Throttling, OOM Kill & Hidden Disk Exhaustion',
            level: 'intermediate',
            duration: '60–90 min',
            objective:
                'Hands-on practice diagnosing three classic production incidents in an isolated test scope and loopback filesystem without affecting the host OS.',
            steps: [
                'Verify cgroups v2 is active (`stat -fc %T /sys/fs/cgroup` should output `cgroup2fs`).',
                'Launch a CPU-throttled scope: `sudo systemd-run --scope --unit=cpu-throttle-lab -p CPUQuota=25% python3 -c "while True: pass"` in one terminal, and inspect `/sys/fs/cgroup/system.slice/cpu-throttle-lab.scope/cpu.stat` (`nr_throttled`, `throttled_usec`) and `/proc/pressure/cpu` in another before stopping it.',
                'Trigger a contained cgroup OOM kill: `sudo systemd-run --scope --unit=oom-lab -p MemoryMax=64M -p MemorySwapMax=0 python3 -c "a = bytearray(128 * 1024 * 1024)"` and inspect the kernel OOM report via `journalctl -k -n 30 --no-pager`.',
                'Create a 50MB loopback ext4 filesystem formatted with tight inodes (`truncate -s 50M /tmp/lab.img && mkfs.ext4 -N 1024 /tmp/lab.img && sudo mount /tmp/lab.img /mnt/lab`), exhaust all inodes with tiny files, and compare `df -h /mnt/lab` vs `df -i /mnt/lab`.',
                'Clean the tiny files, open a 30MB file in a background process (`tail -f /mnt/lab/big.log &`), unlink `/mnt/lab/big.log` while `tail` still holds the FD, and diagnose the missing space with `lsof +L1 /mnt/lab` before unmounting and removing `/tmp/lab.img`.',
            ],
            verification:
                'You can cite exact `throttled_usec` growth from `cpu.stat`, locate the `Memory cgroup out of memory: Killed process` line in `journalctl -k`, show `df -i` at 100% while `df -h` has free space, and identify the `(deleted)` file descriptor in `lsof +L1` before reclaiming space cleanly.',
        },
        {
            title: 'Profile a Saturated Workload with USE Method, perf Flame Graphs & bpftrace',
            level: 'advanced',
            duration: '60–90 min',
            objective:
                'Diagnose synthetic CPU and disk-write contention end-to-end using zero-overhead USE counters, PSI, perf stack sampling, and live eBPF histograms without restarting the target workload.',
            steps: [
                'Start a bounded workload inside a transient scope using `stress-ng` (or a small Python script hashing bytes and writing fsynced blocks to `/tmp/io-bench.bin`).',
                'Capture baseline USE telemetry in parallel: `vmstat 1 5`, `pidstat -u -d 1 5`, `iostat -xz 1 3`, and `cat /proc/pressure/{cpu,memory,io}`.',
                'Profile CPU hot spots for 20 seconds without interrupting the process: `sudo perf record -F 99 -g -p <PID> -- sleep 20`, then inspect the call graph using `sudo perf report --stdio --no-children | head -n 40`.',
                'Run a live `bpftrace` probe (`sudo bpftrace -e \'tracepoint:block:block_rq_complete { @bytes[comm] = hist(args->nr_sector * 512); }\'`) for 15 seconds to visualize block write size distributions.',
                'Stop the workload, remove `/tmp/io-bench.bin`, and document which single metric best proved CPU saturation vs I/O wait.',
            ],
            verification:
                'You produce a `perf report` stack breakdown pinpointing the exact top user-space and kernel symbols, correlate `iostat` `w_await` spikes with `/proc/pressure/io` `some avg10`, and capture a non-empty `bpftrace` histogram.',
        },
    ],
    troubleshooting: [
        {
            id: 'port-in-use-permission-denied',
            title: 'Service Fails to Start with EADDRINUSE or Permission Denied',
            level: 'beginner',
            symptom:
                'Running `systemctl start my-service` fails immediately with `status=1/FAILURE`; logs show either `bind() failed (98: Address already in use)` or `Permission denied` when opening a port, config file, or socket.',
            rootCause:
                'Either another process (or a leftover worker) is already bound to the same IP:port tuple, a non-root service attempted to bind a privileged port (<1024) without `CAP_NET_BIND_SERVICE`, or a parent directory in the config/data path is missing execute (`+x`) traversal permission for the service user.',
            diagnosticSteps: [
                'Inspect the exact exit error and recent stderr lines: `systemctl status my-service --no-pager` and `journalctl -u my-service -n 30 --no-pager`.',
                'If the error is `Address already in use`, identify the conflicting listener: `sudo ss -tulpn | grep :<port>`.',
                'If the error is `Permission denied` on a file path, inspect every parent directory in the chain: `namei -l /path/to/config.yaml` and `getfacl /path/to/config.yaml`.',
                'If binding port 80/443 as a non-root user, verify effective capabilities and systemd directives: `systemctl show my-service -p User -p AmbientCapabilities -p NoNewPrivileges`.',
            ],
            resolution:
                'Stop or reconfigure the conflicting daemon occupying the port (never blindly `kill -9` an unknown service). For privileged ports under non-root users, add `AmbientCapabilities=CAP_NET_BIND_SERVICE` and `CapabilityBoundingSet=CAP_NET_BIND_SERVICE` in a systemd drop-in override—or terminate TLS on a reverse proxy and bind the app on an unprivileged port (>1024). For path access errors, fix directory execute (`+x`) traversal or apply scoped POSIX ACLs.',
        },
        {
            id: 'disk-full-free-space',
            title: '"No space left on device" When df -h Shows Free Space',
            level: 'intermediate',
            symptom:
                'Applications fail to write logs, temp files, or PID files with ENOSPC ("No space left on device"), yet `df -h` reports plenty of free gigabytes—or `df -h` shows 100% full while `du -sh /*` accounts for far less space.',
            rootCause:
                'Either (1) the filesystem exhausted its fixed inode table due to millions of tiny files (sessions, cache, mail spool, container layers), or (2) a large file was deleted with `rm` while a running process still holds an open file descriptor, keeping its disk blocks allocated until the FD closes.',
            diagnosticSteps: [
                'Check inode utilization across all mounts: `df -i` (look for IUse% at 100%).',
                'If inodes are full, find the directory with the highest file count: `sudo find /var -xdev -printf "%h\\n" | sort | uniq -c | sort -nr | head -n 15`.',
                'If `df -h` shows 100% but `du -shx /` disagrees, list unlinked files still held open by running PIDs: `sudo lsof +L1` (or `sudo lsof | grep deleted`).',
                'Inspect `/proc/<pid>/fd` to confirm which service holds the deleted file handle.',
            ],
            resolution:
                'For inode exhaustion, delete obsolete tiny files in batches (using `find ... -delete` to avoid ARG_MAX limits) and fix the upstream cleanup/TTL job. For deleted-but-open files, gracefully reload or restart the holding daemon (`systemctl reload` / `restart`)—or as an emergency zero-restart stopgap, truncate via `: > /proc/<pid>/fd/<fd_num>`—and configure `logrotate` with `postrotate` reload.',
        },
        {
            id: 'oom-killer-service-crash',
            title: 'Production Service Abruptly Exits with Code 137 (OOM Killer)',
            level: 'intermediate',
            symptom:
                'A microservice or worker restarts unexpectedly with exit status 137 (128 + SIGKILL 9) and no graceful shutdown logs or stack trace.',
            rootCause:
                'Either the process exceeded its systemd/container cgroup v2 `memory.max` hard limit, `systemd-oomd` terminated the cgroup due to sustained PSI memory thrashing, or the host ran out of reclaimable memory and the kernel OOM killer terminated the highest-scoring process based on anonymous memory usage and `oom_score_adj`.',
            diagnosticSteps: [
                'Search kernel logs for OOM events: `dmesg -T | grep -iE "oom|killed process"` and `journalctl -u systemd-oomd --since "1 hour ago" --no-pager`.',
                'Check whether it was a host OOM or a cgroup limit OOM (`Memory cgroup out of memory` in kernel logs) and inspect `cat /sys/fs/cgroup/<slice>/<unit>/memory.events` (`oom_kill` count).',
                'Review `systemctl status <service>` for `Result: oom-kill` and compare current `MemoryCurrent` against `MemoryHigh`/`MemoryMax`.',
                'Profile memory growth (heap dumps, runtime GC flags like Go `GOMEMLIMIT` or JVM `-XX:MaxRAMPercentage`, or native leaks via `pmap -x <pid>`).',
            ],
            resolution:
                'Fix the underlying leak or unbounded in-memory cache first. Configure language runtime memory awareness (`GOMEMLIMIT`, JVM heap caps) to stay below `MemoryMax`, set `MemoryHigh` ~15–20% below `MemoryMax` to apply backpressure/reclaim before an abrupt kill, and protect critical system daemons with negative `OOMScoreAdjust`.',
        },
        {
            id: 'high-load-low-cpu-iowait',
            title: 'High Load Average (>20) Despite Low CPU Utilization (<15%)',
            level: 'advanced',
            symptom:
                'Monitoring alerts on a load average 3–5× higher than the CPU core count and sluggish API latency, but `top` shows >80% idle CPU.',
            rootCause:
                'On Linux, load average counts both runnable threads (`R`) and threads blocked in uninterruptible sleep (`D`), typically waiting on disk I/O, saturated cloud volume burst credits, dirty page writeback flushes, or a hung NFS mount.',
            diagnosticSteps: [
                'Run `vmstat 1 5` and inspect the `b` (blocked processes) and `wa` (CPU % waiting on I/O) columns alongside `r` (runnable).',
                'Check per-device disk saturation and latency with `iostat -xz 1 3` (look for high `await`, `aqu-sz`, or `%util` near 100%).',
                'Check Pressure Stall Information: `cat /proc/pressure/io` to quantify total stalled time.',
                'Identify the exact stuck processes and kernel wait channel: `ps -eo pid,ppid,stat,comm,wchan:28 | awk \'$3 ~ /D/\'` and `pidstat -d 1 3`.',
            ],
            resolution:
                'Identify the top I/O consumer (e.g., unindexed DB query, runaway log dump, backup job, or exhausted cloud volume IOPS/throughput credits). Throttle background jobs with `ionice -c3` or systemd `IOWeight=`/`IOReadBandwidthMax=`, tune `vm.dirty_background_ratio` to smooth writeback spikes, remediate hung NFS mounts (soft/timeo or failover), or upgrade underlying block storage IOPS.',
        },
        {
            id: 'cgroup-cpu-throttling-fd-exhaustion',
            title: 'p99 Latency Spikes from cgroup CPU Throttling & EMFILE FD Exhaustion',
            level: 'advanced',
            symptom:
                'A high-concurrency API or ingress proxy suffers periodic 100–200ms tail-latency spikes and intermittent `accept4(): Too many open files (EMFILE)` errors even though host CPU utilization is below 40% and RAM is healthy.',
            rootCause:
                'Two silent cgroup/limit ceilings are tripping: (1) a tight cgroups v2 `cpu.max` quota causes multi-threaded workers to burn through their 100ms CPU budget in 20ms and stall for the remaining 80ms of every period, and (2) the process still runs with a low soft `RLIMIT_NOFILE` (e.g., 1024) or leaks sockets in `CLOSE-WAIT` until every FD slot is exhausted.',
            diagnosticSteps: [
                'Check the service cgroup CPU throttle counters: `cat /sys/fs/cgroup/system.slice/<unit>/cpu.stat` (watch `nr_throttled` and `throttled_usec` climbing rapidly) alongside `cpu.pressure`.',
                'Inspect the live process FD limit vs open FD count: `grep "open files" /proc/<pid>/limits` and `ls /proc/<pid>/fd | wc -l`.',
                'Summarize TCP socket states to spot leaked connections: `ss -s` and `ss -tan state close-wait | wc -l`.',
                'Compare runtime thread pool size (`nproc` vs `GOMAXPROCS` or JVM active processor count) against the cgroup CPU quota.',
            ],
            resolution:
                'Align application thread/GC worker counts with the cgroup CPU quota and raise or remove overly tight CPU quotas for latency-sensitive services. Raise per-service `LimitNOFILE=65536` (via `systemctl edit`) and host `fs.file-max` if needed, or live-adjust an active process with `sudo prlimit --pid <pid> --nofile=65536:65536`, while fixing any leaked upstream HTTP/DB connections causing `CLOSE-WAIT` buildup.',
        },
    ],
    interviewQuestions: [
        {
            id: 'iq-linux-permissions-links',
            level: 'beginner',
            question:
                'What is the difference between a hard link and a symbolic link, and why does removing a directory’s execute (`x`) bit break file access even when read (`r`) is set?',
            answer:
                'A hard link is an additional directory entry pointing directly to the same inode and data blocks on the same filesystem—deleting the original name leaves the data intact until the inode link count reaches zero. A symbolic link (`ln -s`) is a separate small inode storing a text path, so it can cross filesystems and target directories, but becomes a dangling broken link if the target moves or is deleted. On directories, read (`r`) only permits listing filenames, while execute (`x`) grants traversal permission to resolve inodes and enter the directory—without `x`, you cannot `cd` into the directory or `stat`/open any file inside it even if you know its exact filename.',
            followUp:
                'Why does the sticky bit (`+t`, mode `1777`) exist on `/tmp`, and what does SGID (`2775`) do on a shared directory?',
        },
        {
            id: 'iq-linux-zombie-vs-orphan',
            level: 'beginner',
            question:
                'What is the difference between a zombie process and an orphan process, and why does `kill -9` not remove a zombie?',
            answer:
                'An orphan process is still running after its parent exited; PID 1 (systemd) or a subreaper immediately adopts it and reaps it when it finishes. A zombie (`Z` state) has already terminated—its memory and resources are freed—and only its process table entry (PID and exit status) remains until the parent calls `wait()`/`waitpid()`. Because a zombie is already dead, signals including `SIGKILL` have no effect. To clear zombies, signal or fix/restart the parent process (PPID) so PID 1 adopts and reaps them.',
            followUp:
                'How can a containerized app accidentally accumulate zombies if it runs directly as PID 1 without an init process?',
        },
        {
            id: 'iq-linux-load-average',
            level: 'intermediate',
            question:
                'What does Linux load average actually measure, and how can a 4-core server have a load average of 12 while CPU usage is only 10%?',
            answer:
                'Linux load average is the exponentially damped moving average (1, 5, and 15 minutes) of tasks in the runnable (`R`) state plus tasks in uninterruptible sleep (`D`), which are almost always blocked waiting on disk or network filesystem I/O. A 4-core server with 12 threads stuck waiting on slow disk I/O or a hung NFS server will report a load average of ~12 even though the CPUs are mostly idle.',
            followUp:
                'Which commands would you run in the first 30 seconds to confirm whether high load is CPU-bound or I/O-bound?',
        },
        {
            id: 'iq-linux-cgroups-namespaces',
            level: 'intermediate',
            question:
                'How do namespaces and cgroups v2 work together to implement containers, and how does Linux enforce CPU vs memory limits?',
            answer:
                'Namespaces isolate what a process can *see* (its own PID tree, mount table, network stack, UTS hostname, IPC, and user IDs), whereas cgroups v2 control how much hardware a group of processes can *use* (CPU, memory, I/O, PIDs) in a single unified hierarchy. When a workload hits its CPU limit (`cpu.max`), the kernel scheduler throttles it until the next quota period—causing latency spikes visible in `cpu.stat` (`throttled_usec`) without killing the process. When it hits its hard memory ceiling (`memory.max`) and reclaim fails, the kernel invokes the OOM killer inside that cgroup, terminating processes with SIGKILL (exit 137).',
            followUp:
                'Why do many platform teams avoid setting low Kubernetes CPU limits on latency-sensitive services, or tune `MemoryHigh` alongside `MemoryMax`?',
        },
        {
            id: 'iq-linux-high-latency-debug',
            level: 'advanced',
            question:
                'A production API suddenly shows p99 latency spikes with zero code deployments. How do you systematically diagnose the OS layer without making the incident worse?',
            answer:
                'Follow Brendan Gregg’s USE Method (Utilization, Saturation, Errors) across CPU, memory, disk, and network. Start with zero-overhead counters: `uptime`, `/proc/pressure/{cpu,memory,io}` (PSI), `vmstat 1`, `mpstat -P ALL 1`, `iostat -xz 1`, `ss -s` / `nstat`, and `dmesg -T` for kernel drops/OOMs. Check cgroup `cpu.stat` for CPU throttling and `memory.events` for reclaim stalls. Avoid attaching `strace` blindly to a hot multi-threaded production process because ptrace stops every syscall and can multiply latency; instead use sampling (`perf record -F 99 -g`) or low-overhead eBPF tools (`bpftrace`, `biolatency`, `runqlat`, `tcpdrop`) to pinpoint whether stalls are in user code, kernel locks, scheduling queues, or I/O.',
            followUp:
                'How do you interpret a flame graph generated from `perf` when looking for CPU bottlenecks vs off-CPU I/O wait?',
        },
        {
            id: 'iq-linux-page-cache-writeback-psi',
            level: 'advanced',
            question:
                'How do Linux Page Cache writeback, `vm.dirty_ratio`, and Pressure Stall Information (PSI) interact during heavy write workloads, and when would you reach for `bpftrace` instead of `strace`?',
            answer:
                'Buffered writes first land in RAM as dirty Page Cache pages and are flushed asynchronously by kernel writeback threads once dirty memory exceeds `vm.dirty_background_ratio`. If disk I/O cannot drain dirty pages fast enough and dirty memory hits `vm.dirty_ratio`, the kernel forces writing processes into synchronous blocking writeback—causing sudden application pauses visible as rising `some` and `full` stall percentages in `/proc/pressure/io` and `/proc/pressure/memory`. To diagnose these pauses live on production hosts, `bpftrace` is far safer than `strace`: `strace` pauses every traced thread twice per syscall via `ptrace`, whereas `bpftrace` runs verified eBPF code inside the kernel and aggregates latency histograms in-kernel with minimal overhead.',
            followUp:
                'How does cgroups v2 improve buffered writeback isolation compared to cgroups v1 when a noisy neighbor floods the Page Cache?',
        },
    ],
    resources: [
        {
            title: 'Linux Journey',
            url: 'https://linuxjourney.com/',
            type: 'course',
            description:
                'Structured, hands-on interactive lessons covering Linux fundamentals, filesystems, permissions, processes, packages, and networking.',
        },
        {
            title: 'Julia Evans — Wizard Zines & Linux Debugging Guides',
            url: 'https://wizardzines.com/',
            type: 'article',
            description:
                'Visual, practical reference guides to Linux internals and debugging tools including strace, perf, lsof, ss, memory, and containers.',
        },
        {
            title: 'ArchWiki — systemd Guide',
            url: 'https://wiki.archlinux.org/title/Systemd',
            type: 'docs',
            description:
                'Practical, up-to-date reference covering systemd unit authoring, drop-in overrides, timers, journalctl filtering, and unit sandboxing.',
        },
        {
            title: 'systemd Official Manual Pages',
            url: 'https://www.freedesktop.org/software/systemd/man/latest/',
            type: 'docs',
            description:
                'Canonical reference for systemd.service, systemd.timer, systemd.exec sandboxing directives, systemd.resource-control (cgroups v2), and journalctl.',
        },
        {
            title: 'Red Hat — Monitoring and Managing System Status and Performance',
            url: 'https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/monitoring_and_managing_system_status_and_performance/index',
            type: 'docs',
            description:
                'Authoritative enterprise Linux operations guide covering kernel sysctl tuning, storage/LVM, cgroups v2, systemd, and performance diagnostics.',
        },
        {
            title: 'Linux Kernel Documentation: Control Group v2',
            url: 'https://docs.kernel.org/admin-guide/cgroup-v2.html',
            type: 'docs',
            description:
                'Authoritative kernel guide covering the unified cgroups v2 hierarchy, cpu.max, memory.high/max, io controllers, PSI, and delegation.',
        },
        {
            title: 'Brendan Gregg — Linux Performance & USE Method',
            url: 'https://www.brendangregg.com/linuxperf.html',
            type: 'article',
            description:
                'Master index of Linux observability tool maps, the USE Method checklist, flame graphs, perf examples, and the 60-second triage guide.',
        },
        {
            title: 'eBPF Official Documentation',
            url: 'https://ebpf.io/what-is-ebpf/',
            type: 'docs',
            description:
                'Clear architectural overview of eBPF programs, kernel verifier guarantees, tracing, and cloud-native networking/security tooling.',
        },
        {
            title: 'BPF Performance Tools — Brendan Gregg',
            url: 'https://www.brendangregg.com/bpf-performance-tools-book.html',
            type: 'book',
            description:
                'Comprehensive reference on production Linux observability with BCC and bpftrace across CPUs, memory, filesystems, disks, and networking.',
        },
    ],
};
