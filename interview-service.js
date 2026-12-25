const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const crypto = require("crypto");
const { db, safeParseJson } = require("./db");

const RESUME_DIR = path.join(__dirname, "uploads", "resumes");
const MAX_RESUME_BYTES = 5 * 1024 * 1024; // 5 MB

const COMPANY_PREP_CATALOG = [
  {
    id: "google",
    name: "Google",
    tagline: "Algorithms, Systems Scale & Clean Code",
    disclaimer: "Unofficial Practice Simulation — Based on publicly known engineering hiring patterns; not official Google interview questions.",
    intro: "Focuses heavily on algorithmic optimality, edge-case rigor, scalable system architecture, and structured Googleyness behavioral reasoning.",
    roles: ["Software Engineer (SWE)", "Frontend Engineer", "ML Engineer", "STEP / SWE Intern"],
    commonTopics: ["Graphs & Trees", "Dynamic Programming", "System Design", "Clean Modular Code", "Behavioral Leadership"],
    techFocus: "Optimal Big-O time/space complexity, handling edge inputs without hints, clean variable naming, and testable architecture.",
    hrFocus: "Dealing with ambiguity, cross-team collaboration, ethical trade-offs, and ownership using clear STAR stories.",
    dsaFocus: "Medium-to-Hard Graph traversals, Trie/Prefix problems, Binary Search on Answer, Intervals, and 2D DP.",
    concepts: [
      { title: "Graph Shortest Paths & BFS/DFS", detail: "Multi-source BFS, Dijkstra with priority queues, topological sort for DAG dependencies." },
      { title: "Caching & Distributed Read Scaling", detail: "Consistent hashing, cache invalidation strategies, CDN edge caching, and read replicas." },
      { title: "Concurrency & Thread Safety", detail: "Locks, race conditions, idempotency keys, and deadlock prevention." },
      { title: "Complexity Optimization", detail: "Reducing O(n^2) brute force to O(n log n) or O(n) with monotonic stacks/maps." },
    ],
    checklist: [
      "Practice clarifying constraints before coding",
      "Solve 15 Graph + DP Medium/Hard questions",
      "Complete 1 System Design mock (Rate Limiter / URL Shortener)",
      "Prepare 3 STAR behavioral stories on ambiguity",
    ],
    defaultRole: "Software Engineer",
    defaultSkills: ["DSA", "System Design", "C++", "Python", "JavaScript"],
  },
  {
    id: "amazon",
    name: "Amazon",
    tagline: "Leadership Principles & Pragmatic Engineering",
    disclaimer: "Unofficial Practice Simulation — Based on publicly known engineering hiring patterns; not official Amazon interview questions.",
    intro: "Combines strong DSA/OOP fundamentals with Leadership Principles (Customer Obsession, Ownership, Dive Deep, Bias for Action) in every round.",
    roles: ["SDE-1", "Backend Engineer", "Frontend Engineer", "SDE Intern"],
    commonTopics: ["Leadership Principles (STAR)", "Trees & Heaps", "OOP Design", "Distributed Queues", "Databases"],
    techFocus: "Low-level Object-Oriented Design (parking lot, elevator, notification service), fault-tolerant microservices, and high-throughput APIs.",
    hrFocus: "Every behavioral answer mapped directly to Leadership Principles with concrete metrics and lessons learned from failures.",
    dsaFocus: "Trees, Priority Queues / Heaps, Sliding Window, BFS/DFS on matrices, and Hash Maps.",
    concepts: [
      { title: "STAR + Quantified Impact", detail: "Frame situations with measurable results (latency cut by 40%, 99.9% uptime, zero data loss)." },
      { title: "Event-Driven Queues (SQS/Kafka)", detail: "Decoupling producers/consumers, dead-letter queues, and backpressure handling." },
      { title: "Low-Level Class Design (LLD)", detail: "SOLID principles, Strategy/Factory patterns, clean separation of domain entities." },
      { title: "Sliding Window & Heap Top-K", detail: "Streaming analytics, top-K frequent items, median maintenance." },
    ],
    checklist: [
      "Write 5 Leadership Principle stories with metrics",
      "Master Top-K Heap & Tree traversals",
      "Practice 1 Low-Level OOP Design prompt",
      "Complete 1 Mixed Technical + Behavioral mock",
    ],
    defaultRole: "Backend Developer",
    defaultSkills: ["Java", "DSA", "OOPs", "System Design", "DBMS"],
  },
  {
    id: "microsoft",
    name: "Microsoft",
    tagline: "Core CS Fundamentals & Collaborative Design",
    disclaimer: "Unofficial Practice Simulation — Based on publicly known engineering hiring patterns; not official Microsoft interview questions.",
    intro: "Evaluates deep mastery of core CS fundamentals (OS, DBMS, OOPs, DSA), clean bug-free code, and product-minded architectural thinking.",
    roles: ["Software Engineer (SDE)", "Full Stack Engineer", "Cloud Engineer"],
    commonTopics: ["Arrays & Linked Lists", "Operating Systems", "DBMS & SQL", "OOPs & Design", "Cloud Architecture"],
    techFocus: "Writing production-quality code on first pass, debugging memory/concurrency issues, and relational vs NoSQL schema modeling.",
    hrFocus: "Growth mindset, mentoring peers, resolving technical disagreements respectfully.",
    dsaFocus: "Linked Lists, Binary Trees, Strings, Two Pointers, Recursion & Backtracking.",
    concepts: [
      { title: "ACID Transactions & Indexing", detail: "B+ Tree indexes, isolation levels, dirty/phantom reads, and query optimization." },
      { title: "OS Processes, Threads & Virtual Memory", detail: "Context switching, mutex vs semaphore, paging, thrashing." },
      { title: "Tree & Linked List Pointer Safety", detail: "Cycle detection, LCA, reversing k-groups without null-pointer crashes." },
      { title: "API Versioning & Backward Compatibility", detail: "Zero-downtime migrations and contract-first REST APIs." },
    ],
    checklist: [
      "Revise OS & DBMS core interview concepts",
      "Solve Tree & Linked List classics cleanly",
      "Complete 1 Technical + 1 DSA Mock Interview",
      "Review recent project trade-offs thoroughly",
    ],
    defaultRole: "Full Stack Developer",
    defaultSkills: ["DSA", "OOPs", "Operating System", "DBMS", "JavaScript"],
  },
  {
    id: "meta",
    name: "Meta",
    tagline: "High-Speed Coding & Product Architecture",
    disclaimer: "Unofficial Practice Simulation — Based on publicly known engineering hiring patterns; not official Meta interview questions.",
    intro: "Known for fast-paced two-problem DSA rounds and pragmatic product architecture interviews focusing on feeds, messaging, and caching.",
    roles: ["Production Engineer", "Frontend Engineer", "Software Engineer"],
    commonTopics: ["Fast DSA Problem Solving", "Strings & Trees", "Product Architecture", "Frontend State & Perf"],
    techFocus: "Solving two problems in 45 mins cleanly, verifying dry-runs manually before execution, and scaling real-time user feeds.",
    hrFocus: "Moving fast, constructive feedback, prioritizing high-impact user improvements.",
    dsaFocus: "Strings, Binary Search, BFS/DFS, Hash Tables, Subarray Prefix Sums.",
    concepts: [
      { title: "Manual Dry-Run Verification", detail: "Tracing every line with a non-trivial testcase to catch off-by-one bugs early." },
      { title: "News Feed Fan-out Trade-offs", detail: "Push vs Pull models for celebrity users with millions of followers." },
      { title: "React Rendering & Virtualization", detail: "Preventing unnecessary re-renders, memoization, and infinite scroll." },
      { title: "Prefix Sum & Hash Map Patterns", detail: "Subarray sum equals K, contiguous ranges, anagram grouping." },
    ],
    checklist: [
      "Practice timed 20-minute DSA sprints",
      "Dry-run code manually before clicking Run",
      "Review Product/Feed System Design",
      "Complete 1 Intermediate DSA Mock",
    ],
    defaultRole: "Frontend Developer",
    defaultSkills: ["React", "JavaScript", "DSA", "System Design"],
  },
  {
    id: "apple",
    name: "Apple",
    tagline: "Systems Craft, Reliability & End-to-End Quality",
    disclaimer: "Unofficial Practice Simulation — Based on publicly known engineering hiring patterns; not official Apple interview questions.",
    intro: "Emphasizes low-level understanding, privacy-first design, memory efficiency, and domain expertise tailored to the team's stack.",
    roles: ["Software Engineer", "Systems / C++ Developer", "Full Stack Engineer"],
    commonTopics: ["C / C++ & Memory", "Operating Systems", "Concurrency", "Clean API Design", "Debugging"],
    techFocus: "Memory layout, cache locality, battery/latency efficiency, secure data storage, and rigorous debugging methodology.",
    hrFocus: "Attention to craft, defending technical quality, collaborating across hardware/software boundaries.",
    dsaFocus: "Bit Manipulation, Arrays, Trees, Design Data Structures (LRU Cache, Trie).",
    concepts: [
      { title: "Memory Management & Pointers", detail: "Stack vs heap, smart pointers, memory leaks, cache-friendly data layouts." },
      { title: "Designing LRU / LFU Cache", detail: "Hash map + doubly linked list for strict O(1) get and put operations." },
      { title: "Privacy & Security by Design", detail: "On-device encryption, minimal privilege, safe parsing of untrusted input." },
      { title: "Latency Profiling & Bottlenecks", detail: "Measuring p95/p99 latency rather than averages." },
    ],
    checklist: [
      "Implement LRU Cache cleanly from scratch",
      "Revise OS & Computer Networks basics",
      "Practice debugging edge cases in C++/Python",
      "Prepare deep-dive walkthrough of best project",
    ],
    defaultRole: "Software Engineer",
    defaultSkills: ["C++", "Operating System", "DSA", "Computer Networks"],
  },
  {
    id: "tcs",
    name: "TCS",
    tagline: "Campus Foundation, Core CS & Communication",
    disclaimer: "Unofficial Practice Simulation — Based on publicly known engineering hiring patterns; not official TCS interview questions.",
    intro: "Covers TCS Ninja/Digital/Prime placement rounds: foundational coding, DBMS SQL queries, OOP concepts, final-year project explanation, and HR readiness.",
    roles: ["Assistant System Engineer (Ninja)", "Software Developer (Digital)", "Prime SDE"],
    commonTopics: ["OOPs Concepts", "DBMS & SQL Joins", "Basic DSA & Strings", "Resume Projects", "HR Fit"],
    techFocus: "Explaining core concepts clearly (Polymorphism, Normalization, TCP/IP, Exception Handling) plus clean Array/String/Number coding.",
    hrFocus: "Relocation flexibility, willingness to learn new tech stacks, teamwork, and clear introduction.",
    dsaFocus: "Array rotation, palindrome/anagram checks, Prime/GCD math, HashMap frequency counting.",
    concepts: [
      { title: "4 Pillars of OOP with Real Examples", detail: "Encapsulation, Abstraction, Inheritance, Method Overloading vs Overriding." },
      { title: "SQL Joins & Normalization (1NF-BCNF)", detail: "INNER vs LEFT JOIN, GROUP BY HAVING, primary vs foreign keys." },
      { title: "Resume Project Architecture", detail: "Explain database schema, API routes, and your exact individual contribution." },
      { title: "Confident HR Self-Introduction", detail: "Education + Top 2 Skills + Best Project + Career Goal in 60 seconds." },
    ],
    checklist: [
      "Upload resume & run 1 Resume-Based Interview",
      "Practice 5 Beginner/Intermediate Array & String problems",
      "Complete 1 HR Mock Interview with STAR answers",
      "Revise OOPs & DBMS SQL fundamentals",
    ],
    defaultRole: "Software Engineer",
    defaultSkills: ["Java", "Python", "OOPs", "DBMS", "DSA"],
  },
  {
    id: "infosys",
    name: "Infosys",
    tagline: "DSE / SP Coding & Full-Stack Fundamentals",
    disclaimer: "Unofficial Practice Simulation — Based on publicly known engineering hiring patterns; not official Infosys interview questions.",
    intro: "Focuses on clean programming fundamentals, DBMS/SQL queries, SDLC/Agile practices, and project walkthroughs for System Engineer & Specialist Programmer roles.",
    roles: ["System Engineer", "Digital Specialist Engineer (DSE)", "Specialist Programmer (SP)"],
    commonTopics: ["Java / Python Basics", "SQL & DBMS", "Greedy & DP (for SP)", "SDLC & Web Tech", "HR"],
    techFocus: "Difference between REST vs SOAP, SDLC phases, SQL aggregate queries, and debugging sample snippets.",
    hrFocus: "Adaptability, learning agility, overcoming academic or project deadlines.",
    dsaFocus: "Arrays, Greedy optimization, Recursion, Sorting, and basic Dynamic Programming.",
    concepts: [
      { title: "Java/Python Core Collections", detail: "HashMap vs TreeMap, List vs Set, time complexity of lookups." },
      { title: "DBMS Keys & Indexing", detail: "Candidate, Composite, Foreign keys, ACID properties." },
      { title: "SDLC & Git Workflow", detail: "Agile sprints, code reviews, branching, unit vs integration testing." },
      { title: "Greedy & Sorting Patterns", detail: "Activity selection, merge intervals, custom comparators." },
    ],
    checklist: [
      "Complete 1 Technical Interview (Java/Python + DBMS)",
      "Practice Greedy / Intervals coding problems",
      "Complete 1 HR Behavioral Mock",
      "Verify resume projects with live Q&A",
    ],
    defaultRole: "Java Developer",
    defaultSkills: ["Java", "DBMS", "OOPs", "DSA"],
  },
  {
    id: "wipro",
    name: "Wipro",
    tagline: "Entry-Level Software Engineering & Fundamentals",
    disclaimer: "Unofficial Practice Simulation — Based on publicly known engineering hiring patterns; not official Wipro interview questions.",
    intro: "Tests strong foundational knowledge in C/Java/Python, Computer Networks, Operating Systems, clear project explanation, and team communication.",
    roles: ["Project Engineer", "Turbo Software Engineer", "Full Stack Trainee"],
    commonTopics: ["C / Java / Python", "Computer Networks", "Operating System", "Project Explanation", "HR"],
    techFocus: "Memory concepts, OSI/TCP models, HTTP methods, and debugging straightforward logic problems.",
    hrFocus: "Team collaboration, conflict resolution, and long-term learning plan.",
    dsaFocus: "Loops, String manipulation, Array searching/sorting, Hash Maps.",
    concepts: [
      { title: "HTTP Lifecycle & OSI Layers", detail: "DNS resolution, TCP 3-way handshake, HTTPS/TLS, GET vs POST vs PUT." },
      { title: "Process Scheduling & Deadlocks", detail: "4 Coffman deadlock conditions and round-robin scheduling." },
      { title: "Binary Search & Two Pointers", detail: "O(log n) sorted lookup and pair-sum optimization." },
      { title: "Project Challenge Storytelling", detail: "Articulate one real bug you fixed and what you learned." },
    ],
    checklist: [
      "Revise Computer Networks & OS basics",
      "Complete 1 Beginner DSA Coding Mock",
      "Complete 1 HR Mock Interview",
      "Review resume skills accuracy",
    ],
    defaultRole: "Software Engineer",
    defaultSkills: ["C", "Java", "Computer Networks", "Operating System", "OOPs"],
  },
  {
    id: "accenture",
    name: "Accenture",
    tagline: "Application Engineering, Cloud & Case Readiness",
    disclaimer: "Unofficial Practice Simulation — Based on publicly known engineering hiring patterns; not official Accenture interview questions.",
    intro: "Balances software engineering fundamentals (web, cloud, databases, pseudocode) with real-world teamwork, client communication, and problem-solving scenarios.",
    roles: ["Associate Software Engineer (ASE)", "Advanced ASE", "Full Stack Analyst"],
    commonTopics: ["Web & APIs", "DBMS & Cloud Basics", "Project Teamwork", "Scenario Behavioral", "Pseudocode"],
    techFocus: "REST API design, authentication concepts, frontend-backend integration, and debugging scenario-based tasks.",
    hrFocus: "Working under tight deadlines, stakeholder communication, and teamwork examples.",
    dsaFocus: "Arrays, Hash Tables, Strings, Math & Logic problems.",
    concepts: [
      { title: "REST API & Auth Fundamentals", detail: "Stateless HTTP, JWT/Session tokens, 2xx/4xx/5xx status codes." },
      { title: "Cloud Computing Models", detail: "IaaS vs PaaS vs SaaS, horizontal scaling, CI/CD pipelines." },
      { title: "Scenario Problem Solving", detail: "How to triage a production bug step-by-step using logs & metrics." },
      { title: "Structured Communication", detail: "Summarize your solution first, then dive into technical details." },
    ],
    checklist: [
      "Complete 1 Mixed Technical + Behavioral Mock",
      "Practice API & Auth troubleshooting questions",
      "Prepare 2 project collaboration STAR stories",
      "Solve 1 Coding Playground challenge",
    ],
    defaultRole: "Full Stack Developer",
    defaultSkills: ["JavaScript", "React", "Node.js", "DBMS"],
  },
  {
    id: "deloitte",
    name: "Deloitte",
    tagline: "Tech Consulting, Analytics & Engineering Advisory",
    disclaimer: "Unofficial Practice Simulation — Based on publicly known engineering hiring patterns; not official Deloitte interview questions.",
    intro: "Assesses technical proficiency (SQL, Python, Web/Cloud architecture) alongside structured client-ready communication, analytical reasoning, and case awareness.",
    roles: ["Analyst (Tech Consulting)", "Data Analyst", "Software Engineer"],
    commonTopics: ["SQL & Data Modeling", "Python / Backend Logic", "Case & Business Impact", "Communication Clarity"],
    techFocus: "Translating business requirements into clean data schemas, analytics queries, and maintainable software modules.",
    hrFocus: "Stakeholder empathy, structured presentation, handling feedback gracefully.",
    dsaFocus: "Arrays, Dictionaries/Maps, Aggregation logic, String parsing.",
    concepts: [
      { title: "SQL Window Functions & Aggregations", detail: "ROW_NUMBER, RANK, CTEs, optimizing slow reporting queries." },
      { title: "Business-to-Tech Requirement Framing", detail: "Clarifying constraints, SLAs, and data accuracy trade-offs." },
      { title: "Data Structures for Analytics", detail: "Hash maps for frequency aggregation and efficient CSV/JSON parsing." },
      { title: "Executive STAR Storytelling", detail: "Lead with the outcome, explain methodology concisely." },
    ],
    checklist: [
      "Complete 1 Data / Backend Technical Mock",
      "Practice SQL & Python data aggregation logic",
      "Complete 1 Behavioral/Consulting Mock",
      "Export & review detailed Interview Report",
    ],
    defaultRole: "Data Analyst",
    defaultSkills: ["Python", "DBMS", "JavaScript", "System Design"],
  },
];

