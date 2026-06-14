/* ============================================================
   DDIA Interactive Guide — Deep content & learning data
   Attaches per-chapter EXTRAS (nutshell, deep dives, flashcards,
   quizzes) + a GLOSSARY to the BOOK object defined in content.js.
   Rendered by app.js after each chapter's main html.
   ============================================================ */

BOOK.extras = {
  /* =====================================================================
     CHAPTER 1 — Reliable, Scalable & Maintainable
     ===================================================================== */
  ch1: {
    nutshell: "Judge every data system on three axes — <b>Reliability</b> (tolerate faults), <b>Scalability</b> (cope with growth), and <b>Maintainability</b> (stay workable over time). There is no universal architecture; you engineer for <i>your</i> load.",
    deepDives: [
      {
        icon: "🐦",
        title: "The Twitter fan-out problem, with real numbers",
        html: `
          <p>Twitter's defining scaling challenge is not the tweet rate — it's the <b>fan-out</b>. The headline figures from the book:</p>
          <ul>
            <li><b>Post tweet:</b> ~4,600 requests/sec on average, over <b>12,000/sec</b> at peak.</li>
            <li><b>Home timeline reads:</b> ~<b>300,000 requests/sec</b> — about 65× more reads than writes.</li>
          </ul>
          <p>Approach 1 (read-time merge) makes each timeline load run a heavy join across everyone you follow. Approach 2 (write-time fan-out) precomputes each user's home timeline cache, so reads are cheap lookups — but a single tweet may need to be written into <b>tens of millions</b> of caches. A celebrity with 30M followers would trigger 30M writes for one tweet.</li></p>
          <p><b>The resolution is hybrid:</b> ordinary users are fanned out at write time; a handful of celebrities are merged in at read time. The key load parameter was never raw tweet volume — it was the <b>distribution of followers per user</b>.</p>
        `
      },
      {
        icon: "📉",
        title: "Why percentiles beat averages (tail latency)",
        html: `
          <p>The <b>arithmetic mean</b> hides outliers. Use <b>percentiles</b> on a sorted list of response times:</p>
          <ul>
            <li><b>p50 (median):</b> the typical experience — half of requests are faster.</li>
            <li><b>p95 / p99 / p999:</b> the tail — your slowest 5%, 1%, 0.1%.</li>
          </ul>
          <p>Tails matter commercially: at Amazon, the customers with the <b>slowest</b> requests often have the most data because they've bought the most — they're the most valuable. Amazon describes response-time requirements in terms of the <b>99.9th percentile</b>, even though it affects only 1 in 1,000 requests, because experiments showed a 100ms slowdown reduced sales by ~1%.</p>
          <p><b>Tail latency amplification:</b> if a single user request fans out to many backend calls, the request is only as fast as its <i>slowest</i> backend. Touch 100 backends where 1% are slow, and you'll hit a slow one almost every time. Percentiles are also vital for <b>SLOs/SLAs</b> — and beware that high-percentile measurement is itself expensive (use efficient algorithms like forward decay, t-digest, or HdrHistogram, never naively averaging percentiles across machines).</p>
        `
      },
      {
        icon: "🛡️",
        title: "Faults vs failures — and deliberately breaking things",
        html: `
          <p>A <b>fault</b> is one component deviating from spec; a <b>failure</b> is the system as a whole stopping. You can't reduce the probability of a fault to zero, so design <b>fault-tolerance</b> so faults don't escalate to failures.</p>
          <p><b>Hardware faults</b> are mostly independent and handled with redundancy (RAID, dual PSUs, hot-swappable parts). As fleets grow, multi-machine software fault tolerance is added so whole machines can be rebooted/replaced freely.</p>
          <p><b>Software faults</b> are the scary ones — they're <i>correlated</i>: a leap-second bug, a runaway process exhausting a shared resource, or a bad input that crashes every replica at once. <b>Human errors</b> are the single biggest cause of outages; mitigate with good abstractions and sandboxed environments, thorough testing, fast rollback, detailed telemetry, and good management/training.</p>
          <p>Counter-intuitively, you should <b>deliberately induce faults</b> in production (Netflix's <b>Chaos Monkey</b>) to keep fault-tolerance machinery constantly exercised — untested recovery code <i>is</i> broken code.</p>
        `
      }
    ],
    flashcards: [
      { front: "Reliability", back: "Continuing to work <b>correctly</b> (right function, acceptable performance) even when faults occur. A fault-tolerant system prevents faults from becoming failures." },
      { front: "Fault vs Failure", back: "A <b>fault</b> = one component deviating from spec. A <b>failure</b> = the whole system stops serving users. Goal: stop faults from cascading into failures." },
      { front: "Scalability", back: "Not a binary label — it's the system's ability to cope as <b>load grows</b>. Describe load with parameters; describe performance with percentiles." },
      { front: "Load parameter", back: "A number that characterises load for <i>your</i> system: requests/sec, read:write ratio, active users, cache hit rate, fan-out distribution." },
      { front: "p99 / tail latency", back: "The response time below which 99% of requests fall. The tail reflects your unhappiest (often most valuable) users; it's amplified by fan-out." },
      { front: "Maintainability", back: "Three principles: <b>Operability</b> (easy to run), <b>Simplicity</b> (manage complexity), <b>Evolvability</b> (easy to change). Most cost is in maintenance, not initial build." }
    ],
    quiz: [
      { q: "Why does the book prefer percentiles (p99) over the mean for response times?", options: ["Percentiles are cheaper to compute", "The mean is hidden by a few slow outliers and doesn't show the tail users actually feel", "The mean cannot be calculated for latencies", "Percentiles ignore slow requests"], answer: 1, explain: "A handful of slow requests drags the mean around and hides the experience of the slowest users. Percentiles expose the tail directly." },
      { q: "In Twitter's design, which load parameter mattered most?", options: ["Total number of tweets per day", "The distribution of followers per user", "Average tweet length", "Number of datacenters"], answer: 1, explain: "Fan-out cost is driven by how many followers each user has — celebrities with millions of followers force a hybrid approach." },
      { q: "What is the difference between a fault and a failure?", options: ["They are synonyms", "A fault is a component deviating from spec; a failure is the whole system stopping", "A failure is smaller than a fault", "A fault only applies to hardware"], answer: 1, explain: "Fault tolerance is about preventing individual faults from escalating into a system-wide failure." },
      { q: "Which is NOT one of the three maintainability principles?", options: ["Operability", "Simplicity", "Evolvability", "Profitability"], answer: 3, explain: "The three are Operability, Simplicity, and Evolvability. Profitability is not one of them." }
    ]
  },

  /* =====================================================================
     CHAPTER 2 — Data Models & Query Languages
     ===================================================================== */
  ch2: {
    nutshell: "The data model shapes how you <i>think</i>. <b>Relational</b> excels at many-to-many and joins; <b>document</b> wins on locality for tree-shaped data; <b>graph</b> models thrive when many-to-many relationships are the point. Models are converging.",
    deepDives: [
      {
        icon: "📄",
        title: "Document model: schema-on-read & data locality",
        html: `
          <p>Document databases (MongoDB, CouchDB, RethinkDB) store self-contained JSON/BSON trees. Their strengths and weaknesses are mirror images of relational:</p>
          <ul>
            <li><b>Schema-on-read</b> (schema is implicit, interpreted at read time) vs relational's <b>schema-on-write</b> (enforced at write). Analogous to dynamic vs static typing — flexible vs more guarantees. Great when items are heterogeneous or the structure comes from an external system.</li>
            <li><b>Storage locality:</b> the whole document is fetched in one read — ideal if your app needs the entire thing at once. But it's a downside if you usually need only a small part of a large document, since the DB loads it all.</li>
            <li><b>The killer weakness</b> is many-to-many relationships and joins. Document DBs have weak join support, pushing the work into application code (multiple queries / N+1 problems).</li>
          </ul>
          <p>Schema changes differ too: adding a field in a document DB is "just start writing the new field"; in a relational DB it's an <code>ALTER TABLE</code> (usually fast in modern engines, but historically feared) plus a possible backfill <code>UPDATE</code>.</p>
        `
      },
      {
        icon: "🕸️",
        title: "Graph models: property graphs, triple-stores & query languages",
        html: `
          <p>When many-to-many is everywhere, model data as <b>vertices and edges</b>. Two flavours:</p>
          <ul>
            <li><b>Property graph</b> (Neo4j, Titan, InfiniteGraph): vertices and edges each carry properties; edges have labels and direction. Queried with <b>Cypher</b> (declarative) or imperatively with Gremlin.</li>
            <li><b>Triple-store</b> (Datomic, AllegroGraph): everything is a <code>(subject, predicate, object)</code> triple. Tied to the Semantic Web's <b>RDF</b> model and queried with <b>SPARQL</b>.</li>
          </ul>
          <p>The power is declarative <b>path traversal</b>: "find people who emigrated from the US to Europe" is a fixed query that follows <code>born_in</code>/<code>lives_in</code> edges through any number of <code>within</code> hops — something painful in SQL (it needs recursive common table expressions, <code>WITH RECURSIVE</code>). <b>Datalog</b> is an older, elegant rule-based query language that underlies several of these.</p>
          <p>Historical echo: the 1970s <b>network (CODASYL)</b> and <b>hierarchical (IMS)</b> models forced manual access-path navigation. Relational won precisely because the <b>query optimizer</b> freed developers from choosing access paths — a lesson worth remembering.</p>
        `
      },
      {
        icon: "🔀",
        title: "Convergence & declarative vs imperative queries",
        html: `
          <p>The models are <b>converging</b>: PostgreSQL, MySQL and SQL Server now have first-class JSON; document DBs like RethinkDB add relational-style joins. A hybrid relational-document approach is becoming the mainstream sweet spot.</p>
          <p><b>Declarative</b> query languages (SQL, Cypher, relational algebra) say <i>what</i> you want, not <i>how</i> — letting the optimizer pick the strategy, exploit indexes, parallelise across cores, and improve without changing your query. <b>Imperative</b> code (and old navigational models) hard-codes the access path. This is why MapReduce-style querying (e.g. MongoDB's <code>map</code>/<code>reduce</code>, halfway between the two) is more awkward than a declarative aggregation pipeline. The same declarative idea even powers CSS selectors and React's DOM.</p>
        `
      }
    ],
    flashcards: [
      { front: "Impedance mismatch", back: "The awkward translation layer between object-oriented application code and relational tables — what ORMs try to paper over." },
      { front: "Schema-on-read", back: "Document DBs: the structure is implicit and interpreted when data is read (like dynamic typing). Contrast schema-on-write, enforced at write time." },
      { front: "Data locality", back: "Storing related data together so one read fetches it all. Documents have great locality for tree data; a downside when you need only a fragment." },
      { front: "Property graph", back: "Vertices + labelled, directed edges, each with properties. Queried with Cypher. Great for highly-connected, many-to-many data (Neo4j)." },
      { front: "Triple-store / RDF", back: "Data as (subject, predicate, object) triples. Tied to the Semantic Web; queried with SPARQL." },
      { front: "Declarative query", back: "Specify WHAT you want (SQL, Cypher), letting the optimizer choose HOW — enabling indexes, parallelism, and engine improvements for free." }
    ],
    quiz: [
      { q: "Which workload is the document model LEAST suited to?", options: ["A one-to-many tree like a résumé", "Self-contained documents read in full", "Many-to-many relationships needing joins", "Heterogeneous items with varying fields"], answer: 2, explain: "Document DBs have weak join support, so many-to-many relationships push work into application code." },
      { q: "Why did the relational model defeat the older network/hierarchical models?", options: ["It used less disk", "The query optimizer removed the need to hand-code access paths", "It was the only one with indexes", "It supported JSON"], answer: 1, explain: "Declarative queries + an optimizer freed developers from manually navigating access paths — a huge productivity win." },
      { q: "'Schema-on-read' is most analogous to:", options: ["Static typing", "Dynamic (runtime) type checking", "Compile-time errors", "Strong typing"], answer: 1, explain: "Schema-on-read interprets structure at read time, like dynamic typing interprets types at runtime." },
      { q: "What kind of query is best for 'find all people who emigrated from the US to Europe'?", options: ["A document lookup by key", "A graph path/traversal query (e.g. Cypher)", "A single-table SELECT", "A column scan"], answer: 1, explain: "Following relationships through arbitrary numbers of hops is exactly what graph traversal languages excel at." }
    ]
  },

  /* =====================================================================
     CHAPTER 3 — Storage & Retrieval
     ===================================================================== */
  ch3: {
    nutshell: "Two storage families: <b>log-structured (LSM)</b> turns writes into fast sequential appends + background compaction; <b>page-oriented (B-trees)</b> update in place. OLTP wants row storage & key access; OLAP wants column storage & big scans.",
    deepDives: [
      {
        icon: "🧱",
        title: "LSM-trees: SSTables, compaction, tombstones & Bloom filters",
        html: `
          <p>An <b>LSM-tree</b> (Log-Structured Merge-tree) writes to an in-memory balanced tree (the <b>memtable</b>); when it grows past a threshold it's flushed to disk as an immutable, sorted <b>SSTable</b>. Reads check memtable → newest SSTable → older ones.</p>
          <ul>
            <li><b>Compaction</b> merges SSTables (like merge-sort), discarding overwritten/deleted keys. Two strategies: <b>size-tiered</b> (newer/smaller SSTables merged into older/larger — LevelDB/Cassandra option) and <b>leveled</b> (key range split into smaller SSTables per level — RocksDB/LevelDB), which uses less disk for reads.</li>
            <li><b>Deletes</b> are writes too: a <b>tombstone</b> marks a key as deleted; the value is only truly removed during compaction.</li>
            <li><b>Crash recovery:</b> the memtable is backed by an append-only WAL so it survives a crash before flush.</li>
            <li><b>Bloom filters</b> let the engine answer "this key is <i>definitely not</i> in this SSTable" without a disk read — crucial because non-existent keys would otherwise scan every SSTable.</li>
          </ul>
          <p>Used by LevelDB, RocksDB, Cassandra, HBase, and Lucene (for its term dictionary).</p>
        `
      },
      {
        icon: "🌳",
        title: "B-trees: pages, branching factor, WAL & copy-on-write",
        html: `
          <p><b>B-trees</b> break the database into fixed-size <b>pages</b> (often 4 KB), the same unit as disk hardware, arranged in a balanced tree. Each page holds keys and child-page references; the number of refs is the <b>branching factor</b> (often several hundred). A 4-level tree of 4 KB pages with branching factor 500 addresses ~250 TB.</p>
          <ul>
            <li>Updates are <b>in place</b>: find the leaf page, change it, write the whole page back. Splitting a full page keeps the tree balanced.</li>
            <li><b>Reliability:</b> an in-place overwrite can corrupt the tree if it crashes mid-write (e.g. after a page split). A <b>write-ahead log (WAL / redo log)</b> records every change first so the tree can be restored after a crash.</li>
            <li><b>Concurrency</b> needs latches (lightweight locks) on pages. Some engines avoid overwriting + WAL via <b>copy-on-write</b> (LMDB), which also makes snapshots/MVCC easy.</li>
          </ul>
          <p><b>LSM vs B-tree rule of thumb:</b> LSMs sustain higher write throughput (sequential writes, lower write amplification) and compress better; B-trees give more predictable read latency (each key lives in exactly one place) and mature, well-understood transactional locking.</p>
        `
      },
      {
        icon: "📊",
        title: "OLAP, column storage, compression & vectorization",
        html: `
          <p>Analytics (OLAP) scans millions of rows but few columns. <b>Column-oriented storage</b> stores each column's values contiguously, so a query reads only the columns it needs.</p>
          <ul>
            <li><b>Compression</b> shines on columns of repetitive values. <b>Bitmap encoding</b> + run-length encoding can shrink a column dramatically, and lets <code>WHERE x IN (...)</code> become cheap bitwise OR/AND.</li>
            <li><b>Vectorized processing:</b> compressed columns fit in CPU L2/L3 cache, and tight loops over them keep the CPU pipeline full — far faster than row-at-a-time.</li>
            <li><b>Sort order:</b> rows can be sorted by a chosen column (helps range filters and compression). <b>C-Store / Vertica</b> keep several copies in <i>different</i> sort orders.</li>
            <li><b>Writes</b> are hard on sorted/compressed columns, so engines buffer writes in an in-memory row store and merge to columns in bulk (LSM idea again). <b>Materialized views</b> and OLAP <b>data cubes</b> precompute common aggregates for speed.</li>
          </ul>
          <p>Warehouses commonly use a <b>star schema</b>: a central <i>fact table</i> (one row per event) referencing <i>dimension</i> tables (who/what/where/when/how).</p>
        `
      }
    ],
    flashcards: [
      { front: "SSTable", back: "Sorted String Table — an immutable on-disk segment with keys in sorted order, enabling merge-based compaction and a sparse in-memory index." },
      { front: "Memtable", back: "The in-memory balanced tree where an LSM engine buffers writes before flushing to a new SSTable. Backed by a WAL for crash recovery." },
      { front: "Compaction", back: "Background process merging SSTables, discarding overwritten values and tombstoned (deleted) keys. Strategies: size-tiered vs leveled." },
      { front: "Bloom filter", back: "A space-efficient probabilistic set: 'definitely not present' or 'maybe present'. Saves disk reads for missing keys in LSM engines." },
      { front: "Write-ahead log (WAL)", back: "A redo log written before modifying B-tree pages in place, so a crash mid-write can be recovered. Also called a redo log." },
      { front: "Column-oriented storage", back: "Store each column's values together so analytic scans read only needed columns; enables strong compression + vectorized processing." },
      { front: "OLTP vs OLAP", back: "OLTP = many small key-based reads/writes, user-facing, row storage. OLAP = few columns × millions of rows, analyst-facing, column storage + warehouse." }
    ],
    quiz: [
      { q: "Why can LSM-trees sustain higher write throughput than B-trees?", options: ["They never compact", "Writes are sequential appends, not in-place random page writes", "They keep everything in RAM", "They don't support deletes"], answer: 1, explain: "LSMs turn writes into sequential SSTable appends plus background merging, avoiding random in-place page writes." },
      { q: "What does a Bloom filter let an LSM engine do?", options: ["Compress SSTables", "Quickly say a key is DEFINITELY NOT present, avoiding a disk read", "Guarantee a key IS present", "Sort the memtable"], answer: 1, explain: "Bloom filters give no false negatives, so a 'not present' answer is certain and saves scanning SSTables." },
      { q: "Why is a write-ahead log needed in B-trees?", options: ["To speed up reads", "To recover the tree if a crash happens mid in-place page write", "To compress pages", "To build secondary indexes"], answer: 1, explain: "In-place overwrites (especially after a page split) can corrupt the tree on a crash; the WAL/redo log restores consistency." },
      { q: "Column storage accelerates analytics mainly because:", options: ["It uses B-trees", "Queries read only the needed columns and compress/vectorize well", "It stores rows together", "It avoids indexes"], answer: 1, explain: "Reading only required columns + heavy compression + cache-friendly vectorized loops make big scans fast." }
    ]
  },

  /* =====================================================================
     CHAPTER 4 — Encoding & Evolution
     ===================================================================== */
  ch4: {
    nutshell: "Rolling upgrades mean old & new code/data coexist, so you need <b>backward AND forward compatibility</b>. Schema-based binary formats (Thrift, Protobuf, Avro) are compact and evolvable. Data flows via databases, services, or message brokers.",
    deepDives: [
      {
        icon: "🏷️",
        title: "Thrift & Protocol Buffers: field tags drive evolution",
        html: `
          <p>Both require a schema (an IDL). The crucial trick: the encoded bytes never store field <b>names</b> — they store a numeric <b>field tag</b> + type + value. That's what makes them compact <i>and</i> evolvable.</p>
          <ul>
            <li><b>Add a field:</b> give it a new tag number. Old readers see an unknown tag and skip it (forward compatibility). New fields must be <b>optional</b> or have a default so old data still parses (backward compatibility).</li>
            <li><b>Remove a field:</b> only optional ones, and never reuse that tag number.</li>
            <li>Thrift offers <b>BinaryProtocol</b> and the smaller <b>CompactProtocol</b> (variable-length ints, packed field tags). Protobuf is similar in spirit. Thrift marks fields <code>required</code>/<code>optional</code>; Protobuf uses <code>repeated</code> for lists.</li>
          </ul>
        `
      },
      {
        icon: "🧬",
        title: "Avro: writer's schema vs reader's schema",
        html: `
          <p><b>Avro</b> uses <i>no</i> tag numbers and no type annotations in the data — just packed values. It works because both the <b>writer's schema</b> (used to encode) and the <b>reader's schema</b> (what the consumer expects) are available, and Avro resolves them <b>field-by-field by name</b> at read time:</p>
          <ul>
            <li>Fields present in the writer's schema but not the reader's are ignored; fields in the reader's but not the writer's are filled from defaults. Order doesn't matter.</li>
            <li>Because the data carries no schema, the writer's schema must be made available: a <b>version number + schema registry</b> for DB rows, embedded once per file for big Hadoop files, or negotiated on connection setup.</li>
            <li>This makes Avro ideal for <b>dynamically generated schemas</b> — e.g. dumping a relational DB whose columns change, with no manual tag bookkeeping.</li>
          </ul>
          <p>The broader merit of schemas: compactness, schemas double as <b>always-current documentation</b>, a registry can <b>check compatibility before deploy</b>, and code generation aids statically typed languages.</p>
        `
      },
      {
        icon: "🌐",
        title: "Dataflow: databases, REST/RPC services & message brokers",
        html: `
          <p>Encoded data moves between processes three ways, each with its own compatibility gotchas:</p>
          <ul>
            <li><b>Through a database:</b> the writer and reader may be different code versions. Danger: an old app reads a row, ignores a new field it doesn't understand, and rewrites the row — <b>silently dropping</b> that field. Preserve unknown fields on read-modify-write.</li>
            <li><b>Through services (REST & RPC):</b> clients and servers deploy independently, so APIs must stay compatible across versions. <b>RPC</b> tries to make a network call look local — a leaky abstraction (networks fail, latency varies, no pointers). <b>REST</b> embraces HTTP (resources, verbs, status codes). Modern RPC (gRPC, Finagle, Avro RPC) is honest about the network and supports streaming.</li>
            <li><b>Through async message brokers</b> (RabbitMQ, ActiveMQ, Kafka): a broker buffers messages (survives a down recipient), can fan out to multiple consumers, and decouples sender from receiver. The related <b>actor model</b> (Akka, Erlang OTP, Orleans) applies message passing to concurrency, locally and across nodes.</li>
          </ul>
        `
      }
    ],
    flashcards: [
      { front: "Backward compatibility", back: "Newer code can read data written by older code. Usually easy — you know the old format." },
      { front: "Forward compatibility", back: "Older code can read data written by newer code. Trickier — old code must gracefully ignore additions it doesn't understand." },
      { front: "Field tag", back: "The numeric ID for a field in Thrift/Protobuf encodings. Bytes store tag+type+value, never the field name — enabling compact, evolvable data." },
      { front: "Writer's vs reader's schema (Avro)", back: "Avro resolves the schema used to encode (writer) against the schema the consumer expects (reader) field-by-field by name at read time." },
      { front: "Schema registry", back: "A central store of schema versions used to attach a writer's schema to data and to check compatibility before deployment." },
      { front: "RPC vs REST", back: "RPC makes a network call look like a local function (a leaky abstraction). REST is a design philosophy built directly on HTTP resources and verbs." }
    ],
    quiz: [
      { q: "Why do Thrift/Protobuf store field tag numbers instead of names?", options: ["Names are illegal in binary", "Tags keep data compact and let readers skip unknown fields for compatibility", "Tags make data human-readable", "To support encryption"], answer: 1, explain: "Numeric tags shrink the data and let old readers skip unrecognised fields — the basis of forward/backward compatibility." },
      { q: "What makes Avro especially good for dynamically generated schemas?", options: ["It uses XML", "It needs no manually-assigned tag numbers; reader/writer schemas resolve by name", "It stores the schema in every record", "It forbids schema changes"], answer: 1, explain: "With no tag bookkeeping and name-based resolution, you can regenerate schemas (e.g. from a changing DB) freely." },
      { q: "An old app reads a row, ignores an unknown new field, and writes it back. The risk is:", options: ["The row gets bigger", "The new field is silently lost", "The DB crashes", "Nothing — this is always safe"], answer: 1, explain: "Unless unknown fields are preserved through read-modify-write, the newer field is dropped." },
      { q: "Which statement about RPC is accurate per the book?", options: ["RPC is a perfect abstraction over the network", "RPC's 'looks like a local call' abstraction is leaky — networks fail and add latency", "REST is a form of RPC", "RPC cannot stream"], answer: 1, explain: "The book stresses RPC's abstraction is leaky; newer frameworks are explicit about network realities and can stream." }
    ]
  },

  /* =====================================================================
     CHAPTER 5 — Replication
     ===================================================================== */
  ch5: {
    nutshell: "Keep copies on multiple nodes for availability, latency, and read scaling. <b>Single-leader</b> is simple but has a write bottleneck; <b>multi-leader</b> needs conflict resolution; <b>leaderless</b> uses quorums (w + r > n). Async replication causes lag anomalies.",
    deepDives: [
      {
        icon: "🔧",
        title: "Operating leader-based replication: new followers & failover",
        html: `
          <p><b>Adding a follower</b> without downtime: take a consistent <b>snapshot</b> of the leader (no lock), copy it to the new node, then have the follower request all changes since the snapshot's exact position in the replication log, and catch up.</p>
          <p><b>Follower failure:</b> easy — on recovery it replays its log from the last processed position and catches up (catch-up recovery).</p>
          <p><b>Leader failure (failover)</b> is fraught:</p>
          <ul>
            <li>With <b>async</b> replication, a promoted follower may be missing the old leader's last writes. If the old leader rejoins, those writes are usually <b>discarded</b> — dangerous if they leaked elsewhere (e.g. GitHub once had MySQL autoincrement IDs reused, exposing private data).</li>
            <li><b>Split brain:</b> two nodes both believe they're leader and both accept writes — data corruption. Fencing/shutdown of one is required.</li>
            <li>Timeout tuning: too short causes needless failovers (which can cascade under load); too long means long outages.</li>
          </ul>
          <p>Replication logs come in flavours: <b>statement-based</b> (breaks on <code>NOW()</code>/<code>RAND()</code>), <b>WAL shipping</b> (couples to storage engine version), <b>logical/row-based</b> (decoupled, also powers CDC), and <b>trigger-based</b> (flexible, more overhead).</p>
        `
      },
      {
        icon: "⏱️",
        title: "Replication lag: read-your-writes, monotonic & consistent-prefix",
        html: `
          <p>Async followers lag, giving <b>eventual consistency</b>. Three anomalies and their guarantees:</p>
          <ul>
            <li><b>Read-your-writes consistency:</b> after you submit a write you must see it. Route reads of things you might have edited to the leader, or track a timestamp and only read replicas caught up to it.</li>
            <li><b>Monotonic reads:</b> you must not see time go <i>backwards</i> (a later read showing older data than an earlier one). Achieve by pinning each user to the same replica (e.g. hash of user ID).</li>
            <li><b>Consistent prefix reads:</b> if writes happen in a causal order, anyone reading them sees them in that order — so you never see an answer before its question. Important across partitions.</li>
          </ul>
          <p>These are exactly the kinds of guarantees that <b>transactions</b> were meant to provide, but many distributed stores abandoned them — pushing the burden onto application developers.</p>
        `
      },
      {
        icon: "💥",
        title: "Multi-leader conflicts & leaderless concurrency detection",
        html: `
          <p><b>Multi-leader</b> (one leader per datacenter, or offline clients like a calendar app) buys availability and local latency but introduces <b>write conflicts</b>. Resolution options: avoid them (route each record to one leader), <b>Last-Write-Wins</b> (simple, silently loses data), record the conflict and resolve in app code, or use convergent structures (<b>CRDTs</b>, mergeable data, operational transformation — as in Google Docs). Topologies (all-to-all, star, circular) change how — and how reliably — writes propagate; all-to-all can deliver writes out of causal order.</p>
          <p><b>Leaderless</b> (Dynamo-style: Cassandra, Riak, Voldemort) sends each read/write to several replicas. Staleness is repaired by <b>read repair</b> (fix stale replicas during a read) and <b>anti-entropy</b> (background sync). To know which write is newer, the system tracks causality with <b>version vectors</b>; truly concurrent writes become <b>siblings</b> that the application must merge. Beware <b>sloppy quorums + hinted handoff</b>: they boost availability during partitions but weaken the w + r > n guarantee.</p>
        `
      }
    ],
    flashcards: [
      { front: "Synchronous vs async replication", back: "Sync: leader waits for follower ack (strong durability, but a slow follower blocks writes). Async: leader acks immediately (fast, but recent writes can be lost on failover)." },
      { front: "Replication lag", back: "The delay before an async follower reflects the leader's latest writes; causes stale reads (eventual consistency)." },
      { front: "Read-your-writes consistency", back: "A guarantee that after you make a write, your own subsequent reads will see it (even if other users' don't yet)." },
      { front: "Monotonic reads", back: "A guarantee that successive reads never move backwards in time. Usually achieved by pinning a user to one replica." },
      { front: "Split brain", back: "A failure where two nodes both believe they are leader and both accept writes, corrupting data. Avoided with fencing / quorum." },
      { front: "Quorum (w + r > n)", back: "If writes touch w nodes and reads touch r nodes out of n, and w + r > n, the read and write sets overlap, so reads see the latest write." },
      { front: "Version vector / siblings", back: "Leaderless DBs track causality with version vectors; genuinely concurrent writes become siblings the application must merge (e.g. union a shopping cart)." }
    ],
    quiz: [
      { q: "What is the main risk of asynchronous replication during leader failover?", options: ["Reads become too slow", "Recent writes not yet replicated can be permanently lost", "The followers crash", "Writes are duplicated forever"], answer: 1, explain: "A promoted follower may lack the old leader's last writes; on the old leader's return those writes are typically discarded." },
      { q: "Which guarantee prevents 'seeing an answer before the question'?", options: ["Read-your-writes", "Monotonic reads", "Consistent prefix reads", "Durability"], answer: 2, explain: "Consistent prefix reads preserve causal order across the data a user observes." },
      { q: "With n=5, which (w, r) does NOT guarantee reading the latest write?", options: ["w=3, r=3", "w=5, r=1", "w=2, r=3", "w=1, r=3"], answer: 3, explain: "w+r must exceed n=5. w=1, r=3 gives 4, which is not > 5, so the read and write sets may not overlap." },
      { q: "How do leaderless stores handle two genuinely concurrent writes to one key?", options: ["Pick one at random forever", "Track causality with version vectors and create siblings for the app to merge", "Reject both writes", "Always use the larger value"], answer: 1, explain: "Version vectors detect concurrency; concurrent writes become siblings the application reconciles (e.g. merging carts)." }
    ]
  },

  /* =====================================================================
     CHAPTER 6 — Partitioning
     ===================================================================== */
  ch6: {
    nutshell: "Split a big dataset into <b>partitions (shards)</b> so each node holds a fraction. Partition by <b>key range</b> (good for scans, risks hot spots) or by <b>hash</b> (even spread, no efficient range scans). Then handle secondary indexes, rebalancing, and routing.",
    deepDives: [
      {
        icon: "🗂️",
        title: "Partitioning secondary indexes: local vs global",
        html: `
          <p>Partitioning the primary key is easy; <b>secondary indexes</b> are the hard part, with two approaches:</p>
          <ul>
            <li><b>Local index (document-partitioned):</b> each partition keeps a secondary index over <i>only its own</i> documents. Writes touch one partition (simple), but a query by the secondary attribute must <b>scatter/gather</b> — query every partition and merge. Used by MongoDB, Cassandra, Elasticsearch, Riak.</li>
            <li><b>Global index (term-partitioned):</b> the index itself is partitioned by the indexed term, independent of the primary partitioning. Reads are efficient (hit one index partition), but a single write may need to update index entries on <b>several</b> partitions, often done asynchronously.</li>
          </ul>
          <p>So you trade write simplicity (local) against read efficiency (global).</p>
        `
      },
      {
        icon: "⚖️",
        title: "Rebalancing: why NOT to use hash mod N",
        html: `
          <p>When nodes are added/removed, partitions must move (<b>rebalancing</b>). The naive <code>hash(key) mod N</code> is a trap: changing N reshuffles <i>almost every</i> key. Better strategies:</p>
          <ul>
            <li><b>Fixed number of partitions:</b> create many more partitions than nodes up front (e.g. 1,000); moving a node just reassigns whole partitions. Simple and common (Riak, Elasticsearch, Couchbase). Downside: you must guess the right count early.</li>
            <li><b>Dynamic partitioning:</b> partitions split when they grow too big and merge when they shrink, like a B-tree (HBase, RethinkDB, MongoDB). Adapts to data volume.</li>
            <li><b>Proportional to nodes:</b> a fixed number of partitions <i>per node</i>; adding a node splits some existing partitions to take over (Cassandra).</li>
          </ul>
          <p>The book also notes "<b>consistent hashing</b>" (the academic ring) is rarely used as described in databases — Cassandra's token-ranges differ from the textbook version. <b>Fully automatic</b> rebalancing is convenient but risky: it can interact with failure detection to overload the network, so a human-in-the-loop step is often wise.</p>
        `
      },
      {
        icon: "📡",
        title: "Request routing & service discovery",
        html: `
          <p>A client needs to know <i>which node</i> holds a given partition — a service-discovery problem with three designs:</p>
          <ol>
            <li>Let clients contact <b>any node</b> (e.g. round-robin LB); it forwards or proxies to the right one.</li>
            <li>Send all requests to a <b>routing tier</b> that knows the partition assignment.</li>
            <li>Make <b>clients partition-aware</b> so they connect directly.</li>
          </ol>
          <p>The shared truth of partition→node mapping is the hard bit; many systems use a separate coordination service like <b>ZooKeeper</b> (HBase, Kafka, SolrCloud) to track it, while others use a <b>gossip protocol</b> (Cassandra, Riak) to spread the mapping among nodes themselves.</p>
        `
      }
    ],
    flashcards: [
      { front: "Partition (shard)", back: "A subset of the dataset assigned to a node so each node handles only a fraction. Different products call it shard, region, tablet, vnode, or vBucket." },
      { front: "Key-range partitioning", back: "Assign contiguous key ranges to partitions. Enables efficient range scans, but sequential/skewed keys cause hot spots." },
      { front: "Hash partitioning", back: "Assign keys by a hash function, spreading load evenly and avoiding hot spots — but losing efficient range queries." },
      { front: "Hot spot", back: "A partition receiving disproportionate load (e.g. a celebrity key). Mitigate by adding a random prefix/suffix to split the hot key." },
      { front: "Local vs global secondary index", back: "Local (document-partitioned): simple writes, scatter/gather reads. Global (term-partitioned): efficient reads, writes touch multiple partitions." },
      { front: "Rebalancing", back: "Moving partitions between nodes as the cluster changes. Avoid hash mod N; prefer fixed/dynamic/proportional partition schemes." }
    ],
    quiz: [
      { q: "What is the main downside of hash partitioning?", options: ["It causes hot spots", "It loses the ability to do efficient range scans", "It can't spread load", "It requires ZooKeeper"], answer: 1, explain: "Hashing scatters adjacent keys, so range queries must hit all partitions; load, however, is well balanced." },
      { q: "Why avoid 'hash(key) mod N' for assigning keys to N nodes?", options: ["It's too slow", "Changing N reshuffles almost all keys, causing massive data movement", "It causes hot spots", "It isn't random enough"], answer: 1, explain: "mod N is highly sensitive to N, so adding/removing a node moves nearly everything — terrible for rebalancing." },
      { q: "A query by a secondary attribute on a document-partitioned (local) index requires:", options: ["A single partition read", "Scatter/gather across all partitions", "A global lock", "Rebalancing"], answer: 1, explain: "Local indexes only cover their own partition's docs, so secondary-attribute queries must fan out and merge." },
      { q: "Which rebalancing scheme splits/merges partitions as data volume changes (like a B-tree)?", options: ["Fixed number of partitions", "Dynamic partitioning", "Hash mod N", "Round-robin"], answer: 1, explain: "Dynamic partitioning (HBase, MongoDB) splits oversized partitions and merges small ones to adapt to volume." }
    ]
  },

  /* =====================================================================
     CHAPTER 7 — Transactions
     ===================================================================== */
  ch7: {
    nutshell: "A transaction groups reads/writes into one all-or-nothing unit. <b>ACID</b> is the ideal, but the I (isolation) has weak levels — read committed, snapshot isolation (MVCC), serializable — each preventing more <b>race conditions</b> (dirty reads/writes, lost updates, write skew, phantoms).",
    deepDives: [
      {
        icon: "🔤",
        title: "ACID, precisely (and the marketing of BASE)",
        html: `
          <p>The ACID acronym is fuzzier than it sounds:</p>
          <ul>
            <li><b>Atomicity:</b> all-or-nothing on <i>fault</i> — if anything fails mid-transaction, everything is rolled back (better called "abortability"). Not about concurrency.</li>
            <li><b>Consistency:</b> the odd one out — it's about <i>your application's</i> invariants (e.g. credits = debits). The database can't guarantee them; that's the app's job. Joe Hellerstein noted the C was tacked on to make the acronym work.</li>
            <li><b>Isolation:</b> concurrent transactions don't step on each other — ideally as if run serially.</li>
            <li><b>Durability:</b> once committed, data survives crashes (written to disk/replicated). Perfect durability doesn't exist; it's a trade-off.</li>
          </ul>
          <p><b>BASE</b> ("Basically Available, Soft state, Eventual consistency") is essentially defined as "not ACID" — a marketing counterpoint with no precise meaning.</p>
        `
      },
      {
        icon: "📸",
        title: "Snapshot isolation & MVCC",
        html: `
          <p><b>Read committed</b> (a common default) stops <b>dirty reads</b> (you only see committed data) and <b>dirty writes</b> (you only overwrite committed data), using row-level write locks and remembering both the old and new value for readers.</p>
          <p><b>Snapshot isolation</b> goes further: each transaction reads from a <b>consistent snapshot</b> of the database as of its start — perfect for long-running read-only queries (backups, analytics) that must not see writes that happen during the read. The key principle: <b>readers never block writers, and writers never block readers</b>.</p>
          <p>It's implemented with <b>MVCC (Multi-Version Concurrency Control)</b>: the DB keeps several committed versions of each row tagged by transaction ID, and a transaction sees only versions committed before it began (and ignores those from later or still-in-progress transactions). PostgreSQL, MySQL/InnoDB, Oracle, SQL Server all use variants — confusingly marketed as "repeatable read" or "serializable," a naming mess the SQL standard caused.</p>
        `
      },
      {
        icon: "🎭",
        title: "Lost updates, write skew, phantoms & true serializability",
        html: `
          <p>Snapshot isolation still allows subtler races:</p>
          <ul>
            <li><b>Lost update:</b> two read-modify-write cycles clobber each other (e.g. two increments → +1 instead of +2). Fixes: atomic operations, explicit <code>SELECT ... FOR UPDATE</code> locks, automatic detection, or compare-and-set.</li>
            <li><b>Write skew:</b> two transactions read the same objects, then update <i>different</i> objects, breaking an invariant — e.g. two on-call doctors both check "someone else is on call," then both go off-call, leaving nobody. Other cases: double-booking, claiming a username, multiplayer moves.</li>
            <li><b>Phantom:</b> a write in one transaction changes the result of a search in another. Write skew often involves phantoms; fix by <b>materializing the conflict</b> (creating lockable rows) or true serializability.</li>
          </ul>
          <p><b>Serializable</b> isolation — the gold standard — comes in three implementations:</p>
          <ul>
            <li><b>Actual serial execution:</b> run transactions one at a time on a single thread (VoltDB, Redis), feasible when data fits in RAM and transactions are short stored procedures.</li>
            <li><b>Two-phase locking (2PL):</b> the long-standing approach — readers and writers block each other via shared/exclusive locks plus predicate/index-range locks. Correct but with poor performance and deadlocks.</li>
            <li><b>Serializable Snapshot Isolation (SSI):</b> a modern <b>optimistic</b> method (PostgreSQL) — let transactions run on a snapshot, then at commit detect whether they acted on a <i>premise</i> that another transaction invalidated, and abort if so.</li>
          </ul>
        `
      }
    ],
    flashcards: [
      { front: "ACID", back: "Atomicity (all-or-nothing on fault), Consistency (app invariants — the app's job), Isolation (no interference), Durability (survives crashes)." },
      { front: "Dirty read", back: "Reading another transaction's uncommitted writes. Prevented by 'read committed' isolation." },
      { front: "Snapshot isolation (MVCC)", back: "Each transaction reads a consistent snapshot as of its start; readers don't block writers. Implemented by keeping multiple versioned rows by transaction ID." },
      { front: "Lost update", back: "Two read-modify-write cycles overwrite each other (e.g. two counters increment to +1 not +2). Fix with atomic ops, locks, or compare-and-set." },
      { front: "Write skew", back: "Two transactions read overlapping data then update different rows, breaking an invariant (e.g. both doctors go off-call). Needs serializability or materialized conflicts." },
      { front: "Phantom", back: "A write that changes the result of another transaction's search query. Addressed by predicate/index-range locks or materializing the conflict." },
      { front: "2PL vs SSI", back: "2PL = pessimistic locking (readers/writers block each other). SSI = optimistic: run on a snapshot, abort at commit if a premise was invalidated." }
    ],
    quiz: [
      { q: "In ACID, which property is really the application's responsibility, not the database's?", options: ["Atomicity", "Consistency", "Isolation", "Durability"], answer: 1, explain: "Consistency means the app's invariants hold; the DB provides tools, but only the app defines and ensures the invariant." },
      { q: "Snapshot isolation's defining principle is:", options: ["Writers block readers", "Readers never block writers and writers never block readers", "Only one transaction runs at a time", "No locks anywhere"], answer: 1, explain: "MVCC lets each transaction read a consistent snapshot, so reads and writes don't block each other." },
      { q: "Two doctors both check 'someone else is on call' then both go off call — nobody covers. This is:", options: ["A dirty read", "A lost update", "Write skew", "A phantom only"], answer: 2, explain: "They read overlapping data and updated different rows, breaking an invariant — the classic write skew example." },
      { q: "Serializable Snapshot Isolation (SSI) is best described as:", options: ["Pessimistic locking", "Optimistic — run on a snapshot, abort at commit if a premise was invalidated", "Single-threaded execution", "The same as read committed"], answer: 1, explain: "SSI runs transactions optimistically on snapshots and aborts those whose reads were invalidated by a concurrent write." }
    ]
  },

  /* =====================================================================
     CHAPTER 8 — The Trouble with Distributed Systems
     ===================================================================== */
  ch8: {
    nutshell: "Distributed systems add <b>partial failure</b>: parts work while others fail, and you often can't tell which. Networks are unreliable, clocks lie, and processes pause arbitrarily. Truth is decided by a <b>quorum</b>, not any single node.",
    deepDives: [
      {
        icon: "🌐",
        title: "Unreliable networks: timeouts, congestion & the async model",
        html: `
          <p>Most systems use <b>asynchronous packet networks</b> with no delivery or timing guarantees. When you send a request and hear nothing, you cannot distinguish: request lost, request queued, remote node down, response lost, or response delayed. The <b>timeout</b> is the only tool, and it's imperfect — delay is <i>unbounded</i> because of queueing: at network switches under congestion, in the OS when CPUs are busy, in virtualised environments (paused VMs), and via TCP retransmission/flow control.</p>
          <p>Real outages are common and weird: misconfigured switches, partitions that let traffic flow one direction only, even sharks biting undersea cables. A node can't even reliably tell if its own messages were delivered. <b>Synchronous networks</b> (like the fixed circuits of the old phone system) give bounded delay but waste capacity; packet-switched networks optimise for bursty throughput instead, accepting variable delay. The principled fix for "how long is the timeout?" is to measure response-time distributions and adapt (as Akka and Cassandra's phi accrual detector do).</p>
        `
      },
      {
        icon: "🕰️",
        title: "Unreliable clocks: NTP, drift, leap seconds & TrueTime",
        html: `
          <p>Two clock types, and conflating them causes bugs:</p>
          <ul>
            <li><b>Time-of-day clock</b> (wall clock): seconds since the epoch, synced by <b>NTP</b>. It can <b>jump backwards</b> when corrected, making it unfit for measuring elapsed time.</li>
            <li><b>Monotonic clock</b>: only ever moves forward; perfect for durations and timeouts, but its absolute value is meaningless across machines.</li>
          </ul>
          <p>Hazards: quartz crystals <b>drift</b> (~17 seconds/day if NTP fails), NTP itself is limited by network delay, firewalls block NTP, and <b>leap seconds</b> have crashed many systems (mitigated by "smearing"). Using time-of-day timestamps to order events (Last-Write-Wins) <b>silently drops writes</b> when clocks disagree. The principled answers: <b>logical clocks</b> (Ch 9) for ordering, or clocks with <b>confidence intervals</b> — Google's <b>TrueTime</b> (Spanner) returns [earliest, latest] and waits out the uncertainty to guarantee ordering.</p>
        `
      },
      {
        icon: "⏸️",
        title: "Process pauses, fencing tokens & system models",
        html: `
          <p>Even on one machine, a thread can be paused for an unbounded time and not notice: <b>stop-the-world GC</b> pauses (sometimes minutes), VM <b>suspend/live-migration</b>, a closed laptop lid, OS context switches, synchronous disk I/O (even surprise page faults from memory swapping/thrashing), or <code>SIGSTOP</code>. The code resumes oblivious that time passed.</p>
          <p>This breaks leases/locks: a node that paused past its lease expiry becomes a <b>zombie leader</b>, still believing it's in charge. The defence is a <b>fencing token</b> — the lock service issues a monotonically increasing number with each grant, and the storage system <b>rejects</b> any write carrying a stale token.</p>
          <p>To reason rigorously we use <b>system models</b>: timing assumptions (synchronous / partially synchronous / asynchronous) and fault assumptions (crash-stop / crash-recovery / <b>Byzantine</b>, where nodes lie or behave maliciously). Algorithms are proven for <b>safety</b> ("nothing bad happens") and <b>liveness</b> ("something good eventually happens"). Most datacenter systems assume non-Byzantine (honest but unreliable) nodes, since BFT is costly.</p>
        `
      }
    ],
    flashcards: [
      { front: "Partial failure", back: "Some parts of a distributed system work while others fail nondeterministically — and you often can't tell which. The defining difficulty." },
      { front: "Timeout dilemma", back: "Too short → false positives (live nodes declared dead, redundant work, cascades). Too long → users wait through real failures. No perfect value (delay is unbounded)." },
      { front: "Time-of-day vs monotonic clock", back: "Time-of-day can jump backwards on NTP sync (bad for durations). Monotonic only moves forward (good for durations) but is meaningless across machines." },
      { front: "Clock skew", back: "Differing clock values across machines. Using timestamps to order events (LWW) silently drops writes when clocks disagree." },
      { front: "Stop-the-world pause", back: "An arbitrary pause (GC, VM migration, paging) where a thread is frozen and unaware time passed — can turn a leader into a zombie." },
      { front: "Fencing token", back: "A monotonically increasing number issued with a lock; storage rejects writes bearing a stale token, defeating zombie leaders." },
      { front: "Byzantine fault", back: "A node that behaves arbitrarily/maliciously (lying, corrupt). BFT algorithms tolerate them but are complex; most datacenter systems assume honest nodes." }
    ],
    quiz: [
      { q: "When you send a request and get no reply, what can you conclude?", options: ["The remote node is definitely dead", "Nothing for certain — request/response could be lost, delayed, or the node slow", "The network is fine", "Your request definitely arrived"], answer: 1, explain: "Partial failure means you can't distinguish lost request, lost response, dead node, or slow node — only a timeout heuristic." },
      { q: "Which clock should you use to measure how long an operation took?", options: ["Time-of-day clock", "Monotonic clock", "NTP server time", "Either one"], answer: 1, explain: "Monotonic clocks never jump backwards; time-of-day clocks can be reset by NTP, corrupting elapsed-time measurements." },
      { q: "A node pauses for a GC longer than its lock lease, then resumes and writes. What prevents corruption?", options: ["A longer timeout", "Fencing tokens that the storage rejects if stale", "Restarting the node", "Using UDP"], answer: 1, explain: "A monotonic fencing token lets storage reject the zombie's stale-token write." },
      { q: "In most datacenter distributed systems, the fault model assumed is:", options: ["Byzantine (nodes may lie)", "Crash/crash-recovery (honest but unreliable nodes)", "No faults at all", "Only hardware faults"], answer: 1, explain: "BFT is expensive; typical systems assume non-Byzantine nodes that may crash or be slow but don't lie." }
    ]
  },

  /* =====================================================================
     CHAPTER 9 — Consistency & Consensus
     ===================================================================== */
  ch9: {
    nutshell: "<b>Linearizability</b> makes a system behave like one always-fresh copy — great for locks/uniqueness, but costly under partitions (CAP). <b>Causality</b> is a weaker partial order. <b>Total order broadcast</b> equals <b>consensus</b>; in practice you lean on ZooKeeper/etcd.",
    deepDives: [
      {
        icon: "🎯",
        title: "Linearizability: what it is, where it's needed, and its cost",
        html: `
          <p><b>Linearizability</b> (atomic / strong consistency) is a <b>recency</b> guarantee on a single object: as soon as one client's write completes, every later read by any client returns that value or newer. The system behaves as if there's just one copy. (Not to be confused with serializability, which is about transaction ordering.)</p>
          <p>Where you truly need it: <b>leader election / locks</b> (only one leader, enforced by a linearizable lock — ZooKeeper, etcd), <b>uniqueness constraints</b> (one username, one seat), and <b>cross-channel</b> timing (a message bus says "image ready" before the file is replicated).</p>
          <p><b>The cost (CAP):</b> when a network <b>P</b>artition occurs you must choose — stay <b>C</b>onsistent (refuse requests on the disconnected side) or stay <b>A</b>vailable (serve possibly-stale data). Single-leader and consensus systems can be linearizable; multi-leader and leaderless usually aren't. Even without partitions, linearizability is <b>slow</b> — it fundamentally costs network round-trips, which is why even multi-core CPUs relax memory consistency.</p>
        `
      },
      {
        icon: "➡️",
        title: "Causality, Lamport timestamps & total order broadcast",
        html: `
          <p><b>Causal order</b> is a <i>partial</i> order: causally-related events are ordered (question before answer, create before update), concurrent ones aren't. Causal consistency is the strongest model that survives network partitions without sacrificing availability.</p>
          <ul>
            <li><b>Lamport timestamps</b> = (counter, node ID). They give a <i>total</i> order consistent with causality, but you can't tell from them alone whether two ops were concurrent, and they don't help enforce constraints <i>in real time</i> (you'd have to wait for all events).</li>
            <li><b>Total order broadcast</b> (atomic broadcast): deliver the same messages to every node, in the same order, reliably. It is <b>exactly equivalent to consensus</b>, and it's how you build a linearizable store or a replicated state machine — append to the log, and the order the log assigns is the agreed order.</li>
          </ul>
        `
      },
      {
        icon: "🤝",
        title: "Consensus: 2PC's flaw, Paxos/Raft, and ZooKeeper",
        html: `
          <p><b>Two-phase commit (2PC)</b> achieves atomic commit across nodes: a <b>coordinator</b> asks everyone "can you commit?" (prepare), then tells everyone the decision (commit/abort). Once a participant votes yes it must keep that promise. <b>Fatal flaw:</b> if the coordinator crashes after votes but before the decision, participants are stuck <b>in doubt</b> — holding locks, unable to commit or abort. XA distributed transactions inherit this fragility.</p>
          <p><b>Fault-tolerant consensus</b> (Paxos, Raft, Zab, Viewstamped Replication) avoids blocking. It guarantees <b>uniform agreement</b> (no two nodes decide differently), <b>integrity</b> (decide once), <b>validity</b> (the value was proposed), and <b>termination</b> (progress while a majority is up). They elect a leader per <b>epoch/term</b> and require a <b>quorum</b> to vote on each decision — two rounds of voting so any later quorum overlaps an earlier one. Limits: they need a majority alive, are sensitive to network timing, and assume fixed membership.</p>
          <p>In practice you don't implement consensus — you use <b>ZooKeeper</b> or <b>etcd</b>, which package it as: linearizable atomic compare-and-set, total ordering of operations, failure detection via <b>ephemeral nodes</b>, leader election, service discovery, and change <b>watches</b>. Many systems outsource their hardest decisions to ZooKeeper.</p>
        `
      }
    ],
    flashcards: [
      { front: "Linearizability", back: "A recency guarantee: the system behaves as one copy and a read always returns the latest completed write. Atomic/strong consistency. ≠ serializability." },
      { front: "Linearizability vs serializability", back: "Serializability = transactions appear to run one at a time (isolation). Linearizability = recency on a single object. Both = strict serializability." },
      { front: "CAP theorem", back: "During a network partition you must choose Consistency (linearizable, refuse some requests) OR Availability (serve stale). Says nothing about latency or normal operation." },
      { front: "Causality / happens-before", back: "A partial order where cause precedes effect; concurrent events are unordered. The strongest consistency preserved under partitions." },
      { front: "Lamport timestamp", back: "(counter, node ID) giving a total order consistent with causality — but can't reveal concurrency and can't enforce real-time constraints alone." },
      { front: "Total order broadcast", back: "Reliably deliver the same messages to all nodes in the same order. Exactly equivalent to consensus; builds linearizable storage / state machines." },
      { front: "Two-phase commit (2PC)", back: "Coordinator runs prepare then commit/abort for atomic commit. Blocks if the coordinator crashes after votes — participants stuck 'in doubt'." },
      { front: "ZooKeeper / etcd", back: "Coordination services packaging consensus: linearizable CAS, total ordering, ephemeral nodes (failure detection), leader election, and watches." }
    ],
    quiz: [
      { q: "Linearizability is primarily a guarantee about:", options: ["Transaction ordering", "Recency — reads see the latest completed write", "Durability", "Throughput"], answer: 1, explain: "Linearizability makes the system behave like a single, always-up-to-date copy of the data." },
      { q: "Per CAP, during a network partition a linearizable system must:", options: ["Stay both consistent and available", "Sacrifice availability (refuse requests on the disconnected side)", "Lose all data", "Switch to multi-leader"], answer: 1, explain: "You can't keep linearizability AND availability during a partition; a CP system gives up availability." },
      { q: "Total order broadcast is equivalent to which problem?", options: ["Two-phase commit", "Consensus", "Snapshot isolation", "Partitioning"], answer: 1, explain: "Delivering the same messages to all nodes in the same order is provably equivalent to consensus." },
      { q: "What is 2PC's fatal weakness?", options: ["It's too fast", "If the coordinator crashes after votes, participants are stuck in doubt holding locks", "It needs no coordinator", "It can't abort"], answer: 1, explain: "A coordinator crash between the vote and the decision leaves participants blocked, unable to commit or abort." },
      { q: "Why do most systems use ZooKeeper/etcd instead of implementing consensus?", options: ["Consensus is illegal to implement", "They package consensus into safe, reusable primitives (CAS, leader election, watches)", "ZooKeeper is faster than RAM", "Consensus only works in ZooKeeper"], answer: 1, explain: "Correct consensus is subtle; ZooKeeper/etcd provide battle-tested coordination primitives so you don't roll your own." }
    ]
  },

  /* =====================================================================
     CHAPTER 10 — Batch Processing
     ===================================================================== */
  ch10: {
    nutshell: "Batch jobs process a <b>bounded, immutable</b> input for throughput, not latency. The <b>Unix philosophy</b> (small composable tools, uniform interface) prefigures <b>MapReduce</b> (map → shuffle/sort → reduce). Immutable inputs make jobs retryable. Dataflow engines generalise it.",
    deepDives: [
      {
        icon: "🐘",
        title: "MapReduce on a distributed filesystem (HDFS)",
        html: `
          <p>MapReduce is "Unix tools across thousands of machines." Instead of stdin/stdout it reads/writes a <b>distributed filesystem</b> — <b>HDFS</b> (modeled on Google's GFS): a <i>shared-nothing</i> design where files are split into blocks replicated across many machines' local disks, with a <b>NameNode</b> tracking block locations.</p>
          <p>A job has a <b>mapper</b> (called per input record, emits key-value pairs, stateless) and a <b>reducer</b> (called per distinct key with all its values). The framework's <b>shuffle</b> sorts and partitions mapper output by key so all values for a key reach one reducer. The scheduler tries to <b>run the mapper on a machine that already holds a replica</b> of the input block ("putting computation near the data"), saving network bandwidth.</p>
          <p>MapReduce <b>materializes</b> all intermediate output to the distributed FS between stages. Compared to MPP databases, MapReduce embraces storage diversity (any file format) and is engineered to tolerate <b>frequent task failures</b> by simply re-running failed tasks — important at the scale where machine failures are routine.</p>
        `
      },
      {
        icon: "🔗",
        title: "Joins, grouping & the 'hot key' skew problem",
        html: `
          <p>Because mappers/reducers only see data by key, joins are done explicitly:</p>
          <ul>
            <li><b>Sort-merge join (reduce-side):</b> map both datasets to the same join key; the reducer receives both sides together (secondary sort puts records in a useful order) and joins them.</li>
            <li><b>Broadcast hash join (map-side):</b> if one side is small enough, load it into a hash table in <i>every</i> mapper's memory — no reducer needed.</li>
            <li><b>Partitioned hash join (map-side):</b> if both inputs are partitioned the same way by the join key, each mapper handles one matching partition pair.</li>
          </ul>
          <p><b>Skew / hot keys:</b> a celebrity record with millions of matches overwhelms one reducer. Techniques like Pig's <b>skewed join</b> (sample first, spread the hot key across several reducers) or <b>sharded join</b> mitigate this.</p>
        `
      },
      {
        icon: "⚡",
        title: "Beyond MapReduce: dataflow engines & graph processing",
        html: `
          <p>MapReduce is robust but rigid — every job writes its full output to disk, so multi-stage workflows materialise lots of intermediate state and repeatedly start/stop. <b>Dataflow engines</b> (Spark, Tez, Flink) model the whole workflow as one graph of <b>operators</b>, keeping intermediate data in memory or pipelining it, and only materialising where needed. They're far faster for iterative algorithms.</p>
          <ul>
            <li>Spark's <b>RDDs</b> achieve fault tolerance by <b>recomputing</b> lost partitions from their lineage, rather than replicating intermediate data.</li>
            <li><b>Graph processing</b> (PageRank etc.) uses the <b>Pregel / bulk synchronous parallel (BSP)</b> model: vertices send messages to each other across iterations.</li>
            <li>High-level languages — <b>Hive, Pig, Cascading, Crunch, Spark SQL</b> — make all this declarative, letting an optimizer pick join algorithms and reduce boilerplate.</li>
          </ul>
        `
      }
    ],
    flashcards: [
      { front: "Batch vs stream vs service", back: "Service: online, responds to requests fast. Batch: offline, processes a bounded dataset for throughput. Stream: near-real-time on unbounded events." },
      { front: "Unix philosophy", back: "Make each program do one thing well; expect output to become another's input (uniform text interface); compose with pipes. Prefigures MapReduce." },
      { front: "Mapper / Reducer", back: "Mapper: called per input record, emits (key,value), stateless. Reducer: called per distinct key with all its (sorted) values, produces output." },
      { front: "Shuffle", back: "MapReduce's middle stage: sort and partition mapper output by key so all values for a key arrive at one reducer. The heart of MapReduce." },
      { front: "HDFS", back: "Hadoop Distributed File System (after GFS): shared-nothing storage splitting files into replicated blocks across machines, tracked by a NameNode." },
      { front: "Reduce-side vs map-side join", back: "Reduce-side (sort-merge): general, both sides shuffled by key. Map-side (broadcast/partitioned hash): faster when one side is small or both are co-partitioned." },
      { front: "Dataflow engine", back: "Spark/Tez/Flink: model the whole workflow as one operator graph, keeping intermediate data in memory/pipelined — faster than chained MapReduce jobs." }
    ],
    quiz: [
      { q: "What is the 'shuffle' in MapReduce?", options: ["Randomly reordering input", "Sorting & partitioning mapper output by key so each key's values reach one reducer", "Shuffling reducers between machines", "Encrypting intermediate data"], answer: 1, explain: "The shuffle's sort-by-key is what groups all values for a key together — and what makes key-based joins possible." },
      { q: "Why are MapReduce jobs easy to retry after a failure?", options: ["They use transactions", "Inputs are immutable and outputs are written fresh, so re-running has no side effects", "They never fail", "They keep state in memory"], answer: 1, explain: "Immutable input + fresh output means a failed task can simply be re-run — strong human and machine fault tolerance." },
      { q: "A broadcast hash join is appropriate when:", options: ["Both datasets are huge", "One side is small enough to fit in each mapper's memory", "There is no join key", "You need a reducer"], answer: 1, explain: "If one input fits in memory it can be loaded into every mapper as a hash table, avoiding the reduce-side shuffle." },
      { q: "How do dataflow engines like Spark improve on classic MapReduce?", options: ["They write more to disk", "They model the workflow as one operator graph, keeping intermediate data in memory/pipelined", "They remove the map step", "They only run on one machine"], answer: 1, explain: "Avoiding full materialization between every stage makes multi-stage and iterative jobs far faster." }
    ]
  },

  /* =====================================================================
     CHAPTER 11 — Stream Processing
     ===================================================================== */
  ch11: {
    nutshell: "Streams handle <b>unbounded</b> data, reacting within seconds. <b>Log-based brokers</b> (Kafka) keep durable, replayable, ordered partitions read by offset. <b>CDC</b> and <b>event sourcing</b> show databases <i>are</i> streams. Reason in <b>event time</b>, with windows + watermarks.",
    deepDives: [
      {
        icon: "📨",
        title: "Messaging: traditional brokers vs the log",
        html: `
          <p>Two messaging styles with very different semantics:</p>
          <ul>
            <li><b>Traditional message brokers</b> (AMQP/JMS — RabbitMQ, ActiveMQ): a message is <b>deleted after acknowledgment</b>. Multiple consumers either share work (<b>load balancing</b>) or each get a copy (<b>fan-out</b>). Individual acks allow redelivery, but redelivery can <b>reorder</b> messages.</li>
            <li><b>Log-based brokers</b> (Kafka, Kinesis, DistributedLog): producers <b>append</b> to a durable, partitioned log; consumers track an <b>offset</b> per partition. Ordering is preserved within a partition; one consumer per partition in a group gives parallelism. You can <b>replay</b> old messages by resetting the offset — combining a database's durability with messaging's low-latency notifications. Disk retention is bounded (old segments are deleted or compacted).</li>
          </ul>
          <p>Log-based shines for high-throughput event streams with multiple independent consumers; traditional brokers suit task queues where per-message acks and unordered processing are fine.</p>
        `
      },
      {
        icon: "📜",
        title: "Databases as streams: CDC, event sourcing & log compaction",
        html: `
          <p>The chapter's big idea: a database's replication log <i>is</i> a stream of change events. Two ways to exploit this:</p>
          <ul>
            <li><b>Change Data Capture (CDC)</b> (Debezium, Bottled Water): capture every write to a system-of-record DB as an ordered stream and feed derived systems — search indexes, caches, warehouses — keeping them in sync. <b>Log compaction</b> (Kafka) keeps only the latest value per key, so a consumer can rebuild full state from the compacted log.</li>
            <li><b>Event sourcing:</b> store the <b>events themselves</b> (immutable, append-only, expressed in domain terms) as the source of truth, and derive current state by replaying them. <i>Commands</i> are validated then become immutable <i>events</i>; current state is a <b>fold</b> over the log; snapshots speed up recovery.</li>
          </ul>
          <p>Key reframing: <b>state is a materialized view of a stream of changes</b>. Immutable events let you add new derived views, fix bugs by reprocessing history, and audit easily — "turning the database inside out."</p>
        `
      },
      {
        icon: "⏳",
        title: "Time, windows, joins & exactly-once",
        html: `
          <p><b>Event time vs processing time:</b> events arrive late and out of order (a phone goes offline, then uploads buffered events). Bucketing by <i>processing</i> time gives wrong analytics; use <b>event time</b> — but then you never truly know if all events for a window have arrived. A <b>watermark</b> declares "all events up to time T are believed in," and late <b>stragglers</b> are handled by correction or by being dropped.</p>
          <p><b>Window types:</b> tumbling (fixed, non-overlapping), hopping (fixed, overlapping), sliding (within an interval of each other), session (gap-bounded activity per user).</p>
          <p><b>Stream joins:</b> stream-stream (both arrive over time, need a window of state), stream-table (enrich events from a CDC-maintained local copy of a table), and table-table (maintain a materialized view). All need state because matching events arrive at different times — and results can be <b>time-dependent</b> if the joined data changes.</p>
          <p><b>Fault tolerance:</b> batch's "re-run the job" trick doesn't fit an infinite stream, so engines use <b>microbatching</b> (Spark Streaming), <b>checkpointing</b> (Flink), atomic offset commits, and <b>idempotence</b> to achieve effectively <b>exactly-once</b> semantics.</p>
        `
      }
    ],
    flashcards: [
      { front: "Event / stream", back: "An event is a small, immutable, timestamped record (a click, reading, transaction). A stream is an unbounded series of events from producers to consumers." },
      { front: "Log-based broker (Kafka)", back: "Durable, partitioned, append-only log; consumers track an offset and can replay history. Ordering preserved within a partition." },
      { front: "Consumer offset", back: "A consumer's position in a log partition. Advancing it consumes; resetting it replays old events — the key to reprocessing." },
      { front: "Change Data Capture (CDC)", back: "Capturing all writes to a database as an ordered event stream to keep derived systems (indexes, caches, warehouses) in sync with one source of truth." },
      { front: "Event sourcing", back: "Store immutable domain events as the source of truth; derive current state by folding/replaying the log. State = materialized view of the change stream." },
      { front: "Event time vs processing time", back: "When the event occurred vs when it's processed. Late/out-of-order events make processing-time analytics wrong; use event time + watermarks." },
      { front: "Watermark", back: "A declaration that all events up to time T are believed to have arrived, so a window can be finalized; stragglers after it need correction." },
      { front: "Exactly-once (effectively-once)", back: "Achieved via idempotence + atomic offset commits + checkpointing/microbatching, so each event affects state exactly once despite retries." }
    ],
    quiz: [
      { q: "What can a log-based broker (Kafka) do that a traditional broker cannot?", options: ["Delete messages after ack", "Replay old messages by resetting the consumer offset", "Load-balance consumers", "Send acknowledgments"], answer: 1, explain: "The durable, retained log lets a consumer rewind its offset and reprocess history — impossible once messages are deleted on ack." },
      { q: "Event sourcing stores what as the source of truth?", options: ["The current state only", "Immutable domain events, replayed to derive current state", "A relational snapshot", "Compressed backups"], answer: 1, explain: "Events are the truth; current state is a materialized view derived by folding over the event log." },
      { q: "Why prefer event time over processing time for windowed analytics?", options: ["Processing time is illegal", "Events arrive late/out of order, so processing-time buckets give wrong results", "Event time is faster", "Clocks are always synced"], answer: 1, explain: "Late and reordered events make processing-time windows inaccurate; event time reflects when things actually happened." },
      { q: "A watermark in stream processing declares:", options: ["The fastest event", "That all events up to time T are believed to have arrived", "The total event count", "Which consumer is leader"], answer: 1, explain: "Watermarks let a window be finalized; straggler events arriving after the watermark need correction or are dropped." }
    ]
  },

  /* =====================================================================
     CHAPTER 12 — The Future of Data Systems
     ===================================================================== */
  ch12: {
    nutshell: "No tool does everything, so <b>combine</b> them: keep one ordered source of truth (a log) and derive everything else via streams. Pursue correctness <b>end-to-end</b> (idempotence, request IDs, auditing) — and consider the <b>ethics</b> of what you build.",
    deepDives: [
      {
        icon: "🧩",
        title: "Data integration & unbundling the database",
        html: `
          <p>Companies accumulate many specialized stores (OLTP DB, search index, cache, warehouse, analytics) and struggle to keep them consistent. Kleppmann's prescription: choose <b>one system as the source of truth</b> — ideally an ordered event log — and treat everything else as a <b>derived view</b> kept in sync via streams (CDC / event sourcing).</p>
          <p><b>Total ordering of writes solves consistency:</b> if all derived systems consume the <i>same</i> log in the <i>same</i> order, they converge — no distributed transactions needed. (Caveat: a single total order is hard across geo-distributed partitions; often only <i>causal</i> order is feasible at scale.)</p>
          <p><b>Unbundling the database</b> separates the pieces a monolithic DB bundles (storage, indexes, materialized views, replication) into composable tools connected by streams — the "Unix philosophy for distributed data." Distinguish <b>federation</b> (a unified read interface over many stores) from <b>unbundling</b> (synchronizing writes across stores via the log).</p>
        `
      },
      {
        icon: "✅",
        title: "Aiming for correctness: end-to-end & auditing",
        html: `
          <p>In systems built from unreliable parts, don't trust any single layer:</p>
          <ul>
            <li><b>Exactly-once via idempotence + end-to-end IDs:</b> attach a unique operation/request ID end-to-end and deduplicate, rather than trusting any one layer's "exactly once."</li>
            <li><b>Enforcing constraints with logs:</b> route conflicting operations (e.g. claiming a username) through a single log partition where their order resolves the conflict — often avoiding distributed transactions.</li>
            <li><b>Timeliness vs integrity:</b> consistency really bundles two things — <i>timeliness</i> (users see up-to-date data) and <i>integrity</i> (no corruption/loss). Integrity matters most; timeliness violations are temporary and self-correcting, integrity violations are permanent. Dataflow systems can keep integrity without coordination, fixing timeliness later.</li>
            <li><b>Trust, but verify (auditing):</b> assume hardware/software occasionally corrupt data; continuously audit by re-deriving and comparing. Immutable event logs + structures like <b>Merkle trees</b> make self-validating, auditable systems possible.</li>
          </ul>
        `
      },
      {
        icon: "⚖️",
        title: "Doing the right thing: the ethics of data",
        html: `
          <p>The book closes by widening from engineering to <b>responsibility</b>. Our systems have real human consequences:</p>
          <ul>
            <li><b>Predictive analytics</b> can entrench bias and create self-reinforcing feedback loops — an "algorithmic prison" that denies people opportunities based on correlations they can't contest.</li>
            <li><b>Surveillance:</b> "data as a byproduct" of using services quietly becomes mass surveillance; collection without genuine <b>consent</b> erodes autonomy and freedom of choice.</li>
            <li><b>Data as an asset and a liability:</b> hoarded personal data is a target and a hazard; legislation like <b>GDPR</b> reflects a shift toward treating data as held in trust, not owned outright.</li>
          </ul>
          <p>Engineers should weigh fairness, accountability, privacy, and human dignity — not just whether the system scales. Technology can be used for good or ill; that choice is ours.</p>
        `
      }
    ],
    flashcards: [
      { front: "Source of truth + derived data", back: "Designate one authoritative system (ideally an ordered log); keep search indexes, caches, warehouses as derived views synced via streams." },
      { front: "Total order solves consistency", back: "If all derived systems consume the same write log in the same order, they converge — no distributed transactions. (Hard across geo-partitions: often only causal order.)" },
      { front: "Unbundling the database", back: "Splitting a monolithic DB's bundled features (storage, indexes, views, replication) into composable tools wired together by streams — Unix philosophy for data." },
      { front: "End-to-end argument", back: "Correctness (e.g. exactly-once dedup via request IDs) must be ensured end-to-end, not delegated to any single intermediate layer." },
      { front: "Timeliness vs integrity", back: "Consistency = timeliness (up-to-date) + integrity (no corruption/loss). Integrity violations are permanent; timeliness violations self-correct. Prioritize integrity." },
      { front: "Auditing (trust but verify)", back: "Continuously re-derive and compare data to catch corruption; immutable logs + Merkle trees enable self-validating systems." }
    ],
    quiz: [
      { q: "Kleppmann's prescription for keeping many data systems consistent is:", options: ["Use one giant database for everything", "Pick one ordered source of truth (a log) and derive the rest via streams", "Use distributed transactions everywhere", "Manually copy data nightly"], answer: 1, explain: "A single ordered log as source of truth, with everything else a derived view, gives convergence without distributed transactions." },
      { q: "Why does total ordering of writes give consistency across derived systems?", options: ["It encrypts the data", "Every derived system consumes the same log in the same order and converges", "It deletes old data", "It uses two-phase commit"], answer: 1, explain: "Consuming an identical ordered log makes derived views deterministically converge to the same state." },
      { q: "The 'end-to-end argument' for exactly-once processing says:", options: ["Trust the network layer", "Deduplicate using end-to-end operation IDs rather than trusting any single layer", "Use bigger timeouts", "Never retry"], answer: 1, explain: "Idempotence + unique end-to-end request IDs ensure correctness regardless of intermediate retries." },
      { q: "Between timeliness and integrity, which does the book argue matters more?", options: ["Timeliness — users must always see fresh data", "Integrity — corruption/loss is permanent while staleness self-corrects", "They're equal", "Neither matters"], answer: 1, explain: "Timeliness violations are temporary; integrity violations are permanent, so integrity is the higher priority." }
    ]
  }
};

