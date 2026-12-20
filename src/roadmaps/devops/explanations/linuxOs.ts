import type { TopicExplanation } from '../../../types/explanation';

export const linuxOsExplanation: TopicExplanation = {
    topicId: 'linux-os',
    title: 'Linux & OS Internals',
    subtitle:
        'How the Linux kernel boots hardware into filesystems, processes, virtual memory, and isolated containers — and how to inspect every layer under pressure.',
    readingTimeMinutes: 26,
    mentalModel:
        'Linux is best understood as a strict boundary between untrusted User Space programs and a privileged Kernel that arbitrates every byte of CPU time, RAM, disk, and network I/O. User-space applications never touch hardware directly; instead, they ask the kernel for services through system calls (syscalls) like openat(), read(), fork(), and epoll_wait(). To keep those interfaces uniform, Linux exposes almost every resource — regular files, sockets, pipes, block devices, and live kernel telemetry under /proc and /sys — through the Virtual Filesystem (VFS) as numbered file descriptors. Modern production workloads layer two more kernel primitives on top of ordinary processes: Namespaces, which control what a process can see (its own PID tree, mount table, network stack, and cgroup root), and cgroups v2, which govern how much CPU, memory, and I/O it is allowed to consume.',
    architectureFlow: {
        title: 'Linux User Space to Hardware Execution Path',
        caption:
            'Every application request crosses the syscall boundary into kernel subsystems governed by namespaces and cgroups v2 before reaching physical or virtual hardware.',
        ascii: `+----------------------------------------------------------------------+
| USER SPACE (Ring 3)                                                  |
|   nginx   postgres   systemd   containerd   python   bash / CLI      |
|   [ glibc / musl / Go runtime ] -> invokes syscalls (open, read...)  |
+----------------------------------+-----------------------------------+
                                   |  Syscall Interface (syscall/sysret)
                                   v
+----------------------------------------------------------------------+
| KERNEL SPACE (Ring 0)                                                |
|  +--------------+ +--------------+ +--------------+ +--------------+ |
|  |  Scheduler   | |     VMM      | |     VFS      | | Network Stack| |
|  | (EEVDF/CFS)  | | Page Cache   | | Inodes & FDs | | Sockets/TCP  | |
|  +--------------+ +--------------+ +--------------+ +--------------+ |
|  +----------------------------------------------------------------+  |
|  |  Resource & Isolation Layer: Namespaces + cgroups v2 + PSI     |  |
|  +----------------------------------------------------------------+  |
|  +----------------------------------------------------------------+  |
|  |  Device Drivers (NVMe, ext4/xfs, NIC/eBPF, VirtIO)             |  |
|  +----------------------------------------------------------------+  |
+----------------------------------+-----------------------------------+
                                   |  Interrupts / DMA / MMIO
                                   v
+----------------------------------------------------------------------+
| HARDWARE:  CPU Cores  |  Physical RAM  |  NVMe / Disks  |  NICs      |
+----------------------------------------------------------------------+`,
    },
    sections: [
        {
            id: 'boot-users-permissions-storage',
            title: 'Boot Flow, Users, Permissions & Storage Mounts',
            level: 'beginner',
            summary:
                'How a Linux machine boots from firmware to PID 1, how UIDs, GIDs, POSIX modes, and ACLs govern access, and how block devices attach to the unified directory tree.',
            paragraphs: [
                'When a Linux VM or server powers on, UEFI/BIOS hands control to the bootloader (such as GRUB or systemd-boot), which loads the compressed Linux kernel and a temporary in-memory root filesystem (initramfs). The kernel initializes CPU cores, memory, and storage drivers (such as NVMe, VirtIO, and LVM), switches from initramfs to the real root filesystem, and launches /sbin/init (systemd) as PID 1. From there, systemd mounts entries from /etc/fstab, brings up networking, and starts target services until the host reaches multi-user.target.',
                'Access control inside the running OS starts with numeric User IDs (UID) and Group IDs (GID) mapped in /etc/passwd and /etc/group, with root holding UID 0. Every file and directory carries owner/group/other read (r=4), write (w=2), and execute (x=1) bits plus three special bits: SUID (run as file owner), SGID (on directories, new files inherit the directory group), and the sticky bit (on /tmp, users can only delete their own files). For directories, the execute bit controls traversal — lacking x on any parent directory blocks opening files inside it even if the file itself is world-readable. When traditional owner/group/other bits are too coarse, POSIX ACLs (setfacl/getfacl) grant explicit per-user or per-group access without widening global permissions.',
                'Unlike operating systems that assign separate drive letters, Linux mounts every disk partition, Logical Volume (LVM), network share, and pseudo-filesystem into a single unified tree rooted at /. Block devices discovered under /dev (such as /dev/nvme0n1p1 or /dev/mapper/vg0-data) are formatted with filesystems like ext4 or XFS and mounted persistently via /etc/fstab. Always reference volumes in /etc/fstab by immutable UUID= rather than volatile /dev/sdX names, and include the nofail option on non-root data mounts so a detached cloud disk never halts the boot sequence.',
            ],
            keyTakeaways: [
                'Linux boots in four clear stages: Firmware -> Bootloader -> Kernel + initramfs -> PID 1 (systemd) mounting /etc/fstab and starting services.',
                'Directory execute (+x) controls traversal; verify full path permissions quickly with namei -l <path>.',
                'Use SGID (2775) for shared team directories and POSIX ACLs (setfacl) instead of permissive chmod 777 workarounds.',
                'Mount persistent volumes by UUID= with nofail in /etc/fstab, and validate syntax with sudo findmnt --verify before rebooting.',
            ],
            diagram: {
                title: 'Linux Boot Sequence to Mounted Root Tree',
                caption:
                    'From firmware handoff to systemd PID 1 mounting persistent block devices and pseudo-filesystems into one tree.',
                ascii: `[UEFI / BIOS] -> [GRUB / Bootloader] -> [Linux Kernel + initramfs]
                                                  |
                                                  v  (pivot_root to /)
                                           [systemd PID 1]
                                             /    |    \\
                                            v     v     v
                          /etc/fstab mounts   network   multi-user.target
                          (ext4/XFS/LVM)      sockets   (sshd, app units)`,
            },
            fileTree: {
                title: 'Core Linux Filesystem Hierarchy (FHS)',
                root: '/',
                caption:
                    'Standard persistent directories vs live kernel pseudo-filesystems you inspect daily.',
                nodes: [
                    {
                        name: 'etc',
                        kind: 'folder',
                        highlight: true,
                        comment: 'Host-specific configuration (fstab, sysctl.d, systemd/system)',
                    },
                    {
                        name: 'var',
                        kind: 'folder',
                        children: [
                            { name: 'log', kind: 'folder', comment: 'Persistent logs & /var/log/journal' },
                            { name: 'lib', kind: 'folder', comment: 'Stateful service data (databases, containerd)' },
                        ],
                    },
                    {
                        name: 'usr',
                        kind: 'folder',
                        comment: 'Vendor-managed binaries, libraries, and default systemd units',
                    },
                    {
                        name: 'run',
                        kind: 'folder',
                        comment: 'tmpfs runtime state (PID files, Unix sockets) cleared on reboot',
                    },
                    {
                        name: 'proc',
                        kind: 'folder',
                        highlight: true,
                        comment: 'Kernel pseudo-FS: /proc/<pid>/*, /proc/meminfo, /proc/pressure/*',
                    },
                    {
                        name: 'sys',
                        kind: 'folder',
                        highlight: true,
                        comment: 'Kernel devices & unified cgroups v2 tree at /sys/fs/cgroup',
                    },
                ],
            },
            example: {
                title: 'Inspecting Identity, Path Traversal, Block Devices & Active Mounts',
                language: 'bash',
                code: `# 1. Check current UID, GID, and supplementary groups
id

# 2. Verify permissions along every directory leading to a config file
namei -l /etc/nginx/nginx.conf

# 3. Inspect block device hierarchy, filesystem types, UUIDs, and mountpoints
lsblk -f

# 4. Show real mounted filesystems and verify /etc/fstab safely
findmnt --real
sudo findmnt --verify`,
                walkthrough:
                    'id confirms which user and groups the kernel evaluates against file permissions. namei -l walks every ancestor directory from / downward so missing execute (+x) bits jump out immediately. lsblk -f and findmnt --real show how physical disks and LVM logical volumes map onto mount points, while findmnt --verify catches typos in /etc/fstab before the next reboot.',
            },
        },
        {
            id: 'vfs-inodes-fds',
            title: 'Filesystem, Inodes & Open File Descriptors',
            level: 'beginner',
            summary:
                'Why filenames are not files, how inodes and open file descriptions separate metadata from paths, and why unlinked files can still fill a production disk.',
            paragraphs: [
                'In Linux, a filename is merely a human-readable label stored inside a directory entry (dentry) that points to an inode number. The inode is the true identity of the file on disk: it stores ownership (UID/GID), permission bits, timestamps, file size, link count, and pointers to the underlying data blocks — but notably, it does not store the filename. Because multiple directory entries can point to the exact same inode, hard links share data and permissions seamlessly and only vanish from disk when the last link is removed.',
                'When a running process opens a file, socket, or pipe, the kernel allocates a small non-negative integer called a File Descriptor (FD) in that process\'s private FD table (0 is stdin, 1 is stdout, 2 is stderr, and new opens start at 3). That FD points to a kernel-wide Open File Description tracking the current read/write offset and access flags, which in turn references the inode in memory. You can inspect every live FD of any process by listing /proc/<PID>/fd.',
                'This three-layer indirection explains two classic production incidents. First, if a process hits its per-process RLIMIT_NOFILE cap (ulimit -n / LimitNOFILE), it stops accepting new network connections with EMFILE ("Too many open files"), because sockets consume FDs too. Second, the kernel only reclaims an inode\'s disk blocks when BOTH its hard-link count AND its open FD reference count drop to zero. Removing a 40 GB log file while nginx still holds FD 5 open removes the path from /var/log, yet df -h remains at 100% until the file is truncated or the process reopens its logs.',
            ],
            keyTakeaways: [
                'Directories map names to inode numbers; inodes own permissions, metadata, and data block pointers.',
                'Sockets, pipes, and regular files all consume File Descriptors from the same per-process limit (LimitNOFILE).',
                'Disk blocks are freed only when link count == 0 AND open FD count == 0; check deleted-but-open files with lsof +L1.',
                'Pseudo-filesystems like /proc and /sys use the VFS interface to expose live kernel state without storing anything on disk.',
            ],
            diagram: {
                title: 'File Descriptor to Inode Reference Chain',
                caption:
                    'Even after rm unlinks /var/log/app.log (dropping links to 0), Process A keeps inode #849201 alive through FD 5.',
                ascii: `Process A (PID 412)         Kernel Tables                  Disk
+-----------------+    +---------------------+    +--------------------+
| FD 0 -> stdin   |    | Open File Desc.     |    | Inode #849201      |
| FD 1 -> stdout  |    |  offset: 4829104    |    |  mode: 0644, uid:0 |
| FD 5 --------------> |  flags: O_WRONLY    |--> |  links: 0 (rm'd!)  |
+-----------------+    +---------------------+    |  blocks: [401..990]|
                                                  +--------------------+
Directory Entry:                                    ^
  /var/log/app.log  --X (unlinked by rm)            |
  Space stays allocated until FD 5 closes! ---------+`,
            },
            example: {
                title: 'Inspecting Inodes, Open FDs, and Reclaiming a Deleted Log Safely',
                language: 'bash',
                code: `# 1. Inspect inode number and link count of a file
stat -c '%i links=%h size=%s %n' /var/log/nginx/access.log

# 2. Check both block usage and inode exhaustion on all filesystems
df -h && df -ih

# 3. Find deleted files still held open by running processes
sudo lsof +L1 | grep -i deleted

# 4. Truncate an active log in-place (or via /proc/<pid>/fd/<n> if already rm'd)
sudo truncate -s 0 /var/log/nginx/access.log
# If already deleted and PID 412 holds FD 5 open:
# sudo truncate -s 0 /proc/412/fd/5`,
                walkthrough:
                    'Start with df -h and df -ih because a disk can refuse writes either when blocks are full or when 100% of inodes are consumed by millions of tiny files. When df -h shows a full mount that du -sh cannot explain, lsof +L1 reveals unlinked files whose link count is 0 but are still referenced by a live FD. Truncating via /proc/<pid>/fd/<n> zeroes the inode immediately without restarting the daemon.',
            },
        },
        {
            id: 'processes-signals-systemd',
            title: 'Processes, Signals, Exit Codes & systemd Lifecycle',
            level: 'intermediate',
            summary:
                'How Linux creates, schedules, signals, and reaps processes — and how systemd manages modern services, timers, drop-in overrides, and graceful shutdowns.',
            paragraphs: [
                'Every process on Linux begins when a parent calls clone() (historically fork()) to duplicate its task structure using copy-on-write memory pages, followed by execve() to replace the address space with a new executable binary. At any instant, the scheduler tracks each thread in a concrete state: R (runnable or executing on CPU), S (interruptible sleep waiting for an event or socket), D (uninterruptible sleep waiting on disk or NFS I/O that cannot even be killed by SIGKILL until I/O finishes), T (stopped), or Z (zombie). A zombie is not a live process consuming RAM; it is a tiny process-table entry waiting for its parent to call waitpid() and collect its exit code.',
                'Signals are asynchronous software interrupts delivered by the kernel or other processes. Well-behaved daemons trap SIGHUP (1) to reload configuration without dropping connections and SIGTERM (15) to stop accepting new requests, finish in-flight work, flush buffers, and exit cleanly with code 0. SIGKILL (9) cannot be caught, blocked, or ignored: the kernel destroys the process immediately, leaving lock files or half-written state behind. By POSIX convention, a process terminated by signal N reports exit code 128 + N — which is why exit code 137 (128 + 9) means SIGKILL (often an OOM kill) and 143 (128 + 15) means SIGTERM.',
                'On modern Linux distributions, systemd runs as PID 1 and supervises all services, sockets, timers, and mount units inside dedicated cgroup slices. When you run systemctl stop or restart, systemd sends SIGTERM to the service cgroup, waits up to TimeoutStopSec (default 90s), and escalates to SIGKILL only if the service refuses to exit. Pairing Restart=on-failure, drop-in overrides (systemctl edit), sandboxing directives audited with systemd-analyze security, and persistent .timer units turns fragile scripts into self-healing, observable daemons.',
            ],
            keyTakeaways: [
                'D-state (uninterruptible sleep) tasks contribute to Linux load average and ignore SIGKILL until the underlying I/O returns.',
                'Exit codes 128 + N indicate signal termination: 137 = SIGKILL (often OOM), 143 = SIGTERM, 139 = SIGSEGV.',
                'Zombies (Z) consume a PID slot, not RAM; fix them by fixing or restarting the parent that fails to call waitpid().',
                'Always customize systemd units via drop-in overrides (systemctl edit <unit>) so package upgrades never overwrite your changes.',
            ],
            diagram: {
                title: 'systemd Service Signal & Reaping Lifecycle',
                caption:
                    'systemd owns PID 1 supervision, orchestrating reloads, graceful SIGTERM shutdowns, SIGKILL escalation, and zombie reaping.',
                ascii: `systemd (PID 1)
  |-- fork()+execve() --> Main Service Process (PID 2048)
  |                         |
  |   systemctl reload ---> +-- SIGHUP (1): reload config in-place
  |   systemctl stop -----> +-- SIGTERM (15): graceful drain & exit
  |                         |     (if alive after TimeoutStopSec)
  |                         +-- SIGKILL (9): immediate kernel kill
  |                                          (exit code 128+9 = 137)
  +-- waitpid() reaps status -> prevents Zombie (Z) processes`,
            },
            example: {
                title: 'Hardened systemd Service Unit with Graceful Shutdown & Resource Limits',
                language: 'ini',
                code: `# /etc/systemd/system/payments-api.service
[Unit]
Description=Payments HTTP API
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=payments
ExecStart=/usr/local/bin/payments-api --port 8080
ExecReload=/bin/kill -HUP $MAINPID
Restart=on-failure
RestartSec=3s
TimeoutStopSec=30s
LimitNOFILE=65536
MemoryHigh=1G
MemoryMax=1536M
NoNewPrivileges=true

[Install]
WantedBy=multi-user.target`,
                walkthrough:
                    'Type=simple tracks the ExecStart PID directly. ExecReload sends SIGHUP for zero-downtime config reloads. TimeoutStopSec caps graceful draining at 30 seconds before systemd escalates to SIGKILL. LimitNOFILE raises the open-file cap for high-concurrency sockets, while MemoryHigh and MemoryMax wire directly into cgroups v2 so a leak throttles and fails safely instead of freezing the entire node.',
            },
        },
        {
            id: 'virtual-memory-page-cache-oom',
            title: 'Virtual Memory, Page Cache, Swap & the OOM Killer',
            level: 'intermediate',
            summary:
                'How Linux maps virtual pages to physical RAM, why full RAM is usually healthy thanks to the Page Cache, and how reclaim, swap, systemd-oomd, and the kernel OOM killer intervene.',
            paragraphs: [
                'Every Linux process operates inside its own private Virtual Address Space, divided into 4 KiB pages (or 2 MiB Transparent Huge Pages) translated to physical RAM by the CPU\'s Memory Management Unit (MMU) and page tables. Crucially, Linux practices demand paging and overcommit: calling malloc() reserves Virtual Memory Size (VSZ), but the kernel does not assign physical frames — counted in Resident Set Size (RSS) — until the process actually touches those pages and triggers a minor page fault. Because shared libraries like libc are mapped into many processes at once, Proportional Set Size (PSS) divides shared pages across sharers and gives the truest measure of a process\'s real memory footprint.',
                'Unused physical RAM is wasted RAM, so Linux aggressively fills idle memory with the Page Cache (recently read/written disk blocks) and kernel Slab caches (cached dentries and inodes). Clean page cache pages can be discarded in microseconds when an application needs memory, which is why the "available" column of free -h — not "free" — tells you how much memory can actually be allocated without swapping. Dirty pages (modified file buffers not yet written to disk) are flushed asynchronously by kernel writeback threads according to vm.dirty_background_ratio and vm.dirty_ratio.',
                'When available memory shrinks, the kernel\'s kswapd daemon reclaims clean page cache first, writes back dirty pages, and pushes cold anonymous memory (heap/stack) to swap if configured (tuned by vm.swappiness). If allocation still stalls and reclamation cannot keep up, two defenses exist on modern Linux: userspace systemd-oomd proactively terminates the worst-offending cgroup when PSI memory stalls cross configured thresholds (preventing a frozen SSH console), and as a last resort the kernel OOM Killer scores processes by oom_score (weighted by RSS and /proc/<pid>/oom_score_adj) and sends SIGKILL to reclaim memory immediately.',
            ],
            keyTakeaways: [
                'Judge memory headroom by "available" in free -h (MemAvailable in /proc/meminfo), never by "free" alone.',
                'VSZ is virtual reservation, RSS includes shared libraries counted multiple times, and PSS reflects true proportional RAM cost.',
                'Anonymous pages (heap/stack) require swap to be evicted; file-backed Page Cache pages can be reclaimed straight back to disk.',
                'Modern distributions pair cgroups v2 with systemd-oomd to kill thrashing workloads proactively before the host locks up.',
            ],
            diagram: {
                title: 'Virtual Memory, Page Cache & Reclaim Escalation',
                caption:
                    'Linux prioritizes reclaiming clean Page Cache before flushing dirty pages, swapping anonymous memory, or invoking OOM termination.',
                ascii: `Process Virtual Address Space     Physical RAM (16 GiB)
+---------------------------+     +------------------------------------+
| Heap / Stack (Anonymous)  |---->| Anonymous Pages (app data)   6 GiB |
| mmap'd libs / files       |---->| Page Cache (clean + dirty)   8 GiB |
+---------------------------+     | Kernel Slab (dentry/inode)   1 GiB |
       |                          | Truly Free                   1 GiB |
       v                          +------------------------------------+
  Memory Pressure Escalation:
  1. Reclaim clean Page Cache (fast, zero disk write)
  2. Flush dirty pages to disk -> reclaim -> swap out cold anon pages
  3. PSI spikes -> systemd-oomd acts OR Kernel OOM Killer (oom_score)`,
            },
            example: {
                title: 'Diagnosing Memory Pressure, Swap Activity, and Past OOM Kills',
                language: 'bash',
                code: `# 1. Inspect available memory vs page cache vs swap
free -h

# 2. Check detailed kernel breakdown (AnonPages, Dirty, Slab, MemAvailable)
grep -E 'MemTotal|MemAvailable|Cached|Dirty|AnonPages|SwapCached' /proc/meminfo

# 3. Check kernel ring buffer and journal for OOM killer or systemd-oomd events
dmesg -T | grep -iE 'killed process|out of memory|oom'
journalctl -u systemd-oomd --since "1 hour ago" --no-pager

# 4. Protect a critical daemon from OOM selection (-1000 disables OOM kill)
cat /proc/$(pgrep -o sshd)/oom_score_adj`,
                walkthrough:
                    'Compare MemAvailable against MemTotal first. If Dirty is hundreds of megabytes and growing, disk writeback is falling behind. Searching both dmesg -T (kernel OOM killer) and systemd-oomd logs ensures you catch whichever mechanism terminated a container or service with exit code 137.',
            },
        },
        {
            id: 'namespaces-cgroups-psi-tracing',
            title: 'Namespaces, cgroups v2, PSI & Kernel/eBPF Tracing',
            level: 'advanced',
            summary:
                'How Linux builds containers out of namespaces and the unified cgroups v2 hierarchy, how PSI quantifies real resource starvation, and when to reach for strace versus perf and eBPF/bpftrace.',
            paragraphs: [
                'A Linux container is not a lightweight virtual machine — it is an ordinary host process wrapped in Kernel Namespaces and bounded by a cgroup. Eight namespace types isolate visibility: mount (mnt) gives a private root filesystem, pid isolates process IDs so the container sees its own PID 1, net gives dedicated network interfaces and routing tables, uts isolates hostname, ipc isolates shared memory, user maps container UID 0 to an unprivileged host UID, time isolates monotonic clocks, and cgroup (cgroupns) re-roots /proc/<pid>/cgroup so the process sees its own cgroup as /.',
                'While namespaces control visibility, cgroups v2 controls resource accounting and limits inside a single unified hierarchy at /sys/fs/cgroup (replacing v1\'s fragmented per-controller trees). Every systemd service and Kubernetes pod maps to a cgroup directory containing plain control files: cpu.max enforces CFS/EEVDF bandwidth quotas (e.g., 100000 100000 for 1 vCPU), pids.max stops fork bombs, memory.low protects a working set from reclaim, memory.high throttles allocating tasks early while writing back dirty pages under coordinated io controller accounting, and memory.max sets the hard OOM ceiling.',
                'Because utilization percentages lie (95% RAM can be healthy Page Cache; 70% CPU can still hide queueing latency), modern kernels expose Pressure Stall Information (PSI) in /proc/pressure/{cpu,memory,io} and inside every cgroup v2 directory. PSI reports the exact percentage of wall-clock time that at least one runnable task ("some") or every non-idle task ("full") stalled waiting for a resource over 10s, 60s, and 300s windows. When stalls or latency anomalies strike, pair PSI with low-overhead kernel observability: reserve strace for short, narrowly filtered debugging of startup failures, and rely on perf sampling and verified in-kernel eBPF/bpftrace programs to measure syscall latency, scheduler run-queue delays, and block I/O histograms safely on live production systems.',
            ],
            keyTakeaways: [
                'Containers = Namespaces (visibility) + cgroups v2 (resource limits) + seccomp/capabilities (syscall & privilege restriction).',
                'cgroups v2 uses one unified tree under /sys/fs/cgroup and coordinates Page Cache writeback with the I/O controller.',
                'PSI (some/full avg10/avg60/avg300) measures actual task starvation latency rather than misleading raw utilization.',
                'Use strace for short, scoped syscall debugging; use perf and eBPF/bpftrace for low-overhead production profiling and latency histograms.',
            ],
            diagram: {
                title: 'Unified cgroups v2 Hierarchy & PSI Telemetry',
                caption:
                    'systemd and container runtimes share one /sys/fs/cgroup tree where CPU, memory tiers, and PSI pressure live side by side.',
                ascii: `/sys/fs/cgroup (Unified cgroups v2 Tree)
  +-- system.slice/
  |     +-- nginx.service/  (memory.low=512M, cpu.weight=200)
  +-- kubepods.slice/
        +-- pod-abc/
              |-- cgroup.procs        (PIDs inside this cgroup)
              |-- cpu.max             (100000 100000 = 1 vCPU cap)
              |-- memory.high / .max  (throttle threshold / hard OOM)
              +-- memory.pressure     (PSI: some/full avg10 avg60)`,
            },
            example: {
                title: 'Inspecting Namespaces, cgroups v2 Limits, PSI & Live bpftrace Histograms',
                language: 'bash',
                code: `# 1. List namespaces of a running process (or container PID on the host)
sudo lsns -p 1420

# 2. Check a process's cgroup v2 path and live CPU/memory throttle counters
CG=$(awk -F: '{print $3}' /proc/1420/cgroup)
cat /sys/fs/cgroup$CG/memory.current /sys/fs/cgroup$CG/memory.max
grep -E 'nr_throttled|throttled_usec' /sys/fs/cgroup$CG/cpu.stat

# 3. Read host-wide Pressure Stall Information (CPU, Memory, I/O)
head -n 3 /proc/pressure/cpu /proc/pressure/memory /proc/pressure/io

# 4. Aggregate VFS read() latency in microseconds per process safely with bpftrace
sudo timeout 10 bpftrace -e 'kprobe:vfs_read { @s[tid] = nsecs; } kretprobe:vfs_read /@s[tid]/ { @us[comm] = hist((nsecs - @s[tid]) / 1000); delete(@s[tid]); }'`,
                walkthrough:
                    'lsns shows which namespaces a process shares with PID 1 versus which are isolated. Checking cpu.stat inside /sys/fs/cgroup reveals silent CPU throttling (high nr_throttled) even when host CPU looks idle. /proc/pressure/* exposes PSI starvation directly, and bpftrace computes per-process kernel latency histograms in-kernel without pausing application threads.',
            },
        },
    ],
    commandCheatsheet: [
        {
            id: 'cmd-ps',
            command: 'ps -eo pid,ppid,stat,pcpu,pmem,rss,comm --sort=-pcpu | head -n 15',
            category: 'Processes & CPU',
            level: 'beginner',
            description:
                'Takes an instant, scriptable snapshot of running processes with custom columns sorted by CPU or memory usage.',
            flags: [
                { flag: '-e', meaning: 'Select every process on the system.' },
                { flag: '-o <cols>', meaning: 'Custom output columns (pid, ppid, stat, pcpu, rss, args).' },
                { flag: '--sort=-pcpu', meaning: 'Sort descending by CPU usage (use -rss for memory).' },
                { flag: '-f / --forest', meaning: 'Show full command line or ASCII parent-child process tree.' },
            ],
            exampleOutput: `  PID  PPID STAT %CPU %MEM    RSS COMMAND
 4521     1 Rl   87.4 12.1 991240 java
 1420     1 Ss    4.2  8.6 704512 postgres
 8812  1420 D     0.8  1.4 114688 postgres
  412     1 Ss    0.3  0.2  18432 nginx`,
            whenToUse:
                'First-response triage when CPU or load spikes: quickly spot runaway PIDs, parent-child relationships, D-state (I/O blocked) tasks, and Z-state zombies.',
        },
        {
            id: 'cmd-free',
            command: 'free -h',
            category: 'Memory & Disk',
            level: 'beginner',
            description:
                'Summarizes physical RAM and swap usage, clearly separating Page Cache/buffers from true available headroom.',
            flags: [
                { flag: '-h', meaning: 'Human-readable IEC units (Mi, Gi).' },
                { flag: '-w', meaning: 'Wide mode splitting buffers and cache into separate columns.' },
                { flag: '-s <sec>', meaning: 'Continuously refresh memory stats every N seconds.' },
                { flag: '-t', meaning: 'Include a combined RAM + Swap total row.' },
            ],
            exampleOutput: `               total        used        free      shared  buff/cache   available
Mem:            15Gi       5.4Gi       1.1Gi        84Mi       9.1Gi       9.8Gi
Swap:          2.0Gi        12Mi       2.0Gi`,
            whenToUse:
                'Use immediately when alerts claim "RAM is 90% full" — check the available column (9.8Gi above) to verify whether RAM is genuinely exhausted or safely serving Page Cache.',
        },
        {
            id: 'cmd-lsblk',
            command: 'lsblk -f && findmnt --real && df -ih',
            category: 'Memory & Disk',
            level: 'beginner',
            description:
                'Maps physical disks, partitions, LVM volumes, filesystem types, UUIDs, active mountpoints, and inode usage in one quick storage inventory.',
            flags: [
                { flag: 'lsblk -f', meaning: 'Show filesystem type, label, UUID, and mountpoint for every block device.' },
                { flag: 'findmnt --real', meaning: 'Display mounted real filesystems (filtering out virtual pseudo-filesystems).' },
                { flag: 'findmnt --verify', meaning: 'Validate /etc/fstab entries before rebooting.' },
                { flag: 'df -ih', meaning: 'Report inode consumption in human-readable counts to catch inode exhaustion.' },
            ],
            exampleOutput: `NAME        FSTYPE FSVER UUID                                 FSUSE% MOUNTPOINTS
nvme0n1
|-nvme0n1p1 ext4   1.0   4e9f2c10-7b1a-4c32-a91e-112233445566    42% /
nvme1n1     xfs          9c3d8a71-1f4b-4e89-8011-aabbccddeeff    18% /var/lib/postgresql`,
            whenToUse:
                'Use before attaching, formatting, or resizing cloud volumes, when writing UUID-based /etc/fstab entries, or when diagnosing "No space left on device" via df -ih.',
        },
        {
            id: 'cmd-systemctl',
            command: 'systemctl status nginx.service && systemd-analyze security nginx.service',
            category: 'systemd & Logs',
            level: 'beginner',
            description:
                'Inspects live service state, cgroup tree, recent logs, and audits unit sandboxing exposure scores.',
            flags: [
                { flag: 'status <unit>', meaning: 'Show active state, MainPID, cgroup memory/CPU summary, and latest journal lines.' },
                { flag: 'edit <unit>', meaning: 'Create or modify a persistent drop-in override without editing vendor unit files.' },
                { flag: 'list-timers --all', meaning: 'Show scheduled systemd timers, last trigger time, and next run time.' },
                { flag: 'systemd-analyze security', meaning: 'Score unit hardening from 0.0 (SAFE) to 10.0 (UNSAFE) and list missing sandboxing flags.' },
            ],
            exampleOutput: `* nginx.service - A high performance web server
     Loaded: loaded (/lib/systemd/system/nginx.service; enabled)
     Active: active (running) since Mon 2026-06-01 09:12:04 UTC; 4 days ago
   Main PID: 412 (nginx)
     Memory: 24.8M (max: 512.0M)
-> Overall exposure level for nginx.service: 2.1 OK`,
            whenToUse:
                'Use to verify service health, safely customize unit overrides with systemctl edit, inspect scheduled timers, and measure sandboxing posture.',
        },
        {
            id: 'cmd-journalctl',
            command: 'journalctl -u nginx.service --since "15 minutes ago" -p warning..emerg --no-pager',
            category: 'systemd & Logs',
            level: 'beginner',
            description:
                'Queries structured binary logs collected by systemd-journald across kernel, boot, and service units.',
            flags: [
                { flag: '-u <unit>', meaning: 'Filter log entries for a specific systemd service or timer unit.' },
                { flag: '--since / --until', meaning: 'Filter by relative ("15 min ago") or absolute timestamps.' },
                { flag: '-p <level>', meaning: 'Filter by syslog priority (e.g., err, warning..emerg).' },
                { flag: '-b -1', meaning: 'Inspect logs from the previous boot (essential after an unexpected kernel panic or reboot).' },
                { flag: '-f / -e', meaning: 'Follow live log lines (-f) or jump straight to the latest entries (-e).' },
            ],
            exampleOutput: `Jun 06 10:32:15 ip-10-0-1-50 nginx[8910]: nginx: [emerg] bind() to 0.0.0.0:80 failed (98: Address already in use)
Jun 06 10:32:15 ip-10-0-1-50 systemd[1]: nginx.service: Control process exited, code=exited, status=1/FAILURE
Jun 06 10:32:15 ip-10-0-1-50 systemd[1]: Failed to start A high performance web server.`,
            whenToUse:
                'Use whenever a systemd service fails to start, restarts unexpectedly, or needs post-mortem analysis across a recent crash or reboot.',
        },
        {
            id: 'cmd-ss',
            command: 'ss -tulpn',
            category: 'Tracing & Sockets',
            level: 'intermediate',
            description:
                'Modern netlink-based replacement for netstat that inspects listening ports, TCP states, socket queues, and owning processes.',
            flags: [
                { flag: '-t / -u', meaning: 'Show TCP (-t) and UDP (-u) sockets.' },
                { flag: '-l', meaning: 'Show only listening sockets (omit to inspect active connections).' },
                { flag: '-n', meaning: 'Numeric addresses and ports (skip slow DNS lookups).' },
                { flag: '-p', meaning: 'Show owning process name, PID, and FD (requires root for other users\' sockets).' },
                { flag: '-s / -i', meaning: 'Print summary socket counts (-s) or internal TCP congestion/RTT metrics (-i).' },
            ],
            exampleOutput: `Netid State  Recv-Q Send-Q Local Address:Port  Peer Address:Port Process
tcp   LISTEN 0      128          0.0.0.0:80          0.0.0.0:*    users:(("nginx",pid=412,fd=6))
tcp   LISTEN 0      512        127.0.0.1:6379        0.0.0.0:*    users:(("redis-server",pid=310,fd=4))
tcp   LISTEN 0      128             [::]:22             [::]:*    users:(("sshd",pid=901,fd=4))`,
            whenToUse:
                'Use to confirm which process owns a port, spot listen-backlog drops (Recv-Q approaching Send-Q), or count connection states like TIME-WAIT and CLOSE-WAIT (ss -tan state close-wait).',
        },
        {
            id: 'cmd-lsof',
            command: 'sudo lsof +L1',
            category: 'Memory & Disk',
            level: 'intermediate',
            description:
                'Lists open files, directories, pipes, and network sockets held by running processes.',
            flags: [
                { flag: '+L1', meaning: 'Show open files whose hard-link count is less than 1 (unlinked/deleted files still holding disk space).' },
                { flag: '-i :<port>', meaning: 'List processes bound to or connected on a specific TCP/UDP port.' },
                { flag: '-p <PID>', meaning: 'Inspect every file descriptor currently opened by a single PID.' },
                { flag: '-nP', meaning: 'Disable DNS and port-name resolution for fast, deterministic output.' },
            ],
            exampleOutput: `COMMAND   PID     USER   FD   TYPE DEVICE     SIZE/OFF NLINK   NODE NAME
nginx     412 www-data    5w   REG  259,1  41829104210     0 849201 /var/log/nginx/access.log (deleted)
java     4521      app   19u   REG  259,1    524288000     0 912044 /tmp/hsperfdata_app/4521 (deleted)`,
            whenToUse:
                'Use when df -h shows a full disk that du cannot find, when a mountpoint refuses umount with "target is busy", or when diagnosing FD leaks (EMFILE).',
        },
        {
            id: 'cmd-vmstat',
            command: 'vmstat 1 5',
            category: 'Processes & CPU',
            level: 'intermediate',
            description:
                'Streams 1-second snapshots of runnable/blocked threads, memory, swap I/O, block I/O, interrupts, context switches, and CPU time breakdown.',
            flags: [
                { flag: '1 5', meaning: 'Sample every 1 second for 5 iterations (always ignore line 1, which is the boot average).' },
                { flag: '-S M', meaning: 'Display memory columns in MiB instead of KiB.' },
                { flag: '-t', meaning: 'Append wall-clock timestamps to each sample line.' },
                { flag: '-w', meaning: 'Wide output mode to prevent column misalignment on high-RAM hosts.' },
            ],
            exampleOutput: `procs -----------memory---------- ---swap-- -----io---- -system-- ------cpu-----
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st
 2  0      0 412520  72140 4201100    0    0     2    45   12   22  5  2 93  0  0
 6  3 128400  98112  41020 1840200  640 1280  3120  4890 9420 18410 42 18  6 34  0
 5  4 134100  94200  40980 1831040  712 1420  3400  5120 9810 19200 39 20  4 37  0`,
            whenToUse:
                'Use during performance incidents to distinguish CPU saturation (r > vCPUs, high us/sy), I/O stalls (high b and wa), noisy-neighbor VM steal (high st), and active swap thrashing (non-zero si/so).',
        },
        {
            id: 'cmd-iostat',
            command: 'iostat -xz 1 3',
            category: 'Memory & Disk',
            level: 'intermediate',
            description:
                'Reports per-device disk throughput, IOPS, request queue depth, read/write latency, and device saturation.',
            flags: [
                { flag: '-x', meaning: 'Extended per-device statistics including await latency, queue size, and %util.' },
                { flag: '-z', meaning: 'Omit idle block devices with zero activity during the interval.' },
                { flag: '-m', meaning: 'Display throughput in MB/s instead of kB/s.' },
                { flag: '1 3', meaning: 'Sample every 1 second for 3 reports (skip the first boot-average report).' },
            ],
            exampleOutput: `Device      r/s    w/s    rkB/s    wkB/s  r_await  w_await  aqu-sz  %util
nvme0n1   18.00 412.00   720.00 28400.00     0.62    14.85    6.40  94.20
nvme1n1    2.00  45.00    80.00  2400.00     0.45     1.18    0.05  14.20`,
            whenToUse:
                'Use whenever vmstat shows high wa/b or database queries slow down: watch r_await/w_await (ms per I/O) and aqu-sz (queue depth) rather than %util alone on parallel NVMe drives.',
        },
        {
            id: 'cmd-strace',
            command: 'strace -e trace=file,network -yy -s 128 -p 1234',
            category: 'Tracing & Sockets',
            level: 'advanced',
            description:
                'Intercepts and prints system calls and signals made by a process to reveal exact file paths, network destinations, and errno failures.',
            flags: [
                { flag: '-p <PID>', meaning: 'Attach to an already running process (omit to trace a newly launched command).' },
                { flag: '-e trace=<set>', meaning: 'Filter by syscall class (file, network, process) or specific calls (openat,connect).' },
                { flag: '-c', meaning: 'Aggregate syscall count, total time, and error count into a summary table.' },
                { flag: '-yy', meaning: 'Decode file descriptors into actual paths and socket IP:port pairs.' },
                { flag: '-f', meaning: 'Follow forked child processes and threads (use cautiously in production).' },
            ],
            exampleOutput: `strace: Process 1234 attached
openat(AT_FDCWD, "/app/config.yaml", O_RDONLY) = -1 ENOENT (No such file or directory)
connect(4<TCP:[10.0.1.50:51244->10.0.2.15:5432]>, ...) = -1 ETIMEDOUT (Connection timed out)
write(2</dev/pts/0>, "Error: startup failed\\n", 22) = 22
exit_group(1)                           = ?`,
            whenToUse:
                'Use on failing startup commands, hung single-threaded tools, or staging replicas when logs are silent and you need ground-truth evidence of which file, permission, or socket call failed.',
        },
        {
            id: 'cmd-perf',
            command: 'sudo perf top -p 4521 --sort comm,dso,symbol',
            category: 'Tracing & Sockets',
            level: 'advanced',
            description:
                'Low-overhead Linux kernel profiler that samples CPU hardware performance counters and kernel tracepoints to pinpoint hot functions.',
            flags: [
                { flag: 'top', meaning: 'Live real-time CPU hotspot view (analogous to top, but at function/symbol granularity).' },
                { flag: 'record -F 99 -g -- sleep 30', meaning: 'Sample stack traces at 99 Hz for 30 seconds into perf.data for flame graphs.' },
                { flag: 'stat <cmd>', meaning: 'Measure hardware counters: CPU cycles, instructions per cycle (IPC), cache misses, context switches.' },
                { flag: '-p <PID>', meaning: 'Restrict profiling to a specific process ID.' },
            ],
            exampleOutput: `Samples: 12K of event 'cpu-clock', 4000 Hz, Event count (approx): 982312100
Overhead  Command  Shared Object   Symbol
  45.12%  myapp    libcrypto.so.3  [.] AES_encrypt
  18.30%  myapp    myapp           [.] json_parse_node
   8.45%  myapp    libc.so.6       [.] __memcpy_avx_unaligned
   6.10%  myapp    [kernel]        [k] tcp_sendmsg_locked`,
            whenToUse:
                'Use on hot production services when CPU usage is high and you need to know whether time is spent in user code, TLS crypto, garbage collection, or kernel syscalls without pausing the process.',
        },
        {
            id: 'cmd-bpftrace',
            command: 'sudo bpftrace -e \'tracepoint:syscalls:sys_enter_openat { @[comm] = count(); }\'',
            category: 'Tracing & Sockets',
            level: 'advanced',
            description:
                'High-level eBPF tracing language that compiles safe in-kernel probes for tracepoints, kprobes, and uprobes with in-kernel histograms and counters.',
            flags: [
                { flag: '-e \'<program>\'', meaning: 'Execute an inline bpftrace one-liner until Ctrl-C (or combine with timeout).' },
                { flag: '-l \'tracepoint:block:*\'', meaning: 'List available kernel tracepoints or probes matching a wildcard pattern.' },
                { flag: 'hist(<val>)', meaning: 'Aggregate latency or byte sizes into power-of-two histograms directly inside the kernel.' },
                { flag: '-p <PID>', meaning: 'Scope user-space uprobe/profile tracing to a specific process.' },
            ],
            exampleOutput: `Attaching 1 probe...
^C
@[systemd-journal]: 14
@[node_exporter]: 186
@[payments-api]: 1420`,
            whenToUse:
                'Use on live production hosts when you need custom latency histograms, syscall error counts, TCP drop reasons, or block I/O attribution without the severe ptrace slowdown of strace.',
        },
    ],
    comparisons: [
        {
            title: 'Hard Link vs Symbolic Link',
            columns: ['Dimension', 'Hard Link (ln)', 'Symbolic Link (ln -s)'],
            rows: [
                [
                    'What it points to',
                    'Directly references the same inode number and data blocks.',
                    'Special small inode storing a text pathname to the target.',
                ],
                [
                    'Crosses filesystems',
                    'No — both names must reside on the same mounted filesystem.',
                    'Yes — can span different disks, partitions, and NFS mounts.',
                ],
                [
                    'Target directories',
                    'Disallowed for regular users to prevent directory cycles.',
                    'Allowed — widely used for atomic release switches (/app/current).',
                ],
                [
                    'If original path is deleted',
                    'Data survives intact; inode link count merely decrements by 1.',
                    'Link breaks (dangling symlink) returning ENOENT on access.',
                ],
                [
                    'Disk & inode cost',
                    'Zero extra inode; only adds a directory entry.',
                    'Consumes its own inode and stores the target path string.',
                ],
            ],
        },
        {
            title: 'cgroups v1 vs cgroups v2',
            columns: ['Dimension', 'cgroups v1 (Legacy)', 'cgroups v2 (Unified)'],
            rows: [
                [
                    'Hierarchy design',
                    'Separate, independent directory trees per controller (cpu, memory, blkio).',
                    'Single unified hierarchy rooted at /sys/fs/cgroup.',
                ],
                [
                    'Process membership',
                    'A process could belong to mismatched paths across different controllers.',
                    'Every process lives in one cgroup; controllers attach via cgroup.subtree_control.',
                ],
                [
                    'Page Cache writeback',
                    'Buffered disk writes often escaped blkio limits and starved neighbors.',
                    'Memory and I/O controllers coordinate writeback per originating cgroup.',
                ],
                [
                    'Memory controls',
                    'Mostly hard limit (memory.limit_in_bytes) leading to abrupt OOM kills.',
                    'Graduated memory.min, memory.low, memory.high throttling, and memory.max.',
                ],
                [
                    'PSI & rootless support',
                    'No per-cgroup PSI; unsafe delegation to unprivileged containers.',
                    'Native per-cgroup PSI (cpu/memory/io.pressure) and safe rootless delegation.',
                ],
            ],
        },
        {
            title: 'strace vs perf / eBPF (bpftrace)',
            columns: ['Dimension', 'strace (ptrace)', 'perf & eBPF (bpftrace)'],
            rows: [
                [
                    'Kernel mechanism',
                    'ptrace traps and stops the traced thread on every syscall entry and exit.',
                    'Hardware PMU sampling (perf) or JIT-compiled in-kernel bytecode (eBPF) with in-kernel aggregation.',
                ],
                [
                    'Runtime overhead',
                    'High (often 10x–100x slowdown on syscall-heavy multi-threaded workloads).',
                    'Very low (typically <1–3% CPU) because events aggregate inside kernel maps.',
                ],
                [
                    'Visibility scope',
                    'Per-process user-space syscall arguments, return values, and signals.',
                    'Host-wide or per-cgroup CPU stacks, kernel internals, scheduler queues, block I/O, and network drops.',
                ],
                [
                    'Production safety',
                    'Unsafe on hot high-throughput daemons; limit to short, filtered runs or staging.',
                    'Designed for live production triage; eBPF verifier blocks unsafe memory access and infinite loops.',
                ],
                [
                    'Best use case',
                    'Debugging a crashing startup binary, missing config path (ENOENT), or permission failure (EACCES).',
                    'Diagnosing p99 latency spikes, CPU hot functions, disk I/O latency histograms, and kernel bottlenecks.',
                ],
            ],
        },
    ],
    commonPitfalls: [
        {
            mistake: 'Deleting a growing log file with rm while the daemon is still running.',
            whyItHappens:
                'rm only unlinks the directory entry. Because the daemon still holds an open File Descriptor to that inode, the kernel cannot free the disk blocks — the file disappears from ls while df -h stays pinned at 100% and continues growing.',
            betterPractice:
                'Truncate active logs in-place with truncate -s 0 /var/log/app.log (or signal the daemon to reopen logs via SIGHUP / logrotate copytruncate). If already deleted, locate it with lsof +L1 and truncate /proc/<PID>/fd/<FD>.',
        },
        {
            mistake: 'Panicking because free -h shows low "free" memory and high "used" or "buff/cache".',
            whyItHappens:
                'Linux intentionally puts idle RAM to work as Page Cache and kernel Slab caches so disk reads stay fast. Treating low "free" RAM as a leak causes unnecessary restarts or oversized cloud instances.',
            betterPractice:
                'Monitor the "available" column (MemAvailable), swap activity (vmstat si/so), and PSI memory stalls (/proc/pressure/memory). Only treat memory as tight when available RAM shrinks AND reclaim/PSI stalls climb.',
        },
        {
            mistake: 'Assuming a high Linux load average always means CPU exhaustion.',
            whyItHappens:
                'Unlike other UNIX systems, Linux load average counts both runnable threads (R state) AND threads blocked in uninterruptible disk/NFS sleep (D state). A stalled cloud volume or hung NFS share can drive load average to 50 while CPU sits 95% idle.',
            betterPractice:
                'Cross-check load average with vmstat 1 (compare r vs b and us/sy vs wa), ps -eo stat,pid,comm | grep "^D", and iostat -xz 1 before adding CPU cores.',
        },
        {
            mistake: 'Attaching strace -f blindly to a high-throughput production process.',
            whyItHappens:
                'strace relies on ptrace, which pauses the traced thread twice on every single system call (on entry and exit). On busy multi-threaded databases or proxies doing tens of thousands of syscalls per second, strace can degrade throughput by 10x–100x.',
            betterPractice:
                'Filter narrowly (-e trace=openat) and attach only briefly in staging or on a single drained replica. For hot production workloads, use sampling profilers like perf or kernel-side eBPF tools (bpftrace, opensnoop, execsnoop).',
        },
        {
            mistake: 'Editing vendor systemd units under /usr/lib/systemd/system/ or omitting nofail on data mounts in /etc/fstab.',
            whyItHappens:
                'Package upgrades silently overwrite files in /usr/lib/systemd/system/, erasing custom limits or sandboxing. Similarly, an /etc/fstab entry for a secondary disk without nofail (or using a shifting /dev/sdX path instead of UUID=) causes systemd to drop the host into emergency mode if the volume is detached at boot.',
            betterPractice:
                'Always create systemd drop-in overrides via sudo systemctl edit <unit> (stored under /etc/systemd/system/<unit>.d/override.conf) and write /etc/fstab entries using UUID=... with defaults,noatime,nofail, verified with sudo findmnt --verify.',
        },
    ],
};