const INTERVIEW_DSA_BANK = [
  {
    id: "iv-dsa-two-sum",
    title: "Two Sum (Stdin / Stdout)",
    difficulty: "Beginner",
    topic: "Arrays",
    statement: "Given an integer target on line 1 and space-separated integers on line 2, find the 0-based indices of two numbers that add up to target and print them separated by a space (e.g. `0 1`). Print `-1` if no pair exists.",
    examples: [
      { input: "9\n2 7 11 15", output: "0 1" },
      { input: "6\n3 2 4", output: "1 2" },
    ],
    constraints: "2 <= nums.length <= 10^4, -10^9 <= nums[i], target <= 10^9. Expected optimal complexity: O(n) time, O(n) space.",
    testCases: [
      { input: "9\n2 7 11 15", expected: "0 1" },
      { input: "6\n3 2 4", expected: "1 2" },
      { input: "10\n1 2 3 4", expected: "-1" },
    ],
    starters: {
      javascript: `const fs = require("fs");\nconst lines = fs.readFileSync(0, "utf8").trim().split(/\\r?\\n/);\nconst target = Number(lines[0]);\nconst nums = (lines[1] || "").trim().split(/\\s+/).map(Number);\n\nfunction solve(nums, target) {\n  // Return [i, j] or [-1]\n  return [-1];\n}\n\nconsole.log(solve(nums, target).join(" "));`,
      python: `import sys\nlines = sys.stdin.read().strip().splitlines()\ntarget = int(lines[0])\nnums = list(map(int, lines[1].split()))\n\ndef solve(nums, target):\n    # Return two indices or [-1]\n    return [-1]\n\nprint(" ".join(map(str, solve(nums, target))))`,
      cpp: `#include <iostream>\n#include <vector>\n#include <unordered_map>\nusing namespace std;\nint main() {\n    long long target; if (!(cin >> target)) return 0;\n    vector<long long> nums; long long x;\n    while (cin >> x) nums.push_back(x);\n    // Write O(n) solution and print indices or -1\n    cout << -1 << endl;\n    return 0;\n}`,
      c: `#include <stdio.h>\nint main(void) {\n    long long target, a[1005]; int n = 0;\n    if (scanf("%lld", &target) != 1) return 0;\n    while (n < 1005 && scanf("%lld", &a[n]) == 1) n++;\n    for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) if (a[i] + a[j] == target) { printf("%d %d\\n", i, j); return 0; }\n    printf("-1\\n");\n    return 0;\n}`,
      java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (!sc.hasNextLong()) return;\n        long target = sc.nextLong();\n        List<Long> nums = new ArrayList<>();\n        while (sc.hasNextLong()) nums.add(sc.nextLong());\n        // Write solution and print i + " " + j or -1\n        System.out.println("-1");\n    }\n}`,
    },
  },
  {
    id: "iv-dsa-valid-parens",
    title: "Valid Parentheses Check",
    difficulty: "Intermediate",
    topic: "Stack",
    statement: "Read a bracket string containing `(`, `)`, `{`, `}`, `[`, `]` from stdin. Print `true` if every bracket closes in valid order, otherwise print `false`.",
    examples: [
      { input: "()[]{}", output: "true" },
      { input: "([)]", output: "false" },
    ],
    constraints: "1 <= s.length <= 10^4. Expected complexity: O(n) time, O(n) space using a Stack.",
    testCases: [
      { input: "()[]{}", expected: "true" },
      { input: "([)]", expected: "false" },
      { input: "{[()]}", expected: "true" },
    ],
    starters: {
      javascript: `const fs = require("fs");\nconst s = fs.readFileSync(0, "utf8").trim();\nfunction isValid(s) {\n  // Use a stack\n  return false;\n}\nconsole.log(isValid(s) ? "true" : "false");`,
      python: `import sys\ns = sys.stdin.read().strip()\ndef is_valid(s):\n    # Use a stack\n    return False\nprint("true" if is_valid(s) else "false")`,
      cpp: `#include <iostream>\n#include <stack>\nusing namespace std;\nint main() {\n    string s; cin >> s;\n    // Write stack solution and print true or false\n    cout << "false" << endl;\n    return 0;\n}`,
      c: `#include <stdio.h>\n#include <string.h>\nint main(void) {\n    char s[10005]; if (scanf("%10000s", s) != 1) return 0;\n    // Write stack check and print true/false\n    printf("false\\n");\n    return 0;\n}`,
      java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.hasNext() ? sc.next() : "";\n        System.out.println("false");\n    }\n}`,
    },
  },
  {
    id: "iv-dsa-max-subarray",
    title: "Maximum Subarray Sum (Kadane's Algorithm)",
    difficulty: "Advanced",
    topic: "DP",
    statement: "Read space-separated integers from stdin and print the maximum sum of any non-empty contiguous subarray.",
    examples: [
      { input: "-2 1 -3 4 -1 2 1 -5 4", output: "6" },
      { input: "-5 -2 -9", output: "-2" },
    ],
    constraints: "1 <= n <= 10^5. Expected optimal complexity: O(n) time, O(1) space.",
    testCases: [
      { input: "-2 1 -3 4 -1 2 1 -5 4", expected: "6" },
      { input: "-5 -2 -9", expected: "-2" },
      { input: "5 4 -1 7 8", expected: "23" },
    ],
    starters: {
      javascript: `const fs = require("fs");\nconst nums = fs.readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);\nfunction maxSubArray(nums) {\n  // Implement O(n) Kadane's algorithm\n  return nums[0] || 0;\n}\nconsole.log(maxSubArray(nums));`,
      python: `import sys\nnums = list(map(int, sys.stdin.read().strip().split()))\ndef max_subarray(nums):\n    # Implement O(n) Kadane's algorithm\n    return nums[0]\nprint(max_subarray(nums))`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    vector<long long> nums; long long x;\n    while (cin >> x) nums.push_back(x);\n    // Implement Kadane's algorithm\n    cout << (nums.empty() ? 0 : nums[0]) << endl;\n    return 0;\n}`,
      c: `#include <stdio.h>\nint main(void) {\n    long long x, best = -1000000000000LL;\n    if (scanf("%lld", &best) != 1) return 0;\n    long long cur = best;\n    while (scanf("%lld", &x) == 1) { cur = (cur + x > x) ? cur + x : x; if (cur > best) best = cur; }\n    printf("%lld\\n", best);\n    return 0;\n}`,
      java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        List<Long> a = new ArrayList<>();\n        while (sc.hasNextLong()) a.add(sc.nextLong());\n        System.out.println(a.isEmpty() ? 0 : a.get(0));\n    }\n}`,
    },
  },
];

// Rate limiter: sliding window per user & bucket
const rateBuckets = new Map();
function checkRateLimit(userId, bucket, maxReq = 30, windowMs = 60000) {
  const key = `${userId}:${bucket}`;
  const now = Date.now();
  const arr = (rateBuckets.get(key) || []).filter((ts) => now - ts < windowMs);
  if (arr.length >= maxReq) return false;
  arr.push(now);
  rateBuckets.set(key, arr);
  return true;
}

// Pure Node PDF Resume Text Extractor (supports plain & FlateDecode PDF streams)
function decodePdfLiterals(streamStr) {
  const out = [];
  const parens = streamStr.match(/\((?:\\.|[^\\()])*\)/g) || [];
  for (const token of parens) {
    const inner = token
      .slice(1, -1)
      .replace(/\\n/g, "\n")
      .replace(/\\r/g, " ")
      .replace(/\\t/g, " ")
      .replace(/\\\(/g, "(")
      .replace(/\\\)/g, ")")
      .replace(/\\\\/g, "\\");
    if (/[A-Za-z0-9]/.test(inner)) out.push(inner);
  }
  return out.join(" ");
}

function extractTextFromPdfBuffer(buf) {
  const latin = buf.toString("latin1");
  const chunks = [];

  // 1. Decompress FlateDecode / zlib streams cleanly
  let pos = 0;
  while (pos < buf.length) {
    const sIdx = latin.indexOf("stream", pos);
    if (sIdx === -1) break;
    let start = sIdx + 6;
    if (buf[start] === 0x0d && buf[start + 1] === 0x0a) start += 2;
    else if (buf[start] === 0x0a) start += 1;
    const endIdx = latin.indexOf("endstream", start);
    if (endIdx === -1) break;
    const slice = buf.subarray(start, endIdx);
    let textChunk = "";
    try {
      const inflated = zlib.inflateSync(slice);
      textChunk = decodePdfLiterals(inflated.toString("latin1"));
    } catch (_) {
      try {
        const rawInflated = zlib.inflateRawSync(slice);
        textChunk = decodePdfLiterals(rawInflated.toString("latin1"));
      } catch (_) {
        textChunk = decodePdfLiterals(slice.toString("latin1"));
      }
    }
    if (textChunk.trim()) chunks.push(textChunk.trim());
    pos = endIdx + 9;
  }

  let extracted = chunks.join("\n").replace(/\s+/g, " ").trim();
  if (extracted.length < 30) {
    // Fallback: collect readable ASCII lines directly from PDF content
    const direct = (latin.match(/[A-Za-z0-9@.+/#:,()\- ]{6,}/g) || [])
      .filter((s) => !/endobj|endstream|FlateDecode|FontDescriptor|MediaBox|Filter|Length|Type|Catalog/i.test(s))
      .slice(0, 120)
      .join(" ");
    if (direct.length > extracted.length) extracted = direct.trim();
  }
  return extracted.slice(0, 18000);
}

const KNOWN_SKILL_TERMS = [
  "JavaScript", "TypeScript", "Python", "Java", "C++", "C#", "C", "React", "Next.js", "Node.js",
  "Express", "SQL", "PostgreSQL", "MySQL", "MongoDB", "SQLite", "DBMS", "Operating System",
  "Computer Networks", "OOP", "DSA", "System Design", "Docker", "Kubernetes", "AWS", "Git",
  "HTML", "CSS", "Tailwind", "FastAPI", "Django", "Spring Boot", "Machine Learning", "PyTorch", "TensorFlow",
];

function parseResumeStructure(rawText) {
  const text = String(rawText || "");
  const lower = text.toLowerCase();
  const skills = [];
  for (const sk of KNOWN_SKILL_TERMS) {
    const escaped = sk.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = sk === "C" ? /\bC\b/ : new RegExp(`\\b${escaped}\\b`, "i");
    if (re.test(text)) skills.push(sk);
  }

  const sentences = text
    .split(/(?<=[.!?])\s+|\n+|•/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 12 && s.length <= 220);

  const projects = sentences
    .filter((s) => /project|built|developed|created|application|platform|website|api|dashboard/i.test(s))
    .slice(0, 5);
  const experience = sentences
    .filter((s) => /intern|experience|worked|engineer|developer|company|freelance/i.test(s))
    .slice(0, 5);
  const education = sentences
    .filter((s) => /b\.?tech|b\.?e\.?|bachelor|master|m\.?tech|university|college|institute|cgpa|gpa|202\d/i.test(s))
    .slice(0, 4);

  return {
    skills: Array.from(new Set(skills)),
    projects,
    experience,
    education,
    extractionStatus: text.length >= 40 ? "parsed" : "limited_or_scanned",
    charCount: text.length,
  };
}

function getPersonalityToneInstruction(style) {
  if (style === "Friendly") return "Use an encouraging, warm, supportive tone while asking deep questions.";
  if (style === "Strict") return "Use a crisp, demanding, senior-bar-raiser tone focusing rigorously on edge cases and flaws.";
  if (style === "Technical") return "Use a highly technical, architecture-and-internals-first engineering tone.";
  return "Use a realistic, calm, professional corporate interviewer tone.";
}

function buildFallbackQuestion(cfg, qIndex, resumeParsed, priorQA = []) {
  const role = cfg.job_role || "Software Engineer";
  const type = cfg.interview_type || "Technical Interview";
  const diff = cfg.difficulty || "Intermediate";
  const companyObj = COMPANY_PREP_CATALOG.find((c) => c.id === cfg.company_id);
  const companyLabel = companyObj ? `${companyObj.name}-style ` : "";
  const skills = safeParseJson(cfg.skills_json, []);
  const primarySkill = skills[qIndex % Math.max(1, skills.length)] || "Core Engineering";

  if (type === "DSA Interview") {
    const prob = INTERVIEW_DSA_BANK[qIndex % INTERVIEW_DSA_BANK.length];
    return {
      category: "DSA Coding",
      questionText: `${companyLabel}DSA Coding Challenge (${prob.difficulty}): **${prob.title}**\n\n${prob.statement}\n\nConstraints: ${prob.constraints}`,
      codingProblem: prob,
    };
  }

  if (type === "System Design Interview") {
    const sysPrompts = [
      "Design a distributed **URL Shortener** (like bit.ly) supporting 100M daily redirects. Walk me through API design, database choice, caching strategy, and collision handling.",
      "Design a **Rate Limiter** middleware for DevPrep APIs supporting sliding-window quotas per user. Explain Redis storage, distributed synchronization, and edge-case failure behavior.",
      "Design a scalable **Real-Time Notification & Feed Service**. Discuss Push vs Pull fan-out, message queues, database partitioning, and latency optimization.",
    ];
    return {
      category: "System Design",
      questionText: `${companyLabel}System Design (${diff}): ${sysPrompts[qIndex % sysPrompts.length]}`,
      codingProblem: null,
    };
  }

  if (type === "HR Interview" || type === "Behavioral Interview") {
    const hrQs = [
      `Tell me about yourself and why you are targeting the ${role} role.`,
      "Describe a challenging technical situation or team conflict you faced. How did you handle it using concrete actions?",
      "Tell me about the most impactful project you worked on. What mistakes did you make and what did you change?",
      `What are your strongest engineering strengths, and one real weakness you are actively improving?`,
      `Why do you want to join ${companyObj ? companyObj.name : "our engineering team"} and why should we hire you?`,
    ];
    return {
      category: "HR / Behavioral",
      questionText: hrQs[qIndex % hrQs.length],
      codingProblem: null,
    };
  }

  if (cfg.resume_id && resumeParsed) {
    const proj = resumeParsed.projects?.[qIndex % Math.max(1, resumeParsed.projects?.length || 1)];
    const rSkill = resumeParsed.skills?.[qIndex % Math.max(1, resumeParsed.skills?.length || 1)] || primarySkill;
    if (proj && qIndex % 2 === 0) {
      return {
        category: "Resume Project Deep-Dive",
        questionText: `Looking at your uploaded resume ("${proj}"), walk me through its system architecture, why you chose those technologies, and the hardest bug or scaling bottleneck you resolved.`,
        codingProblem: null,
      };
    }
    return {
      category: `Resume Skill: ${rSkill}`,
      questionText: `Your resume lists **${rSkill}**. Explain a practical scenario where you used ${rSkill} in production or a project, what trade-offs you faced, and how you tested reliability.`,
      codingProblem: null,
    };
  }

  if (type === "Mixed Interview" && qIndex === 1) {
    const prob = INTERVIEW_DSA_BANK[0];
    return {
      category: "DSA Coding",
      questionText: `${companyLabel}Coding Check: **${prob.title}**\n\n${prob.statement}`,
      codingProblem: prob,
    };
  }

  const techQuestions = {
    React: "How does React reconciliation (Virtual DOM diffing) work, when do unnecessary re-renders happen, and how would you optimize a sluggish list view?",
    "Node.js": "Explain the Node.js Event Loop phases, how async non-blocking I/O works under the hood, and how you prevent CPU-bound tasks from blocking incoming requests.",
    DBMS: "Explain ACID properties, database isolation levels, and when indexing a SQL table can actually hurt write performance.",
    "Operating System": "Compare Processes vs Threads, explain how virtual memory paging works, and describe the 4 conditions required for a deadlock.",
    "Computer Networks": "Trace step-by-step what happens from typing a URL in a browser to receiving an HTTPS response (DNS, TCP handshake, TLS, HTTP).",
    OOPs: "Compare Composition vs Inheritance and explain how SOLID principles prevent tightly coupled backends.",
    Java: "Explain JVM memory areas (Heap vs Stack), HashMap internal collision handling in Java 8+, and why immutability matters for keys.",
    Python: "Explain Python's GIL, difference between generators and lists in memory efficiency, and how decorators work.",
    JavaScript: "Explain Closures, Prototypal Inheritance, and exact execution order between Microtasks (Promises) and Macrotasks (setTimeout).",
  };
  const specific =
    techQuestions[primarySkill] ||
    `For a ${diff} ${role} (${companyLabel}practice), explain the core architecture and common pitfalls in **${primarySkill}** with a concrete real-world example.`;

  return {
    category: `Technical (${primarySkill})`,
    questionText: specific,
    codingProblem: null,
  };
}

function evaluateAnswerDeterministic({ question, answerText, codeText, executionResult, architectureDiagram, interviewType, isHr }) {
  const txt = String(answerText || "").trim();
  const code = String(codeText || "").trim();
  const words = txt ? txt.split(/\s+/).filter(Boolean).length : 0;

  // Evidence checks
  const hasComplexity = /\bO\([^)]+\)|time complexity|space complexity|constant|linear|logarithmic/i.test(txt);
  const hasEdgeCases = /\bedge case|null|empty|negative|overflow|duplicate|constraint|timeout|error/i.test(txt);
  const hasStar = /\b(situation|task|action|result|impact|challenge|learned|team|metric|%)\b/i.test(txt);
  const hasSysDesign = /\b(cache|redis|load balancer|database|shard|replica|cdn|queue|rate limit|api|latency|scal)\b/i.test(txt + " " + (architectureDiagram || ""));

  let execPassRate = null;
  if (executionResult && Array.isArray(executionResult.results) && executionResult.results.length) {
    const passed = executionResult.results.filter((r) => r.passed).length;
    execPassRate = Math.round((passed / executionResult.results.length) * 100);
  }

  // Honest scoring strictly proportional to actual response substance
  let base = 0;
  if (words === 0 && !code) {
    base = 0;
  } else if (words < 8 && execPassRate === null) {
    base = 32;
  } else {
    base = Math.min(72, 34 + Math.min(38, Math.round(words * 0.7)));
  }

  if (hasComplexity) base += 10;
  if (hasEdgeCases) base += 8;
  if (isHr && hasStar) base += 14;
  if (interviewType === "System Design Interview" && hasSysDesign) base += 15;
  if (execPassRate !== null) {
    base = Math.round(base * 0.35 + execPassRate * 0.65);
  }
  const overall = Math.max(0, Math.min(96, base));

  const catScores = {
    technicalKnowledge: words || code ? overall : 0,
    conceptualUnderstanding: words ? Math.min(95, overall + (hasComplexity || hasSysDesign ? 4 : -4)) : 0,
    answerAccuracy: execPassRate !== null ? execPassRate : words ? overall : 0,
    problemSolving: words || code ? Math.min(95, overall + (hasEdgeCases ? 5 : -5)) : 0,
    logicalThinking: words ? overall : 0,
    communicationClarity: words >= 25 ? Math.min(92, 55 + Math.round(words * 0.4)) : words ? 40 : 0,
    answerStructure: isHr ? (hasStar ? 82 : 48) : words >= 30 ? 78 : 45,
    codingCorrectness: execPassRate !== null ? execPassRate : code ? 50 : null,
    timeSpaceComplexity: question.coding_problem_json || hasComplexity ? (hasComplexity ? 84 : 38) : null,
  };

  const whatCorrect = [];
  const whatMissing = [];
  const whatIncorrect = [];

  if (words >= 20) whatCorrect.push("Provided a coherent written explanation.");
  if (hasComplexity) whatCorrect.push("Addressed Time/Space complexity explicitly.");
  if (hasEdgeCases) whatCorrect.push("Considered boundary or failure cases.");
  if (isHr && hasStar) whatCorrect.push("Included actionable steps and concrete context.");
  if (execPassRate !== null && execPassRate === 100) whatCorrect.push("Code passed all sample test cases in isolated sandbox execution.");

  if (words < 20 && !code) whatMissing.push("Answer was very brief; interviewers expect structured depth and examples.");
  if (!hasComplexity && (interviewType === "DSA Interview" || question.coding_problem_json)) {
    whatMissing.push("Time and Space complexity (Big-O) analysis was not clearly stated.");
  }
  if (!hasEdgeCases && interviewType !== "HR Interview") {
    whatMissing.push("Boundary/edge cases (empty input, concurrency, or error handling) were missed.");
  }
  if (isHr && !hasStar) {
    whatMissing.push("Missing full STAR structure (Situation, Task, Action, quantifiable Result).");
  }
  if (execPassRate !== null && execPassRate < 100) {
    whatIncorrect.push(`Submitted code passed ${execPassRate}% of test cases in isolated execution.`);
  }
  if (executionResult?.compileError) {
    whatIncorrect.push(`Compilation Error occurred: ${String(executionResult.compileError).slice(0, 140)}`);
  }

  let followUp = null;
  if (overall >= 30 && overall < 88) {
    if (isHr) {
      followUp = "Can you quantify the exact Result or metric from that situation, and what you would do differently next time?";
    } else if (interviewType === "System Design Interview") {
      followUp = "How would this architecture behave if traffic spikes 10x or a primary database shard goes down?";
    } else {
      followUp = "How would you optimize the space/time trade-offs of your approach, and what edge cases could break a naive solution?";
    }
  }

  return {
    overallScore: overall,
    scores: catScores,
    whatCorrect: whatCorrect.join(" ") || "Attempted the prompt.",
    whatMissing: whatMissing.join(" ") || "No major concepts missing in this transcript.",
    whatIncorrect: whatIncorrect.join(" ") || "No factual inaccuracies detected in submitted text.",
    howToImprove: isHr
      ? "Structure your answer strictly around STAR: 15% Situation/Task, 55% Your Specific Actions, 30% Quantified Result."
      : "Start with high-level intuition, state Big-O complexity upfront, walk through an example, and explicitly cover edge cases.",
    strongerExample: isHr
      ? "Situation: Our API latency spiked to 2.5s before demo day. Task: Reduce p95 under 300ms. Action: Profiled SQL queries, added composite indexes & Redis caching. Result: Cut p95 latency by 86%."
      : "Define core invariants first, justify data structure choices (e.g., Hash Map for O(1) lookup), analyze worst-case Big-O, and validate empty/large inputs.",
    followUpQuestion: followUp,
  };
}

async function callGeminiInterview({ geminiKey, prompt, systemPrompt }) {
  if (!geminiKey) return null;
  const endpoint = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent";
  try {
    const resp = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": geminiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.5, maxOutputTokens: 900 },
      }),
      signal: AbortSignal.timeout(25000),
    });
    if (!resp.ok) return null;
    const json = await resp.json();
    const raw = String(json?.candidates?.[0]?.content?.parts?.[0]?.text || "")
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    return JSON.parse(raw);
  } catch (_) {
    return null;
  }
}

async function generateInterviewQuestion({ geminiKey, configRow, qIndex, resumeRow, priorQA = [] }) {
  const resumeParsed = resumeRow ? safeParseJson(resumeRow.parsed_json, null) : null;
  if (configRow.interview_type === "DSA Interview") {
    return buildFallbackQuestion(configRow, qIndex, resumeParsed, priorQA);
  }

  if (geminiKey) {
    const companyObj = COMPANY_PREP_CATALOG.find((c) => c.id === configRow.company_id);
    const tone = getPersonalityToneInstruction(configRow.interviewer_style);
    const sys = `You are an expert technical interviewer on DevPrep. ${tone}
