import type { RoadmapTopic } from '../../../types/roadmap';

export const databasesStorageTopic: RoadmapTopic = {
    id: 'databases-storage',
    order: 6,
    phase: 'Phase 2 · Containers, Data & Delivery',
    title: 'Databases, Caching, Queues & Stateful Ops',
    shortTitle: 'Databases & Data',
    tagline:
        'Operate PostgreSQL, Redis/Valkey, PgBouncer, RabbitMQ, Kafka, PITR backups, and HA stateful clusters without losing a single committed byte.',
    estimatedWeeks: '3–4 weeks',
    overview:
        'Stateless application pods are trivial to restart, replace, and autoscale; stateful data tiers are where real operational risk lives. Mastering stateful infrastructure means understanding how relational engines guarantee durability through Write-Ahead Logging (WAL) and MVCC, how caches and message brokers decouple spikes from disk I/O, how connection poolers prevent saturation, and how to execute zero-downtime schema changes, point-in-time recovery (PITR), and automated high-availability failover cleanly.',
    foundationalOutcome:
        'Select the right data store for a workload, manage PostgreSQL roles, schemas, and TLS connections, configure bounded Redis/Valkey caching safely, and run repeatable encrypted logical backups with verified restore drills.',
    intermediateOutcome:
        'Deploy PgBouncer in transaction mode for high-concurrency services, profile slow queries with EXPLAIN (ANALYZE, BUFFERS), operate RabbitMQ queues and Kafka consumer groups with dead-letter handling, and ship lock-safe schema migrations.',
    advancedOutcome:
        'Architect continuous WAL archiving and tested Point-in-Time Recovery (PITR) to object storage, operate automated HA PostgreSQL clusters with Patroni or CloudNativePG on Kubernetes, prevent split-brain failovers, and remediate MVCC bloat and XID wraparound under load.',
    prerequisites: [
        'Solid Linux filesystem, memory, I/O, and systemd fundamentals (lsblk, iostat, free, journalctl)',
        'Working knowledge of TCP networking, TLS certificates, and DNS service discovery',
        'Comfort with Docker containers and basic Kubernetes workloads (Pods, Services, PVCs, Secrets)',
    ],
    coreTools: [
        'PostgreSQL / psql',
        'PgBouncer',
        'Redis / Valkey',
        'RabbitMQ',
        'Apache Kafka',
        'pgBackRest',
        'Patroni',
        'CloudNativePG',
    ],
    skills: [
        {
            id: 'db-store-fundamentals',
            title: 'Data Store Fundamentals: Relational, Key-Value, Document & Object Storage',
            level: 'beginner',
            estimatedHours: 6,
            summary:
                'Choose the right persistence primitive by mapping consistency, access patterns, durability, and latency requirements to relational, key-value, document, and object stores.',
            keyPoints: [
                'Distinguish transactional ACID relational databases (PostgreSQL) from in-memory key-value caches (Redis/Valkey), document stores, and immutable blob/object storage (S3-compatible).',
                'Translate business continuity requirements into Recovery Point Objective (RPO: maximum tolerable data loss) and Recovery Time Objective (RTO: maximum tolerable downtime).',
                'Understand how fsync, Write-Ahead Logging (WAL), and page caches trade latency for crash safety on local NVMe versus network-attached block volumes.',
                'Avoid storing large binary blobs inside relational tables when object storage with signed URLs and database metadata pointers scales more cheaply.',
            ],
            commandsOrTools: ['psql', 'redis-cli', 'aws s3', 'mc (MinIO)', 'fio'],
        },
        {
            id: 'db-postgres-ops-backups',
            title: 'PostgreSQL Operations, Roles, Schemas & Logical Backups',
            level: 'beginner',
            estimatedHours: 8,
            summary:
                'Provision least-privilege PostgreSQL roles, enforce TLS authentication in pg_hba.conf, inspect cluster catalogs, and automate verified encrypted logical backups.',
            keyPoints: [
                'Separate schema-owner/migration roles, least-privilege application read-write roles, and read-only analytics roles instead of connecting apps as superuser.',
                'Lock down authentication in pg_hba.conf using hostssl with scram-sha-256 (never md5 or trust on network interfaces) and enforce sslmode=verify-full from clients.',
                'Take consistent logical dumps using pg_dump -Fc (custom compressed format) for single databases and pg_dumpall --globals-only for roles and tablespaces.',
                'Encrypt backup artifacts at rest, upload to versioned object storage, and automate periodic pg_restore verification into ephemeral instances so backups are proven restorable.',
            ],
            commandsOrTools: ['psql', 'pg_dump', 'pg_restore', 'pg_dumpall', 'pg_isready', 'age / gpg'],
        },
        {
            id: 'db-redis-valkey-caching',
            title: 'Redis / Valkey Caching Patterns, TTLs, Persistence & Eviction',
            level: 'intermediate',
            estimatedHours: 8,
            summary:
                'Design resilient in-memory caching layers with bounded memory, explicit eviction policies, TTL jitter, and persistence tuned to cache versus durable queue roles.',
            keyPoints: [
                'Apply cache-aside (lazy loading), write-through, and negative caching patterns while adding randomized TTL jitter to prevent synchronized cache stampedes (thundering herds).',
                'Configure maxmemory and an intentional maxmemory-policy: allkeys-lru or allkeys-lfu for pure caches, and noeviction for queues, rate-limiters, or distributed locks.',
                'Trade off RDB point-in-time snapshots, AOF (appendonly yes with appendfsync everysec), and hybrid RDB+AOF preamble mode while sizing RAM headroom for copy-on-write fork() overhead.',
                'Harden instances with ACL users, TLS, disabled dangerous commands (FLUSHALL, KEYS, DEBUG), and inspect latency spikes via SLOWLOG, LATENCY DOCTOR, and --bigkeys.',
            ],
            commandsOrTools: ['redis-cli', 'valkey-cli', 'redis-benchmark', 'INFO memory', 'SLOWLOG GET', 'ACL LIST'],
        },
        {
            id: 'db-pgbouncer-query-plans',
            title: 'Connection Pooling (PgBouncer), Query Plans & Index Hygiene',
            level: 'intermediate',
            estimatedHours: 10,
            summary:
                'Prevent database connection exhaustion with transaction pooling and diagnose slow SQL, sequential scans, and unused or bloated indexes using PostgreSQL telemetry.',
            keyPoints: [
                'Understand PostgreSQL process-per-connection memory and context-switch costs, and deploy PgBouncer in transaction pooling mode to multiplex thousands of app connections onto dozens of backend slots.',
                'Handle transaction-pooling caveats cleanly: disable incompatible session-level features (LISTEN/NOTIFY, advisory session locks, temp tables) or route them through a dedicated session-pooled endpoint.',
                'Enable pg_stat_statements to rank queries by total_exec_time, mean_exec_time, and shared_blks_read, then dissect plans with EXPLAIN (ANALYZE, BUFFERS).',
                'Audit B-Tree, GIN, partial, and covering (INCLUDE) indexes via pg_stat_user_indexes to eliminate full-table scans while pruning unused indexes that slow down writes and block HOT updates.',
            ],
            commandsOrTools: ['pgbouncer', 'pgbench', 'pg_stat_statements', 'EXPLAIN (ANALYZE, BUFFERS)', 'pg_stat_user_indexes'],
        },
        {
            id: 'db-queues-rabbitmq-kafka',
            title: 'Message Brokers & Event Streaming (RabbitMQ & Apache Kafka)',
            level: 'intermediate',
            estimatedHours: 10,
            summary:
                'Decouple asynchronous workloads and build durable event pipelines using RabbitMQ exchanges/queues and Apache Kafka partitioned commit logs.',
            keyPoints: [
                'Model RabbitMQ topologies using direct, topic, and fanout exchanges, durable quorum queues (replacing deprecated classic mirrored queues), publisher confirms, manual consumer ACKs, and dead-letter exchanges (DLX).',
                'Operate Apache Kafka topics, partitions, replication factor, min.insync.replicas, producer acks=all, and consumer groups with partition-level ordering and offset replay.',
                'Implement idempotent consumers and deduplication keys because distributed messaging networks default to at-least-once delivery under retries and rebalances.',
                'Monitor queue depth, unacknowledged message growth, consumer group lag, disk retention, and poison-pill loops before backlogs exhaust broker memory or disk.',
            ],
            commandsOrTools: ['rabbitmqctl', 'rabbitmqadmin', 'kafka-topics.sh', 'kafka-consumer-groups.sh', 'kcat'],
        },
        {
            id: 'db-zero-downtime-migrations',
            title: 'Zero-Downtime Schema Migrations (Expand-and-Contract) & Lock Safety',
            level: 'advanced',
            estimatedHours: 8,
            summary:
                'Evolve high-traffic relational schemas safely across rolling deployments without triggering table rewrites or AccessExclusiveLock outages.',
            keyPoints: [
                'Apply the Expand-and-Contract pattern: add nullable columns or dual-write triggers, backfill in throttled batches, deploy code reading the new shape, validate constraints, and drop legacy columns last.',
                'Understand PostgreSQL lock queues: an ALTER TABLE waiting for AccessExclusiveLock blocks every subsequent SELECT and DML query behind it, causing instant cascading timeouts.',
                'Enforce short lock_timeout (e.g., 2s–5s) and statement_timeout in every migration session, retry on lock timeout with backoff, and build indexes exclusively with CREATE INDEX CONCURRENTLY.',
                'Add foreign keys and CHECK constraints with NOT VALID followed by ALTER TABLE ... VALIDATE CONSTRAINT so validation takes only a ShareUpdateExclusiveLock instead of blocking writes.',
            ],
            commandsOrTools: ['ALTER TABLE ... NOT VALID', 'CREATE INDEX CONCURRENTLY', 'lock_timeout', 'pg_locks', 'pg_blocking_pids()'],
        },
        {
            id: 'db-wal-replication-pitr',
            title: 'WAL Archiving, Streaming Replication & Point-in-Time Recovery (PITR)',
            level: 'advanced',
            estimatedHours: 10,
            summary:
                'Configure continuous WAL archiving to S3-compatible storage, operate physical streaming replicas, and rehearse exact-timestamp Point-in-Time Recovery.',
            keyPoints: [
                'Understand how PostgreSQL records every page modification sequentially in pg_wal before dirty shared buffers flush to data files during checkpoints.',
                'Configure continuous WAL archiving (archive_mode = on) and automated full/differential/incremental base backups with pgBackRest to S3 with encryption and retention policies.',
                'Operate physical streaming replication using replication slots (guarded by max_slot_wal_keep_size so a dead replica cannot fill the primary disk) and evaluate asynchronous versus synchronous_commit = remote_apply.',
                'Execute Point-in-Time Recovery (PITR) to recover cleanly from accidental DROP TABLE or bad UPDATE statements by replaying WAL up to a target timestamp, LSN, or named restore point.',
            ],
            commandsOrTools: ['pgbackrest', 'pg_basebackup', 'pg_stat_replication', 'pg_replication_slots', 'pg_waldump'],
        },
        {
            id: 'db-ha-mvcc-k8s-stateful',
            title: 'High-Availability Clustering (Patroni / CloudNativePG), MVCC Bloat & Kubernetes Stateful Ops',
            level: 'advanced',
            estimatedHours: 12,
            summary:
                'Run self-healing HA PostgreSQL topologies with consensus-backed leader election, keep MVCC bloat and XID wraparound under control, and operate stateful clusters cleanly on Kubernetes.',
            keyPoints: [
                'Prevent split-brain during network partitions using Distributed Configuration Store (etcd / Kubernetes API) leader leases in Patroni or CloudNativePG, paired with fencing and automated pg_rewind re-sync.',
                'Master PostgreSQL MVCC internals: dead tuples left by UPDATE/DELETE require autovacuum for space reuse and freezing old transaction IDs before the 2-billion XID wraparound ceiling.',
                'Tune per-table autovacuum_vacuum_scale_factor, autovacuum_vacuum_cost_limit, and pg_repack for high-churn tables while alerting on age(datfrozenxid) and long-running idle-in-transaction sessions.',
                'Operate databases on Kubernetes safely using CloudNativePG operators, local/high-IOPS StorageClasses with WaitForFirstConsumer, PodDisruptionBudgets, anti-affinity, and automated read-write vs read-only Services.',
            ],
            commandsOrTools: ['patronictl', 'kubectl cnpg', 'pg_repack', 'pg_stat_user_tables', 'pg_rewind', 'VACUUM (VERBOSE, ANALYZE)'],
        },
    ],
    examples: [
        {
            id: 'db-ex-postgres-roles-encrypted-backup',
            title: 'PostgreSQL Least-Privilege Roles & Encrypted pg_dump Backup Script',
            level: 'beginner',
            language: 'bash',
            filename: 'scripts/pg-bootstrap-and-backup.sh',
            description:
                'Provisions non-superuser PostgreSQL application and read-only roles with explicit schema grants, then performs a custom-format pg_dump encrypted with age, uploads to S3, and verifies archive integrity.',
            code: `#!/usr/bin/env bash
set -euo pipefail

# Part 1: Bootstrap least-privilege roles (run once as admin role)
bootstrap_roles() {
    psql "\${ADMIN_DATABASE_URL}" -v ON_ERROR_STOP=1 <<'SQL'
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
REVOKE ALL ON DATABASE orders FROM PUBLIC;

CREATE ROLE orders_migrator NOLOGIN;
CREATE ROLE orders_rw       NOLOGIN;
CREATE ROLE orders_ro       NOLOGIN;

CREATE ROLE svc_orders_app LOGIN PASSWORD 'REPLACE_VIA_SECRET_MANAGER'
    CONNECTION LIMIT 40 IN ROLE orders_rw;
CREATE ROLE svc_orders_bi  LOGIN PASSWORD 'REPLACE_VIA_SECRET_MANAGER'
    CONNECTION LIMIT 10 IN ROLE orders_ro;

GRANT CONNECT ON DATABASE orders TO orders_migrator, orders_rw, orders_ro;
GRANT USAGE, CREATE ON SCHEMA public TO orders_migrator;
GRANT USAGE ON SCHEMA public TO orders_rw, orders_ro;

ALTER DEFAULT PRIVILEGES FOR ROLE orders_migrator IN SCHEMA public
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO orders_rw;
ALTER DEFAULT PRIVILEGES FOR ROLE orders_migrator IN SCHEMA public
    GRANT USAGE, SELECT ON SEQUENCES TO orders_rw;
ALTER DEFAULT PRIVILEGES FOR ROLE orders_migrator IN SCHEMA public
    GRANT SELECT ON TABLES TO orders_ro;
SQL
}

# Part 2: Encrypted logical backup + archive TOC verification + S3 upload
run_backup() {
    local ts dump_file enc_file s3_uri
    ts="$(date -u +%Y%m%dT%H%M%SZ)"
    dump_file="/tmp/orders-\${ts}.dump"
    enc_file="\${dump_file}.age"
    s3_uri="s3://\${BACKUP_BUCKET}/postgres/logical/orders-\${ts}.dump.age"

    trap 'rm -f "\${dump_file}" "\${enc_file}"' EXIT

    pg_dump \\
        --dbname="\${BACKUP_DATABASE_URL}" \\
        --format=custom \\
        --compress=zstd:6 \\
        --no-owner \\
        --no-privileges \\
        --lock-wait-timeout=15000 \\
        --file="\${dump_file}"

    # Verify the custom archive table-of-contents is readable before encrypting
    pg_restore --list "\${dump_file}" > /dev/null

    age --recipient "\${AGE_PUBLIC_KEY}" --output "\${enc_file}" "\${dump_file}"
    aws s3 cp "\${enc_file}" "\${s3_uri}" --sse aws:kms --only-show-errors

    echo "Verified encrypted backup uploaded to \${s3_uri}"
}

case "\${1:-backup}" in
    bootstrap) bootstrap_roles ;;
    backup)    run_backup ;;
    *)         echo "Usage: \$0 {bootstrap|backup}" >&2; exit 2 ;;
esac`,
        },
        {
            id: 'db-ex-redis-hardened-conf',
            title: 'Hardened Redis / Valkey Configuration for Cache vs Durable Queue Workloads',
            level: 'beginner',
            language: 'ini',
            filename: '/etc/valkey/valkey.conf',
            description:
                'Production-hardened Redis/Valkey configuration enforcing TLS, ACL authentication, bounded memory with explicit eviction behavior, slowlog visibility, and clear tuning notes separating pure caches from durable queues.',
            code: `# Network & TLS (disable plaintext port 6379 in production)
bind 127.0.0.1 10.20.4.15
protected-mode yes
port 0
tls-port 6379
tls-cert-file /etc/valkey/tls/server.crt
tls-key-file /etc/valkey/tls/server.key
tls-ca-cert-file /etc/valkey/tls/ca.crt
tls-auth-clients yes
tcp-keepalive 60
timeout 300

# ACL-based authentication & command hardening
aclfile /etc/valkey/users.acl
rename-command FLUSHALL ""
rename-command FLUSHDB ""
rename-command DEBUG ""
rename-command CONFIG "CFG_9f4a2e_INTERNAL"

# Memory cap: leave ~25-35% host RAM headroom for OS + fork() copy-on-write
maxmemory 6gb
# Pure cache profile: evict least-frequently-used keys under pressure
maxmemory-policy allkeys-lfu
# Durable queue / lock profile: switch to noeviction and enable AOF below
# maxmemory-policy noeviction

# Persistence profile A (Pure ephemeral cache): disable disk snapshots
save ""
appendonly no

# Persistence profile B (Durable queue / sessions): uncomment for <=1s RPO
# appendonly yes
# appendfsync everysec
# aof-use-rdb-preamble yes
# auto-aof-rewrite-percentage 100
# auto-aof-rewrite-min-size 256mb
# no-appendfsync-on-rewrite yes

# Non-blocking background free for large keys & expired entries
lazyfree-lazy-eviction yes
lazyfree-lazy-expire yes
lazyfree-lazy-server-del yes
replica-lazy-flush yes

# Diagnostics for latency spikes & slow commands (>10ms)
slowlog-log-slower-than 10000
slowlog-max-len 256
latency-monitor-threshold 25`,
        },
        {
            id: 'db-ex-pgbouncer-transaction-pool',
            title: 'PgBouncer Transaction-Pooling Configuration for High-Concurrency Services',
            level: 'intermediate',
            language: 'ini',
            filename: '/etc/pgbouncer/pgbouncer.ini',
            description:
                'Multiplexes up to 3,000 microservice connections onto a tightly bounded pool of 60 PostgreSQL backend processes using transaction pooling, SCRAM authentication, TLS on both legs, and aggressive idle-server cleanup.',
            code: `[databases]
# Application services use transaction pooling for high multiplexing
orders_prod = host=pg-primary.internal port=5432 dbname=orders pool_size=40 reserve_pool=10
# Dedicated session-pooled alias for migrations, LISTEN/NOTIFY, or advisory locks
orders_migrations = host=pg-primary.internal port=5432 dbname=orders pool_mode=session pool_size=4

[pgbouncer]
listen_addr = 0.0.0.0
listen_port = 6432
unix_socket_dir = /run/pgbouncer

# Authentication via auth_query avoids syncing static password hashes manually
auth_type = scram-sha-256
auth_user = pgbouncer_auth
auth_file = /etc/pgbouncer/userlist.txt
auth_query = SELECT usename, passwd FROM pgbouncer.get_auth($1)

# TLS enforcement on client -> PgBouncer and PgBouncer -> PostgreSQL
client_tls_sslmode = require
client_tls_cert_file = /etc/pgbouncer/tls/server.crt
client_tls_key_file = /etc/pgbouncer/tls/server.key
server_tls_sslmode = verify-full
server_tls_ca_file = /etc/pgbouncer/tls/pg-ca.crt

# Pooling sizing & prepared-statement support (PgBouncer 1.21+)
pool_mode = transaction
max_client_conn = 3000
default_pool_size = 40
min_pool_size = 5
reserve_pool_size = 10
reserve_pool_timeout = 3
max_db_connections = 60
max_prepared_statements = 200

# Timeouts to shed load gracefully instead of piling up hung sockets
query_wait_timeout = 15
client_idle_timeout = 300
server_idle_timeout = 180
server_lifetime = 3600
server_reset_query = DISCARD ALL
ignore_startup_parameters = extra_float_digits,options

# Admin console & metrics access
admin_users = pgbouncer_admin
stats_users = prometheus_exporter
log_connections = 0
log_disconnections = 0
log_pooler_errors = 1`,
        },
        {
            id: 'db-ex-zero-downtime-migration',
            title: 'Zero-Downtime Expand-and-Contract PostgreSQL Migration',
            level: 'intermediate',
            language: 'sql',
            filename: 'db/migrations/0042_expand_orders_currency.sql',
            description:
                'Demonstrates lock-safe schema evolution: enforcing short lock_timeout, adding a column without rewriting the table, creating an index concurrently outside a transaction block, and validating a CHECK constraint without blocking reads or writes.',
            fileTree: {
                title: 'Expand-and-Contract Migration Sequence',
                root: 'db/migrations/',
                caption:
                    'Split schema changes across backward-compatible releases so rolling application pods never crash on missing or renamed columns.',
                nodes: [
                    {
                        name: '0042_expand_orders_currency.sql',
                        highlight: true,
                        comment: 'Phase 1: Add column, concurrent index, NOT VALID constraint',
                    },
                    {
                        name: '0043_backfill_orders_currency.sql',
                        comment: 'Phase 2: Throttled keyset-paginated batch backfill',
                    },
                    {
                        name: '0044_validate_orders_currency.sql',
                        comment: 'Phase 3: VALIDATE CONSTRAINT (ShareUpdateExclusiveLock)',
                    },
                    {
                        name: '0045_contract_drop_legacy_currency.sql',
                        comment: 'Phase 4: Drop old column after all app pods stop reading it',
                    },
                ],
            },
            code: `-- Phase 1A: Fast metadata-only DDL inside a short-timeout transaction
BEGIN;
SET LOCAL lock_timeout = '3s';
SET LOCAL statement_timeout = '10s';

-- PostgreSQL 11+ stores constant DEFAULT in catalog metadata (no full table rewrite)
ALTER TABLE public.orders
    ADD COLUMN IF NOT EXISTS currency_iso CHAR(3) DEFAULT 'USD';

-- Add constraint as NOT VALID so existing rows are not scanned under AccessExclusiveLock
ALTER TABLE public.orders
    ADD CONSTRAINT chk_orders_currency_iso_upper
    CHECK (currency_iso ~ '^[A-Z]{3}$') NOT VALID;
COMMIT;

-- Phase 1B: Build index outside any transaction block without blocking DML
SET lock_timeout = '5s';
SET statement_timeout = '0';
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_orders_currency_created
    ON public.orders (currency_iso, created_at DESC)
    WHERE status = 'paid';

-- Phase 2 (after throttled batch backfill completes): Validate without blocking reads/writes
SET lock_timeout = '3s';
ALTER TABLE public.orders
    VALIDATE CONSTRAINT chk_orders_currency_iso_upper;

-- Phase 3 (only after zero NULLs verified via NOT VALID CHECK):
-- Add NOT NULL safely using a validated CHECK constraint (PG 12+ skips full scan)
BEGIN;
SET LOCAL lock_timeout = '3s';
ALTER TABLE public.orders
    ADD CONSTRAINT chk_orders_currency_not_null
    CHECK (currency_iso IS NOT NULL) NOT VALID;
COMMIT;

ALTER TABLE public.orders
    VALIDATE CONSTRAINT chk_orders_currency_not_null;

BEGIN;
SET LOCAL lock_timeout = '3s';
ALTER TABLE public.orders
    ALTER COLUMN currency_iso SET NOT NULL;
ALTER TABLE public.orders
    DROP CONSTRAINT chk_orders_currency_not_null;
COMMIT;`,
        },
        {
            id: 'db-ex-pgbackrest-s3-pitr',
            title: 'pgBackRest S3 WAL Archiving & Point-in-Time Recovery (PITR) Config',
            level: 'advanced',
            language: 'ini',
            filename: '/etc/pgbackrest/pgbackrest.conf',
            description:
                'Configures parallel compressed WAL archiving and full/differential backups to S3 with AES-256 cipher encryption, retention policies, and exact-timestamp PITR restore syntax.',
            code: `[global]
repo1-type=s3
repo1-path=/pgbackrest/orders-prod
repo1-s3-bucket=prod-db-backups-eu-central-1
repo1-s3-endpoint=s3.eu-central-1.amazonaws.com
repo1-s3-region=eu-central-1
repo1-s3-key-type=auto

# Client-side AES-256 encryption + zstd compression
repo1-cipher-type=aes-256-cbc
repo1-cipher-pass=REPLACE_VIA_VAULT_OR_ENV
compress-type=zst
compress-level=3

# Retention: 4 weekly full backups + 14 daily differentials + WAL for 30-day PITR window
repo1-retention-full=4
repo1-retention-diff=14
repo1-retention-archive-type=full
repo1-retention-archive=4

# Async WAL archiving prevents slow S3 bursts from stalling PostgreSQL archiver
archive-async=y
spool-path=/var/spool/pgbackrest
process-max=4
start-fast=y
log-level-console=info
log-level-file=detail

[orders-prod]
pg1-path=/var/lib/postgresql/16/main
pg1-port=5432
pg1-socket-path=/var/run/postgresql

# --- Corresponding postgresql.conf settings ---
# archive_mode = on
# archive_command = 'pgbackrest --stanza=orders-prod archive-push %p'
# wal_level = replica
# max_wal_senders = 10
# max_replication_slots = 10
# max_slot_wal_keep_size = 20GB

# --- Exact-timestamp PITR restore drill command (run on clean target node) ---
# sudo -u postgres pgbackrest --stanza=orders-prod \\
#     --delta --type=time \\
#     --target="2026-06-14 14:22:05+00" \\
#     --target-action=promote restore`,
        },
        {
            id: 'db-ex-cnpg-ha-cluster',
            title: 'CloudNativePG HA Cluster, Scheduled S3 Backups & PgBouncer Pooler on Kubernetes',
            level: 'advanced',
            language: 'yaml',
            filename: 'k8s/databases/orders-cluster/cluster.yaml',
            description:
                'Declarative Kubernetes manifests deploying a 3-instance HA PostgreSQL cluster with synchronous quorum protection, dedicated WAL PVC, continuous S3 Barman/WAL backups, PodDisruptionBudget-safe topology spread, and a managed PgBouncer Pooler.',
            fileTree: {
                title: 'GitOps Stateful Database Layout',
                root: 'k8s/databases/orders-cluster/',
                caption:
                    'Separate cluster topology, PgBouncer pooler, backup schedules, and alert rules into focused manifests synced via Argo CD or Flux.',
                nodes: [
                    {
                        name: 'cluster.yaml',
                        highlight: true,
                        comment: '3-node CloudNativePG Cluster + WAL volume + S3 archiving',
                    },
                    {
                        name: 'pooler.yaml',
                        highlight: true,
                        comment: 'HA PgBouncer Pooler targeting primary RW service',
                    },
                    {
                        name: 'scheduled-backup.yaml',
                        comment: 'Nightly base backups + 30-day retention policy',
                    },
                    {
                        name: 'pod-monitor.yaml',
                        comment: 'Prometheus scrape rules for PG & PgBouncer metrics',
                    },
                ],
            },
            code: `apiVersion: postgresql.cnpg.io/v1
kind: Cluster
metadata:
    name: orders-pg
    namespace: prod-data
spec:
    instances: 3
    imageName: ghcr.io/cloudnative-pg/postgresql:16.4
    primaryUpdateStrategy: unsupervised
    minSyncReplicas: 1
    maxSyncReplicas: 1

    postgresql:
        parameters:
            shared_buffers: "2GB"
            effective_cache_size: "6GB"
            work_mem: "16MB"
            maintenance_work_mem: "512MB"
            checkpoint_completion_target: "0.9"
            max_wal_size: "8GB"
            random_page_cost: "1.1"
            log_min_duration_statement: "500ms"
            log_lock_waits: "on"
            deadlock_timeout: "1s"
            idle_in_transaction_session_timeout: "60s"
            shared_preload_libraries: "pg_stat_statements"

    storage:
        storageClass: gp3-high-iops
        size: 200Gi
    walStorage:
        storageClass: gp3-high-iops
        size: 40Gi

    resources:
        requests:
            cpu: "2"
            memory: "8Gi"
        limits:
            memory: "8Gi"

    affinity:
        enablePodAntiAffinity: true
        topologyKey: topology.kubernetes.io/zone

    backup:
        retentionPolicy: "30d"
        barmanObjectStore:
            destinationPath: "s3://prod-db-backups-eu-central-1/cnpg/orders-pg"
            s3Credentials:
                inheritFromIAMRole: true
            wal:
                compression: gzip
                maxParallel: 4
            data:
                compression: gzip
                jobs: 4
---
apiVersion: postgresql.cnpg.io/v1
kind: Pooler
metadata:
    name: orders-pg-pooler-rw
    namespace: prod-data
spec:
    cluster:
        name: orders-pg
    instances: 2
    type: rw
    pgbouncer:
        poolMode: transaction
        parameters:
            max_client_conn: "2000"
            default_pool_size: "40"
            reserve_pool_size: "10"
            query_wait_timeout: "15"
---
apiVersion: postgresql.cnpg.io/v1
kind: ScheduledBackup
metadata:
    name: orders-pg-nightly
    namespace: prod-data
spec:
    schedule: "0 15 2 * * *"
    backupOwnerReference: self
    cluster:
        name: orders-pg`,
        },
    ],
    labs: [
        {
            title: 'PostgreSQL Least-Privilege Roles & Encrypted Backup-Restore Drill',
            level: 'beginner',
            duration: '45–60 min',
            objective:
                'Provision a containerized PostgreSQL 16 database with separated migrator/app/read-only roles, seed sample rows, execute an encrypted custom-format pg_dump, and prove end-to-end recovery into a brand-new instance.',
            steps: [
                'Start PostgreSQL 16 locally: `docker run -d --name pg-primary -e POSTGRES_PASSWORD=adminpass -e POSTGRES_DB=orders -p 5432:5432 postgres:16-alpine`.',
                'Connect via `psql postgres://postgres:adminpass@127.0.0.1:5432/orders`, revoke `CREATE ON SCHEMA public FROM PUBLIC`, and create roles `orders_migrator`, `orders_rw`, and `orders_ro` with `ALTER DEFAULT PRIVILEGES`.',
                'Create an `invoices` table as `orders_migrator`, insert 10,000 synthetic rows using `generate_series(1, 10000)`, and verify `orders_ro` can `SELECT` but fails on `INSERT` and `DROP TABLE`.',
                'Run `pg_dump -Fc -Z 6 -f /tmp/orders.dump postgres://postgres:adminpass@127.0.0.1:5432/orders`, inspect the archive with `pg_restore --list /tmp/orders.dump`, and encrypt it with `gpg --symmetric --cipher-algo AES256 /tmp/orders.dump`.',
                'Spin up a second clean container (`pg-restore-test` on port 5433), decrypt the artifact, restore via `pg_restore --no-owner --dbname=postgres://postgres:adminpass@127.0.0.1:5433/orders /tmp/orders.dump`, and compare row counts and checksums.',
            ],
            verification:
                '`orders_ro` receives `ERROR: permission denied for table invoices` on writes, `pg_restore` exits 0 with zero errors on `pg-restore-test`, and `SELECT count(*), sum(amount_cents) FROM invoices` matches identically across port 5432 and port 5433.',
        },
        {
            title: 'PgBouncer Transaction Pooling, pgbench Saturation & Query Plan Tuning',
            level: 'intermediate',
            duration: '60–75 min',
            objective:
                'Compare direct PostgreSQL concurrency saturation against PgBouncer transaction pooling under heavy client load, then eliminate a sequential scan using EXPLAIN (ANALYZE, BUFFERS) and a composite partial index.',
            steps: [
                'Initialize a 1,000,000-row benchmark database on PostgreSQL (`pgbench -i -s 10 -h 127.0.0.1 -U postgres orders`) and set `max_connections = 50` on PostgreSQL to expose connection pressure quickly.',
                'Run `pgbench -c 80 -j 4 -T 20 -h 127.0.0.1 -U postgres orders` directly against port 5432 and observe `FATAL: sorry, too many clients already`.',
                'Deploy a PgBouncer container on port 6432 in `pool_mode = transaction` with `max_client_conn = 500` and `default_pool_size = 25`, then rerun `pgbench -c 80 -j 4 -T 20 -h 127.0.0.1 -p 6432 -U postgres orders` while watching `SHOW POOLS;` on the `pgbouncer` admin database.',
                'Add a `status` and `created_at` column to a test table with 500,000 rows, run `EXPLAIN (ANALYZE, BUFFERS) SELECT id, total FROM test_orders WHERE status = \'pending\' ORDER BY created_at DESC LIMIT 20;` and record `Buffers: shared read/hit` and execution time.',
                'Create `CREATE INDEX CONCURRENTLY idx_test_orders_pending_created ON test_orders (created_at DESC) WHERE status = \'pending\';`, rerun `EXPLAIN (ANALYZE, BUFFERS)`, and compare buffer touches and latency.',
            ],
            verification:
                '80 concurrent `pgbench` clients succeed through PgBouncer while `SHOW POOLS` shows `sv_active <= 25`, and the `EXPLAIN (ANALYZE, BUFFERS)` plan switches from `Seq Scan` to `Index Scan` with >95% reduction in shared buffers read and execution time.',
        },
        {
            title: 'Redis/Valkey Eviction Under Pressure & RabbitMQ Dead-Letter Queue Flow',
            level: 'intermediate',
            duration: '60–75 min',
            objective:
                'Observe Redis/Valkey eviction behavior under tight maxmemory caps and wire a RabbitMQ quorum queue with manual acknowledgements, retry TTL, and a Dead-Letter Exchange (DLX) to isolate poison messages.',
            steps: [
                'Start Valkey/Redis with a strict cap: `docker run -d --name cache-lab -p 6379:6379 valkey/valkey:8 valkey-server --maxmemory 32mb --maxmemory-policy allkeys-lfu`.',
                'Populate 50,000 keys with 1 KB payloads using `redis-benchmark -n 50000 -r 50000 -d 1024 -t set` and inspect `redis-cli INFO memory` (`used_memory_human`, `maxmemory_human`) and `INFO stats` (`evicted_keys`).',
                'Reconfigure `CONFIG SET maxmemory-policy noeviction` and attempt another `SET`, observing the immediate `OOM command not allowed when used memory > \'maxmemory\'` error.',
                'Start RabbitMQ with management plugin (`docker run -d --name rmq-lab -p 5672:5672 -p 15672:15672 rabbitmq:3.13-management`), declare a dead-letter exchange `orders.dlx` bound to `orders.dlq`, and declare a primary quorum queue `orders.work` with `x-dead-letter-exchange=orders.dlx`.',
                'Publish 5 messages to `orders.work`, reject 1 simulated poison message with `requeue=false` (`basic.nack`), and verify with `rabbitmqctl list_queues name messages consumers` that the poison message lands safely in `orders.dlq` while the other 4 drain normally.',
            ],
            verification:
                '`INFO stats` confirms `evicted_keys > 0` under `allkeys-lfu` and `OOM` error under `noeviction`; `rabbitmqctl list_queues` shows `orders.work` at 0 messages and `orders.dlq` holding the exact rejected poison payload for inspection.',
        },
        {
            title: 'Continuous WAL Archiving & Exact-Timestamp Point-in-Time Recovery (PITR)',
            level: 'advanced',
            duration: '75–90 min',
            objective:
                'Configure PostgreSQL continuous WAL archiving with pgBackRest, record a baseline transaction, intentionally execute a destructive DROP TABLE, and restore the database to 2 seconds before the accident with zero data loss.',
            steps: [
                'Provision a PostgreSQL 16 + pgBackRest environment (VM or Docker Compose) with `wal_level = replica`, `archive_mode = on`, and `archive_command = \'pgbackrest --stanza=lab archive-push %p\'` writing to a local or MinIO S3 repository.',
                'Initialize the repository (`pgbackrest --stanza=lab stanza-create && pgbackrest --stanza=lab check`) and take a full base backup (`pgbackrest --stanza=lab --type=full backup`).',
                'Insert 500 rows into `ledger_entries`, record the exact UTC timestamp (`SELECT now();`) and force a WAL switch (`SELECT pg_switch_wal();`), then wait 5 seconds and execute the simulated disaster: `DROP TABLE ledger_entries;`.',
                'Stop PostgreSQL, wipe or target a recovery data directory, and execute PITR with `pgbackrest --stanza=lab --delta --type=time --target="<UTC_TIMESTAMP_BEFORE_DROP>" --target-action=promote restore`.',
                'Start PostgreSQL, inspect recovery completion logs (`recovery stopping before commit of time ...` and `selected new timeline ID: 2`), and verify all 500 rows in `ledger_entries` are intact.',
            ],
            verification:
                '`pgbackrest --stanza=lab info` shows a valid full backup and archived WAL range, PostgreSQL logs confirm promotion to timeline 2 right before the `DROP TABLE`, and `SELECT count(*) FROM ledger_entries;` returns 500.',
        },
    ],
    troubleshooting: [
        {
            id: 'ts-pg-too-many-clients',
            title: 'PostgreSQL Rejecting Connections: "FATAL: sorry, too many clients already"',
            level: 'beginner',
            symptom:
                'Application pods log SQLSTATE 53300 (`too many clients already`) during traffic spikes or rolling deployments, while CPU and disk on the database host look moderate.',
            rootCause:
                'Each microservice replica maintains its own ORM connection pool (e.g., 25 replicas x 20 connections = 500 backends), exceeding PostgreSQL `max_connections` (often 100–300) or leaving dozens of leaked `idle in transaction` connections open.',
            diagnosticSteps: [
                'Connect via the superuser reserved slots (`superuser_reserved_connections`) or admin console and group sessions by state and app: `SELECT state, application_name, count(*) FROM pg_stat_activity GROUP BY 1, 2 ORDER BY 3 DESC;`.',
                'Check current limit vs active count: `SHOW max_connections;` and inspect long-lived idle-in-transaction sessions (`WHERE state = \'idle in transaction\' AND now() - state_change > interval \'1 minute\'`).',
                'Verify whether an application rollout doubled pods temporarily (`maxSurge`) or whether a misconfigured ORM pool lacks an upper bound.',
            ],
            resolution:
                'Terminate orphaned `idle in transaction` sessions safely with `SELECT pg_terminate_backend(pid)` to restore immediate headroom. Permanently fix by deploying PgBouncer in `transaction` pooling mode in front of PostgreSQL, setting `idle_in_transaction_session_timeout = \'60s\'`, and lowering per-pod ORM pool sizes instead of blindly raising `max_connections` (which degrades PostgreSQL performance via RAM and snapshot contention).',
        },
        {
            id: 'ts-ddl-lock-queue-outage',
            title: 'Schema Migration Freezes Every Read & Write Across the Application',
            level: 'intermediate',
            symptom:
                'Seconds after a routine `ALTER TABLE` migration begins, API p99 latency spikes to timeouts and hundreds of ordinary `SELECT` and `UPDATE` queries pile up in `active` state waiting on locks.',
            rootCause:
                'A long-running report query held an `AccessShareLock` on the table. The `ALTER TABLE` requested an `AccessExclusiveLock` and queued behind the report. Because PostgreSQL grants locks strictly in FIFO queue order to prevent starvation, every new `SELECT` and `UPDATE` arriving after the `ALTER TABLE` queued behind it, freezing the entire table.',
            diagnosticSteps: [
                'Inspect blocked queries and their root blockers immediately: `SELECT pid, pg_blocking_pids(pid) AS blocked_by, state, wait_event_type, wait_event, now() - query_start AS duration, left(query, 80) FROM pg_stat_activity WHERE cardinality(pg_blocking_pids(pid)) > 0;`.',
                'Inspect the root blocker PID query text and lock mode in `pg_locks` joined to `pg_stat_activity`.',
                'Check whether `log_lock_waits = on` recorded the lock wait chain in PostgreSQL logs.',
            ],
            resolution:
                'Cancel the waiting DDL migration immediately (`SELECT pg_cancel_backend(<ddl_pid>);`) so queued reads and writes drain within milliseconds. Prevent recurrence by requiring `SET LOCAL lock_timeout = \'3s\'` with retry backoff in every migration runner, moving reporting queries to a read replica, and using `CREATE INDEX CONCURRENTLY` and `NOT VALID` constraints.',
        },
        {
            id: 'ts-redis-oom-cache-stampede',
            title: 'Redis OOM Errors, Eviction Storm & Cascading Database Overload',
            level: 'intermediate',
            symptom:
                'Application latency spikes sharply alongside a sudden surge in PostgreSQL CPU; Redis either returns `OOM command not allowed` or reports millions of `evicted_keys` per minute and a collapsing cache hit ratio.',
            rootCause:
                'Either `maxmemory-policy` is set to `noeviction` on a growing cache with missing TTLs, or a large batch of hot keys expired at the exact same second (or got evicted by an unguarded bulk import), causing thousands of concurrent app workers to miss cache and hammer PostgreSQL simultaneously (cache stampede).',
            diagnosticSteps: [
                'Run `redis-cli INFO memory` and `INFO stats` to check `used_memory_human`, `maxmemory_human`, `maxmemory_policy`, `evicted_keys`, `keyspace_hits`, and `keyspace_misses`.',
                'Profile oversized keys and keyspaces without blocking the server: `redis-cli --bigkeys --i 0.1` and `redis-cli MEMORY USAGE <suspect_key>`.',
                'Check `redis-cli SLOWLOG GET 20` and `INFO commandstats` for O(N) commands (`KEYS *`, huge `SMEMBERS`/`HGETALL`) stalling the single-threaded event loop.',
            ],
            resolution:
                'For pure caches, enforce explicit TTLs with ±10–20% randomized jitter, set `maxmemory-policy allkeys-lfu`, and protect hot keys with singleflight / distributed request coalescing or probabilistic early refresh. Never share the same Redis instance between ephemeral cache keys and durable queues (`noeviction`); isolate them into separate clusters.',
        },
        {
            id: 'ts-wal-disk-full-replication-lag',
            title: 'Primary `pg_wal` Disk 100% Full & Streaming Replication Lagging Behind',
            level: 'advanced',
            symptom:
                'Disk alerts fire on the primary WAL volume, `pg_stat_replication` shows gigabytes of `replay_lag`, and PostgreSQL risks crashing with `PANIC: could not write to file pg_wal/...: No space left on device`.',
            rootCause:
                'PostgreSQL refuses to recycle old WAL segments whenever (1) an inactive physical or logical replication slot keeps pinning WAL for a dead or disconnected replica/Debezium connector, or (2) `archive_command` is failing repeatedly (e.g., expired S3 credentials or network outage), leaving `.ready` WAL files accumulating in `pg_wal/archive_status`.',
            diagnosticSteps: [
                'Check replication slots and retained WAL bytes: `SELECT slot_name, active, pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)) AS retained_wal FROM pg_replication_slots;`.',
                'Check WAL archiver health: `SELECT archived_count, failed_count, last_failed_wal, last_failed_time FROM pg_stat_archiver;` and count pending files in `pg_wal/archive_status/*.ready`.',
                'Inspect PostgreSQL logs for `archive command failed with exit code` or `max_slot_wal_keep_size` warnings.',
            ],
            resolution:
                'NEVER manually `rm` files inside `pg_wal/` — that corrupts the database. Fix the broken `archive_command` target/credentials first so the archiver drains the backlog, or drop an abandoned inactive slot (`SELECT pg_drop_replication_slot(\'<slot>\');`) and rebuild that replica from base backup. Permanently protect primaries by configuring `max_slot_wal_keep_size`, mounting `pg_wal` on a dedicated volume, and alerting on `failed_count > 0` and inactive slots.',
        },
        {
            id: 'ts-mvcc-bloat-xid-wraparound',
            title: 'Severe MVCC Table Bloat, Falling Query Speed & XID Wraparound Warning',
            level: 'advanced',
            symptom:
                'A high-churn table grows 5×–10× larger than its live row count, index scans slow down steadily, and PostgreSQL logs `WARNING: database "orders" must be vacuumed within 10000000 transactions` (risking a complete write shutdown).',
            rootCause:
                'Heavy `UPDATE`/`DELETE` traffic generates dead MVCC tuples faster than default autovacuum (`autovacuum_vacuum_scale_factor = 0.2`) can clean them, or a forgotten long-running transaction / orphaned prepared transaction / stale replication slot with `hot_standby_feedback = on` pins the global `xmin` horizon, preventing autovacuum from reclaiming or freezing older tuples.',
            diagnosticSteps: [
                'Check database and per-table XID age: `SELECT datname, age(datfrozenxid) AS xid_age FROM pg_database ORDER BY 2 DESC;` and inspect top bloated tables via `pg_stat_user_tables` (`n_live_tup`, `n_dead_tup`, `last_autovacuum`).',
                'Locate anything pinning the oldest `xmin` horizon across `pg_stat_activity` (`backend_xmin`), `pg_prepared_xacts`, and `pg_replication_slots` (`xmin`, `catalog_xmin`).',
                'Check running vacuum progress and throttling via `SELECT * FROM pg_stat_progress_vacuum;`.',
            ],
            resolution:
                'Terminate the transaction or slot holding back `xmin` first (otherwise even manual `VACUUM` cannot free tuples). Run `VACUUM (FREEZE, VERBOSE)` immediately to drop XID age away from the 2-billion ceiling. Reclaim bloated disk space online without `AccessExclusiveLock` downtime using `pg_repack` instead of `VACUUM FULL`, and set aggressive per-table `autovacuum_vacuum_scale_factor = 0.02` and higher `autovacuum_vacuum_cost_limit` on write-heavy tables.',
        },
    ],
    interviewQuestions: [
        {
            id: 'iq-db-rpo-rto-logical-vs-pitr',
            level: 'beginner',
            question:
                'How do RPO and RTO differ, and why are nightly `pg_dump` backups rarely sufficient for a transactional production database?',
            answer:
                'RPO (Recovery Point Objective) defines the maximum acceptable amount of data loss measured in time (e.g., 5 minutes), whereas RTO (Recovery Time Objective) defines the maximum acceptable downtime to restore service (e.g., 15 minutes). A nightly `pg_dump` leaves up to a 24-hour RPO (everything committed since last night is lost) and a long RTO because `pg_restore` must recreate tables, insert every row, and rebuild every index sequentially. Production databases instead combine physical base backups with continuous WAL archiving (e.g., pgBackRest or CloudNativePG) to achieve near-zero RPO and Point-in-Time Recovery to the exact second before an incident.',
            followUp:
                'When is a logical `pg_dump` still useful alongside continuous physical WAL backups?',
        },
        {
            id: 'iq-db-cache-stampede-ttl',
            level: 'beginner',
            question:
                'Explain the cache-aside pattern and describe three concrete techniques to prevent a cache stampede (thundering herd) when a hot key expires.',
            answer:
                'In cache-aside, the application checks Redis first; on a miss, it queries the primary database, writes the result back to Redis with a TTL, and returns it. If a heavily requested key expires while hundreds of requests arrive concurrently, every worker misses the cache and hits the database at once (cache stampede). You prevent this by: (1) adding randomized TTL jitter (e.g., base TTL ± 15%) so bulk-loaded keys do not expire in unison, (2) coalescing concurrent misses via singleflight or a short-lived per-key mutex so only one worker recomputes while others wait briefly or serve stale data, and (3) using probabilistic early expiration or background refresh for hot keys.',
            followUp:
                'Why should you choose `allkeys-lfu` instead of `noeviction` for a pure cache, and when would `noeviction` be mandatory?',
        },
        {
            id: 'iq-db-pgbouncer-pooling-modes',
            level: 'intermediate',
            question:
                'Why does PostgreSQL struggle with thousands of direct client connections, and what trade-offs exist between PgBouncer session, transaction, and statement pooling?',
            answer:
                'PostgreSQL forks a dedicated OS backend process for every connection, consuming several megabytes of private RAM plus Snapshot/ProcArray lock contention across all active backends during commits. PgBouncer multiplexes clients onto a small pool of backend connections. Session pooling assigns a server connection for the entire client session (100% compatible, minimal multiplexing). Transaction pooling returns the server connection to the pool immediately on `COMMIT`/`ROLLBACK`, enabling 10×–50× multiplexing at the cost of disallowing session-scoped state like `LISTEN/NOTIFY`, session advisory locks, or `SET` outside transactions (prepared statements are supported in PgBouncer 1.21+). Statement pooling returns connections after every single statement, breaking multi-statement transactions and making it unsuitable for almost all OLTP apps.',
            followUp:
                'How do you configure a service that needs transaction pooling for API traffic while running schema migrations or `LISTEN/NOTIFY` workers?',
        },
        {
            id: 'iq-db-rabbitmq-vs-kafka',
            level: 'intermediate',
            question:
                'When would you choose RabbitMQ over Apache Kafka (and vice versa), and how do their message retention and scaling models differ?',
            answer:
                'RabbitMQ is a traditional smart-broker queue (AMQP): it excels at complex routing (direct/topic/headers exchanges), per-message TTLs, priority queues, work queues with competing consumers, and dead-lettering; once a consumer acknowledges a message, the broker deletes it. Apache Kafka is a distributed, append-only partitioned commit log: consumers track their own offsets, so messages remain on disk for the configured retention period (or compacted log) allowing multiple independent consumer groups to read the same stream at their own pace and replay historical events. Choose RabbitMQ for task distribution, RPC, and fine-grained per-message routing; choose Kafka for high-throughput event streaming, audit logs, CDC pipelines, and multi-consumer replayability.',
            followUp:
                'Why must consumers in both systems be idempotent even when you enable publisher confirms or Kafka `acks=all`?',
        },
        {
            id: 'iq-db-zero-downtime-locks',
            level: 'advanced',
            question:
                'Why can a seemingly tiny `ALTER TABLE` statement take down a production PostgreSQL database even if the DDL itself only takes 5 milliseconds to execute?',
            answer:
                'Most `ALTER TABLE` operations require an `AccessExclusiveLock`, which conflicts with every other lock mode including `AccessShareLock` acquired by plain `SELECT` queries. If a single slow 45-second analytics `SELECT` is currently running on that table, the `ALTER TABLE` blocks waiting in the lock queue. PostgreSQL enforces FIFO lock fairness, so every subsequent incoming `SELECT`, `INSERT`, and `UPDATE` queues behind the waiting `AccessExclusiveLock`, stalling the entire application within seconds and exhausting connection pools. You prevent this by setting a short `lock_timeout` (e.g., 2–5s) with retries, using `CREATE INDEX CONCURRENTLY`, adding constraints `NOT VALID` before running `VALIDATE CONSTRAINT`, and following Expand-and-Contract across releases.',
            followUp:
                'How do you safely add a `NOT NULL` constraint to a 500-million-row table on PostgreSQL 16 without blocking reads or writes?',
        },
        {
            id: 'iq-db-mvcc-ha-split-brain',
            level: 'advanced',
            question:
                'How do HA orchestrators like Patroni or CloudNativePG prevent split-brain during a network partition, and what happens to the old primary when it recovers?',
            answer:
                'Patroni and CloudNativePG rely on a Raft-backed consensus store (etcd or the Kubernetes API server) to maintain a time-bounded leader lease (TTL, e.g., 30s). The primary must continuously renew its lease; if a network partition isolates it from the consensus quorum, it fails to renew before the TTL expires and self-demotes to read-only (or shuts down) before any standby is allowed to promote to primary. When the old primary reconnects after another replica has been promoted on a new timeline, it cannot simply resume streaming if it accepted un-replicated local commits; the orchestrator runs `pg_rewind` (requiring `wal_log_hints = on` or data checksums) to reconcile diverged blocks against the new primary, or rebuilds it cleanly from base backup.',
            followUp:
                'What is the difference between `synchronous_commit = on`, `remote_write`, and `remote_apply`, and how does `minSyncReplicas` protect RPO without causing an availability deadlock?',
        },
    ],
    resources: [
        {
            title: 'PostgreSQL Official Documentation',
            url: 'https://www.postgresql.org/docs/current/',
            type: 'docs',
            description:
                'Authoritative reference for MVCC, WAL archiving, streaming replication, explicit locking, autovacuum, and query planning.',
        },
        {
            title: 'Redis Documentation',
            url: 'https://redis.io/docs/latest/',
            type: 'docs',
            description:
                'Official guides on memory eviction policies, RDB and AOF persistence, ACL security, pipelining, and latency diagnostics.',
        },
        {
            title: 'PgBouncer Configuration Reference',
            url: 'https://www.pgbouncer.org/config.html',
            type: 'docs',
            description:
                'Complete specification of pooling modes, auth_query, TLS settings, prepared statements, and admin console views.',
        },
        {
            title: 'pgBackRest User Guide',
            url: 'https://pgbackrest.org/user-guide.html',
            type: 'docs',
            description:
                'Step-by-step operational guide to parallel backups, asynchronous S3 WAL archiving, encryption, and Point-in-Time Recovery.',
        },
        {
            title: 'CloudNativePG Documentation',
            url: 'https://cloudnative-pg.io/documentation/current/',
            type: 'docs',
            description:
                'Production reference for running HA PostgreSQL clusters, PgBouncer poolers, fencing, and continuous backups natively on Kubernetes.',
        },
        {
            title: 'Apache Kafka Documentation',
            url: 'https://kafka.apache.org/documentation/',
            type: 'docs',
            description:
                'Canonical guide to KRaft consensus, partitions, replication, producer durability (acks/ISR), and consumer group protocols.',
        },
        {
            title: 'RabbitMQ Official Documentation',
            url: 'https://www.rabbitmq.com/docs',
            type: 'docs',
            description:
                'Comprehensive docs covering quorum queues, exchanges, publisher confirms, dead-lettering, and production cluster monitoring.',
        },
        {
            title: 'Use The Index, Luke!',
            url: 'https://use-the-index-luke.com/',
            type: 'article',
            description:
                'Deep, practical guide to B-Tree internals, composite index column order, covering indexes, and reading SQL execution plans.',
        },
        {
            title: 'Designing Data-Intensive Applications (Martin Kleppmann)',
            url: 'https://dataintensive.net/',
            type: 'book',
            description:
                'Foundational engineering text explaining storage engines, replication lag, consensus, transactions, and event streaming architecture.',
        },
    ],
};
