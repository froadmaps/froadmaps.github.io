import type { TopicExplanation } from '../../../types/explanation';

export const databasesStorageExplanation: TopicExplanation = {
    topicId: 'databases-storage',
    title: 'Databases, Caching, Queues & Stateful Ops',
    subtitle:
        'How durable write-ahead logs, MVCC, connection poolers, bounded caches, partitioned event logs, and consensus-backed HA keep production data fast and uncorrupted under failure.',
    readingTimeMinutes: 26,
    mentalModel:
        'Treat every stateful system as a carefully negotiated trade-off between Durability (never losing committed writes), Latency (answering reads in milliseconds), Concurrency (serving thousands of callers without lock pile-ups), and Availability (surviving node loss without split-brain). Relational engines like PostgreSQL anchor durability on an append-only Write-Ahead Log (WAL) plus Multi-Version Concurrency Control (MVCC) so readers never block writers; connection poolers like PgBouncer protect that engine from OS process explosion; in-memory caches like Redis/Valkey absorb hot read traffic with bounded memory and explicit eviction; and message brokers like RabbitMQ or Apache Kafka decouple slow downstream work from synchronous user requests. High availability then binds everything together with continuous WAL archiving to object storage for Point-in-Time Recovery (PITR) and Raft/etcd leader leases that guarantee only one primary can ever accept writes.',
    architectureFlow: {
        title: 'Production Stateful Data Tier Architecture',
        caption:
            'Applications separate fast reads (Redis), pooled transactional writes (PgBouncer -> PostgreSQL Primary), asynchronous events (Kafka), continuous S3 WAL archiving for PITR, and HA standby replication.',
        ascii: `+----------------------------------------------------------------------------+
|                        STATELESS APPLICATION PODS                          |
|        [ API Replica 1 ]   [ API Replica 2 ]   [ Worker Replica N ]        |
+--------+-----------------------------+-----------------------------+-------+
         |                             |                             |
         | Cache-Aside (TLS)           | SQL over TLS (Port 6432)    | Async Events
         v                             v                             v
+------------------+        +---------------------+        +------------------+
|  Redis / Valkey  |        |      PgBouncer      |        |   Apache Kafka   |
|  maxmemory + LFU |        |  Transaction Pool   |        | Partitioned Log  |
|  TTL + Jitter    |        |  3000 -> 40 conns   |        |  (RF=3, acks=all)|
+------------------+        +----------+----------+        +------------------+
                                       |
                                       v
                     +----------------------------------+
                     |       PostgreSQL Primary         |
                     |  Shared Buffers + MVCC + pg_wal  |<--- HA Leader Lease
                     +-------+-----------------+--------+     (etcd / K8s API)
                             |                 |
         Streaming WAL       |                 | Continuous archive-push
         (Sync / Async)      v                 v
              +----------------------+   +-----------------------------+
              |  PostgreSQL Standby  |   |   S3 / Object Storage Repo  |
              |  Hot Read Replica &  |   |   Base Backups + WAL Files  |
              |  Failover Candidate  |   |   (30-Day Encrypted PITR)   |
              +----------------------+   +-----------------------------+`,
    },
    sections: [
        {
            id: 'storage-engines-wal-acid',
            title: 'Storage Engines, ACID, WAL & Choosing the Right Data Store',
            level: 'beginner',
            summary:
                'Why relational databases write to an append-only log before touching table files, how RPO and RTO govern backup architecture, and how to match workloads to relational, key-value, document, or object storage.',
            paragraphs: [
                'Every database faces a fundamental physics constraint: random writes scattered across gigabytes of B-Tree index and heap files on disk are slow and vulnerable to partial writes during a sudden power loss. PostgreSQL solves both durability and performance with Write-Ahead Logging (WAL). Whenever a transaction commits, PostgreSQL modifies data pages in memory (shared_buffers) and appends a compact, sequential redo record to pg_wal, flushing only that sequential WAL segment via fsync before acknowledging COMMIT to the client. Actual dirty table and index pages flush asynchronously in the background during checkpoints; if the kernel panics beforehand, PostgreSQL replays WAL on startup to reconstruct every committed change cleanly.',
                'Selecting the right persistence layer starts with access patterns and failure tolerance rather than hype. Relational databases (PostgreSQL) shine when you need strict schemas, relational joins, foreign keys, and multi-row ACID transactions. In-memory key-value stores (Redis/Valkey) deliver sub-millisecond reads and atomic counters for ephemeral caches, rate limits, and session state. Document stores suit semi-structured catalogs with flexible attributes, while S3-compatible object storage is unbeatable for immutable blobs (images, videos, exports, encrypted database backups) because it decouples blob growth from transactional database backups and RAM cache pressure.',
                'Operational reliability begins with quantifying Recovery Point Objective (RPO — how many seconds or minutes of committed writes the business can afford to lose) and Recovery Time Objective (RTO — how quickly the service must be back online). Logical dumps created with pg_dump -Fc are portable across PostgreSQL major versions and ideal for schema exports or small staging refreshes, but a nightly dump leaves up to a 24-hour RPO and slow single-table-rebuild RTO. As soon as a database carries revenue-critical state, you must pair least-privilege roles and TLS enforcement with continuous WAL archiving and automated restore drills.',
            ],
            keyTakeaways: [
                'WAL guarantees ACID durability by fsyncing sequential redo records before acknowledging COMMIT while letting dirty heap pages flush lazily.',
                'Always define explicit RPO (max data loss) and RTO (max downtime) before selecting nightly logical dumps versus continuous physical PITR.',
                'Store large binary files in object storage (S3) and keep only metadata keys in PostgreSQL to protect cache hit ratios and backup speed.',
                'Enforce least-privilege database roles (migrator, read-write, read-only) and hostssl + scram-sha-256 in pg_hba.conf from day one.',
            ],
            diagram: {
                title: 'PostgreSQL Write-Ahead Log (WAL) Commit & Checkpoint Flow',
                caption:
                    'COMMIT only waits for a fast sequential WAL fsync; random page writes to heap and index files happen asynchronously in the background.',
                ascii: `Client COMMIT
     |
     v
+-------------------------+       1. Append WAL record        +------------------+
|  PostgreSQL Backend     |---------------------------------->|   WAL Buffers    |
|  Updates page in RAM    |                                   +--------+---------+
+-----------+-------------+                                            | 2. Sequential
            |                                                          |    fsync()
            v                                                          v
+-------------------------+                                   +------------------+
|     shared_buffers      |  (dirty pages stay in RAM)        |  pg_wal/000001.. |
+-----------+-------------+                                   +--------+---------+
            |                                                          |
            | 3. Background Checkpointer (periodic)                    | 4. archive_command
            v                                                          v
+-------------------------+                                   +------------------+
|  base/ Heap & B-Tree    |                                   |  S3 WAL Archive  |
|  Data Files on Disk     |                                   |  (PITR & Replicas)|
+-------------------------+                                   +------------------+`,
            },
            example: {
                title: 'Verifying TLS Connections, Roles & WAL Settings in psql',
                language: 'sql',
                code: `-- Confirm active client connection uses TLS and check role privileges
SELECT usename, application_name, client_addr, ssl, version AS tls_version
FROM pg_stat_ssl
JOIN pg_stat_activity USING (pid)
WHERE pid = pg_backend_pid();

-- Verify core durability and archiving parameters
SELECT name, setting, unit, source
FROM pg_settings
WHERE name IN (
    'fsync',
    'synchronous_commit',
    'wal_level',
    'archive_mode',
    'max_wal_size',
    'checkpoint_completion_target'
);`,
                walkthrough:
                    'Joining pg_stat_ssl with pg_stat_activity proves that your session is actually encrypted over TLS rather than falling back to plaintext. Inspecting pg_settings shows not only the active durability parameters (never disable fsync in production) but also the source file that applied each setting.',
            },
        },
        {
            id: 'pooling-indexes-query-plans',
            title: 'Connection Pooling (PgBouncer), B-Tree Indexes & Query Plans',
            level: 'intermediate',
            summary:
                'Why thousands of direct PostgreSQL connections degrade throughput, how PgBouncer transaction pooling multiplexes load safely, and how to diagnose slow queries with EXPLAIN (ANALYZE, BUFFERS).',
            paragraphs: [
                'Unlike thread-pool databases, PostgreSQL spawns a dedicated OS backend process for every incoming TCP connection. Each idle backend consumes several megabytes of private memory, and once active backends exceed roughly 2x–4x the available CPU cores, performance collapses due to context switching, CPU cache eviction, and internal ProcArray snapshot contention during commits. Raising max_connections from 200 to 2,000 rarely solves saturation — it usually converts a connection-error incident into a total CPU meltdown or host OOM kill.',
                'PgBouncer solves this by sitting between stateless application pods and PostgreSQL as a lightweight single-threaded C event-loop proxy. In transaction pooling mode (pool_mode = transaction), PgBouncer holds thousands of cheap client sockets open while keeping a tightly bounded pool (e.g., 30–60) of real PostgreSQL server connections. As soon as an application issues COMMIT or ROLLBACK, PgBouncer immediately hands that backend connection to the next waiting client. The trade-off is that session-scoped state (LISTEN/NOTIFY, session-level advisory locks, or bare SET commands outside transactions) cannot span transactions reliably — route those specialized workloads through a separate small session-pooled endpoint.',
                'Once connections are bounded, most latency incidents stem from query execution plans and missing or poorly ordered indexes. Enable pg_stat_statements to identify queries dominating total execution time, then inspect suspects with EXPLAIN (ANALYZE, BUFFERS). Look beyond wall-clock milliseconds: compare Buffers: shared hit (served from RAM) versus shared read (fetched from OS cache or disk), and watch for Seq Scan or Rows Removed by Filter on large tables. Composite B-Tree indexes follow the leftmost-prefix rule — place equality predicates (=) before range or sort columns (>, ORDER BY) — and use partial indexes (WHERE status = \'pending\') or covering indexes (INCLUDE) to keep index trees tiny and cache-resident.',
            ],
            keyTakeaways: [
                'PostgreSQL uses one OS process per connection; keep real backend concurrency low and multiplex clients with PgBouncer in transaction mode.',
                'Always check EXPLAIN (ANALYZE, BUFFERS) — buffer reads expose hidden I/O cost even when a cached test run looks fast.',
                'In composite B-Tree indexes, put equality columns first and range/sort columns last; prune unused indexes that penalize every INSERT/UPDATE.',
                'Reserve a separate session-pooled PgBouncer alias for schema migrations, LISTEN/NOTIFY, and session advisory locks.',
            ],
            diagram: {
                title: 'PgBouncer Transaction Pooling Multiplexing',
                caption:
                    'Thousands of application connections share a small, CPU-aligned pool of PostgreSQL backends, returning each backend slot immediately on COMMIT.',
                ascii: `App Pod 1 (20 pool conns) --+
App Pod 2 (20 pool conns) --+---> +---------------------------+     +-----------------------+
...                         |     |  PgBouncer (Port 6432)    |     |  PostgreSQL Primary   |
App Pod 50 (20 pool conns)--+     |  pool_mode = transaction  |====>|  default_pool_size=40 |
  (= 1,000 client sockets)        |  max_client_conn = 3000   |     |  max_connections=100  |
                                  |  (idle clients wait cheap)|     |  (40 OS PG backends)  |
                                  +---------------------------+     +-----------------------+`,
            },
            example: {
                title: 'Profiling & Optimizing a Slow Query with EXPLAIN (ANALYZE, BUFFERS)',
                language: 'sql',
                code: `-- 1. Inspect the slow plan and buffer touches
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, customer_id, total_cents
FROM public.orders
WHERE status = 'pending'
ORDER BY created_at DESC
LIMIT 25;

-- 2. Create a targeted partial covering index without blocking writes
CREATE INDEX CONCURRENTLY idx_orders_pending_created_cov
    ON public.orders (created_at DESC)
    INCLUDE (id, customer_id, total_cents)
    WHERE status = 'pending';

-- 3. Audit unused indexes wasting disk and slowing writes
SELECT schemaname, relname AS table_name, indexrelname AS index_name,
       idx_scan, pg_size_pretty(pg_relation_size(indexrelid)) AS index_size
FROM pg_stat_user_indexes
WHERE idx_scan = 0
  AND indexrelname NOT LIKE '%_pkey'
ORDER BY pg_relation_size(indexrelid) DESC
LIMIT 15;`,
                walkthrough:
                    'A partial index restricted to WHERE status = \'pending\' indexes only the tiny fraction of active rows instead of millions of historical completed orders. Adding INCLUDE (id, customer_id, total_cents) enables an Index Only Scan so PostgreSQL answers the query without jumping back to the heap table.',
            },
        },
        {
            id: 'caching-and-async-messaging',
            title: 'In-Memory Caching (Redis/Valkey) & Async Messaging (RabbitMQ vs Kafka)',
            level: 'intermediate',
            summary:
                'How to keep Redis/Valkey predictable under memory limits without cache stampedes, and how to pick and operate RabbitMQ queues versus Apache Kafka partitioned commit logs.',
            paragraphs: [
                'Redis and its open-source Linux Foundation fork Valkey achieve tens of thousands of operations per second per core because data resides in RAM and commands execute on a single-threaded event loop without lock contention. That same architecture creates two sharp operational edges: first, any O(N) command such as KEYS *, large SMEMBERS, or synchronous DEL of a multi-megabyte hash stalls every other client until it finishes (always use SCAN and lazyfree-lazy-* directives); second, unbounded memory growth crashes the node unless you set maxmemory explicitly alongside an intentional maxmemory-policy (allkeys-lfu or allkeys-lru for pure caches, noeviction for queues and locks).',
                'Whenever a cache sits in front of a relational database, design for cache failure and synchronized expiration. In cache-aside systems, bulk-loading entries with identical TTLs creates a time bomb: when thousands of keys expire together, concurrent application workers stampede directly into PostgreSQL. Defend against stampedes by adding ±10–20% random jitter to every TTL, coalescing concurrent recomputations per key (singleflight or short mutex locks), and keeping pure ephemeral caches completely isolated from durable Redis/Valkey workloads that require AOF persistence and noeviction.',
                'When work does not need to complete inside a user\'s HTTP request (emails, webhooks, billing reconciliation, analytics fan-out), insert an asynchronous broker. RabbitMQ acts as a smart broker implementing AMQP: exchanges route messages to durable quorum queues, consumers pull and manually acknowledge (ACK) messages, and failed poison messages route cleanly to a Dead-Letter Exchange (DLX) after bounded retries. Apache Kafka instead acts as a distributed, append-only partitioned commit log: producers append immutable events keyed by entity ID (guaranteeing strict ordering within each partition), brokers retain logs on disk for days or weeks, and multiple independent consumer groups track their own offsets and can replay history at will. Because network retries occur in both systems, design every consumer to be idempotent.',
            ],
            keyTakeaways: [
                'Never mix ephemeral caches (allkeys-lfu, no persistence) and durable queues (noeviction, AOF) on the same Redis/Valkey instance.',
                'Eliminate O(N) Redis stalls by banning KEYS *, enabling lazyfree-lazy-* background frees, and checking SLOWLOG regularly.',
                'Choose RabbitMQ for task queues, flexible exchange routing, and per-message DLX retries; choose Kafka for high-throughput event streams and multi-consumer replay.',
                'Assume at-least-once delivery in distributed messaging and enforce idempotency keys in downstream consumers.',
            ],
            diagram: {
                title: 'Cache-Aside Protection & Asynchronous Broker Topology',
                caption:
                    'Hot reads terminate in Redis with jittered TTLs, while write side-effects publish asynchronously to RabbitMQ DLX queues or Kafka consumer groups.',
                ascii: `Read Path (Cache-Aside + Singleflight):
  API -> Redis GET --(HIT)--> Return in <1ms
                  \\--(MISS)--> Singleflight Lock -> PG Read Replica -> SETEX (TTL +/-15%)

Async Event & Work Queue Path:
  API -> [RabbitMQ Exchange] -> [Quorum Queue] -> Worker --(OK)--> manual ACK
                                      \\--(NACK / Max Retries)--> [Dead-Letter Queue]

  API -> [Kafka Topic: orders.events (Partitions 0..5, RF=3, acks=all)]
             |-- Consumer Group A (Billing)   -> commits offset 98210
             +-- Consumer Group B (Analytics) -> commits offset 97400 (independent replay)`,
            },
            example: {
                title: 'Inspecting Redis Memory/Latency & Kafka Consumer Group Lag',
                language: 'bash',
                code: `# 1. Inspect Redis/Valkey memory cap, fragmentation, hit ratio & evictions
redis-cli --tls --cacert /etc/valkey/tls/ca.crt INFO memory | \\
    grep -E 'used_memory_human|maxmemory_human|maxmemory_policy|mem_fragmentation_ratio'
redis-cli --tls --cacert /etc/valkey/tls/ca.crt INFO stats | \\
    grep -E 'evicted_keys|keyspace_hits|keyspace_misses'

# 2. Sample oversized keys without stalling the single-threaded event loop
redis-cli --bigkeys -i 0.1

# 3. Inspect Apache Kafka consumer group lag across all partitions
kafka-consumer-groups.sh \\
    --bootstrap-server kafka-0.internal:9092 \\
    --describe --group billing-workers`,
                walkthrough:
                    'Passing -i 0.1 to redis-cli --bigkeys inserts a 100ms pause every 100 SCAN batches so keyspace profiling does not spike latency. On Kafka, kafka-consumer-groups.sh --describe reports CURRENT-OFFSET, LOG-END-OFFSET, and LAG per partition — rising lag on a single partition usually signals a stuck consumer thread or skewed partition key.',
            },
        },
        {
            id: 'mvcc-vacuum-locks-migrations',
            title: 'MVCC Internals, Vacuum, Lock Queues & Zero-Downtime Migrations',
            level: 'advanced',
            summary:
                'How PostgreSQL MVCC creates dead tuples and XID wraparound risk, why lock queues turn tiny DDL changes into full outages, and how to run Expand-and-Contract migrations safely.',
            paragraphs: [
                'PostgreSQL implements Multi-Version Concurrency Control (MVCC) by never overwriting rows in place. Every row version (tuple) carries hidden system columns xmin (the transaction ID that created it) and xmax (the transaction ID that deleted or updated it). An UPDATE actually writes a brand-new tuple version and marks the old tuple with xmax; concurrent readers with older snapshots keep seeing the previous version without acquiring read locks. This gives exceptional read-write concurrency, but it leaves behind dead tuples that consume disk and bloat indexes until autovacuum marks their space reusable.',
                'Autovacuum performs a second mission-critical task: preventing Transaction ID (XID) wraparound. PostgreSQL transaction IDs are 32-bit unsigned integers wrapping around every ~2 billion transactions. Before a table\'s oldest unfrozen tuple approaches that horizon, autovacuum must freeze its xmin so it remains permanently visible in the past. If autovacuum falls behind — or if a forgotten idle-in-transaction session, orphaned prepared transaction, or stale replication slot pins the global xmin horizon — dead tuples cannot be reclaimed, bloat balloons, and PostgreSQL eventually halts all writes to prevent catastrophic data invisibility.',
                'Schema changes carry an equally dangerous hazard: PostgreSQL lock queues. Plain SELECT queries hold an AccessShareLock, whereas most ALTER TABLE commands request an AccessExclusiveLock that conflicts with every other lock mode. If a slow analytics query is reading the table, your ALTER TABLE waits in a FIFO queue — and every new SELECT, INSERT, and UPDATE arriving behind it stalls immediately until the whole service times out. Zero-downtime migrations neutralize this via Expand-and-Contract: always set a short lock_timeout (2s–5s) with retries, build indexes with CREATE INDEX CONCURRENTLY, add CHECK or foreign-key constraints as NOT VALID before running VALIDATE CONSTRAINT, backfill in throttled batches, and drop old columns only after every application pod stops referencing them.',
            ],
            keyTakeaways: [
                'UPDATE and DELETE in PostgreSQL create dead MVCC tuples; monitor n_dead_tup, autovacuum activity, and age(datfrozenxid) continuously.',
                'A single long-running transaction or idle-in-transaction session blocks vacuum across the entire database by pinning xmin.',
                'FIFO lock queueing means an ALTER TABLE waiting for AccessExclusiveLock blocks all incoming SELECTs behind it; always set lock_timeout.',
                'Use Expand-and-Contract, CREATE INDEX CONCURRENTLY, and NOT VALID + VALIDATE CONSTRAINT to evolve schemas with zero downtime.',
            ],
            diagram: {
                title: 'PostgreSQL FIFO Lock Queue Pile-Up',
                caption:
                    'Even a 5ms ALTER TABLE freezes the entire table if it queues behind one slow SELECT without a short lock_timeout.',
                ascii: `T=0s  [Slow Report SELECT]  ---- holds AccessShareLock (running 45s) ---->
T=2s  [ALTER TABLE DDL]     ---- WAITING for AccessExclusiveLock -------->
T=2s  [App SELECT #1..#500] ---- BLOCKED behind ALTER TABLE in FIFO queue!
T=3s  [App UPDATE #1..#200] ---- BLOCKED behind ALTER TABLE in FIFO queue!
                                 ^
                                 +-- Fix: SET LOCAL lock_timeout = '3s' aborts
                                     the waiting DDL cleanly so app traffic flows!`,
            },
            example: {
                title: 'Diagnosing Live Lock Trees & Monitoring MVCC / XID Wraparound Health',
                language: 'sql',
                code: `-- 1. Find currently blocked sessions and the exact root-blocker PIDs
SELECT a.pid,
       pg_blocking_pids(a.pid) AS blocked_by,
       a.state,
       now() - a.query_start AS wait_duration,
       left(a.query, 90) AS blocked_query
FROM pg_stat_activity a
WHERE cardinality(pg_blocking_pids(a.pid)) > 0
ORDER BY wait_duration DESC;

-- 2. Check database XID wraparound age (alert aggressively above 500M, emergency >1B)
SELECT datname,
       age(datfrozenxid) AS xid_age,
       round(100.0 * age(datfrozenxid) / 2000000000, 2) AS pct_to_wraparound
FROM pg_database
ORDER BY xid_age DESC;

-- 3. Spot tables with heavy dead-tuple bloat or stalled autovacuum
SELECT relname, n_live_tup, n_dead_tup,
       round(100.0 * n_dead_tup / NULLIF(n_live_tup + n_dead_tup, 0), 1) AS dead_pct,
       last_autovacuum
FROM pg_stat_user_tables
WHERE n_dead_tup > 50000
ORDER BY n_dead_tup DESC
LIMIT 10;`,
                walkthrough:
                    'pg_blocking_pids() instantly pinpoints which session sits at the head of a lock chain during an incident. Monitoring age(datfrozenxid) as a percentage of the 2-billion ceiling and dead_pct per table gives days of advance warning before autovacuum starvation or bloat impacts latency.',
            },
        },
        {
            id: 'replication-pitr-ha-k8s-stateful',
            title: 'Streaming Replication, PITR, HA Consensus & Kubernetes Stateful Ops',
            level: 'advanced',
            summary:
                'How physical streaming replication and continuous WAL archiving enable zero-loss failover and exact-timestamp PITR, how etcd/Kubernetes leases prevent split-brain, and how to run stateful clusters safely on Kubernetes.',
            paragraphs: [
                'Physical streaming replication continuously ships raw WAL records over TCP from the primary to one or more hot standby replicas, which replay those records in real time and serve read-only queries. By default replication is asynchronous (zero commit latency penalty, tiny RPO window if the primary dies abruptly). Enabling synchronous_commit = on or remote_apply with a quorum standby guarantees zero committed data loss (RPO = 0) at the cost of one network round-trip per commit. Physical replication slots ensure the primary retains WAL until a standby catches up — but always set max_slot_wal_keep_size so a dead replica can never pin WAL until the primary disk hits 100% and panics.',
                'Replication protects against hardware failure, not human error: an accidental DROP TABLE or bad UPDATE without a WHERE clause replicates to every standby in milliseconds. That is why every production cluster pairs streaming replication with continuous WAL archiving to immutable, versioned S3 object storage via tools like pgBackRest or Barman. During Point-in-Time Recovery (PITR), you restore the last physical base backup before the mistake and instruct PostgreSQL to replay archived WAL segments right up to a target UTC timestamp, transaction ID, or LSN — stopping cleanly one second before the destructive statement and promoting onto a new timeline.',
                'Automated failover requires solving distributed consensus so two nodes never believe they are primary simultaneously (split-brain). Patroni on VMs and CloudNativePG on Kubernetes anchor leader election to a Raft-backed Distributed Configuration Store (etcd or the Kubernetes API server) using time-bounded leases. If a primary loses contact with the consensus quorum, it fails to renew its lease and self-demotes or is fenced before a standby promotes; once the old primary returns, pg_rewind reconciles diverged WAL timelines automatically. On Kubernetes, never manage production PostgreSQL with raw hand-rolled StatefulSets when a battle-tested operator like CloudNativePG automates rolling minor upgrades, separate WAL PVCs, anti-affinity across availability zones, managed PgBouncer Poolers, and scheduled S3 backups declaratively.',
            ],
            keyTakeaways: [
                'Replication protects availability against node failure; continuous WAL archiving + PITR protects data integrity against accidental deletes and bugs.',
                'Always cap replication slots with max_slot_wal_keep_size and alert on pg_stat_archiver.failed_count to prevent primary pg_wal disk exhaustion.',
                'Consensus leader leases (Patroni + etcd or CloudNativePG + K8s API) with fencing prevent split-brain writes during network partitions.',
                'On Kubernetes, run PostgreSQL via an operator (CloudNativePG) with zone anti-affinity, dedicated WAL PVCs, and automated PITR drills.',
            ],
            diagram: {
                title: 'Consensus-Backed HA Failover & Split-Brain Fencing',
                caption:
                    'A partitioned primary cannot renew its Raft leader lease and self-demotes before the healthiest standby promotes to a new timeline.',
                ascii: `Normal Operation:
  [Primary PG (TL 1)] --renew lease (TTL 30s)--> [etcd / K8s API Quorum]
           |                                               ^
           +--- streaming WAL ---> [Standby A (sync)] -----+--- watches lease

Network Partition Hits Primary:
  1. Primary loses quorum -> lease renewal fails -> Primary self-demotes (read-only)
  2. Lease expires -> Standby A (highest LSN) acquires leader lock -> promotes (TL 2)
  3. RW Service endpoint switches to Standby A -> App reconnects via PgBouncer
  4. Old Primary reconnects -> pg_rewind aligns diverged blocks -> rejoins as Standby`,
            },
            fileTree: {
                title: 'PostgreSQL $PGDATA & S3 WAL Archive Anatomy',
                root: '/var/lib/postgresql/16/main/',
                caption:
                    'Understanding which files hold table data, WAL redo segments, archiver state, and replication markers prevents destructive recovery mistakes.',
                nodes: [
                    {
                        name: 'base',
                        comment: 'Per-database heap tables and B-Tree index relation files',
                        children: [
                            { name: '16384/', comment: 'Database OID directory containing 1GB relation segments' },
                        ],
                    },
                    {
                        name: 'pg_wal',
                        highlight: true,
                        comment: '16MB Write-Ahead Log segments (NEVER delete manually!)',
                        children: [
                            { name: '0000000100000004000000A1', comment: 'Active sequential WAL segment' },
                            {
                                name: 'archive_status',
                                comment: 'Marker files tracking WAL upload state',
                                children: [
                                    { name: '0000000100000004000000A0.done', comment: 'Successfully archived to S3' },
                                    { name: '0000000100000004000000A1.ready', comment: 'Queued for archive_command' },
                                ],
                            },
                        ],
                    },
                    { name: 'pg_xact', comment: 'Transaction commit/abort status bits (CLOG)' },
                    { name: 'pg_replslot', comment: 'Persistent physical & logical replication slot metadata' },
                    { name: 'postgresql.auto.conf', highlight: true, comment: 'ALTER SYSTEM & PITR recovery settings (highest precedence)' },
                    { name: 'standby.signal', comment: 'Presence boots PostgreSQL in continuous standby recovery mode' },
                ],
            },
            example: {
                title: 'Inspecting Streaming Replication Lag, CloudNativePG Status & Running PITR',
                language: 'bash',
                code: `# 1. Check streaming replication state and byte/time lag on the Primary
psql -c "SELECT client_addr, state, sync_state,
                pg_wal_lsn_diff(pg_current_wal_lsn(), replay_lsn) AS replay_lag_bytes,
                replay_lag
         FROM pg_stat_replication;"

# 2. Inspect CloudNativePG HA cluster health, primary, replication lag & backups
kubectl cnpg status orders-pg -n prod-data

# 3. Inspect pgBackRest S3 repository backups & oldest/newest archived WAL
sudo -u postgres pgbackrest --stanza=orders-prod info

# 4. Execute exact-timestamp Point-in-Time Recovery to 2s before an accidental DROP
sudo -u postgres pgbackrest --stanza=orders-prod \\
    --delta --type=time \\
    --target="2026-06-14 14:22:05+00" \\
    --target-action=promote restore`,
                walkthrough:
                    'Checking replay_lag_bytes alongside replay_lag distinguishes a genuinely lagging replica from an idle primary. On Kubernetes, kubectl cnpg status summarizes the primary pod, synchronous standby state, WAL archive health, and latest backup timestamp in one view, while pgbackrest --type=time restores cleanly to any second within your WAL retention window.',
            },
        },
    ],
    commandCheatsheet: [
        {
            id: 'cmd-psql',
            command: 'psql "postgresql://svc_app@db.internal:5432/orders?sslmode=verify-full" -c "\\dt+"',
            category: 'PostgreSQL & SQL',
            level: 'beginner',
            description:
                'Interactive and scriptable PostgreSQL client for running SQL, enforcing strict TLS verification, and inspecting schemas, roles, and sizes.',
            flags: [
                { flag: '-c <sql>', meaning: 'Execute a single SQL statement or meta-command and exit.' },
                { flag: '-v ON_ERROR_STOP=1', meaning: 'Abort immediately with non-zero exit code on the first SQL error (essential in CI/scripts).' },
                { flag: '\\dt+ / \\di+ / \\du', meaning: 'List tables with sizes, indexes with sizes, and database roles/attributes.' },
                { flag: '\\x auto', meaning: 'Automatically switch to expanded vertical display for wide catalog queries.' },
            ],
            exampleOutput: `                              List of relations
 Schema |   Name    | Type  |      Owner      | Persistence |  Size  | Description
--------+-----------+-------+-----------------+-------------+--------+-------------
 public | invoices  | table | orders_migrator | permanent   | 412 MB |
 public | orders    | table | orders_migrator | permanent   | 2.4 GB |`,
            whenToUse:
                'Daily PostgreSQL inspection, verifying TLS connectivity, running scripted health checks, and inspecting table/index footprints.',
        },
        {
            id: 'cmd-pg-dump',
            command: 'pg_dump -Fc -Z zstd:6 --no-owner --lock-wait-timeout=15000 -f orders.dump "$DATABASE_URL"',
            category: 'Backups & PITR',
            level: 'beginner',
            description:
                'Creates a consistent, compressed logical backup archive of a single PostgreSQL database suitable for parallel pg_restore verification.',
            flags: [
                { flag: '-Fc', meaning: 'Custom binary archive format supporting selective table restore and parallel pg_restore -j.' },
                { flag: '-Z zstd:6', meaning: 'Compress archive with Zstandard level 6 (PostgreSQL 16+).' },
                { flag: '--no-owner', meaning: 'Omit ownership commands so archives restore cleanly into staging or different role names.' },
                { flag: '--lock-wait-timeout=15000', meaning: 'Fail fast after 15s instead of waiting indefinitely behind DDL locks.' },
            ],
            exampleOutput: `pg_restore --list orders.dump | head -n 6
; Archive created at 2026-06-14 02:15:02 UTC
;     dbname: orders
;     TOC Entries: 48
;     Compression: zstd
218; 1259 16390 TABLE public orders orders_migrator`,
            whenToUse:
                'Logical exports, pre-upgrade snapshots, cross-major-version migrations, and automated restore verification drills.',
        },
        {
            id: 'cmd-redis-cli-info',
            command: 'redis-cli --tls --cacert /etc/valkey/ca.crt INFO memory',
            category: 'Redis / Valkey',
            level: 'beginner',
            description:
                'Queries live Redis/Valkey server telemetry including memory consumption, configured maxmemory cap, eviction policy, and fragmentation ratio.',
            flags: [
                { flag: 'INFO memory / stats', meaning: 'Print memory usage, maxmemory policy, hit/miss counters, and evicted_keys.' },
                { flag: '--tls --cacert <path>', meaning: 'Connect over encrypted TLS and verify server identity against the CA bundle.' },
                { flag: '--latency-history', meaning: 'Continuously sample event-loop PING latency to detect micro-stalls.' },
                { flag: 'PING', meaning: 'Quick liveness probe returning PONG.' },
            ],
            exampleOutput: `# Memory
used_memory_human:4.82G
used_memory_rss_human:5.31G
maxmemory_human:6.00G
maxmemory_policy:allkeys-lfu
mem_fragmentation_ratio:1.10`,
            whenToUse:
                'First check during cache latency incidents, memory alerts, or before scaling a Redis/Valkey node.',
        },
        {
            id: 'cmd-rabbitmqctl',
            command: 'rabbitmqctl list_queues name type messages_ready messages_unacknowledged consumers',
            category: 'Queues & Diagnostics',
            level: 'beginner',
            description:
                'Lists RabbitMQ queues with queue type (quorum vs classic), backlog depth, unacknowledged in-flight messages, and active consumer count.',
            flags: [
                { flag: 'list_queues <cols>', meaning: 'Display selected metrics for every queue in the vhost.' },
                { flag: '-p <vhost>', meaning: 'Target a specific RabbitMQ virtual host.' },
                { flag: 'cluster_status', meaning: 'Inspect cluster node membership, partitions, and disk/memory alarms.' },
                { flag: 'list_unresponsive_queues', meaning: 'Detect stalled queue leaders under heavy cluster pressure.' },
            ],
            exampleOutput: `Timeout: 60.0 seconds ...
Listing queues for vhost / ...
name         type    messages_ready  messages_unacknowledged  consumers
orders.work  quorum  142             24                       6
orders.dlq   quorum  3               0                        0`,
            whenToUse:
                'Check whether workers are keeping up with incoming tasks, spot stuck unacknowledged messages, and monitor dead-letter queue growth.',
        },
        {
            id: 'cmd-explain-analyze-buffers',
            command: 'psql -c "EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM orders WHERE status = \'pending\' LIMIT 25;"',
            category: 'PostgreSQL & SQL',
            level: 'intermediate',
            description:
                'Executes a query and prints actual row counts, per-node timings, index usage, and exact shared buffer hits/reads.',
            flags: [
                { flag: 'ANALYZE', meaning: 'Actually run the query to report real execution times and row counts (wrap DML in BEGIN; ... ROLLBACK;).' },
                { flag: 'BUFFERS', meaning: 'Report shared/temp/local 8KB blocks hit in RAM vs read from disk/OS cache.' },
                { flag: 'SETTINGS', meaning: 'Include non-default planner settings affecting the chosen plan.' },
                { flag: 'FORMAT JSON', meaning: 'Emit machine-readable plan output for visualizers like Dalibo explain.' },
            ],
            exampleOutput: `Limit  (cost=0.43..14.82 rows=25 width=48) (actual time=0.042..0.118 rows=25 loops=1)
  Buffers: shared hit=12
  ->  Index Only Scan using idx_orders_pending_created_cov on orders  (actual time=0.041..0.112 rows=25 loops=1)
        Heap Fetches: 0
        Buffers: shared hit=12
Planning Time: 0.140 ms
Execution Time: 0.145 ms`,
            whenToUse:
                'Whenever pg_stat_statements flags a slow or high-I/O query and you need ground-truth evidence before adding or rewriting an index.',
        },
        {
            id: 'cmd-pgbouncer-pools',
            command: 'psql -h 127.0.0.1 -p 6432 -U pgbouncer_admin pgbouncer -c "SHOW POOLS; SHOW STATS;"',
            category: 'PostgreSQL & SQL',
            level: 'intermediate',
            description:
                'Connects to PgBouncer\'s virtual admin database to inspect client/server pool utilization, queued wait counts, and transaction throughput.',
            flags: [
                { flag: 'SHOW POOLS', meaning: 'Display cl_active, cl_waiting, sv_active, sv_idle, and maxwait per database/user pool.' },
                { flag: 'SHOW STATS', meaning: 'Show average transaction time, query time, and requests/sec per database.' },
                { flag: 'SHOW DATABASES', meaning: 'Verify configured pool_size, reserve_pool, and current server connection counts.' },
                { flag: 'RELOAD', meaning: 'Reload pgbouncer.ini without dropping active client connections.' },
            ],
            exampleOutput: `database    | user          | cl_active | cl_waiting | sv_active | sv_idle | maxwait
------------+---------------+-----------+------------+-----------+---------+--------
orders_prod | svc_orders_app|       642 |          0 |        28 |      12 |       0
pgbouncer   | pgbouncer_adm |         1 |          0 |         0 |       0 |       0`,
            whenToUse:
                'Monitor connection multiplexing efficiency and catch saturation early: sustained cl_waiting > 0 or rising maxwait means backend queries are too slow or pool_size is undersized.',
        },
        {
            id: 'cmd-redis-slowlog-bigkeys',
            command: 'redis-cli --bigkeys -i 0.1 && redis-cli SLOWLOG GET 10',
            category: 'Redis / Valkey',
            level: 'intermediate',
            description:
                'Samples keyspace size distribution safely with pacing and retrieves the slowest commands executed on the Redis/Valkey event loop.',
            flags: [
                { flag: '--bigkeys -i 0.1', meaning: 'Scan keyspace for largest keys per data type, sleeping 0.1s per 100 SCAN iterations.' },
                { flag: '--hotkeys', meaning: 'Sample most frequently accessed keys (requires allkeys-lfu or volatile-lfu policy).' },
                { flag: 'SLOWLOG GET <N>', meaning: 'Return the N most recent commands exceeding slowlog-log-slower-than microseconds.' },
                { flag: 'LATENCY DOCTOR', meaning: 'Print automated diagnosis of fork(), AOF fsync, or slow-command latency spikes.' },
            ],
            exampleOutput: `1) 1) (integer) 482
   2) (integer) 1749910421
   3) (integer) 42810
   4) 1) "SMEMBERS"
      2) "tenant:9921:active_sessions"`,
            whenToUse:
                'Diagnose sudden p99 Redis latency spikes, memory hotspots, or event-loop blocking caused by huge collections or O(N) commands.',
        },
        {
            id: 'cmd-kafka-consumer-groups',
            command: 'kafka-consumer-groups.sh --bootstrap-server kafka-0.internal:9092 --describe --group billing-workers',
            category: 'Queues & Diagnostics',
            level: 'intermediate',
            description:
                'Displays partition assignment, committed offsets, log-end offsets, and consumer lag for an Apache Kafka consumer group.',
            flags: [
                { flag: '--describe --group <id>', meaning: 'Inspect per-partition offsets, lag, and owning consumer host.' },
                { flag: '--members --verbose', meaning: 'List active consumer group members and their assigned partitions.' },
                { flag: '--reset-offsets --to-datetime', meaning: 'Safely rewind or advance offsets for a stopped consumer group during replay.' },
                { flag: '--command-config <file>', meaning: 'Pass TLS/SASL authentication properties for secured clusters.' },
            ],
            exampleOutput: `GROUP           TOPIC         PARTITION  CURRENT-OFFSET  LOG-END-OFFSET  LAG    CONSUMER-ID
billing-workers orders.events 0          1842910         1842912         2      billing-0-a91f
billing-workers orders.events 1          1840120         1854900         14780  billing-1-c38d
billing-workers orders.events 2          1843005         1843005         0      billing-2-e102`,
            whenToUse:
                'Investigate delayed event processing, detect hot-key partition skew (like partition 1 lagging above), or verify offset replay progress.',
        },
        {
            id: 'cmd-pg-blocking-pids',
            command: 'psql -c "SELECT pid, pg_blocking_pids(pid), wait_event, now()-query_start AS age, left(query,70) FROM pg_stat_activity WHERE cardinality(pg_blocking_pids(pid)) > 0;"',
            category: 'PostgreSQL & SQL',
            level: 'advanced',
            description:
                'Exposes live PostgreSQL lock contention chains by listing every blocked backend alongside the exact PID(s) holding the conflicting lock.',
            flags: [
                { flag: 'pg_blocking_pids(pid)', meaning: 'Built-in function returning an array of PIDs directly blocking the given session.' },
                { flag: 'pg_cancel_backend(pid)', meaning: 'Gracefully cancel the active query on a blocking PID without killing its session.' },
                { flag: 'pg_terminate_backend(pid)', meaning: 'Terminate an entire hung or idle-in-transaction backend connection.' },
                { flag: 'wait_event_type / wait_event', meaning: 'Distinguish Lock waits from LWLock, IO, or ClientRead waits.' },
            ],
            exampleOutput: `  pid  | pg_blocking_pids | wait_event |   age    | left
-------+------------------+------------+----------+--------------------------------------------------
 29411 | {28104}          | relation   | 00:00:38 | ALTER TABLE orders ADD COLUMN region text
 29502 | {29411}          | relation   | 00:00:36 | SELECT id, status FROM orders WHERE id = $1
 29518 | {29411}          | relation   | 00:00:35 | UPDATE orders SET status = $1 WHERE id = $2`,
            whenToUse:
                'Immediate first query during a sudden database stall or failed migration to identify and cancel the root blocker safely.',
        },
        {
            id: 'cmd-pgbackrest-pitr',
            command: 'sudo -u postgres pgbackrest --stanza=orders-prod info',
            category: 'Backups & PITR',
            level: 'advanced',
            description:
                'Audits pgBackRest backup inventory, backup sizes, encryption status, and continuous WAL archive coverage for Point-in-Time Recovery.',
            flags: [
                { flag: 'info --output=json', meaning: 'Emit machine-readable backup and WAL window status for monitoring alerts.' },
                { flag: 'check', meaning: 'Verify primary configuration and end-to-end WAL archive push to object storage.' },
                { flag: '--type=full / --type=diff', meaning: 'Trigger a full or differential physical backup manually.' },
                { flag: '--delta --type=time --target=... restore', meaning: 'Execute fast checksum-delta PITR recovery to an exact UTC timestamp.' },
            ],
            exampleOutput: `stanza: orders-prod
    status: ok
    cipher: aes-256-cbc
    db (current)
        wal archive min/max (16): 000000010000001200000001/00000001000000150000008C
        full backup: 20260614-020001F
            timestamp start/stop: 2026-06-14 02:00:01+00 / 2026-06-14 02:11:44+00
            database size: 184.2GB, backup size: 41.6GB`,
            whenToUse:
                'Verify backup health before risky upgrades, audit continuous PITR recovery windows, and execute disaster recovery restores.',
        },
        {
            id: 'cmd-pg-mvcc-xid-audit',
            command: 'psql -c "SELECT datname, age(datfrozenxid) AS xid_age FROM pg_database ORDER BY 2 DESC;"',
            category: 'PostgreSQL & SQL',
            level: 'advanced',
            description:
                'Audits PostgreSQL transaction ID (XID) age across databases to detect autovacuum freeze lag long before the 2-billion XID wraparound ceiling.',
            flags: [
                { flag: 'age(datfrozenxid)', meaning: 'Transactions elapsed since the oldest unfrozen tuple in each database.' },
                { flag: 'age(relfrozenxid)', meaning: 'Per-table XID age in pg_class to pinpoint the exact table blocking wraparound freeze.' },
                { flag: 'pg_stat_progress_vacuum', meaning: 'Live phase, scanned heap blocks, and dead-tuple progress of active VACUUM workers.' },
                { flag: 'VACUUM (FREEZE, VERBOSE)', meaning: 'Aggressively freeze old tuples on a table without blocking reads or writes.' },
            ],
            exampleOutput: `  datname  |  xid_age
-----------+-----------
 orders    | 184220915
 postgres  |   4112040
 template1 |   4112040`,
            whenToUse:
                'Weekly capacity reviews and emergency bloat/wraparound triage on high-write PostgreSQL databases.',
        },
        {
            id: 'cmd-ha-cnpg-patroni-status',
            command: 'kubectl cnpg status orders-pg -n prod-data',
            category: 'Queues & Diagnostics',
            level: 'advanced',
            description:
                'Reports full HA cluster topology, current primary, synchronous replica status, WAL archiving health, and replication lag on CloudNativePG (equivalent to patronictl list on VM clusters).',
            flags: [
                { flag: 'status <cluster>', meaning: 'Show primary, ready replicas, last WAL archived, and active backup status.' },
                { flag: 'promote <cluster> <pod>', meaning: 'Perform a controlled manual switchover to a healthy replica.' },
                { flag: 'fencing on / off <cluster> <pod>', meaning: 'Fence a suspect instance to prevent split-brain during manual maintenance.' },
                { flag: 'patronictl -c /etc/patroni.yml list', meaning: 'VM/bare-metal equivalent showing Leader/Replica roles, timelines, and lag in MB.' },
            ],
            exampleOutput: `Cluster Summary
Name:                orders-pg
Current Primary:     orders-pg-1
Instances:           3 (Ready: 3)
Continuous Backup:   Working (Last Archived WAL: 000000020000001A0000004F)

Instances status
Name         Current LSN  Replication role    Status  QoS         Node
----         -----------  ----------------    ------  ---         ----
orders-pg-1  1A/4F000148  Primary             OK      Guaranteed  node-az-a
orders-pg-2  1A/4F000148  Standby (sync)      OK      Guaranteed  node-az-b
orders-pg-3  1A/4F000148  Standby (async)     OK      Guaranteed  node-az-c`,
            whenToUse:
                'Verify HA quorum health before node drains or upgrades, monitor replication lag, and validate controlled failovers.',
        },
    ],
    comparisons: [
        {
            title: 'PgBouncer Pooling Modes: Session vs Transaction vs Statement',
            columns: ['Pooling Mode', 'Server Connection Lifecycle', 'Compatibility & Production Tradeoffs'],
            rows: [
                [
                    'Session Pooling',
                    'Server backend is pinned to one client from TCP connect until disconnect.',
                    '100% SQL compatibility (temp tables, LISTEN/NOTIFY, session SET), but minimal multiplexing — mostly acts as a TLS/connection buffer.',
                ],
                [
                    'Transaction Pooling',
                    'Server backend is assigned on BEGIN/statement and returned immediately on COMMIT or ROLLBACK.',
                    '10x–50x connection multiplexing and the standard OLTP default. Incompatible with LISTEN/NOTIFY, session advisory locks, and session-level SET; supports prepared statements on PgBouncer 1.21+.',
                ],
                [
                    'Statement Pooling',
                    'Server backend is returned to the pool after every individual SQL statement.',
                    'Breaks multi-statement BEGIN/COMMIT transactions completely; only viable for rare read-only autocommit workloads.',
                ],
                [
                    'Recommended Setup',
                    'Primary RW endpoint in transaction mode + tiny secondary alias in session mode.',
                    'Run 99% of API traffic through transaction pooling while routing schema migrations and LISTEN/NOTIFY workers to the dedicated session-pooled alias.',
                ],
            ],
        },
        {
            title: 'Redis / Valkey Persistence: RDB Snapshots vs AOF Log',
            columns: ['Dimension', 'RDB (Point-in-Time Snapshot)', 'AOF (Append-Only File)'],
            rows: [
                [
                    'Durability & RPO',
                    'Minutes of potential data loss between scheduled save intervals.',
                    'Up to ~1 second RPO with appendfsync everysec (or 0 loss with always at high latency cost).',
                ],
                [
                    'Disk I/O & fork() cost',
                    'Periodic fork() writes entire dataset snapshot; copy-on-write spikes RAM under heavy writes.',
                    'Continuous sequential append; periodic background BGREWRITEAOF compacts log using fork().',
                ],
                [
                    'Restart recovery speed',
                    'Very fast — loads compact binary memory representation directly.',
                    'Slower unless aof-use-rdb-preamble yes is enabled (combines fast RDB base + short AOF tail).',
                ],
                [
                    'File size on disk',
                    'Compact binary snapshot.',
                    'Larger than RDB until background rewrite compacts superseded mutations.',
                ],
                [
                    'Best-fit workload',
                    'Warm caches and fast backup snapshots where losing a few minutes of writes is acceptable.',
                    'Durable queues, rate-limit state, or session stores paired with maxmemory-policy noeviction.',
                ],
            ],
        },
        {
            title: 'Message Brokers vs Event Logs: RabbitMQ vs Apache Kafka',
            columns: ['Dimension', 'RabbitMQ (Smart Broker / AMQP)', 'Apache Kafka (Distributed Commit Log)'],
            rows: [
                [
                    'Retention & replay',
                    'Deletes messages once consumers ACK; no built-in historical replay.',
                    'Retains immutable logs on disk by time or size; any consumer group can rewind offsets and replay.',
                ],
                [
                    'Routing & topology',
                    'Rich broker-side routing via direct, topic, fanout, and headers exchanges.',
                    'Simple topic + partition routing; consumers filter or route downstream.',
                ],
                [
                    'Ordering guarantees',
                    'Best-effort FIFO per single-consumer queue; redeliveries can reorder.',
                    'Strict total ordering guaranteed per partition when keyed by entity ID.',
                ],
                [
                    'Throughput & scaling',
                    'Tens of thousands of msg/s; scales via multiple queues and quorum replication.',
                    'Hundreds of thousands to millions of msg/s via sequential disk I/O, zero-copy, and partitions.',
                ],
                [
                    'Backpressure & retries',
                    'First-class per-message ACK/NACK, prefetch QoS, TTL retries, and Dead-Letter Exchanges.',
                    'Consumers manage retry topics and dead-letter topics explicitly in application code.',
                ],
                [
                    'Ideal use cases',
                    'Background job queues, complex routing, RPC workflows, priority tasks.',
                    'Event-driven microservices, CDC streaming, audit logs, real-time analytics pipelines.',
                ],
            ],
        },
    ],
    commonPitfalls: [
        {
            mistake: 'Raising PostgreSQL max_connections to 1,000+ instead of deploying PgBouncer.',
            whyItHappens:
                'When apps hit "too many clients already", bumping max_connections looks like a quick config fix. Because PostgreSQL allocates a full OS process per connection, hundreds of active backends thrash CPU caches, balloon RAM usage, and contend on snapshot locks until throughput collapses.',
            betterPractice:
                'Keep PostgreSQL max_connections modest (100–300), deploy PgBouncer in transaction pooling mode with default_pool_size aligned to CPU cores (2x–4x cores), and enforce idle_in_transaction_session_timeout.',
        },
        {
            mistake: 'Running ALTER TABLE migrations in production without setting lock_timeout.',
            whyItHappens:
                'A metadata DDL change that takes 5ms in staging can queue behind a single long-running SELECT in production. PostgreSQL\'s FIFO lock queue then blocks every incoming SELECT and UPDATE behind the waiting AccessExclusiveLock, causing a full application outage within seconds.',
            betterPractice:
                'Require SET LOCAL lock_timeout = \'3s\' with automatic retry backoff in every migration runner, use CREATE INDEX CONCURRENTLY, add constraints NOT VALID before validating, and follow Expand-and-Contract.',
        },
        {
            mistake: 'Deleting files inside pg_wal/ manually when a primary disk reaches 100%.',
            whyItHappens:
                'Under pager pressure, engineers see pg_wal consuming tens of gigabytes and try to free space with rm. Removing unarchived or uncheckpointed WAL segments destroys crash recovery metadata and can leave the database unstartable or silently corrupted.',
            betterPractice:
                'Diagnose the cause instead: inspect pg_replication_slots for inactive slots (drop abandoned slots cleanly via pg_drop_replication_slot) and fix failing archive_command targets in pg_stat_archiver. Always configure max_slot_wal_keep_size proactively.',
        },
        {
            mistake: 'Assuming backups work because the cron job exits 0 — without ever running restore drills.',
            whyItHappens:
                'Backup scripts can silently upload empty dumps, miss global roles, suffer broken encryption keys, or archive corrupted WAL chains while returning exit code 0. Discovering a broken backup during a real outage turns a 20-minute recovery into catastrophic data loss.',
            betterPractice:
                'Automate weekly restore verification into an ephemeral database instance (checking row counts, pg_restore exit status, and PITR timeline promotion) and alert on pg_stat_archiver failures and backup age.',
        },
        {
            mistake: 'Sharing one Redis/Valkey instance for both ephemeral caches and durable queues or locks.',
            whyItHappens:
                'Caches require an eviction policy (allkeys-lfu) and benefit from disabling disk persistence, whereas queues and distributed locks require noeviction and AOF durability. Combining them means either cache pressure silently evicts queued jobs and locks, or noeviction causes cache writes to throw OOM errors.',
            betterPractice:
                'Isolate ephemeral caches from durable state/queues into separate Redis/Valkey instances with tailored maxmemory, eviction policies, persistence settings, and independent monitoring alerts.',
        },
    ],
};