Generate ONE realistic interview question (do NOT include answers or hints inside the question).
If a company is selected, explicitly base the style on publicly known patterns without claiming it is an official leaked company question.
If resume context is provided, reference an actual project or skill from the resume.
Return valid JSON only: { "category": "string", "questionText": "string" }`;

    const prompt = JSON.stringify({
      questionNumber: qIndex + 1,
      jobRole: configRow.job_role,
      interviewType: configRow.interview_type,
      difficulty: configRow.difficulty,
      experienceLevel: configRow.experience_level,
      skills: safeParseJson(configRow.skills_json, []),
      company: companyObj ? companyObj.name : "General Tech",
      customTopics: configRow.custom_topics,
      language: configRow.language,
      resumeSummary: resumeParsed
        ? {
            skills: resumeParsed.skills?.slice(0, 10),
            projects: resumeParsed.projects?.slice(0, 3),
            experience: resumeParsed.experience?.slice(0, 3),
          }
        : null,
      recentPriorQuestions: priorQA.slice(-3).map((x) => x.question),
    });

    const aiOut = await callGeminiInterview({ geminiKey, prompt, systemPrompt: sys });
    if (aiOut && aiOut.questionText) {
      return {
        category: String(aiOut.category || configRow.interview_type),
        questionText: String(aiOut.questionText),
        codingProblem: null,
      };
    }
  }

  return buildFallbackQuestion(configRow, qIndex, resumeParsed, priorQA);
}

async function evaluateAndMaybeFollowUp({
  geminiKey,
  configRow,
  questionRow,
  answerText,
  codeText,
  codeLanguage,
  executionResult,
  architectureDiagram,
  allowFollowUp,
}) {
  const isHr = configRow.interview_type === "HR Interview" || configRow.interview_type === "Behavioral Interview";
  const deterministic = evaluateAnswerDeterministic({
    question: questionRow,
    answerText,
    codeText,
    executionResult,
    architectureDiagram,
    interviewType: configRow.interview_type,
    isHr,
  });

  if (geminiKey && (String(answerText || "").trim().length >= 5 || String(codeText || "").trim().length >= 5)) {
    const tone = getPersonalityToneInstruction(configRow.interviewer_style);
    const sys = `You are a fair, evidence-based technical interviewer evaluating ONE answer on DevPrep. ${tone}
