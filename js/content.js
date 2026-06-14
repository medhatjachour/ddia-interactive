/* ============================================================
   DDIA Interactive Guide — Chapter content
   Each chapter is structured data rendered by app.js.
   [data-viz="id"] placeholders are hydrated by visualizations.js
   ============================================================ */

const BOOK = {
  title: "Designing Data-Intensive Applications",
  author: "Martin Kleppmann",

  parts: [
    { id: "p1", num: "I", title: "Foundations of Data Systems", chapters: ["ch1", "ch2", "ch3", "ch4"] },
    { id: "p2", num: "II", title: "Distributed Data", chapters: ["ch5", "ch6", "ch7", "ch8", "ch9"] },
    { id: "p3", num: "III", title: "Derived Data", chapters: ["ch10", "ch11", "ch12"] }
  ],

  chapters: [
    /* =====================================================================
       CHAPTER 1
       ===================================================================== */
    {
      id: "ch1",
      num: 1,
      part: "Part I · Foundations of Data Systems",
      title: "Reliable, Scalable & Maintainable Applications",
      short: "Reliable, Scalable & Maintainable",
      lede: "The three concerns that matter in almost every software system — and a precise vocabulary for talking about them.",
      html: `
        <p>Most applications today are <strong>data-intensive</strong> rather than compute-intensive: raw CPU power is rarely the limiting factor. The real challenges are the <em>amount</em> of data, the <em>complexity</em> of data, and the <em>speed</em> at which it changes.</p>

        <p>A data-intensive application is usually built from standard building blocks that provide common functionality:</p>
        <div class="card-grid">
          <div class="card"><div class="card-ico">🗄️</div><h4>Databases</h4><p>Store data so it can be found again later.</p></div>
          <div class="card"><div class="card-ico">⚡</div><h4>Caches</h4><p>Remember expensive results to speed up reads.</p></div>
          <div class="card"><div class="card-ico">🔍</div><h4>Search indexes</h4><p>Let users filter and search by keyword.</p></div>
          <div class="card"><div class="card-ico">📨</div><h4>Stream processing</h4><p>Send messages to other processes, handled asynchronously.</p></div>
          <div class="card"><div class="card-ico">📊</div><h4>Batch processing</h4><p>Periodically crunch large amounts of accumulated data.</p></div>
        </div>

        <div class="callout key">
          <div class="ico">🎯</div>
          <div class="body"><strong>The big idea of Chapter 1</strong>
          Every data system, no matter how it's assembled, should be judged on three properties: <strong>Reliability</strong>, <strong>Scalability</strong>, and <strong>Maintainability</strong>.</div>
        </div>

        <div class="pillars">
          <div class="pillar"><div class="p-ico">🛡️</div><h4>Reliability</h4><p>Works correctly even when things go wrong (faults).</p></div>
          <div class="pillar"><div class="p-ico">📈</div><h4>Scalability</h4><p>Reasonable ways to cope as load grows.</p></div>
          <div class="pillar"><div class="p-ico">🔧</div><h4>Maintainability</h4><p>Different people can work on it productively over time.</p></div>
        </div>

        <h2 id="reliability">Reliability</h2>
        <p>Reliability means <strong>continuing to work correctly even when things go wrong</strong>. The things that can go wrong are called <em>faults</em>; a system that anticipates and copes with them is <em>fault-tolerant</em>.</p>
        <div class="callout warn">
          <div class="ico">⚠️</div>
          <div class="body"><strong>Fault ≠ Failure</strong>
          A <em>fault</em> is one component deviating from spec. A <em>failure</em> is the whole system stopping. The goal is to prevent faults from causing failures. Counter-intuitively, it can be worth <em>deliberately inducing</em> faults (e.g. Netflix's Chaos Monkey) to keep fault tolerance machinery exercised.</div>
        </div>
        <h3>Three categories of faults</h3>
        <div class="card-grid">
          <div class="card"><div class="card-ico">🔌</div><h4>Hardware faults</h4><p>Disks crash, RAM goes faulty, power cuts out. Historically handled by redundancy (RAID, dual power, hot-swap). As we scale to many machines, software fault tolerance is added too.</p></div>
          <div class="card"><div class="card-ico">🐛</div><h4>Software errors</h4><p>Systematic bugs correlated across nodes — a bad input crashes every instance, a runaway process eats a shared resource. Harder than hardware faults because they're not independent.</p></div>
          <div class="card"><div class="card-ico">🧑</div><h4>Human errors</h4><p>Humans are the leading cause of outages. Mitigate with good abstractions, sandboxes, automated tests, quick rollback, and clear telemetry.</p></div>
        </div>

        <h2 id="scalability">Scalability</h2>
        <p>Scalability is the term for a system's ability to <strong>cope with increased load</strong>. It is not a one-dimensional label ("X is scalable") — it's a way of asking: <em>"If load grows in a particular way, what are our options for coping?"</em></p>

        <h3>Describing load</h3>
        <p>Load is described with <strong>load parameters</strong> — numbers chosen to fit your system: requests/sec to a server, read/write ratio, simultaneously active users, cache hit rate. The book's running example is <strong>Twitter's fan-out problem</strong>.</p>
        <div class="tbl-wrap">
          <table class="cmp">
            <thead><tr><th>Approach</th><th>How it works</th><th>Cost</th></tr></thead>
            <tbody>
              <tr><td>Pull (1)</td><td>On read, look up everyone the user follows and merge their tweets.</td><td>Expensive reads, cheap writes</td></tr>
              <tr><td>Push / fan-out (2)</td><td>Maintain a per-user "home timeline" cache; on each tweet, write it into every follower's cache.</td><td>Cheap reads, expensive writes</td></tr>
              <tr><td>Hybrid</td><td>Fan-out for most users; pull for celebrities with millions of followers.</td><td>Best of both</td></tr>
            </tbody>
          </table>
        </div>
        <p>The key insight: the load parameter that mattered most wasn't tweet volume — it was the <strong>distribution of followers per user</strong>.</p>

        <h3>Describing performance — why averages lie</h3>
        <p>When load goes up, you ask either: (a) keep resources fixed — how does performance change? or (b) keep performance fixed — how much more resource is needed? To answer, you need to <em>measure</em> performance. Use <strong>percentiles, not averages</strong>. The median (p50) is the "typical" experience; the tail (p95, p99, p99.9) is what your unhappiest — and often most valuable — customers feel.</p>

        <div class="viz" data-viz="latency-percentiles">
          <div class="viz-head"><span class="viz-badge">Interactive</span><h4>Response time percentiles — why the mean misleads</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <div class="callout tradeoff">
          <div class="ico">⚖️</div>
          <div class="body"><strong>Tail latency amplification</strong>
          When one user request fans out to many backend calls, the request is only as fast as its <em>slowest</em> backend call. So even if just 1% of calls are slow, a request that touches 100 backends is very likely to hit one.</div>
        </div>

        <h3>Coping with load</h3>
        <ul>
          <li><strong>Scaling up (vertical):</strong> a more powerful machine. Simple, but expensive and bounded.</li>
          <li><strong>Scaling out (horizontal):</strong> distribute across many machines — a "shared-nothing" architecture.</li>
          <li><strong>Elastic vs manual:</strong> elastic systems add resources automatically; others are scaled by a human deciding.</li>
        </ul>
        <p>There is no magic "scalable architecture." A system that handles 100,000 requests/sec of 1 kB each is completely different from one handling 3 requests/min of 2 GB each — even at the same data throughput.</p>

        <h2 id="maintainability">Maintainability</h2>
        <p>The majority of software cost is in <em>ongoing</em> maintenance, not initial development. Kleppmann names three design principles:</p>
        <div class="card-grid">
          <div class="card"><div class="card-ico">🔭</div><h4>Operability</h4><p>Make it easy for operations teams to keep the system running — good monitoring, automation, documentation, predictable behavior.</p></div>
          <div class="card"><div class="card-ico">🧩</div><h4>Simplicity</h4><p>Manage complexity so new engineers can understand the system. Fight <em>accidental</em> complexity with good abstractions.</p></div>
          <div class="card"><div class="card-ico">🔄</div><h4>Evolvability</h4><p>Make it easy to change the system as requirements shift (a.k.a. extensibility / plasticity).</p></div>
        </div>
        <div class="callout tip">
          <div class="ico">💡</div>
          <div class="body"><strong>Accidental complexity</strong>
          Complexity is "accidental" if it's not inherent in the problem the software solves, but arises only from the implementation. The best tool for removing it is <strong>abstraction</strong>.</div>
        </div>

        <div class="takeaways">
          <h3>🎓 Key takeaways</h3>
          <ul>
            <li><strong>Reliability</strong> = tolerating hardware, software, and human faults so they don't become failures.</li>
            <li><strong>Scalability</strong> = having strategies to keep performance good as load grows; describe load with parameters and performance with <em>percentiles</em>.</li>
            <li><strong>Maintainability</strong> = operability + simplicity + evolvability; most cost is in maintenance.</li>
            <li>There is no one-size-fits-all architecture — every system optimizes for its specific load parameters.</li>
          </ul>
        </div>
      `
    },

    /* =====================================================================
       CHAPTER 2
       ===================================================================== */
    {
      id: "ch2",
      num: 2,
      part: "Part I · Foundations of Data Systems",
      title: "Data Models & Query Languages",
      short: "Data Models & Query Languages",
      lede: "Relational, document, and graph models — the data model you choose shapes how you think about the problem.",
      html: `
        <p>Data models are perhaps the most important part of software: they affect not only how the software is written, but <em>how we think about the problem</em> we are solving. Most applications are built by layering one data model on top of another.</p>

        <h2 id="relational-vs-document">Relational vs. Document</h2>
        <p>The <strong>relational model</strong> (SQL, 1970) organizes data into <em>relations</em> (tables) of <em>tuples</em> (rows). It dominated for decades. The <strong>NoSQL</strong> movement (≈2010) arose from a need for greater scalability, open-source preference, specialized queries, and frustration with rigid schemas.</p>

        <h3>The object–relational mismatch</h3>
        <p>Application code lives in objects; relational data lives in tables. The awkward translation layer between them is the <em>impedance mismatch</em>. For a one-to-many structure like a résumé (one person, many jobs, many skills), a document model (JSON) can be a natural fit — locality in a single document, no joins to assemble the page.</p>

        <div class="viz" data-viz="data-models">
          <div class="viz-head"><span class="viz-badge">Interactive</span><h4>One résumé, three data models</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <div class="callout tradeoff">
          <div class="ico">⚖️</div>
          <div class="body"><strong>The core trade-off</strong>
          <strong>Document model</strong> shines for one-to-many trees and schema flexibility, and gives <em>locality</em> (the whole document is fetched at once). <strong>Relational model</strong> shines for many-to-many relationships and joins. Choosing wrongly leads to either ugly joins or hand-written join logic in the application.</div>
        </div>

        <h3>Many-to-one and many-to-many</h3>
        <p>Why store an ID (e.g. <code>region_id: 37</code>) rather than the plain text "Greater Seattle Area"? Because removing duplication is the idea behind <strong>normalization</strong>: a consistent spelling/style, easier updates (change in one place), localization, and better search. But normalizing creates many-to-one relationships (many people → one region), which don't fit the document model well — they need <em>joins</em>, and document databases have weak join support.</p>

        <h3>Are document databases repeating history?</h3>
        <p>This debate echoes the 1970s. The <strong>hierarchical model</strong> (IBM's IMS) looked just like JSON — great for one-to-many, terrible for many-to-many. Two solutions competed: the <strong>relational model</strong> (won) and the <strong>network/CODASYL model</strong> (manual "access path" traversal — a maintenance nightmare). Document databases revived the hierarchical idea for self-contained documents.</p>

        <div class="tbl-wrap">
          <table class="cmp">
            <thead><tr><th>Dimension</th><th>Document (e.g. MongoDB)</th><th>Relational (e.g. PostgreSQL)</th></tr></thead>
            <tbody>
              <tr><td>Schema</td><td><span class="pill mid">Schema-on-read</span> flexible, implicit</td><td><span class="pill mid">Schema-on-write</span> explicit, enforced</td></tr>
              <tr><td>One-to-many</td><td><span class="pill good">Excellent (locality)</span></td><td><span class="pill mid">Joins / extra tables</span></td></tr>
              <tr><td>Many-to-many / joins</td><td><span class="pill bad">Weak</span></td><td><span class="pill good">Excellent</span></td></tr>
              <tr><td>Fetch whole document</td><td><span class="pill good">Fast (locality)</span></td><td><span class="pill mid">Multiple reads</span></td></tr>
              <tr><td>Update small field</td><td><span class="pill mid">Often rewrites whole doc</span></td><td><span class="pill good">In place</span></td></tr>
            </tbody>
          </table>
        </div>

        <div class="callout key">
          <div class="ico">🧠</div>
          <div class="body"><strong>Schema-on-read vs schema-on-write</strong>
          "Schemaless" is misleading — there's always a schema, the question is whether it's enforced on <em>write</em> (relational) or assumed on <em>read</em> (document). Schema-on-read is like dynamic typing; schema-on-write is like static typing. Modern databases are converging — relational DBs gained JSON support, document DBs gained joins.</div>
        </div>

        <h2 id="query-languages">Query Languages: Declarative vs Imperative</h2>
        <p>SQL is <strong>declarative</strong>: you specify <em>what</em> you want, not <em>how</em> to get it. The query optimizer decides the execution plan. This hides complexity, enables parallel execution, and lets the database improve performance without you rewriting queries. <strong>Imperative</strong> code (telling the machine each step) is harder to optimize and parallelize.</p>
        <p><strong>MapReduce</strong> is a middle ground — a programming model (snippets of code called repeatedly) popularized by Google for processing huge datasets across many machines. MongoDB's aggregation pipeline later offered a more declarative alternative.</p>

        <h2 id="graph-models">Graph-Like Data Models</h2>
        <p>When many-to-many relationships dominate (social networks, the web, road networks), a <strong>graph model</strong> becomes natural. A graph has <em>vertices</em> (nodes) and <em>edges</em> (relationships).</p>

        <div class="viz" data-viz="graph-explorer">
          <div class="viz-head"><span class="viz-badge">Interactive</span><h4>Property graph — drag the nodes, trace the edges</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <h3>Two kinds of graph models</h3>
        <ul>
          <li><strong>Property graphs</strong> (Neo4j, Titan): each vertex and edge has an ID, properties (key–value pairs), and labels. Queried with <strong>Cypher</strong>. Very flexible — any vertex can connect to any other.</li>
          <li><strong>Triple-stores</strong> (RDF): everything is a three-part statement <em>(subject, predicate, object)</em>, e.g. <code>(Jim, likes, bananas)</code>. Queried with <strong>SPARQL</strong>. Related to the "Semantic Web" idea.</li>
        </ul>
        <p>The chapter also covers <strong>Datalog</strong> — an older, foundational language (rules that derive new facts) that underpins much of this and influences modern query languages.</p>

        <div class="callout tip">
          <div class="ico">💡</div>
          <div class="body"><strong>Declarative graph queries</strong>
          In Cypher or SPARQL you describe the <em>pattern</em> you want to match (e.g. "people born in the US now living in Europe"), and the engine finds the path. Doing the same with recursive SQL Common Table Expressions is possible but far more verbose.</div>
        </div>

        <p>See it for yourself — run the same questions against one dataset and compare the <strong>graph</strong> query to its <strong>relational</strong> equivalent:</p>
        <div class="viz" data-viz="query-playground">
          <div class="viz-head"><span class="viz-badge">Interactive</span><h4>Query playground — Cypher vs SQL, same data</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <div class="takeaways">
          <h3>🎓 Key takeaways</h3>
          <ul>
            <li>No single data model rules them all — pick based on the <strong>relationships</strong> in your data.</li>
            <li><strong>Document</strong> ≈ one-to-many trees + locality + schema flexibility; weak at joins.</li>
            <li><strong>Relational</strong> ≈ many-to-many + powerful joins; rigid schema.</li>
            <li><strong>Graph</strong> ≈ everything-connected-to-everything; pattern-matching queries.</li>
            <li><strong>Declarative</strong> query languages let the engine optimize and parallelize for you.</li>
          </ul>
        </div>
      `
    },

    /* =====================================================================
       CHAPTER 3
       ===================================================================== */
    {
      id: "ch3",
      num: 3,
      part: "Part I · Foundations of Data Systems",
      title: "Storage & Retrieval",
      short: "Storage & Retrieval",
      lede: "How databases actually store data on disk and find it again — log-structured (LSM) vs page-oriented (B-trees), and OLTP vs OLAP.",
      html: `
        <p>On the most fundamental level, a database does two things: when you give it data, it stores it; when you ask for it later, it gives it back. This chapter opens the hood on the <strong>storage engine</strong> so you can pick the right tool and tune it.</p>

        <div class="callout key">
          <div class="ico">🧠</div>
          <div class="body"><strong>The fundamental trade-off of indexes</strong>
          An index is an additional structure derived from the primary data. Well-chosen indexes <strong>speed up reads</strong> but every index <strong>slows down writes</strong> (the index must be updated too). This is why databases don't index everything by default — you choose.</div>
        </div>

        <h2 id="hash-indexes">From append-only log to hash index</h2>
        <p>The world's simplest "database" is two Bash functions that append <code>key,value</code> to a file and grep for the last match. Appending is fast, but reads are O(n). The fix: keep an <strong>in-memory hash map</strong> from each key to the byte offset of its latest value (this is essentially how <em>Bitcask</em>, Riak's default engine, works).</p>
        <ul>
          <li>Append-only segments are <strong>compacted</strong> (keep only the latest value per key) and merged in the background.</li>
          <li>Limitations: all keys must fit in RAM, and range queries are inefficient.</li>
        </ul>

        <h2 id="lsm-btree">LSM-Trees vs B-Trees</h2>
        <p>Two families dominate modern storage engines. Watch how each handles writes:</p>

        <div class="viz" data-viz="lsm-vs-btree">
          <div class="viz-head"><span class="viz-badge">Animated</span><h4>LSM-Tree vs B-Tree — how a write travels to disk</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <h3>SSTables and LSM-Trees</h3>
        <p>If we require each segment file to be <strong>sorted by key</strong>, we get a <em>Sorted String Table (SSTable)</em>. This unlocks:</p>
        <ul>
          <li><strong>Efficient merging</strong> (like merge sort) of segments.</li>
          <li><strong>Sparse in-memory index</strong> — you don't need every key in memory, just one per few kilobytes, then scan.</li>
          <li><strong>Compression</strong> of blocks between index entries.</li>
        </ul>
        <p>Writes go to an in-memory balanced tree (the <em>memtable</em>). When it gets big, it's flushed to disk as a new SSTable. Reads check the memtable, then the newest SSTable, and so on. A background process does compaction & merging. This is a <strong>Log-Structured Merge-Tree (LSM-Tree)</strong> — used by LevelDB, RocksDB, Cassandra, HBase, and Lucene.</p>
        <div class="callout tip">
          <div class="ico">🔎</div>
          <div class="body"><strong>Bloom filters</strong>
          To avoid slow lookups for keys that don't exist, LSM engines use a <strong>Bloom filter</strong> — a memory-efficient probabilistic structure that can quickly say "this key is <em>definitely not</em> here" (saving a disk read).</div>
        </div>

        <div class="viz" data-viz="bloom-filter">
          <div class="viz-head"><span class="viz-badge">Interactive</span><h4>Bloom filter — add words, then test membership</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <h3>B-Trees</h3>
        <p>The most widely used indexing structure (almost all relational DBs, many non-relational). B-trees break the database into fixed-size <strong>pages</strong> (e.g. 4 KB), read/written one page at a time, arranged in a balanced tree. A 4-level tree of 4 KB pages can store ~256 TB. Updates happen <strong>in place</strong>. To survive crashes mid-write, B-trees use a <strong>write-ahead log (WAL / redo log)</strong>.</p>

        <div class="tbl-wrap">
          <table class="cmp">
            <thead><tr><th></th><th>LSM-Trees</th><th>B-Trees</th></tr></thead>
            <tbody>
              <tr><td>Write style</td><td>Append + background merge</td><td>In-place page updates</td></tr>
              <tr><td>Write throughput</td><td><span class="pill good">Higher (sequential writes)</span></td><td><span class="pill mid">Lower (random writes)</span></td></tr>
              <tr><td>Read throughput</td><td><span class="pill mid">May check several SSTables</span></td><td><span class="pill good">Each key in one place</span></td></tr>
              <tr><td>Write amplification</td><td>From compaction</td><td>From page rewrites + WAL</td></tr>
              <tr><td>Disk space</td><td><span class="pill good">Better compression, less fragmentation</span></td><td><span class="pill mid">Pages can be partly empty</span></td></tr>
              <tr><td>Transactions / locking</td><td>Trickier</td><td><span class="pill good">Mature, key range locks</span></td></tr>
            </tbody>
          </table>
        </div>

        <h2 id="other-indexes">Other indexing structures</h2>
        <p>The primary key is just the start. Real databases offer a whole family of indexes, each making a different access pattern fast — and each adding write cost:</p>
        <ul>
          <li><strong>Secondary index:</strong> index a non-key column (e.g. <code>city</code>). Each entry points to the matching row(s) in the table heap. Essential for filters and joins.</li>
          <li><strong>Clustered index:</strong> store the whole row <em>inside</em> the index leaf (MySQL InnoDB's primary key, SQLite). No second hop to a heap — the index <em>is</em> the data.</li>
          <li><strong>Covering index:</strong> include extra columns in the index so a query is answered from the index alone — an <em>index-only scan</em> that never touches the table.</li>
          <li><strong>Multi-column &amp; multi-dimensional:</strong> concatenated indexes serve prefix queries (column order matters); R-trees / geo indexes handle 2-D queries like latitude+longitude.</li>
          <li><strong>Full-text &amp; fuzzy:</strong> Lucene-style indexes match synonyms and misspellings using in-memory automata over the term dictionary.</li>
          <li><strong>In-memory databases</strong> (Redis, VoltDB, Memcached): keep everything in RAM. Their real edge isn't avoiding disk reads — it's avoiding the cost of <em>encoding</em> data into a disk-friendly form.</li>
        </ul>

        <div class="viz" data-viz="index-types">
          <div class="viz-head"><span class="viz-badge">Interactive</span><h4>Secondary vs clustered vs covering — trace a lookup</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <h2 id="oltp-olap">OLTP vs OLAP</h2>
        <p>Two very different access patterns drive two different storage designs:</p>
        <div class="card-grid">
          <div class="card"><div class="card-ico">🛒</div><h4>OLTP — Transaction processing</h4><p>Small number of records per query, fetched by key; user-facing; low latency; lots of random-access reads & writes. The operational database.</p></div>
          <div class="card"><div class="card-ico">📊</div><h4>OLAP — Analytics</h4><p>Scan millions of rows; aggregate (sum, count, avg); read-mostly; run by analysts on a <strong>data warehouse</strong> fed by ETL from OLTP systems.</p></div>
        </div>
        <p>Warehouses commonly use a <strong>star schema</strong>: a central <em>fact table</em> (one row per event) surrounded by <em>dimension tables</em> (the who/what/where/when/how).</p>

        <h3>Column-oriented storage</h3>
        <p>Analytic queries usually touch a few columns but millions of rows. Storing data <strong>by column</strong> instead of by row means you only read the columns you need. Columns of similar values compress beautifully (e.g. <strong>bitmap encoding</strong>), often by a large factor — and compression also means more data fits in CPU cache for <em>vectorized processing</em>.</p>

        <div class="viz" data-viz="row-vs-column">
          <div class="viz-head"><span class="viz-badge">Interactive</span><h4>Row-oriented vs Column-oriented storage</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <div class="callout warn">
          <div class="ico">⚠️</div>
          <div class="body"><strong>Writing to column storage is hard</strong>
          Sorted, compressed columns make in-place updates awkward. The solution is the same LSM idea: buffer writes in an in-memory store, then merge to column files in bulk (as Vertica does). Materialized views & data cubes precompute common aggregates for speed.</div>
        </div>

        <div class="takeaways">
          <h3>🎓 Key takeaways</h3>
          <ul>
            <li>Storage engines split into <strong>log-structured (LSM)</strong> and <strong>page-oriented (B-tree)</strong> families.</li>
            <li><strong>LSM</strong>: sequential writes, compaction, great write throughput. <strong>B-tree</strong>: in-place updates, mature, each key in one place.</li>
            <li>Indexes always trade <strong>faster reads for slower writes</strong>.</li>
            <li><strong>OLTP</strong> (row-oriented, key access) and <strong>OLAP</strong> (column-oriented, big scans) want opposite storage layouts.</li>
            <li><strong>Column storage</strong> + compression + vectorization powers fast analytics.</li>
          </ul>
        </div>
      `
    },

    /* =====================================================================
       CHAPTER 4
       ===================================================================== */
    {
      id: "ch4",
      num: 4,
      part: "Part I · Foundations of Data Systems",
      title: "Encoding & Evolution",
      short: "Encoding & Evolution",
      lede: "How data is serialized for storage and transit — and how schemas can evolve without breaking running systems.",
      html: `
        <p>Applications change, and so do the data they store. New features add fields; data models shift. You rarely change everything at once — so old and new code, and old and new data, must coexist. That requires <strong>compatibility in both directions</strong>:</p>
        <div class="card-grid">
          <div class="card"><div class="card-ico">⬆️</div><h4>Backward compatibility</h4><p>Newer code can read data written by older code. (Usually easy — you know the old format.)</p></div>
          <div class="card"><div class="card-ico">⬇️</div><h4>Forward compatibility</h4><p>Older code can read data written by newer code. (Trickier — old code must ignore additions.)</p></div>
        </div>

        <h2 id="formats">Formats for encoding data</h2>
        <p><strong>Encoding</strong> (serialization / marshalling) translates in-memory objects into a byte sequence; <strong>decoding</strong> reverses it. Options range from bad to great:</p>
        <ul>
          <li><strong>Language-specific</strong> (Java Serializable, Python pickle): convenient but locked to one language, insecure, poor versioning, bad performance. Avoid for anything durable or cross-service.</li>
          <li><strong>Textual</strong> (JSON, XML, CSV): human-readable and ubiquitous, but ambiguous about numbers, no binary strings, optional/weak schemas, verbose.</li>
          <li><strong>Binary with schemas</strong> (Thrift, Protocol Buffers, Avro): compact, fast, with strong schema-evolution rules. This is the chapter's recommendation for internal data.</li>
        </ul>

        <div class="viz" data-viz="encoding-sizes">
          <div class="viz-head"><span class="viz-badge">Interactive</span><h4>Same record, different encodings — compare the byte sizes</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <h2 id="binary-schemas">Thrift, Protocol Buffers, and Avro</h2>
        <p><strong>Thrift</strong> (Facebook) and <strong>Protocol Buffers</strong> (Google) require a schema (IDL). Each field has a <strong>tag number</strong>; the encoded bytes store tag + type + value, never the field name. Evolution rules:</p>
        <ul>
          <li>You may <strong>add a field</strong> with a new tag number — old readers skip unknown tags (forward compat).</li>
          <li>New fields must be <strong>optional</strong> or have a default, so old data still reads (backward compat).</li>
          <li>You can never reuse a tag number; you can only remove optional fields.</li>
        </ul>
        <p><strong>Avro</strong> takes a different path: no tag numbers at all. It relies on the <em>writer's schema</em> and the <em>reader's schema</em> being resolved field-by-field <strong>by name</strong> at read time. This makes Avro friendly to dynamically generated schemas (e.g. dumping a database whose columns change).</p>

        <div class="callout key">
          <div class="ico">🔑</div>
          <div class="body"><strong>The merits of schemas</strong>
          Binary schemas give you: compactness (no field names in the data), documentation that is guaranteed up-to-date, a schema registry to check compatibility before deploying, and code generation in statically typed languages. You get the validation of schema-on-write <em>and</em> the flexibility to evolve.</div>
        </div>

        <p>To really see why binary formats win, watch the <em>same record</em> become bytes in each format — and where every byte goes:</p>
        <div class="viz" data-viz="byte-encoder">
          <div class="viz-head"><span class="viz-badge">Interactive</span><h4>Byte-level encoding — JSON vs Protocol Buffers vs Avro</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <h2 id="dataflow">Modes of dataflow</h2>
        <p>How does encoded data actually get from one process to another? Three main channels — each with its own compatibility concerns:</p>
        <div class="card-grid">
          <div class="card"><div class="card-ico">🗄️</div><h4>Through databases</h4><p>The process writing and the process reading may be different versions. Beware: an old app that reads, then rewrites a row, can <em>silently drop</em> a new field it didn't understand.</p></div>
          <div class="card"><div class="card-ico">🌐</div><h4>Through services (REST &amp; RPC)</h4><p>Client/server over the network. Servers and clients upgrade independently, so APIs must stay compatible across versions.</p></div>
          <div class="card"><div class="card-ico">📨</div><h4>Through async message passing</h4><p>A message broker (queue) sits between sender and receiver — buffering, redelivery, decoupling. Recipients don't reply on the same channel.</p></div>
        </div>

        <h3>REST vs RPC</h3>
        <p><strong>RPC</strong> tries to make a network call <em>look</em> like a local function call — but that abstraction is leaky: networks fail, calls have unpredictable latency, and you can't pass pointers. <strong>REST</strong> embraces the network: it's a design philosophy built on HTTP (resources, verbs, status codes) and powers public APIs well. Newer RPC frameworks (gRPC, Finagle) are honest about the network and support streaming.</p>

        <div class="callout tip">
          <div class="ico">💡</div>
          <div class="body"><strong>Message brokers &amp; the actor model</strong>
          Asynchronous brokers (RabbitMQ, Kafka) decouple sender from receiver: messages buffer if the receiver is down, and you can fan out to multiple consumers. The <em>actor model</em> applies the same message-passing idea to concurrency within and across nodes.</div>
        </div>

        <div class="takeaways">
          <h3>🎓 Key takeaways</h3>
          <ul>
            <li>Rolling upgrades mean old and new code/data coexist — you need <strong>backward and forward compatibility</strong>.</li>
            <li>Avoid language-specific serialization for anything durable or cross-service.</li>
            <li><strong>Thrift/Protobuf</strong> use field tag numbers; <strong>Avro</strong> resolves writer & reader schemas by name.</li>
            <li>Schema-based binary formats are compact, evolvable, and self-documenting.</li>
            <li>Data flows via <strong>databases, services (REST/RPC), or async message brokers</strong> — each with compatibility implications.</li>
          </ul>
        </div>
      `
    },

    /* =====================================================================
       CHAPTER 5
       ===================================================================== */
    {
      id: "ch5",
      num: 5,
      part: "Part II · Distributed Data",
      title: "Replication",
      short: "Replication",
      lede: "Keeping copies of the same data on multiple machines — for availability, latency, and read throughput. The hard part is handling changes.",
      html: `
        <p>We now distribute data across machines. Why? <strong>Availability</strong> (keep working if a node dies), <strong>latency</strong> (put data near users), and <strong>scalability</strong> (more machines serving reads). Replication means keeping a copy of the same data on multiple nodes. If the data never changed, it'd be trivial — the difficulty is propagating <em>changes</em>.</p>
        <p>There are three approaches: <strong>single-leader</strong>, <strong>multi-leader</strong>, and <strong>leaderless</strong>.</p>

        <h2 id="leaders-followers">Single-leader replication</h2>
        <p>One replica is the <strong>leader</strong> (master/primary). Writes go only to the leader, which writes to its local storage and then sends a <em>replication log</em> to its <strong>followers</strong> (read replicas). Reads can go to any replica. Watch a write propagate:</p>

        <div class="viz" data-viz="replication-flow">
          <div class="viz-head"><span class="viz-badge">Animated</span><h4>Leader-based replication — synchronous vs asynchronous</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <div class="tbl-wrap">
          <table class="cmp">
            <thead><tr><th></th><th>Synchronous</th><th>Asynchronous</th></tr></thead>
            <tbody>
              <tr><td>Leader waits for follower?</td><td>Yes, before confirming</td><td>No, confirms immediately</td></tr>
              <tr><td>Follower guaranteed up-to-date?</td><td><span class="pill good">Yes</span></td><td><span class="pill bad">No (lag)</span></td></tr>
              <tr><td>If follower is slow/down</td><td><span class="pill bad">Writes block</span></td><td><span class="pill good">Writes continue</span></td></tr>
              <tr><td>Durability on leader failure</td><td><span class="pill good">Strong</span></td><td><span class="pill bad">Recent writes may be lost</span></td></tr>
            </tbody>
          </table>
        </div>
        <p>Fully synchronous is impractical (one slow node halts everything). A common compromise is <strong>semi-synchronous</strong>: one follower is synchronous, the rest async.</p>

        <h3>Replication log implementations</h3>
        <ul>
          <li><strong>Statement-based:</strong> ship the SQL. Breaks on <code>NOW()</code>, <code>RAND()</code>, side effects.</li>
          <li><strong>Write-ahead log (WAL) shipping:</strong> ship the low-level storage log. Tightly coupled to engine version.</li>
          <li><strong>Logical (row-based) log:</strong> ship the row changes, decoupled from storage internals. Also enables <em>change data capture</em> (Ch 11).</li>
        </ul>

        <h2 id="replication-lag">The problems with replication lag</h2>
        <p>Async replication gives <strong>eventual consistency</strong>: read a follower too soon and you see stale data. Three classic anomalies and their fixes:</p>
        <div class="card-grid">
          <div class="card"><div class="card-ico">✍️</div><h4>Read-after-write</h4><p>You write, then read a lagging replica and your own update is missing. Fix: <strong>read-your-writes consistency</strong> — read things you may have modified from the leader.</p></div>
          <div class="card"><div class="card-ico">⏪</div><h4>Moving backward in time</h4><p>Successive reads hit replicas with different lag, so data appears to go backward. Fix: <strong>monotonic reads</strong> — each user always reads from the same replica.</p></div>
          <div class="card"><div class="card-ico">🔀</div><h4>Causal violations</h4><p>You see an answer before its question. Fix: <strong>consistent prefix reads</strong> — writes in causal order are seen in that order.</p></div>
        </div>

        <h2 id="multi-leader">Multi-leader replication</h2>
        <p>Allow writes on more than one leader (e.g. one per datacenter, or offline clients like a calendar app). Each leader is a follower of the others. Great for multi-datacenter operation and offline editing — but introduces the central difficulty:</p>
        <div class="callout danger">
          <div class="ico">💥</div>
          <div class="body"><strong>Write conflicts</strong>
          Two leaders may concurrently modify the same record differently. Resolution strategies: avoid conflicts (route a record's writes to one leader), <strong>Last-Write-Wins</strong> (simple but loses data), merge values, or record the conflict and resolve in application code. Topologies (all-to-all, star, circular) affect how changes propagate.</div>
        </div>

        <p>Every leader must forward its writes to every other leader — but how they're wired changes the failure modes. Send a write and watch it propagate:</p>
        <div class="viz" data-viz="replication-topologies">
          <div class="viz-head"><span class="viz-badge">Animated</span><h4>Multi-leader topologies — all-to-all vs star vs circular</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <h2 id="leaderless">Leaderless replication</h2>
        <p>Any replica accepts writes directly (Dynamo-style: Cassandra, Riak, Voldemort). The client (or a coordinator) sends each write to several replicas and each read to several replicas. Consistency is recovered with:</p>
        <ul>
          <li><strong>Read repair</strong> — on a read, detect stale replicas and write back the fresh value.</li>
          <li><strong>Anti-entropy</strong> — a background process copies missing data between replicas.</li>
        </ul>

        <h3>Quorums: w + r &gt; n</h3>
        <p>With <em>n</em> replicas, if every write is confirmed by <em>w</em> nodes and every read queries <em>r</em> nodes, then as long as <strong>w + r &gt; n</strong> the read and write sets overlap — so a read is guaranteed to see at least one node with the latest write. Try it:</p>

        <div class="viz" data-viz="quorum-calc">
          <div class="viz-head"><span class="viz-badge">Interactive</span><h4>Quorum calculator — when does w + r &gt; n hold?</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <div class="callout warn">
          <div class="ico">⚠️</div>
          <div class="body"><strong>Quorums are not bulletproof</strong>
          Even with w + r &gt; n, edge cases break the guarantee: sloppy quorums (writing to the "wrong" nodes during a partition), concurrent writes needing conflict resolution, and timing of read repair. To track concurrency, Dynamo systems use <strong>version vectors</strong>; truly concurrent writes (no causal ordering) become <em>siblings</em> the application must merge.</div>
        </div>

        <p>How does a leaderless store tell a safe overwrite from a genuine conflict? It compares <strong>version vectors</strong>. Step through the classic shopping-cart example:</p>
        <div class="viz" data-viz="version-vectors">
          <div class="viz-head"><span class="viz-badge">Animated</span><h4>Version vectors — concurrent writes become siblings to merge</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <div class="takeaways">
          <h3>🎓 Key takeaways</h3>
          <ul>
            <li>Replication exists for <strong>availability, latency, and read scalability</strong>; the hard part is propagating writes.</li>
            <li><strong>Single-leader</strong>: simple, no write conflicts, but the leader is a bottleneck/SPOF for writes.</li>
            <li><strong>Multi-leader</strong>: great across datacenters/offline, but you must resolve <strong>write conflicts</strong>.</li>
            <li><strong>Leaderless</strong>: quorum reads/writes (<strong>w + r &gt; n</strong>) with read repair & anti-entropy.</li>
            <li>Async replication creates <strong>lag</strong>; fix anomalies with read-your-writes, monotonic, and consistent-prefix reads.</li>
          </ul>
        </div>
      `
    },

    /* =====================================================================
       CHAPTER 6
       ===================================================================== */
    {
      id: "ch6",
      num: 6,
      part: "Part II · Distributed Data",
      title: "Partitioning",
      short: "Partitioning (Sharding)",
      lede: "Splitting a big dataset across many nodes so each handles only a fraction — and keeping the load evenly balanced.",
      html: `
        <p>When a dataset or query throughput is too big for one machine, we break it into <strong>partitions</strong> (a.k.a. <em>shards</em>). Each record belongs to exactly one partition. The main goal is <strong>scalability</strong> — and the main enemy is <strong>skew</strong> (uneven distribution) that creates <strong>hot spots</strong>.</p>
        <p>Partitioning is almost always combined with <strong>replication</strong>: each partition is stored on several nodes for fault tolerance.</p>

        <h2 id="partition-keyvalue">Partitioning key-value data</h2>
        <p>How do we decide which record goes where? Two strategies:</p>

        <div class="viz" data-viz="partitioning">
          <div class="viz-head"><span class="viz-badge">Interactive</span><h4>Key-range vs Hash partitioning</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <div class="tbl-wrap">
          <table class="cmp">
            <thead><tr><th></th><th>By key range</th><th>By hash of key</th></tr></thead>
            <tbody>
              <tr><td>How</td><td>Assign a continuous range of keys to each partition (like volumes of an encyclopedia)</td><td>Hash the key, assign by hash range</td></tr>
              <tr><td>Range queries</td><td><span class="pill good">Efficient (keys stay sorted)</span></td><td><span class="pill bad">Scatter across partitions</span></td></tr>
              <tr><td>Hot spots</td><td><span class="pill bad">Easy to create (e.g. timestamp keys)</span></td><td><span class="pill good">Spreads load evenly</span></td></tr>
              <tr><td>Used by</td><td>HBase, Bigtable, RethinkDB</td><td>Cassandra, MongoDB (hash), Voldemort</td></tr>
            </tbody>
          </table>
        </div>
        <div class="callout warn">
          <div class="ico">🔥</div>
          <div class="body"><strong>Hot spots persist even with hashing</strong>
          If one key is extremely popular (a celebrity's user ID receiving millions of writes), hashing won't help — all those writes still target one partition. Today this often must be handled in application code, e.g. by adding a random prefix to split the key (at the cost of extra read work).</div>
        </div>

        <h2 id="secondary-indexes">Partitioning and secondary indexes</h2>
        <p>Secondary indexes don't map neatly to partitions. Two approaches:</p>
        <div class="card-grid">
          <div class="card"><div class="card-ico">📄</div><h4>By document (local index)</h4><p>Each partition keeps its own secondary index covering only its documents. Writes are cheap (one partition), but reads must <strong>scatter/gather</strong> across all partitions. Used by MongoDB, Cassandra, Elasticsearch.</p></div>
          <div class="card"><div class="card-ico">🔤</div><h4>By term (global index)</h4><p>A global index, itself partitioned by the search term. Reads are efficient (go to one partition), but a single write may need to update indexes on <strong>several</strong> partitions, often asynchronously.</p></div>
        </div>

        <div class="viz" data-viz="secondary-index-partitioning">
          <div class="viz-head"><span class="viz-badge">Interactive</span><h4>Local vs global secondary indexes — count the partitions each touches</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <h2 id="rebalancing">Rebalancing partitions</h2>
        <p>Over time you add nodes, remove nodes, or data grows — load must move between nodes. This is <strong>rebalancing</strong>. It should: distribute load fairly, keep the system serving during the move, and move no more data than necessary.</p>
        <div class="callout danger">
          <div class="ico">🚫</div>
          <div class="body"><strong>Don't use hash mod N</strong>
          <code>hash(key) % N</code> seems natural but is terrible: changing the number of nodes <em>N</em> remaps almost every key, causing a massive data shuffle. Better strategies:</div>
        </div>
        <ul>
          <li><strong>Fixed number of partitions:</strong> create many more partitions than nodes up front (e.g. 1,000 partitions for 10 nodes); moving a node just reassigns whole partitions. Simple and popular.</li>
          <li><strong>Dynamic partitioning:</strong> split a partition when it grows too big, merge when it shrinks (like a B-tree). Adapts to data volume.</li>
          <li><strong>Partitioning proportional to nodes:</strong> fixed number of partitions <em>per node</em>; Cassandra's approach.</li>
        </ul>

        <div class="viz" data-viz="consistent-hashing">
          <div class="viz-head"><span class="viz-badge">Interactive</span><h4>The hash ring — add/remove a node and watch how few keys move</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <div class="callout tip">
          <div class="ico">🧑‍✈️</div>
          <div class="body"><strong>Automatic vs manual</strong>
          Fully automatic rebalancing is convenient but dangerous: combined with automatic failure detection, it can cascade (an overloaded node looks "dead," its load shifts, overloading others). Many systems keep a human in the loop to approve rebalancing.</div>
        </div>

        <h2 id="request-routing">Request routing</h2>
        <p>A client wants key <code>foo</code> — which node has it? This is <em>service discovery</em>. Three options:</p>
        <ol>
          <li>Let clients contact any node; it forwards to the right one.</li>
          <li>Route all requests through a <strong>routing tier</strong> (a partition-aware load balancer).</li>
          <li>Make clients partition-aware so they connect directly.</li>
        </ol>
        <p>Many systems use a separate coordination service like <strong>ZooKeeper</strong> to track the authoritative mapping of partitions to nodes and notify routers of changes. (Chapter 9 returns to consensus services like this.)</p>

        <div class="takeaways">
          <h3>🎓 Key takeaways</h3>
          <ul>
            <li>Partitioning splits data for <strong>scalability</strong>; the enemy is <strong>skew/hot spots</strong>.</li>
            <li><strong>Key-range</strong> = efficient range queries but risk of hot spots; <strong>hash</strong> = even load but no range queries.</li>
            <li>Secondary indexes are partitioned <strong>by document (local, scatter/gather reads)</strong> or <strong>by term (global, costly writes)</strong>.</li>
            <li>Avoid <code>hash mod N</code>; use a fixed/dynamic partition count to minimize data movement when rebalancing.</li>
            <li><strong>Request routing</strong> finds the partition — often via ZooKeeper.</li>
          </ul>
        </div>
      `
    },

    /* =====================================================================
       CHAPTER 7
       ===================================================================== */
    {
      id: "ch7",
      num: 7,
      part: "Part II · Distributed Data",
      title: "Transactions",
      short: "Transactions",
      lede: "Grouping reads and writes into one all-or-nothing unit — and the subtle isolation levels that decide what concurrency anomalies you'll suffer.",
      html: `
        <p>In the messy real world, many things can go wrong: a database fails mid-write, an app crashes halfway through a series of operations, network glitches cut connections, several clients overwrite each other, partial updates leave inconsistent state. <strong>Transactions</strong> are the time-honored mechanism for simplifying these issues — grouping several reads and writes into one logical unit that either fully succeeds (<em>commit</em>) or fully fails (<em>abort/rollback</em>).</p>

        <h2 id="acid">The meaning of ACID</h2>
        <div class="card-grid">
          <div class="card"><div class="card-ico">⚛️</div><h4>Atomicity</h4><p>All-or-nothing. If anything fails mid-transaction, everything is rolled back. (Better called <em>abortability</em>.)</p></div>
          <div class="card"><div class="card-ico">✅</div><h4>Consistency</h4><p>Invariants stay true. Note: this "C" is really the <em>application's</em> responsibility — it was arguably added to make the acronym work.</p></div>
          <div class="card"><div class="card-ico">🔒</div><h4>Isolation</h4><p>Concurrent transactions don't step on each other; the result is as if they ran one at a time (the ideal: <em>serializability</em>).</p></div>
          <div class="card"><div class="card-ico">💾</div><h4>Durability</h4><p>Once committed, data survives crashes (written to disk / replicated).</p></div>
        </div>
        <div class="callout warn">
          <div class="ico">📣</div>
          <div class="body"><strong>"ACID" is marketing</strong>
          The word means very different things across databases — especially the "I". In practice, most databases default to <em>weaker</em> isolation than full serializability, precisely because strong isolation is expensive. Understanding which isolation level you actually have is critical.</div>
        </div>

        <h2 id="weak-isolation">Weak isolation levels and their anomalies</h2>
        <p>Serializable isolation has a performance cost, so databases offer weaker levels that permit certain anomalies. Toggle each scenario to see what can go wrong:</p>

        <div class="viz" data-viz="isolation-levels">
          <div class="viz-head"><span class="viz-badge">Interactive</span><h4>Concurrency anomalies, level by level</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <h3>Read Committed</h3>
        <p>The most basic level. Two guarantees: <strong>no dirty reads</strong> (you only see committed data) and <strong>no dirty writes</strong> (you only overwrite committed data). Implemented by holding write locks and serving the last committed value for reads. It does <em>not</em> prevent read skew.</p>

        <h3>Snapshot Isolation (Repeatable Read)</h3>
        <p>Each transaction reads from a <strong>consistent snapshot</strong> of the database — all the data as it existed when the transaction started. This prevents <em>read skew</em> (non-repeatable reads), which is vital for backups and long analytic queries. Implemented with <strong>MVCC</strong> (multi-version concurrency control): the database keeps several committed versions of each object so readers never block writers and vice-versa.</p>

        <div class="viz" data-viz="mvcc-snapshot">
          <div class="viz-head"><span class="viz-badge">Interactive</span><h4>MVCC — how a long-running reader keeps a stable snapshot</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <h3>Lost updates, write skew, and phantoms</h3>
        <div class="card-grid">
          <div class="card"><div class="card-ico">💸</div><h4>Lost update</h4><p>Two read-modify-write cycles race (e.g. incrementing a counter); one overwrites the other. Fixes: atomic operations, explicit locks, automatic detection, or compare-and-set.</p></div>
          <div class="card"><div class="card-ico">↔️</div><h4>Write skew</h4><p>Two transactions read the same objects, then update <em>different</em> objects, breaking an invariant (e.g. two doctors both go off-call because each sees the other is on-call).</p></div>
          <div class="card"><div class="card-ico">👻</div><h4>Phantoms</h4><p>A write in one transaction changes the result of a search in another. The cause behind write skew; addressed by <em>materializing conflicts</em> or predicate locks.</p></div>
        </div>

        <div class="viz" data-viz="lost-update">
          <div class="viz-head"><span class="viz-badge">Animated</span><h4>Lost update — step through a read-modify-write race</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <p>Write skew is subtler than a lost update: the two transactions touch <em>different</em> rows, so locking a single row can't help. Step through the on-call doctors:</p>
        <div class="viz" data-viz="write-skew">
          <div class="viz-head"><span class="viz-badge">Animated</span><h4>Write skew — two doctors, one broken invariant</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <h2 id="serializability">Serializability — the three implementations</h2>
        <p>Serializable isolation is the strongest: the database guarantees the result is the same <em>as if</em> transactions ran one at a time, with no concurrency at all. It is the only level that prevents <strong>all</strong> race conditions. Three ways to achieve it:</p>
        <div class="tbl-wrap">
          <table class="cmp">
            <thead><tr><th>Technique</th><th>Idea</th><th>Trade-off</th></tr></thead>
            <tbody>
              <tr><td><strong>Actual serial execution</strong></td><td>Run all transactions one at a time on a single thread (VoltDB, Redis). Feasible now that RAM is cheap.</td><td>Needs data in memory, short transactions, stored procedures; limited to one CPU core's throughput.</td></tr>
              <tr><td><strong>Two-phase locking (2PL)</strong></td><td>Readers and writers block each other with shared/exclusive locks. The classic approach for decades.</td><td>Poor performance & throughput; risk of deadlocks and unstable latency.</td></tr>
              <tr><td><strong>Serializable snapshot isolation (SSI)</strong></td><td>Optimistic: let transactions run on a snapshot, then check at commit whether anything conflicted; abort if so.</td><td>Great if contention is low; wasted work (aborts/retries) if contention is high. The modern favorite.</td></tr>
            </tbody>
          </table>
        </div>
        <div class="callout tip">
          <div class="ico">💡</div>
          <div class="body"><strong>Optimistic vs pessimistic</strong>
          2PL is <em>pessimistic</em> (assume the worst, lock first). SSI is <em>optimistic</em> (assume the best, run freely, verify at commit). SSI doesn't make readers/writers block each other, which keeps latency predictable — a big reason it's gaining popularity (e.g. PostgreSQL).</div>
        </div>

        <div class="takeaways">
          <h3>🎓 Key takeaways</h3>
          <ul>
            <li>Transactions group operations into one <strong>all-or-nothing</strong> unit, simplifying error handling.</li>
            <li><strong>ACID</strong>'s meaning varies; the "I" (isolation) is where the subtlety lives.</li>
            <li>Weak levels permit anomalies: <strong>dirty reads/writes, read skew, lost updates, write skew, phantoms</strong>.</li>
            <li><strong>Snapshot isolation</strong> (via MVCC) is common and prevents read skew, but not write skew.</li>
            <li>Only <strong>serializability</strong> prevents all races — via serial execution, 2PL, or the modern <strong>SSI</strong>.</li>
          </ul>
        </div>
      `
    },

    /* =====================================================================
       CHAPTER 8
       ===================================================================== */
    {
      id: "ch8",
      num: 8,
      part: "Part II · Distributed Data",
      title: "The Trouble with Distributed Systems",
      short: "Trouble with Distributed Systems",
      lede: "A tour of everything that can go wrong once data lives on many machines — unreliable networks, untrustworthy clocks, and stop-the-world pauses.",
      html: `
        <p>This is the chapter of pessimism. Its goal: make you deeply paranoid about distributed systems, because anything that <em>can</em> go wrong <em>will</em>. On a single computer, operations are <em>deterministic</em> — they work or they don't. Across many machines connected by an unreliable network, we enter the realm of <strong>partial failure</strong>: some parts work while others are mysteriously broken, and you often <em>can't even tell which</em>.</p>

        <div class="callout danger">
          <div class="ico">🌫️</div>
          <div class="body"><strong>The defining difficulty</strong>
          In a distributed system, you frequently <strong>do not know whether something succeeded</strong>. A request was sent — did it arrive? Did the response get lost? Is the other node dead, or just slow? This nondeterminism, not raw complexity, is what makes distributed systems hard.</div>
        </div>

        <h2 id="unreliable-networks">Unreliable networks</h2>
        <p>Most distributed systems use <em>asynchronous packet networks</em>. A node sends a message and gets <strong>no guarantee</strong> when (or whether) it arrives. Many things can fail: the request is lost, queued and delayed, the remote node is down, the response is lost, or the response is delayed. When you send a request and get no reply, you simply <strong>cannot distinguish</strong> these cases.</p>
        <p>The only tool is the <strong>timeout</strong> — but how long? Too short → false positives (declaring a live node dead, doing redundant work, cascading load). Too long → users wait through real failures. There's no perfect value because network delay is <em>unbounded</em>.</p>

        <div class="viz" data-viz="network-delay">
          <div class="viz-head"><span class="viz-badge">Interactive</span><h4>Is the node dead or just slow? The timeout dilemma</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <h2 id="unreliable-clocks">Unreliable clocks</h2>
        <p>Clocks seem simple but are a minefield. Each machine has its own quartz clock that drifts; NTP synchronization is itself limited by network delay and can jump forward or backward. The book distinguishes two clock types:</p>
        <div class="card-grid">
          <div class="card"><div class="card-ico">🕐</div><h4>Time-of-day clock</h4><p>"Wall clock" — seconds since the epoch. Can jump backward when synced by NTP. <strong>Unsuitable for measuring elapsed time.</strong></p></div>
          <div class="card"><div class="card-ico">⏱️</div><h4>Monotonic clock</h4><p>Always moves forward; perfect for measuring durations/timeouts. But its absolute value is meaningless across machines.</p></div>
        </div>
        <div class="viz" data-viz="clock-skew">
          <div class="viz-head"><span class="viz-badge">Animated</span><h4>Clock skew breaks "last write wins"</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>
        <div class="callout danger">
          <div class="ico">⏰</div>
          <div class="body"><strong>Don't trust timestamps for ordering</strong>
          Using time-of-day timestamps to order events across nodes (e.g. Last-Write-Wins) silently drops writes when clocks disagree — and clocks <em>always</em> disagree by some margin. Confidence intervals (Google's TrueTime) or logical clocks (Ch 9) are the principled answer.</div>
        </div>

        <h2 id="process-pauses">Process pauses</h2>
        <p>Even local reasoning fails. A thread can be paused at any moment for an arbitrary length of time: a <strong>stop-the-world garbage collection</strong> pause, a virtual machine being suspended/live-migrated, the OS context-switching to another process, or the disk swapping pages back into memory. The code resumes later with no idea time has passed.</p>
        <div class="callout warn">
          <div class="ico">🧟</div>
          <div class="body"><strong>The "leader" that wasn't — fencing tokens</strong>
          A node holding a lease/lock can pause (GC) long enough for its lease to expire and another node to take over. When it wakes, it still <em>thinks</em> it's the leader — a "zombie." The defense is <strong>fencing tokens</strong>: the lock service hands out a monotonically increasing number, and the storage system rejects any write carrying a stale token.</div>
        </div>

        <div class="viz" data-viz="fencing-tokens">
          <div class="viz-head"><span class="viz-badge">Animated</span><h4>Fencing tokens — stopping a zombie leader from corrupting data</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <h2 id="truth-lies">Knowledge, truth, and lies</h2>
        <p>Since no node can trust its own clock or judgement, distributed systems rely on a <strong>quorum</strong> — decisions made by a majority of nodes — rather than any single node. "The truth is defined by the majority." A node may be declared dead by the majority and must abide by that, even if it feels perfectly alive.</p>
        <ul>
          <li><strong>Byzantine faults:</strong> nodes that lie or behave arbitrarily (corrupted, malicious). Byzantine-fault-tolerant algorithms exist but are complex; most datacenter systems assume nodes are honest-but-unreliable.</li>
          <li><strong>System models:</strong> we formalize assumptions about timing (synchronous, partially synchronous, asynchronous) and faults (crash-stop, crash-recovery, Byzantine) to <em>prove</em> algorithms correct under those assumptions.</li>
        </ul>

        <div class="callout tip">
          <div class="ico">🧭</div>
          <div class="body"><strong>Why theory still matters</strong>
          Defining a system model and proving an algorithm correct within it doesn't guarantee real-world correctness — but it surfaces hidden assumptions and systematically reasons about rare faults that are otherwise impossible to test for.</div>
        </div>

        <div class="takeaways">
          <h3>🎓 Key takeaways</h3>
          <ul>
            <li><strong>Partial failure</strong> + inability to tell "dead vs slow" is the core difficulty of distributed systems.</li>
            <li>Networks are asynchronous and lossy; <strong>timeouts</strong> are the only detection tool, and they're imperfect.</li>
            <li>Clocks drift and jump — never trust timestamps for ordering events across nodes.</li>
            <li>Any process can be <strong>paused</strong> arbitrarily (GC, VM); use <strong>fencing tokens</strong> to defend against zombies.</li>
            <li>Truth is decided by a <strong>quorum/majority</strong>, not any single node.</li>
          </ul>
        </div>
      `
    },

    /* =====================================================================
       CHAPTER 9
       ===================================================================== */
    {
      id: "ch9",
      num: 9,
      part: "Part II · Distributed Data",
      title: "Consistency & Consensus",
      short: "Consistency & Consensus",
      lede: "Building reliable systems on unreliable foundations — linearizability, ordering, and getting all nodes to agree.",
      html: `
        <p>Chapter 8 told us everything that can go wrong. This chapter offers the algorithms that let us build something <em>dependable</em> anyway. The pinnacle is <strong>consensus</strong>: getting all nodes to agree on something, which sounds simple but is one of the most subtle problems in computing.</p>

        <h2 id="linearizability">Linearizability</h2>
        <p><strong>Linearizability</strong> (a.k.a. <em>atomic</em> or <em>strong</em> consistency) is the simplest consistency model to understand: make the system <em>behave as if there were only one copy of the data</em>, and all operations on it are atomic. As soon as one client's write completes, <strong>every</strong> subsequent read — by any client — must return that value or a newer one. No going back in time.</p>

        <div class="viz" data-viz="linearizability">
          <div class="viz-head"><span class="viz-badge">Interactive</span><h4>Linearizable vs not — the single-copy illusion on a timeline</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <div class="callout key">
          <div class="ico">🔑</div>
          <div class="body"><strong>Linearizability ≠ Serializability</strong>
          <strong>Serializability</strong> (Ch 7) is about <em>transactions</em> — the result is as if they ran one at a time. <strong>Linearizability</strong> is about <em>recency</em> on a single object — a read always sees the latest write. A system can offer one, both (strict serializability), or neither.</div>
        </div>
        <p>Where it's needed: <strong>locking & leader election</strong> (only one leader!), <strong>uniqueness constraints</strong> (one username), and cross-channel timing dependencies. The cost is steep — the <strong>CAP theorem</strong> says it all:</p>

        <div class="viz" data-viz="cap-theorem">
          <div class="viz-head"><span class="viz-badge">Interactive</span><h4>The CAP theorem — pick your behavior during a partition</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <div class="callout warn">
          <div class="ico">⚖️</div>
          <div class="body"><strong>CAP, stated precisely</strong>
          When a network <strong>P</strong>artition happens, you must choose: stay <strong>C</strong>onsistent (linearizable) and refuse requests on the disconnected side, or stay <strong>A</strong>vailable and serve possibly-stale data. You can't have both <em>during a partition</em>. (CAP says nothing about latency, network delays, or normal operation — it's narrower than commonly cited.)</div>
        </div>

        <h2 id="ordering">Ordering and causality</h2>
        <p>Ordering shows up again and again — and it's deeply linked to <strong>causality</strong> (cause must come before effect: the question before the answer, the row created before it's updated). Causality defines a <em>partial</em> order: some events are ordered, concurrent ones aren't.</p>
        <ul>
          <li><strong>Lamport timestamps</strong> give a <em>total</em> order consistent with causality, using a counter + node ID — but you can't tell from them alone whether two operations are concurrent, and they don't help with constraints in real time.</li>
          <li><strong>Total order broadcast</strong> (atomic broadcast) is the real goal: deliver the same messages to every node, in the same order, reliably. It's exactly equivalent to <em>consensus</em>, and it's how you build a linearizable storage system or a replicated state machine.</li>
        </ul>

        <div class="viz" data-viz="lamport-clock">
          <div class="viz-head"><span class="viz-badge">Animated</span><h4>Lamport timestamps — a logical clock that respects causality</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <h2 id="consensus">Distributed transactions & consensus</h2>
        <p>Consensus means <strong>several nodes agreeing on one value</strong>, such that they don't go back on it. It underlies leader election, atomic commit across partitions, and more.</p>

        <h3>Two-phase commit (2PC)</h3>
        <p>The classic algorithm for <em>atomic commit</em> across multiple nodes. A <strong>coordinator</strong> runs two phases: (1) <em>prepare</em> — ask every participant "can you commit?"; (2) <em>commit/abort</em> — if all said yes, tell everyone to commit; otherwise abort. Once a participant votes "yes," it must keep its promise even if it crashes.</p>

        <div class="viz" data-viz="two-phase-commit">
          <div class="viz-head"><span class="viz-badge">Animated</span><h4>Two-phase commit — and how the coordinator becomes a single point of failure</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>
        <div class="callout danger">
          <div class="ico">💥</div>
          <div class="body"><strong>2PC's fatal flaw</strong>
          If the coordinator crashes after participants voted "yes" but before sending the decision, participants are stuck <strong>in doubt</strong> — they hold locks and cannot unilaterally commit or abort. This is why 2PC (and XA distributed transactions) have a reputation for fragility and operational pain.</div>
        </div>

        <h3>Fault-tolerant consensus</h3>
        <p>Real consensus algorithms — <strong>Paxos, Raft, Zab, Viewstamped Replication</strong> — avoid 2PC's blocking problem. They satisfy: <em>uniform agreement</em> (no two nodes decide differently), <em>integrity</em> (no node decides twice), <em>validity</em> (the decision was actually proposed), and <em>termination</em> (the system makes progress as long as a majority is up). Most work by electing a leader via an <strong>epoch/term number</strong> and requiring a quorum to vote on every decision.</p>

        <div class="viz" data-viz="raft-election">
          <div class="viz-head"><span class="viz-badge">Animated</span><h4>Raft leader election — terms, votes, and surviving a crash</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <div class="callout tip">
          <div class="ico">🛠️</div>
          <div class="body"><strong>You rarely implement consensus yourself</strong>
          Instead you use a <strong>coordination service</strong> like <strong>ZooKeeper</strong> or etcd, which packages consensus into useful operations: linearizable atomic compare-and-set, total ordering, failure detection (ephemeral nodes), leader election, and change notifications. Many distributed systems outsource these hard decisions to ZooKeeper.</div>
        </div>

        <div class="takeaways">
          <h3>🎓 Key takeaways</h3>
          <ul>
            <li><strong>Linearizability</strong> = the illusion of a single, always-fresh copy; great for locks/uniqueness, costly under partitions (<strong>CAP</strong>).</li>
            <li><strong>Causality</strong> is a partial order; <strong>total order broadcast</strong> turns it into agreement and equals consensus.</li>
            <li><strong>2PC</strong> achieves atomic commit but blocks if the coordinator dies (in-doubt participants).</li>
            <li>Fault-tolerant <strong>consensus</strong> (Paxos/Raft/Zab) needs only a majority and powers leader election & replicated state machines.</li>
            <li>In practice, lean on <strong>ZooKeeper/etcd</strong> rather than rolling your own consensus.</li>
          </ul>
        </div>
      `
    },

    /* =====================================================================
       CHAPTER 10
       ===================================================================== */
    {
      id: "ch10",
      num: 10,
      part: "Part III · Derived Data",
      title: "Batch Processing",
      short: "Batch Processing",
      lede: "Crunching large bounded datasets to produce derived outputs — from Unix pipes to MapReduce and beyond.",
      html: `
        <p>Part III shifts from systems that store data to systems that <em>derive</em> data from other data. Kleppmann splits processing systems into three types: <strong>services</strong> (online, respond to requests ASAP), <strong>batch</strong> (offline, process a large bounded dataset, optimize throughput), and <strong>stream</strong> (near-real-time, process events as they arrive — next chapter).</p>

        <h2 id="unix-tools">Batch processing with Unix tools</h2>
        <p>The humble Unix pipeline is the spiritual ancestor of modern batch systems. To find the most popular pages in a web server log, you can chain simple tools:</p>
        <pre><code>cat access.log | awk '{print $7}' | sort | uniq -c | sort -rn | head -n 5</code></pre>
        <p>This works astonishingly well — handling datasets bigger than memory by streaming and using disk-based sorting. It embodies the <strong>Unix philosophy</strong>:</p>
        <div class="card-grid">
          <div class="card"><div class="card-ico">🎯</div><h4>Do one thing well</h4><p>Each program is small, focused, and composable.</p></div>
          <div class="card"><div class="card-ico">🔌</div><h4>Uniform interface</h4><p>Everything reads and writes lines of text — so any tool can pipe into any other.</p></div>
          <div class="card"><div class="card-ico">🧩</div><h4>Composition</h4><p>The <code>|</code> pipe connects the output of one program to the input of the next.</p></div>
        </div>

        <h2 id="mapreduce">MapReduce and distributed filesystems</h2>
        <p><strong>MapReduce</strong> is "Unix tools across thousands of machines." Instead of stdin/stdout, it reads and writes files on a <strong>distributed filesystem</strong> (HDFS — based on Google's GFS), which stores files across many machines with replication. A job has two callbacks:</p>
        <ul>
          <li><strong>Mapper:</strong> called once per input record; emits any number of <code>(key, value)</code> pairs. Stateless.</li>
          <li><strong>Reducer:</strong> called once per distinct key; receives all values for that key (the framework collects and sorts them) and produces output.</li>
        </ul>
        <p>The magic is in the middle — the <strong>shuffle</strong> — which sorts and partitions the mapper output by key so all values for a key reach the same reducer. Watch the three stages flow:</p>

        <div class="viz" data-viz="mapreduce">
          <div class="viz-head"><span class="viz-badge">Animated</span><h4>MapReduce word count — Map → Shuffle → Reduce</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <h3>Joins and grouping</h3>
        <p>Because a mapper/reducer only sees data by key, joins require clever strategies:</p>
        <ul>
          <li><strong>Sort-merge join (reduce-side):</strong> map both datasets to the same join key; the reducer receives both sides together and joins them.</li>
          <li><strong>Broadcast hash join (map-side):</strong> if one side is small, load it into memory on every mapper — no reducer needed.</li>
          <li><strong>Partitioned hash join (map-side):</strong> if both sides are partitioned the same way, join within each partition.</li>
        </ul>

        <div class="viz" data-viz="join-algorithms">
          <div class="viz-head"><span class="viz-badge">Interactive</span><h4>The three MapReduce join strategies, side by side</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <div class="callout warn">
          <div class="ico">🔥</div>
          <div class="body"><strong>Handling skew (the "hot key" problem)</strong>
          A celebrity user with millions of records makes one reducer the bottleneck. Techniques like <em>skewed/sharded joins</em> spread that hot key across multiple reducers.</div>
        </div>

        <h3>The output and philosophy of batch workflows</h3>
        <p>MapReduce outputs are typically <strong>bulk-built, immutable</strong> artifacts — search indexes, ML models, recommendation files, or files loaded into key-value stores. A key virtue: because inputs are immutable and outputs are written fresh, jobs are <strong>retryable</strong> — if a task fails, just run it again with no side effects. This is <em>human fault tolerance</em>: buggy code can be fixed and the job re-run, because the input is untouched.</p>

        <h2 id="beyond-mapreduce">Beyond MapReduce</h2>
        <p>MapReduce is robust but rigid: every job writes its full output to disk, so multi-stage workflows materialize lots of intermediate state and start/stop repeatedly. Newer <strong>dataflow engines</strong> — Spark, Tez, Flink — handle the whole workflow as one graph of operators, keeping intermediate data in memory or pipelining it, which is far faster for iterative algorithms (machine learning, graph processing like PageRank via the "Pregel" model). High-level languages like Hive, Pig, and Spark SQL make all this declarative.</p>

        <p>Iterative <strong>graph algorithms</strong> need a different shape than map→reduce. The <strong>Pregel</strong> model has vertices exchange messages over repeated <em>supersteps</em> — step through PageRank converging:</p>
        <div class="viz" data-viz="pregel-pagerank">
          <div class="viz-head"><span class="viz-badge">Interactive</span><h4>Pregel / PageRank — message passing across supersteps</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <div class="takeaways">
          <h3>🎓 Key takeaways</h3>
          <ul>
            <li>Batch jobs process a <strong>bounded, immutable input</strong> and optimize for throughput, not latency.</li>
            <li>The <strong>Unix philosophy</strong> (small composable tools, uniform interface) prefigures MapReduce.</li>
            <li><strong>MapReduce</strong> = map → shuffle (sort by key) → reduce, on a distributed filesystem; joins are done by key.</li>
            <li>Immutable inputs make jobs <strong>retryable</strong> — strong human & machine fault tolerance.</li>
            <li><strong>Dataflow engines</strong> (Spark/Flink/Tez) generalize and accelerate multi-stage and iterative workloads.</li>
          </ul>
        </div>
      `
    },

    /* =====================================================================
       CHAPTER 11
       ===================================================================== */
    {
      id: "ch11",
      num: 11,
      part: "Part III · Derived Data",
      title: "Stream Processing",
      short: "Stream Processing",
      lede: "Batch processing for unbounded data — reacting to events as they happen, with logs at the center.",
      html: `
        <p>Batch processing assumes the input is <em>bounded</em> — it has a known end. But real data is <strong>unbounded</strong>: events keep arriving forever. Waiting a day to process yesterday's data is too slow for many uses. <strong>Stream processing</strong> processes each event shortly after it happens, shrinking the gap between event and reaction from hours to seconds.</p>

        <h2 id="event-streams">Transmitting event streams</h2>
        <p>A <strong>stream</strong> is a series of <em>events</em>: small, immutable, timestamped records (a user click, a sensor reading, a transaction). A <em>producer</em> writes events; one or more <em>consumers</em> read them. How do consumers learn of new events without constant polling? Through <strong>messaging systems</strong>.</p>

        <div class="viz" data-viz="stream-flow">
          <div class="viz-head"><span class="viz-badge">Animated</span><h4>A partitioned log — producers append, consumers replay at their own offset</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <h3>Two styles of messaging</h3>
        <div class="tbl-wrap">
          <table class="cmp">
            <thead><tr><th></th><th>Traditional message broker (AMQP/JMS)</th><th>Log-based broker (Kafka)</th></tr></thead>
            <tbody>
              <tr><td>Storage</td><td>Message deleted after acknowledgment</td><td><span class="pill good">Appended to durable log, retained</span></td></tr>
              <tr><td>Replay old messages?</td><td><span class="pill bad">No</span></td><td><span class="pill good">Yes — just reset the offset</span></td></tr>
              <tr><td>Ordering</td><td>Can be lost with multiple consumers</td><td><span class="pill good">Preserved within a partition</span></td></tr>
              <tr><td>Best for</td><td>Task queues, individual message ack</td><td>High-throughput event streams, multiple independent consumers</td></tr>
            </tbody>
          </table>
        </div>
        <p>The <strong>log-based</strong> approach (Kafka, Kinesis) is the chapter's protagonist: an append-only, partitioned, durable log. Consumers track an <strong>offset</strong> and can rewind to reprocess history — combining the durability of a database with the low-latency notifications of messaging.</p>

        <h2 id="databases-streams">Databases and streams</h2>
        <p>The deep insight of this chapter: <strong>a database's replication log is itself a stream of events</strong>, and many problems become simpler if you treat writes as an event log.</p>
        <div class="card-grid">
          <div class="card"><div class="card-ico">📡</div><h4>Change Data Capture (CDC)</h4><p>Capture every change to a database as a stream and feed it to derived systems (search indexes, caches, warehouses) — keeping them in sync with one source of truth.</p></div>
          <div class="card"><div class="card-ico">📜</div><h4>Event sourcing</h4><p>Store the <em>events themselves</em> as the source of truth (immutable, append-only), and derive current state by replaying them. State is a fold over the event log.</p></div>
        </div>
        <div class="callout key">
          <div class="ico">🔑</div>
          <div class="body"><strong>State is a materialized view of a stream of changes</strong>
          Immutable events are the truth; the current state of a table, index, or cache is just a derived view you can always rebuild. This reframing — championed in the "Turning the database inside out" idea — unifies databases and stream processing.</div>
        </div>

        <p>Watch a write to the source database ripple out to every derived system through the change log:</p>
        <div class="viz" data-viz="cdc-pipeline">
          <div class="viz-head"><span class="viz-badge">Animated</span><h4>Change Data Capture — one write, many views kept in sync</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <h2 id="processing-streams">Processing streams &amp; reasoning about time</h2>
        <p>What do you <em>do</em> with a stream? Common uses: <strong>complex event processing</strong> (search for patterns), <strong>stream analytics</strong> (rolling aggregates over windows), and maintaining <strong>materialized views</strong>. Aggregation happens over <strong>windows</strong>:</p>
        <ul>
          <li><strong>Tumbling</strong> — fixed, non-overlapping (e.g. every 1-minute bucket).</li>
          <li><strong>Hopping</strong> — fixed length, overlapping.</li>
          <li><strong>Sliding</strong> — all events within an interval of each other.</li>
          <li><strong>Session</strong> — group activity by a user, gap-bounded.</li>
        </ul>

        <div class="viz" data-viz="stream-windows">
          <div class="viz-head"><span class="viz-badge">Interactive</span><h4>The four window types over one event stream</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <div class="callout warn">
          <div class="ico">⏳</div>
          <div class="body"><strong>Event time vs processing time</strong>
          Events arrive late and out of order (a phone goes offline and uploads buffered events later). If you bucket by <em>processing time</em> you get wrong results. You should use <strong>event time</strong> — but then you never truly know if all events for a window have arrived. <strong>Watermarks</strong> declare "we believe all events up to time T are now in," accepting that <em>straggler</em> events may arrive after and need correction.</div>
        </div>

        <div class="viz" data-viz="event-time-window">
          <div class="viz-head"><span class="viz-badge">Interactive</span><h4>Event time vs processing time — why late events get lost</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <h3>Stream joins and fault tolerance</h3>
        <p>Joining streams (stream-stream, stream-table, table-table) requires holding state, because the matching events arrive at different times. For fault tolerance, batch's "retry the whole job" trick doesn't apply to an infinite stream, so engines use <strong>microbatching</strong> (Spark Streaming), <strong>checkpointing</strong> (Flink), and aim for <strong>exactly-once</strong> semantics via <em>idempotence</em> and atomic offset commits.</p>

        <div class="takeaways">
          <h3>🎓 Key takeaways</h3>
          <ul>
            <li>Streams handle <strong>unbounded</strong> data, reacting to events within seconds instead of hours.</li>
            <li><strong>Log-based brokers</strong> (Kafka) keep durable, replayable, ordered partitions — consumers track an <strong>offset</strong>.</li>
            <li><strong>CDC</strong> and <strong>event sourcing</strong> reveal that databases <em>are</em> streams; state is a materialized view of a change log.</li>
            <li>Reason in <strong>event time</strong>, not processing time; use <strong>windows</strong> and <strong>watermarks</strong> for late events.</li>
            <li>Fault tolerance uses checkpointing/microbatching + idempotence for <strong>exactly-once</strong> effects.</li>
          </ul>
        </div>
      `
    },

    /* =====================================================================
       CHAPTER 12
       ===================================================================== */
    {
      id: "ch12",
      num: 12,
      part: "Part III · Derived Data",
      title: "The Future of Data Systems",
      short: "The Future of Data Systems",
      lede: "Kleppmann's synthesis — combining tools into coherent architectures, designing for correctness, and doing the right thing with data.",
      html: `
        <p>The final chapter is part synthesis, part manifesto. No single tool does everything well, so real systems <strong>combine</strong> several. The question is how to compose them into something coherent, correct, and humane.</p>

        <h2 id="data-integration">Data integration: derive, don't dictate</h2>
        <p>Most companies end up with many specialized stores — an OLTP database, a search index, a cache, a warehouse, analytics. Keeping them consistent is a perennial headache. Kleppmann's prescription: pick <strong>one system as the authoritative source of truth</strong> (ideally an ordered event log), and treat everything else as a <strong>derived view</strong> kept in sync via streams.</p>
        <div class="callout key">
          <div class="ico">🔑</div>
          <div class="body"><strong>Total ordering of writes solves consistency</strong>
          If all writes go through a single ordered log and every derived system consumes that log <em>in the same order</em>, the derived systems will eventually converge to a consistent state — no distributed transactions required. Change data capture and event sourcing make this practical.</div>
        </div>

        <p>Two architectures embody this idea. Toggle between the classic <strong>Lambda</strong> split and the log-centric <strong>unified-log</strong> approach the book favors:</p>
        <div class="viz" data-viz="lambda-architecture">
          <div class="viz-head"><span class="viz-badge">Animated</span><h4>Lambda architecture vs the unified log (kappa)</h4></div>
          <div class="viz-body"><div class="viz-loading">Loading…</div></div>
        </div>

        <h2 id="unbundling">Unbundling the database</h2>
        <p>A traditional database bundles together a storage engine, indexes, materialized views, replication, and a query language. Kleppmann imagines <strong>unbundling</strong> these into composable pieces connected by streams — a <em>dataflow</em> architecture where the log is the integration point and specialized tools each do one job well (a federated, "Unix philosophy for distributed data").</p>
        <div class="card-grid">
          <div class="card"><div class="card-ico">🔗</div><h4>The log as the backbone</h4><p>An ordered event log connects all the pieces; each derived system subscribes and builds its own optimized view.</p></div>
          <div class="card"><div class="card-ico">🔄</div><h4>Derived state, always rebuildable</h4><p>Because state is derived from the log, you can add new views, fix bugs, and reprocess history at will.</p></div>
          <div class="card"><div class="card-ico">🌊</div><h4>Dataflow everywhere</h4><p>Applications become subscribers to streams of changes, pushing updates all the way to the user's screen (like a spreadsheet recalculating).</p></div>
        </div>

        <h2 id="correctness">Aiming for correctness</h2>
        <p>In systems built from unreliable parts, how do we keep data correct? Kleppmann is skeptical of relying solely on transactions and instead favors <strong>end-to-end</strong> reasoning:</p>
        <ul>
          <li><strong>Idempotence &amp; the end-to-end argument:</strong> exactly-once semantics is best achieved by making operations idempotent and deduplicating with end-to-end request IDs — not by trusting any single layer.</li>
          <li><strong>Enforcing constraints with logs:</strong> uniqueness and other constraints can be enforced by funneling conflicting operations through a single log partition where order resolves them, often avoiding distributed transactions entirely.</li>
          <li><strong>Trust, but verify (auditing):</strong> don't assume hardware/software never corrupt data. Continuously <strong>audit</strong> — check integrity, recompute derived data, compare. Immutable event logs make auditing natural because you can always re-derive and compare.</li>
        </ul>

        <h2 id="doing-right">Doing the right thing</h2>
        <p>Kleppmann closes the book by widening the lens from engineering to <strong>ethics</strong>. The systems we build have real consequences for real people.</p>
        <div class="callout danger">
          <div class="ico">⚖️</div>
          <div class="body"><strong>Power, consequence, and responsibility</strong>
          Predictive analytics can entrench bias and discrimination ("algorithmic prison"). Mass surveillance and unchecked data collection erode privacy and autonomy ("data as a byproduct" becomes "data as surveillance"). Engineers have a responsibility to consider consent, fairness, accountability, and the human impact of what they build — not just whether it scales.</div>
        </div>
        <div class="callout tip">
          <div class="ico">🌱</div>
          <div class="body"><strong>The closing thought</strong>
          Treat data as something held in trust, not owned outright. Build systems that respect users. As the book's dedication says, technology can be used for good or ill — and that choice is ours to make.</div>
        </div>

        <div class="takeaways">
          <h3>🎓 Key takeaways</h3>
          <ul>
            <li>Real architectures <strong>combine</strong> specialized tools; keep one ordered source of truth and derive the rest via streams.</li>
            <li><strong>Total order + derived views</strong> gives consistency without distributed transactions.</li>
            <li><strong>Unbundling the database</strong> turns the log into the integration backbone — a dataflow architecture.</li>
            <li>Pursue correctness <strong>end-to-end</strong> (idempotence, request IDs) and continuously <strong>audit</strong> data.</li>
            <li>With great data comes responsibility — design for <strong>privacy, fairness, and human dignity</strong>.</li>
          </ul>
        </div>
      `
    }
  ]
};

/* Build a flat search index from chapter text */
BOOK.searchIndex = (function () {
  const idx = [];
  BOOK.chapters.forEach(ch => {
    const tmp = document.createElement("div");
    tmp.innerHTML = ch.html;
    // headings
    tmp.querySelectorAll("h2, h3, h4").forEach(h => {
      idx.push({ chId: ch.id, chNum: ch.num, chTitle: ch.short || ch.title, heading: h.textContent.trim(), anchor: h.id || "" });
    });
    // also the chapter itself
    idx.push({ chId: ch.id, chNum: ch.num, chTitle: ch.short || ch.title, heading: ch.title, anchor: "", lede: ch.lede });
  });
  return idx;
})();