/* =====================================================================
   GLOSSARY — key terms across the whole book
   ===================================================================== */
BOOK.glossary = [
  { term: "Reliability", ch: "ch1", def: "Continuing to work correctly even when faults occur. A reliable system tolerates hardware, software, and human faults." },
  { term: "Scalability", ch: "ch1", def: "A system's ability to cope with increased load. Described via load parameters and measured with percentiles." },
  { term: "Maintainability", ch: "ch1", def: "Keeping a system workable over time through operability, simplicity, and evolvability." },
  { term: "Fault vs Failure", ch: "ch1", def: "A fault is one component deviating from spec; a failure is the whole system stopping. Fault tolerance prevents the former becoming the latter." },
  { term: "Percentile (p50/p95/p99)", ch: "ch1", def: "The response time below which a given fraction of requests fall. Tail percentiles capture the slowest users' experience." },
  { term: "Tail latency amplification", ch: "ch1", def: "When one request fans out to many backends, it's only as fast as the slowest — so rare slow calls dominate." },
  { term: "Impedance mismatch", ch: "ch2", def: "The awkward translation between object-oriented code and the relational table model." },
  { term: "Schema-on-read", ch: "ch2", def: "Structure interpreted when data is read (document DBs), versus schema-on-write enforced at write time (relational)." },
  { term: "Data locality", ch: "ch2", def: "Storing related data together so a single read retrieves it all; a strength of the document model." },
  { term: "Property graph", ch: "ch2", def: "A data model of vertices and labelled, directed edges with properties; queried with Cypher (e.g. Neo4j)." },
  { term: "Declarative query", ch: "ch2", def: "Specifying what data you want (SQL/Cypher), letting the optimizer choose how to retrieve it." },
  { term: "LSM-tree", ch: "ch3", def: "Log-Structured Merge-tree: buffer writes in a memtable, flush to sorted SSTables, and compact in the background." },
  { term: "SSTable", ch: "ch3", def: "Sorted String Table: an immutable, key-sorted on-disk segment enabling merge compaction and sparse indexes." },
  { term: "B-tree", ch: "ch3", def: "A balanced tree of fixed-size pages updated in place; the dominant index structure in relational databases." },
  { term: "Bloom filter", ch: "ch3", def: "A space-efficient probabilistic structure that can say a key is definitely absent, saving disk reads." },
  { term: "Write-ahead log (WAL)", ch: "ch3", def: "A redo log written before in-place page changes so a crash mid-write can be recovered." },
  { term: "Column-oriented storage", ch: "ch3", def: "Storing each column's values together for analytic scans; enables strong compression and vectorized processing." },
  { term: "OLTP vs OLAP", ch: "ch3", def: "Transaction processing (small key-based ops, row storage) vs analytics (big column scans, warehouse)." },
  { term: "Clustered index", ch: "ch3", def: "An index that stores the full row inside its leaf nodes (e.g. InnoDB primary key), so no separate heap lookup is needed." },
  { term: "Covering index", ch: "ch3", def: "A secondary index that includes extra columns so some queries are answered from the index alone — an index-only scan." },
  { term: "In-memory database", ch: "ch3", def: "A store keeping all data in RAM (Redis, VoltDB); its main speed win is avoiding the cost of encoding data into a disk format." },
  { term: "Backward/forward compatibility", ch: "ch4", def: "Newer code reads old data (backward); older code reads new data (forward). Both needed for rolling upgrades." },
  { term: "Field tag", ch: "ch4", def: "The numeric field identifier in Thrift/Protobuf encodings, enabling compact, evolvable binary data." },
  { term: "Avro schema resolution", ch: "ch4", def: "Matching a writer's schema to a reader's schema field-by-field by name at read time; no tag numbers." },
  { term: "RPC", ch: "ch4", def: "Remote Procedure Call — making a network call look like a local function; a famously leaky abstraction." },
  { term: "Replication", ch: "ch5", def: "Keeping copies of data on multiple nodes for availability, latency, and read scalability." },
  { term: "Synchronous vs asynchronous replication", ch: "ch5", def: "Sync waits for follower acks (durable, can block); async acks immediately (fast, lag, possible data loss)." },
  { term: "Replication lag", ch: "ch5", def: "The delay before an async follower reflects the leader's latest writes; source of stale reads." },
  { term: "Read-your-writes consistency", ch: "ch5", def: "A guarantee you always see your own writes after making them." },
  { term: "Quorum (w + r > n)", ch: "ch5", def: "Overlapping read and write sets so reads observe the latest write in leaderless replication." },
  { term: "Version vector", ch: "ch5", def: "Per-replica counters used to detect concurrent writes (siblings) in leaderless systems." },
  { term: "Split brain", ch: "ch5", def: "Two nodes both acting as leader and accepting writes, corrupting data; prevented by fencing/quorum." },
  { term: "Partition (shard)", ch: "ch6", def: "A subset of data assigned to a node so each handles a fraction of the whole dataset." },
  { term: "Hot spot", ch: "ch6", def: "A partition receiving disproportionate load (e.g. a celebrity key); mitigated by salting the key." },
  { term: "Rebalancing", ch: "ch6", def: "Moving partitions between nodes as the cluster changes; avoid hash mod N." },
  { term: "Local vs global index", ch: "ch6", def: "Document-partitioned (simple writes, scatter/gather reads) vs term-partitioned (efficient reads, multi-partition writes)." },
  { term: "ACID", ch: "ch7", def: "Atomicity, Consistency (app invariants), Isolation, Durability — the classic transaction guarantees." },
  { term: "Dirty read / dirty write", ch: "ch7", def: "Reading or overwriting another transaction's uncommitted data; prevented by read-committed isolation." },
  { term: "Snapshot isolation (MVCC)", ch: "ch7", def: "Each transaction reads a consistent snapshot via multiple row versions; readers don't block writers." },
  { term: "Lost update", ch: "ch7", def: "Concurrent read-modify-write cycles overwrite each other; fixed by atomic ops, locks, or compare-and-set." },
  { term: "Write skew", ch: "ch7", def: "Transactions read overlapping data then update different rows, breaking an invariant; needs serializability." },
  { term: "Phantom", ch: "ch7", def: "A write that changes another transaction's search results; handled by predicate locks or materialized conflicts." },
  { term: "Serializability (2PL / SSI)", ch: "ch7", def: "Strongest isolation: transactions appear to run one at a time, via locking (pessimistic) or SSI (optimistic)." },
  { term: "Partial failure", ch: "ch8", def: "Some parts of a distributed system fail while others work, often indistinguishably — the core difficulty." },
  { term: "Timeout", ch: "ch8", def: "The only tool to detect a dead node; imperfect because network delay is unbounded." },
  { term: "Clock skew", ch: "ch8", def: "Differing clock values across machines; makes timestamp-based ordering (LWW) silently drop writes." },
  { term: "Monotonic clock", ch: "ch8", def: "A clock that only moves forward; correct for measuring elapsed time, unlike a time-of-day clock." },
  { term: "Fencing token", ch: "ch8", def: "A monotonically increasing number issued with a lock; storage rejects stale tokens, stopping zombie leaders." },
  { term: "Byzantine fault", ch: "ch8", def: "A node behaving arbitrarily or maliciously (lying, corrupt); tolerated only by complex BFT algorithms." },
  { term: "Linearizability", ch: "ch9", def: "A recency guarantee making the system behave like one always-fresh copy. Not the same as serializability." },
  { term: "CAP theorem", ch: "ch9", def: "During a partition, choose Consistency (linearizable) or Availability; you can't have both." },
  { term: "Causality / happens-before", ch: "ch9", def: "A partial order where cause precedes effect; concurrent events are unordered." },
  { term: "Lamport timestamp", ch: "ch9", def: "(counter, node ID) giving a total order consistent with causality." },
  { term: "Total order broadcast", ch: "ch9", def: "Reliably delivering the same messages to all nodes in the same order; equivalent to consensus." },
  { term: "Two-phase commit (2PC)", ch: "ch9", def: "Atomic commit via prepare + commit/abort; blocks if the coordinator crashes after votes." },
  { term: "Consensus (Paxos/Raft/Zab)", ch: "ch9", def: "Getting nodes to agree on a value with agreement, integrity, validity, and termination; needs a quorum." },
  { term: "ZooKeeper / etcd", ch: "ch9", def: "Coordination services packaging consensus: linearizable CAS, leader election, ephemeral nodes, watches." },
  { term: "Batch processing", ch: "ch10", def: "Processing a bounded, immutable input for throughput; e.g. MapReduce on a distributed filesystem." },
  { term: "MapReduce", ch: "ch10", def: "Map (emit key-values) → shuffle (sort by key) → reduce (aggregate per key), across many machines." },
  { term: "Shuffle", ch: "ch10", def: "MapReduce's sort-and-partition-by-key stage that routes all values for a key to one reducer." },
  { term: "HDFS", ch: "ch10", def: "A shared-nothing distributed filesystem (after GFS) storing replicated file blocks across machines." },
  { term: "Dataflow engine", ch: "ch10", def: "Spark/Tez/Flink: model a whole workflow as one operator graph, keeping intermediate data in memory." },
  { term: "Pregel / BSP", ch: "ch10", def: "The bulk-synchronous-parallel model for iterative graph algorithms (e.g. PageRank): vertices exchange messages across barrier-synced supersteps." },
  { term: "Stream processing", ch: "ch11", def: "Processing unbounded event streams shortly after events occur, shrinking latency from hours to seconds." },
  { term: "Log-based broker (Kafka)", ch: "ch11", def: "A durable, partitioned, append-only log; consumers track offsets and can replay history." },
  { term: "Consumer offset", ch: "ch11", def: "A consumer's position in a log partition; resetting it replays past events." },
  { term: "Change Data Capture (CDC)", ch: "ch11", def: "Capturing all DB writes as an event stream to keep derived systems in sync with one source of truth." },
  { term: "Event sourcing", ch: "ch11", def: "Storing immutable domain events as truth and deriving current state by replaying them." },
  { term: "Event time vs processing time", ch: "ch11", def: "When an event happened vs when it's processed; late events make processing-time analytics wrong." },
  { term: "Watermark", ch: "ch11", def: "A declaration that all events up to time T are believed to have arrived, finalizing a window." },
  { term: "Stream window", ch: "ch11", def: "How events are grouped for aggregation: tumbling (fixed, non-overlapping), hopping (overlapping), sliding (per-event), or session (gap-bounded)." },
  { term: "Exactly-once semantics", ch: "ch11", def: "Each event affects state once despite retries, via idempotence + atomic offset commits + checkpointing." },
  { term: "Source of truth / derived data", ch: "ch12", def: "One authoritative system (a log) with all other stores as derived, rebuildable views synced by streams." },
  { term: "Unbundling the database", ch: "ch12", def: "Splitting a monolithic DB into composable tools connected by streams — the Unix philosophy for data." },
  { term: "Lambda architecture", ch: "ch12", def: "Running a slow-accurate batch layer and a fast-approximate speed layer in parallel, merged at read time; criticized for duplicating logic." },
  { term: "End-to-end argument", ch: "ch12", def: "Ensure correctness (e.g. dedup via request IDs) end-to-end, not in any single intermediate layer." },
  { term: "Timeliness vs integrity", ch: "ch12", def: "Consistency = being up-to-date (timeliness, self-correcting) + no corruption (integrity, permanent). Prioritize integrity." }
];

/* Fold the deep dives, flashcard terms, and glossary into the search index
   so the search box surfaces the new deeper content too. */
(function () {
  if (!BOOK.searchIndex) return;
  const chMeta = id => { const c = BOOK.chapters.find(x => x.id === id); return c ? { num: c.num, title: c.short || c.title } : { num: "", title: "" }; };
  Object.keys(BOOK.extras).forEach(id => {
    const ex = BOOK.extras[id], m = chMeta(id);
    (ex.deepDives || []).forEach(d =>
      BOOK.searchIndex.push({ chId: id, chNum: m.num, chTitle: m.title, heading: "Deep dive · " + d.title, anchor: "go-deeper" }));
    (ex.flashcards || []).forEach(f =>
      BOOK.searchIndex.push({ chId: id, chNum: m.num, chTitle: m.title, heading: "Flashcard · " + f.front, anchor: "flashcards" }));
  });
  BOOK.glossary.forEach(g => {
    const m = chMeta(g.ch);
    BOOK.searchIndex.push({ chId: "glossary", chNum: "★", chTitle: "Glossary", heading: g.term, anchor: "", lede: g.def });
  });
})();