CRITICAL RULES:
1. Evaluate ONLY from the actual transcript/code/execution evidence provided. NEVER invent unstated facts, and NEVER claim to measure facial expressions, emotions, confidence, or honesty.
2. NEVER give full direct answers if a follow-up question will be asked.
3. Return valid JSON ONLY with exact keys:
{
  "overallScore": 0-100,
  "scores": { "technicalKnowledge": 0-100, "conceptualUnderstanding": 0-100, "answerAccuracy": 0-100, "problemSolving": 0-100, "logicalThinking": 0-100, "communicationClarity": 0-100, "answerStructure": 0-100, "codingCorrectness": 0-100 or null, "timeSpaceComplexity": 0-100 or null },
  "whatCorrect": "string",
  "whatMissing": "string",
  "whatIncorrect": "string",
  "howToImprove": "string",
  "strongerExample": "string",
  "followUpQuestion": "string or null"
}`;
    const prompt = JSON.stringify({
      jobRole: configRow.job_role,
      interviewType: configRow.interview_type,
      difficulty: configRow.difficulty,
      questionCategory: questionRow.category,
      questionText: questionRow.question_text,
      studentAnswerText: answerText,
      studentCode: codeText ? `${codeLanguage}:\n${codeText.slice(0, 3000)}` : "",
      isolatedExecutionSummary: executionResult || null,
      architectureDiagramNotes: architectureDiagram || "",
      allowFollowUp,
    });

    const aiEval = await callGeminiInterview({ geminiKey, prompt, systemPrompt: sys });
    if (aiEval && typeof aiEval.overallScore === "number") {
      return {
        overallScore: Math.max(0, Math.min(100, Math.round(aiEval.overallScore))),
        scores: aiEval.scores && typeof aiEval.scores === "object" ? aiEval.scores : deterministic.scores,
        whatCorrect: String(aiEval.whatCorrect || deterministic.whatCorrect),
        whatMissing: String(aiEval.whatMissing || deterministic.whatMissing),
        whatIncorrect: String(aiEval.whatIncorrect || deterministic.whatIncorrect),
        howToImprove: String(aiEval.howToImprove || deterministic.howToImprove),
        strongerExample: String(aiEval.strongerExample || deterministic.strongerExample),
        followUpQuestion: allowFollowUp && aiEval.followUpQuestion ? String(aiEval.followUpQuestion) : null,
      };
    }
  }

  return {
    ...deterministic,
    followUpQuestion: allowFollowUp ? deterministic.followUpQuestion : null,
  };
}

async function finalizeInterviewReport(userId, sessionId) {
  const session = await db.prepare("SELECT * FROM interview_sessions WHERE id = ? AND user_id = ?").get(sessionId, userId);
  if (!session) return null;
  const config = await db.prepare("SELECT * FROM interview_configs WHERE id = ?").get(session.config_id);
  const evalRows = await db.prepare("SELECT * FROM interview_evaluations WHERE session_id = ? ORDER BY created_at ASC").all(sessionId);
  const qRows = await db.prepare("SELECT * FROM interview_questions WHERE session_id = ? ORDER BY q_order ASC").all(sessionId);

  const avgScore = evalRows.length
    ? Math.round(evalRows.reduce((s, e) => s + Number(e.overall_q_score || 0), 0) / evalRows.length)
    : 0;

  const avgCat = (key) => {
    const vals = evalRows
      .map((e) => safeParseJson(e.scores_json, {})[key])
      .filter((v) => typeof v === "number" && Number.isFinite(v));
    return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null;
  };

  const categoryScores = {
    technical: avgCat("technicalKnowledge") ?? avgScore,
    coding: avgCat("codingCorrectness"),
    problemSolving: avgCat("problemSolving") ?? avgScore,
    communication: avgCat("communicationClarity") ?? avgScore,
    structure: avgCat("answerStructure") ?? avgScore,
  };

  const weakTopics = [];
  const strengths = [];
  const improvements = [];

  for (const q of qRows) {
    const ev = evalRows.find((e) => e.question_id === q.id);
    if (!ev) continue;
    if (Number(ev.overall_q_score) < 60) {
      weakTopics.push(q.category);
      if (ev.whatMissing) improvements.push(`${q.category}: ${ev.whatMissing}`);
    } else if (Number(ev.overall_q_score) >= 70 && ev.whatCorrect) {
      strengths.push(`${q.category}: ${ev.whatCorrect}`);
    }
  }

  const uniqueWeak = Array.from(new Set(weakTopics));
  const recTopics = uniqueWeak.length ? uniqueWeak : [config?.interview_type || "DSA & Core CS"];
  const studyPlan = recTopics.map((topic, idx) => ({
    id: `sp-${Date.now()}-${idx}`,
    topic,
    dailyTask: `Revise core concepts & solve 2 practice drills in ${topic}`,
    weeklyGoal: `Score 80%+ in a follow-up ${topic} mock interview`,
    done: false,
  }));

  const reportId = `rep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  await db.prepare(
    `INSERT INTO interview_reports
      (id, session_id, user_id, overall_score, category_scores_json, strengths_json, improvements_json, weak_topics_json, recommended_topics_json, study_plan_json)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(session_id) DO UPDATE SET
       overall_score = excluded.overall_score,
       category_scores_json = excluded.category_scores_json,
       strengths_json = excluded.strengths_json,
       improvements_json = excluded.improvements_json,
       weak_topics_json = excluded.weak_topics_json,
       recommended_topics_json = excluded.recommended_topics_json,
       study_plan_json = excluded.study_plan_json`
  ).run(
    reportId,
    sessionId,
    userId,
    avgScore,
    JSON.stringify(categoryScores),
    JSON.stringify(strengths.slice(0, 5)),
    JSON.stringify(improvements.slice(0, 5)),
    JSON.stringify(uniqueWeak),
    JSON.stringify(recTopics),
    JSON.stringify(studyPlan)
  );

  await db.prepare(
    `UPDATE interview_sessions SET status = 'completed', completed_at = CURRENT_TIMESTAMP, overall_score = ? WHERE id = ?`
  ).run(avgScore, sessionId);

  // Update user preparation plan
  const planId = `plan-${userId}`;
  const dailyTasks = studyPlan.map((s) => ({ title: s.dailyTask, topic: s.topic, done: false }));
  const weeklyGoals = studyPlan.map((s) => ({ title: s.weeklyGoal, done: false }));
  const revItems = recTopics.map((t) => ({ title: `${t} Concept & Edge-Case Checklist`, done: false }));
  await db.prepare(
    `INSERT INTO preparation_plans (id, user_id, source_session_id, focus_topics_json, daily_tasks_json, weekly_goals_json, revision_checklist_json, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT(id) DO UPDATE SET
       source_session_id = excluded.source_session_id,
       focus_topics_json = excluded.focus_topics_json,
       daily_tasks_json = excluded.daily_tasks_json,
       weekly_goals_json = excluded.weekly_goals_json,
       revision_checklist_json = excluded.revision_checklist_json,
       updated_at = CURRENT_TIMESTAMP`
  ).run(planId, userId, sessionId, JSON.stringify(recTopics), JSON.stringify(dailyTasks), JSON.stringify(weeklyGoals), JSON.stringify(revItems));

  // Update Gamification, Streak & Skill Progress
  const prog = await getOrInitProgress(userId);
  const completedRows = await db
    .prepare("SELECT s.*, c.interview_type FROM interview_sessions s JOIN interview_configs c ON c.id = s.config_id WHERE s.user_id = ? AND s.status = 'completed'")
    .all(userId);
  const totalComp = completedRows.length;
  const totalSecs = completedRows.reduce((acc, r) => acc + Number(r.elapsed_seconds || 0), 0);

  const todayStr = new Date().toISOString().slice(0, 10);
  let nextStreak = Number(prog.streak_days || 0);
  if (prog.last_practice_date !== todayStr) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    nextStreak = prog.last_practice_date === yesterday ? nextStreak + 1 : 1;
  }

  const skillScores = safeParseJson(prog.skill_scores_json, {});
  for (const q of qRows) {
    const ev = evalRows.find((e) => e.question_id === q.id);
    if (!ev) continue;
    const prev = skillScores[q.category] ? Number(skillScores[q.category]) : null;
    skillScores[q.category] = prev !== null ? Math.round((prev + Number(ev.overall_q_score)) / 2) : Math.round(Number(ev.overall_q_score));
  }

  const badges = new Set(safeParseJson(prog.badges_json, []));
  if (totalComp >= 1) badges.add("First Interview Completed");
  if (totalComp >= 3) badges.add("Consistent Interviewer (3+)");
  if (totalComp >= 5) badges.add("Placement Ready (5+)");
  if (nextStreak >= 3) badges.add("3-Day Practice Streak");
  if (completedRows.some((r) => r.interview_type === "DSA Interview")) badges.add("DSA Round Finisher");
  if (completedRows.some((r) => r.interview_type === "System Design Interview")) badges.add("System Architect");
  if (completedRows.some((r) => r.interview_type === "HR Interview")) badges.add("STAR Communicator");

  await db.prepare(
    `UPDATE user_interview_progress
     SET total_completed = ?, total_practice_seconds = ?, streak_days = ?, last_practice_date = ?,
         badges_json = ?, skill_scores_json = ?, updated_at = CURRENT_TIMESTAMP
     WHERE user_id = ?`
  ).run(totalComp, totalSecs, nextStreak, todayStr, JSON.stringify(Array.from(badges)), JSON.stringify(skillScores), userId);

  // Notifications integration
  const notifPrefs = safeParseJson(prog.notif_prefs_json, { reminders: true, weeklySummary: true, weakTopics: true });
  if (notifPrefs.reminders !== false) {
    await db.prepare(
      `INSERT INTO notifications (id, user_id, type, title, desc, time_label, nav, unread)
       VALUES (?, ?, 'interview', ?, ?, 'Just now', 'arena-ai-interview', 1)`
    ).run(
      `iv-rep-${userId}-${sessionId}`,
      userId,
      `Interview Report Available (${avgScore}% Score)`,
      `Your ${config?.job_role || "Technical"} (${config?.interview_type || "Mock"}) report is ready to review & export as PDF.`
    );
  }
  if (uniqueWeak.length && notifPrefs.weakTopics !== false) {
    await db.prepare(
      `INSERT INTO notifications (id, user_id, type, title, desc, time_label, nav, unread)
       VALUES (?, ?, 'interview', ?, ?, 'Just now', 'arena-ai-interview', 1)`
    ).run(
      `iv-weak-${userId}-${sessionId}`,
      userId,
      `Recommended Weak Topics: ${uniqueWeak.slice(0, 2).join(", ")}`,
      `Your personalized DevPrep study plan has been updated based on your latest interview evaluation.`
    );
  }

  return getReportPayload(userId, sessionId);
}

async function getOrInitProgress(userId) {
  let row = await db.prepare("SELECT * FROM user_interview_progress WHERE user_id = ?").get(userId);
  if (!row) {
    await db.prepare("INSERT INTO user_interview_progress (user_id) VALUES (?)").run(userId);
    row = await db.prepare("SELECT * FROM user_interview_progress WHERE user_id = ?").get(userId);
  }
  return row;
}

async function getReportPayload(userId, sessionId) {
  const session = await db.prepare("SELECT * FROM interview_sessions WHERE id = ? AND user_id = ?").get(sessionId, userId);
  if (!session) return null;
  const config = await db.prepare("SELECT * FROM interview_configs WHERE id = ?").get(session.config_id);
  const report = await db.prepare("SELECT * FROM interview_reports WHERE session_id = ? AND user_id = ?").get(sessionId, userId);
  const questions = await db.prepare("SELECT * FROM interview_questions WHERE session_id = ? ORDER BY q_order ASC").all(sessionId);
  const answers = await db.prepare("SELECT * FROM interview_answers WHERE session_id = ?").all(sessionId);
  const evals = await db.prepare("SELECT * FROM interview_evaluations WHERE session_id = ?").all(sessionId);

  return {
    session: {
      id: session.id,
      status: session.status,
      elapsedSeconds: session.elapsed_seconds,
      startedAt: session.started_at,
      completedAt: session.completed_at,
      overallScore: session.overall_score,
    },
    config: config
      ? {
          jobRole: config.job_role,
          interviewType: config.interview_type,
          difficulty: config.difficulty,
          durationMinutes: config.duration_minutes,
          experienceLevel: config.experience_level,
          companyId: config.company_id,
          interviewerStyle: config.interviewer_style,
          mode: config.mode,
          skills: safeParseJson(config.skills_json, []),
        }
      : null,
    report: report
      ? {
          id: report.id,
          overallScore: report.overall_score,
          categoryScores: safeParseJson(report.category_scores_json, {}),
          strengths: safeParseJson(report.strengths_json, []),
          improvements: safeParseJson(report.improvements_json, []),
          weakTopics: safeParseJson(report.weak_topics_json, []),
          recommendedTopics: safeParseJson(report.recommended_topics_json, []),
          studyPlan: safeParseJson(report.study_plan_json, []),
          createdAt: report.created_at,
        }
      : null,
    items: questions.map((q) => {
      const ans = answers.find((a) => a.question_id === q.id) || null;
      const ev = evals.find((e) => e.question_id === q.id) || null;
      return {
        question: {
          id: q.id,
          order: q.q_order,
          category: q.category,
          text: q.question_text,
          isFollowUp: Boolean(q.is_followup),
          codingProblem: q.coding_problem_json ? safeParseJson(q.coding_problem_json, null) : null,
          status: q.status,
        },
        answer: ans
          ? {
              id: ans.id,
              text: ans.answer_text,
              code: ans.code_text,
              codeLanguage: ans.code_language,
              executionResult: ans.execution_result_json ? safeParseJson(ans.execution_result_json, null) : null,
              architectureDiagram: ans.architecture_diagram || "",
              inputMode: ans.input_mode,
            }
          : null,
        evaluation: ev
          ? {
              overallScore: ev.overall_q_score,
              scores: safeParseJson(ev.scores_json, {}),
              whatCorrect: ev.what_correct,
              whatMissing: ev.what_missing,
              whatIncorrect: ev.what_incorrect,
              howToImprove: ev.how_to_improve,
              strongerExample: ev.stronger_example,
            }
          : null,
      };
    }),
  };
}

async function getUserInterviewDashboard(userId) {
  const [prog, completedRows, resumeRows, planRow] = await Promise.all([
    getOrInitProgress(userId),
    db
      .prepare(
        `SELECT s.*, c.job_role, c.interview_type, c.difficulty, c.duration_minutes, c.company_id
         FROM interview_sessions s
         JOIN interview_configs c ON c.id = s.config_id
         WHERE s.user_id = ?
         ORDER BY s.started_at DESC`
      )
      .all(userId),
    db
      .prepare("SELECT id, file_name, file_size, parsed_json, created_at FROM resume_documents WHERE user_id = ? ORDER BY created_at DESC")
      .all(userId),
    db
      .prepare("SELECT * FROM preparation_plans WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1")
      .get(userId),
  ]);

  const completedOnly = completedRows.filter((r) => r.status === "completed");
  const scores = completedOnly.map((r) => Number(r.overall_score)).filter((v) => Number.isFinite(v));
  const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
  const bestScore = scores.length ? Math.max(...scores) : null;

  const resumes = resumeRows.map((r) => ({
    id: r.id,
    fileName: r.file_name,
    fileSize: r.file_size,
    parsed: safeParseJson(r.parsed_json, {}),
    createdAt: r.created_at,
  }));

  const prepPlan = planRow
    ? {
        id: planRow.id,
        focusTopics: safeParseJson(planRow.focus_topics_json, []),
        dailyTasks: safeParseJson(planRow.daily_tasks_json, []),
        weeklyGoals: safeParseJson(planRow.weekly_goals_json, []),
        revisionChecklist: safeParseJson(planRow.revision_checklist_json, []),
        updatedAt: planRow.updated_at,
      }
    : null;

  const leaderboard = Boolean(prog.leaderboard_opt_in)
    ? await db
        .prepare(
          `SELECT u.name, p.total_completed, p.streak_days
           FROM user_interview_progress p JOIN users u ON u.id = p.user_id
           WHERE p.leaderboard_opt_in = 1
           ORDER BY p.total_completed DESC, p.streak_days DESC LIMIT 10`
        )
        .all()
    : [];

  return {
    stats: {
      totalCompleted: completedOnly.length,
      averagePerformance: avgScore,
      bestPerformance: bestScore,
      totalPracticeSeconds: Number(prog.total_practice_seconds || 0),
      streakDays: Number(prog.streak_days || 0),
      skillScores: safeParseJson(prog.skill_scores_json, {}),
    },
    gamification: {
      streakDays: Number(prog.streak_days || 0),
      badges: safeParseJson(prog.badges_json, []),
      leaderboardOptIn: Boolean(prog.leaderboard_opt_in),
      leaderboard,
    },
    notifPrefs: safeParseJson(prog.notif_prefs_json, { reminders: true, weeklySummary: true, weakTopics: true }),
    companyProgress: safeParseJson(prog.company_progress_json, {}),
    history: completedRows.map((r) => ({
      sessionId: r.id,
      date: r.started_at,
      companyId: r.company_id || "",
      jobRole: r.job_role,
      interviewType: r.interview_type,
      difficulty: r.difficulty,
      durationMinutes: r.duration_minutes,
      elapsedSeconds: r.elapsed_seconds,
      overallScore: r.overall_score,
      status: r.status,
    })),
    resumes,
    prepPlan,
    companies: COMPANY_PREP_CATALOG,
  };
}

async function saveResumeUpload(userId, { fileName, base64Data }) {
  const cleanName = path.basename(String(fileName || "resume.pdf")).replace(/[^a-zA-Z0-9._-]/g, "_");
  const isPdf = cleanName.toLowerCase().endsWith(".pdf");
  const isTxt = cleanName.toLowerCase().endsWith(".txt");
  if (!isPdf && !isTxt) {
    throw new Error("Only PDF (or plain TXT) resume files are allowed.");
  }

  const rawB64 = String(base64Data || "").replace(/^data:[^;]+;base64,/, "");
  const buf = Buffer.from(rawB64, "base64");
  if (!buf.length || buf.length > MAX_RESUME_BYTES) {
    throw new Error("Resume file must be non-empty and under 5 MB.");
  }
  if (isPdf && buf.subarray(0, 5).toString("latin1") !== "%PDF-") {
    throw new Error("Invalid PDF signature — please upload a valid PDF file.");
  }

  const extractedText = isPdf ? extractTextFromPdfBuffer(buf) : buf.toString("utf8").slice(0, 18000);
  const parsed = parseResumeStructure(extractedText);

  const id = `res-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;
  let storagePath = "";
  // On Vercel serverless / Postgres deployments, skip local disk writes (ephemeral FS) and store parsed text in DB.
  if (!db.isPostgres && !process.env.VERCEL) {
    const userDir = path.join(RESUME_DIR, String(userId));
    fs.mkdirSync(userDir, { recursive: true });
    storagePath = path.join(userDir, `${id}${isPdf ? ".pdf" : ".txt"}`);
    fs.writeFileSync(storagePath, buf);
  }

  await db.prepare(
    `INSERT INTO resume_documents (id, user_id, file_name, file_size, storage_path, extracted_text, parsed_json)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(id, userId, cleanName, buf.length, storagePath, extractedText, JSON.stringify(parsed));

  return { id, fileName: cleanName, fileSize: buf.length, parsed, extractedPreview: extractedText.slice(0, 500) };
}

async function deleteUserResume(userId, resumeId) {
  const row = await db.prepare("SELECT * FROM resume_documents WHERE id = ? AND user_id = ?").get(resumeId, userId);
  if (!row) return false;
  if (!db.isPostgres && !process.env.VERCEL) {
    try {
      if (row.storage_path && fs.existsSync(row.storage_path)) fs.unlinkSync(row.storage_path);
    } catch (_) {}
  }
  await db.prepare("DELETE FROM resume_documents WHERE id = ? AND user_id = ?").run(resumeId, userId);
  return true;
}

module.exports = {
  COMPANY_PREP_CATALOG,
  INTERVIEW_DSA_BANK,
  checkRateLimit,
  getOrInitProgress,
  getUserInterviewDashboard,
  generateInterviewQuestion,
  evaluateAndMaybeFollowUp,
  finalizeInterviewReport,
  getReportPayload,
  saveResumeUpload,
  deleteUserResume,
};
