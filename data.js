/* =====================================================================
   1. Sprint 1 Core Words (1–100)
      Words 101–500 are NOT bundled — users grow the bank themselves via
      JSON pack import (see sprint-2-expansion-pack-101-200.json) or the
      Add Custom Word / Bulk Import forms.
      Tuple shape: [id, word, indo, stress, category, example, trap, target, contextTag]
   ===================================================================== */
/** @type {WordTuple[]} */
const CORE_100_WORDS = [
  [1, "prioritize", "memprioritaskan", "pri-OR-i-tize", "Execution", "Let's prioritize the bug fixes affecting checkout before starting new features.", "We need to prioritize breakfast before lunch.", "prioritize", "Sprint Planning"],
  [2, "execute", "mengeksekusi / menjalankan", "EX-e-cute", "Execution", "We have a clear plan—now we just need to execute on time.", "The chef will execute a soup recipe tonight.", "execute", "Delivery"],
  [3, "deliver", "menyelesaikan / menyerahkan", "de-LIV-er", "Execution", "Can the team deliver the draft report by Thursday afternoon?", "Please deliver my umbrella to the garden.", "deliver", "Milestones"],
  [4, "ship", "merilis / meluncurkan", "ship", "Execution", "We plan to ship the updated build tomorrow morning.", "We will ship our shoes to the beach.", "ship", "Releases"],
  [5, "resolve", "menyelesaikan (masalah)", "re-SOLVE", "Execution", "Support helped resolve the login issue within an hour.", "I need to resolve my sock drawer today.", "resolve", "Support / Bugs"],
  [6, "complete", "melengkapi / menuntaskan", "com-PLETE", "Execution", "I'll complete the QA checklist before the end of the day.", "She wants to complete a nap at noon.", "complete", "Execution"],
  [7, "finalize", "memfinalisasi / memantapkan", "FI-nal-ize", "Execution", "Let's finalize the agenda so I can send it out.", "Let's finalize what flavor ice cream to buy.", "finalize", "Meetings / Docs"],
  [8, "draft", "menyusun draf", "draft", "Execution", "I'll draft a quick proposal and share it for comments.", "I'll draft a grocery list for bananas.", "draft", "Proposals"],
  [9, "update", "memperbarui", "up-DATE", "Execution", "Please update the ticket status once testing passes.", "Please update my houseplant watering chart.", "update", "Status"],
  [10, "track", "melacak / memantau", "track", "Execution", "We track weekly progress in our project dashboard.", "We track how many clouds pass by.", "track", "Progress"],
  [11, "handle", "menangani", "HAN-dle", "Execution", "Sarah will handle client inquiries while you're out.", "He will handle walking the dog alone.", "handle", "Operations"],
  [12, "manage", "mengelola / mengatur", "MAN-age", "Execution", "How do you manage competing requests across teams?", "How do you manage five cats at home?", "manage", "Workload"],
  [13, "coordinate", "berkoordinasi", "co-OR-di-nate", "Execution", "I'll coordinate with design and engineering on the launch timeline.", "I'll coordinate matching socks for the trip.", "coordinate", "Cross-Team"],
  [14, "implement", "menerapkan", "IM-ple-ment", "Execution", "We're ready to implement the new approval workflow.", "We will implement a new bedtime song.", "implement", "Rollout"],
  [15, "streamline", "menyederhanakan / mengefisienkan", "STREAM-line", "Execution", "Automating this step will streamline our monthly reporting.", "Folding towels will streamline my laundry.", "streamline", "Efficiency"],
  [16, "delegate", "mendelegasikan", "DEL-e-gate", "Execution", "Let's delegate the data cleanup so senior engineers stay focused.", "Let's delegate washing dishes to the sink.", "delegate", "Team Focus"],
  [17, "follow up", "menindaklanjuti", "FOL-low up", "Execution", "I'll follow up with legal if we don't hear back by noon.", "I'll follow up with the bakery on cookies.", "follow up", "Comms"],
  [18, "wrap up", "mengakhiri / menutup", "wrap up", "Execution", "Let's wrap up the sync five minutes early so people can prep.", "Let's wrap up our picnic before rain.", "wrap up", "Meetings"],
  [19, "kick off", "memulai (proyek/rapat)", "kick off", "Execution", "We'll kick off the project review at 10:00 AM sharp.", "We'll kick off Saturday morning with coffee.", "kick off", "Launch / Sync"],
  [20, "oversee", "mengawasi", "o-ver-SEE", "Execution", "Marco will oversee the migration over the weekend.", "Marco will oversee baking the birthday cake.", "oversee", "Supervision"],

  [21, "scope", "ruang lingkup", "scope", "Planning", "Adding multi-language support is out of scope for v1.", "Washing the car is out of scope for sleeping.", "scope", "Boundaries"],
  [22, "goal", "tujuan", "goal", "Planning", "Our main goal this sprint is reducing onboarding drop-off.", "My main goal today is drinking water.", "goal", "Sprint Focus"],
  [23, "objective", "sasaran / target", "ob-JEC-tive", "Planning", "Each team's objective should tie directly to Q4 targets.", "Her objective is finding a cozy sweater.", "objective", "Targets"],
  [24, "milestone", "tonggak pencapaian", "MILE-stone", "Planning", "Completing the prototype is our first major milestone.", "Learning to whistle was a funny milestone.", "milestone", "Checkpoints"],
  [25, "deadline", "tenggat waktu", "DEAD-line", "Planning", "The deadline for submitting budgets is next Friday.", "The deadline for returning library books is Monday.", "deadline", "Due Dates"],
  [26, "timeline", "lini masa / jadwal", "TIME-line", "Planning", "Can we share a realistic timeline with the stakeholders?", "Can we share a timeline for family dinner?", "timeline", "Schedules"],
  [27, "schedule", "jadwal / menjadwalkan", "SCHED-ule", "Planning", "I've put a quick check-in on the schedule for tomorrow.", "I've put a dentist visit on my schedule.", "schedule", "Calendar"],
  [28, "capacity", "kapasitas (kerja)", "ca-PAC-i-ty", "Planning", "Engineering doesn't have capacity for extra requests this week.", "The backpack has capacity for two apples.", "capacity", "Workload"],
  [29, "bandwidth", "ketersediaan waktu/tenaga", "BAND-width", "Planning", "Do you have bandwidth to review this deck before 3 PM?", "Do you have bandwidth to pick up groceries?", "bandwidth", "Availability"],
  [30, "resource", "sumber daya / personel", "RE-source", "Planning", "Reassigning one resource should keep us on track.", "A flashlight is a helpful camping resource.", "resource", "Allocation"],
  [31, "dependency", "ketergantungan", "de-PEN-den-cy", "Planning", "This task has a dependency on the new API endpoint.", "Baking cookies has a dependency on having sugar.", "dependency", "Blockers"],
  [32, "bottleneck", "hambatan / kemacetan alur", "BOT-tle-neck", "Planning", "Manual approvals are currently our biggest bottleneck.", "One narrow bridge caused a traffic bottleneck.", "bottleneck", "Flow"],
  [33, "trade-off", "kompromi / timbal balik", "TRADE-off", "Planning", "Speed vs. polish is the main trade-off we face here.", "Walking fast vs. enjoying scenery is a trade-off.", "trade-off", "Decisions"],
  [34, "baseline", "tolok ukur awal / dasar", "BASE-line", "Planning", "Let's establish a baseline before making any changes.", "Let's measure our baseline step count today.", "baseline", "Metrics"],
  [35, "iterate", "menyempurnakan bertahap", "IT-er-ate", "Planning", "We'll iterate on the layout after getting user feedback.", "We'll iterate on the pancake recipe this week.", "iterate", "Iteration"],
  [36, "plan", "rencana / merencanakan", "plan", "Planning", "What's our backup plan if the vendor is delayed?", "What's our plan if it rains at the park?", "plan", "Contingency"],
  [37, "estimate", "estimasi / perkiraan", "ES-ti-mate", "Planning", "My rough estimate is two days for implementation.", "My rough estimate is twenty minutes to walk.", "estimate", "Sizing"],
  [38, "phase", "fase / tahap", "phase", "Planning", "We're rolling this out in phase one to a small group.", "Cleaning the garage happens in three phases.", "phase", "Rollout"],
  [39, "roadmap", "peta jalan (rencana)", "ROAD-map", "Planning", "This item isn't on the roadmap until next quarter.", "Visiting the museum is on our weekend roadmap.", "roadmap", "Strategy"],
  [40, "feasibility", "kelayakan", "fea-si-BIL-i-ty", "Planning", "Let's check the technical feasibility before promising it.", "Let's check the feasibility of riding a bike.", "feasibility", "Validation"],

  [41, "align", "menyelaraskan / menyamakan", "a-LIGN", "Stakeholders", "Let's align on priorities before sending the update to leadership.", "Let's align our clocks before the trip.", "align", "Alignment"],
  [42, "clarify", "mengklarifikasi / memperjelas", "CLAR-i-fy", "Stakeholders", "Could you clarify what 'done' means for this ticket?", "Could you clarify if we need extra salt?", "clarify", "Specs"],
  [43, "confirm", "mengonfirmasi / memastikan", "con-FIRM", "Stakeholders", "Please confirm that the meeting time works for everyone.", "Please confirm you packed your toothbrush.", "confirm", "Verification"],
  [44, "sync", "sinkronisasi / diskusi singkat", "sync", "Stakeholders", "Let's do a quick sync to clear up any open questions.", "Let's do a quick sync before booking seats.", "sync", "Standup / Call"],
  [45, "feedback", "umpan balik / masukan", "FEED-back", "Stakeholders", "Any feedback on this draft would be super helpful.", "Any feedback on my new jacket color?", "feedback", "Reviews"],
  [46, "input", "masukan / saran", "IN-put", "Stakeholders", "We'd love your input on the customer survey questions.", "We'd love your input on pizza toppings.", "input", "Discovery"],
  [47, "consensus", "kesepakatan bersama", "con-SEN-sus", "Stakeholders", "Do we have consensus on moving the release to Tuesday?", "Do we have consensus on watching a comedy?", "consensus", "Decisions"],
  [48, "stakeholder", "pemangku kepentingan", "STAKE-hold-er", "Stakeholders", "Every key stakeholder has signed off on the brief.", "Every family stakeholder voted on the trip.", "stakeholder", "Alignment"],
  [49, "ownership", "rasa memiliki / tanggung jawab", "OW-ner-ship", "Stakeholders", "Who is taking ownership of the post-launch checklist?", "Who is taking ownership of watering the ferns?", "ownership", "Accountability"],
  [50, "accountable", "bertanggung jawab penuh", "ac-COUNT-a-ble", "Stakeholders", "One person needs to be accountable for the final sign-off.", "One person is accountable for locking the door.", "accountable", "Ownership"],
  [51, "expectation", "ekspektasi / harapan", "ex-pec-TA-tion", "Stakeholders", "Setting clear expectation early prevents misunderstandings.", "Setting clear expectations helps kids share toys.", "expectation", "Comms"],
  [52, "context", "konteks / latar belakang", "CON-text", "Stakeholders", "For context, this request came from a top enterprise account.", "For context, the bus left ten minutes early.", "context", "Briefings"],
  [53, "transparent", "transparan / terbuka", "trans-PAR-ent", "Stakeholders", "Let's stay transparent with the team about the budget shift.", "Let's stay transparent about why we're late.", "transparent", "Trust"],
  [54, "propose", "mengusulkan", "pro-POSE", "Stakeholders", "I propose we test Option A for two weeks and compare.", "I propose we try the new noodle shop.", "propose", "Options"],
  [55, "suggest", "menyarankan", "sug-GEST", "Stakeholders", "Would you suggest any changes to the onboarding flow?", "Would you suggest a good movie for tonight?", "suggest", "Ideas"],
  [56, "agree", "setuju", "a-GREE", "Stakeholders", "I agree that fixing the outage comes first.", "I agree that chocolate is delicious.", "agree", "Alignment"],
  [57, "push back", "menolak halus / memberi batasan", "push BACK", "Stakeholders", "Don't hesitate to push back if the timeline isn't realistic.", "Don't hesitate to push back bedtime by ten minutes.", "push back", "Negotiation"],
  [58, "negotiate", "menegosiasikan", "ne-GO-ti-ate", "Stakeholders", "We can negotiate a later delivery date if scope grows.", "We can negotiate who gets the window seat.", "negotiate", "Scope / Dates"],
  [59, "escalate", "mengeskalasi / meneruskan ke atasan", "ES-ca-late", "Stakeholders", "If this isn't unblocked by 2 PM, we should escalate it.", "If the leak gets worse, we'll escalate to maintenance.", "escalate", "Blockers"],
  [60, "inform", "menginformasikan / memberi tahu", "in-FORM", "Stakeholders", "Please inform account managers once the feature goes live.", "Please inform me when the laundry finishes.", "inform", "Updates"],

  [61, "issue", "masalah / kendala", "IS-sue", "Data & Quality", "We spotted a minor issue with mobile formatting.", "We spotted a small issue with a squeaky chair.", "issue", "Bugs"],
  [62, "blocker", "penghambat utama", "BLOCK-er", "Data & Quality", "Missing credentials are a blocker for the QA environment.", "A flat tire was a morning blocker.", "blocker", "Standup"],
  [63, "risk", "risiko", "risk", "Data & Quality", "Launching on Friday carries a higher weekend support risk.", "Forgetting sunscreen carries a sunburn risk.", "risk", "Release Risk"],
  [64, "mitigate", "memitigasi / mengurangi dampak", "MIT-i-gate", "Data & Quality", "Adding automated tests will help mitigate regression bugs.", "Wearing a helmet helps mitigate fall risk.", "mitigate", "Risk Control"],
  [65, "impact", "dampak / memengaruhi", "IM-pact", "Data & Quality", "How will this change impact existing integrations?", "How will heavy rain impact our garden picnic?", "impact", "Analysis"],
  [66, "root cause", "akar masalah", "ROOT cause", "Data & Quality", "We found the root cause of the timeout error.", "We found the root cause of the buzzing sound.", "root cause", "Debugging"],
  [67, "investigate", "menyelidiki / menelusuri", "in-VES-ti-gate", "Data & Quality", "I'm going to investigate why response times spiked.", "I'm going to investigate why the fridge beeped.", "investigate", "War Room"],
  [68, "diagnose", "mendiagnosis / mencari penyebab", "DI-ag-nose", "Data & Quality", "Logs should help us diagnose the failure quickly.", "A quick check helped diagnose the dead battery.", "diagnose", "Logs / Triage"],
  [69, "metric", "metrik / ukuran kinerja", "ME-tric", "Data & Quality", "Conversion rate is our primary metric for success.", "Sleep hours is one helpful health metric.", "metric", "Analytics"],
  [70, "data", "data", "DA-ta", "Data & Quality", "Let's check the data before making assumptions.", "Let's check the weather data before packing.", "data", "Evidence"],
  [71, "trend", "tren / kecenderungan", "trend", "Data & Quality", "We're seeing an upward trend in self-serve signups.", "We're seeing a sunny trend this week.", "trend", "Insights"],
  [72, "anomaly", "anomali / kejanggalan", "a-NOM-a-ly", "Data & Quality", "There's an anomaly in Tuesday's traffic numbers.", "Snow in July would be a big anomaly.", "anomaly", "Monitoring"],
  [73, "benchmark", "tolok ukur / standar pembanding", "BENCH-mark", "Data & Quality", "Our current speed is below the industry benchmark.", "Last year's time is our running benchmark.", "benchmark", "Performance"],
  [74, "validate", "memvalidasi / mengesahkan", "VAL-i-date", "Data & Quality", "We need to validate these numbers with finance.", "We need to validate the train timetable.", "validate", "Checks"],
  [75, "verify", "memverifikasi / mengecek ulang", "VER-i-fy", "Data & Quality", "Please verify that the new permissions work as expected.", "Please verify that the front door is locked.", "verify", "QA / Ops"],
  [76, "review", "meninjau / memeriksa", "re-VIEW", "Data & Quality", "Can you review the pull request when you have a moment?", "Can you review my shopping list quickly?", "review", "Code / Docs"],
  [77, "audit", "mengaudit / memeriksa menyeluruh", "AU-dit", "Data & Quality", "We're running a quick audit of old user permissions.", "We're running a quick audit of pantry spices.", "audit", "Compliance"],
  [78, "quality", "kualitas / mutu", "QUAL-i-ty", "Data & Quality", "We shouldn't cut corners on quality to hit the date.", "Good sleep improves morning quality.", "quality", "Standards"],
  [79, "reliable", "andal / dapat diandalkan", "re-LI-a-ble", "Data & Quality", "We need a more reliable way to sync inventory data.", "We need a reliable alarm clock for workdays.", "reliable", "Reliability"],
  [80, "workaround", "solusi sementara", "WORK-a-round", "Data & Quality", "There's a temporary workaround until the patch ships.", "Using a stool was a quick workaround.", "workaround", "Incidents"],

  [81, "essentially", "pada intinya / esensinya", "es-SEN-tial-ly", "Connectors", "Essentially, we're simplifying the form from six steps to three.", "Essentially, the recipe is just flour and eggs.", "essentially", "Summary"],
  [82, "basically", "pada dasarnya", "BA-si-cal-ly", "Connectors", "Basically, the old script was timing out on large files.", "Basically, we walked home through the park.", "basically", "Plain Speech"],
  [83, "roughly", "kurang lebih / kira-kira", "ROUGH-ly", "Connectors", "It will take roughly three hours to migrate the records.", "It will take roughly ten minutes to boil pasta.", "roughly", "Approximation"],
  [84, "approximately", "sekitar / kurang lebih (formal)", "ap-PROX-i-mate-ly", "Connectors", "The rollout will reach approximately 15,000 users today.", "The jar holds approximately fifty marbles.", "approximately", "Estimates"],
  [85, "however", "namun / akan tetapi", "how-EV-er", "Connectors", "The design looks great; however, load time needs work.", "It looks sunny outside; however, it is chilly.", "however", "Contrast"],
  [86, "therefore", "oleh karena itu", "THERE-fore", "Connectors", "The vendor delayed delivery; therefore, launch moves to Monday.", "It started pouring; therefore, we took the bus.", "therefore", "Cause-Effect"],
  [87, "consequently", "akibatnya / sebagai dampaknya", "CON-se-quent-ly", "Connectors", "Response times dropped and, consequently, tickets fell.", "He practiced daily and, consequently, improved fast.", "consequently", "Outcome"],
  [88, "meanwhile", "sementara itu", "MEAN-while", "Connectors", "I'll prep the deck; meanwhile, feel free to test the staging link.", "I'll chop onions; meanwhile, please set the table.", "meanwhile", "Parallel Action"],
  [89, "ensure", "memastikan", "en-SURE", "Connectors", "Double-check the settings to ensure data isn't overwritten.", "Check the stove to ensure the flame is off.", "ensure", "Safeguards"],
  [90, "enable", "memungkinkan", "en-A-ble", "Connectors", "This update will enable teams to export reports in CSV.", "Good shoes enable long walks comfortably.", "enable", "Capabilities"],
  [91, "prevent", "mencegah", "pre-VENT", "Connectors", "Rate limiting helps prevent abuse on the public endpoint.", "Closing the lid helps prevent spills.", "prevent", "Prevention"],
  [92, "avoid", "menghindari", "a-VOID", "Connectors", "Let's document this early to avoid duplicate work.", "Let's leave early to avoid traffic.", "avoid", "Risk Avoidance"],
  [93, "address", "menangani / membahas", "ad-DRESS", "Connectors", "We'll address performance issues in the next sprint.", "We'll address the noisy fan this afternoon.", "address", "Action"],
  [94, "highlight", "menyoroti / menekankan", "HIGH-light", "Connectors", "I want to highlight two risks in today's update.", "I want to highlight our favorite photo from the trip.", "highlight", "Readouts"],
  [95, "summarize", "merangkum", "SUM-ma-rize", "Connectors", "Let me summarize our next steps in three bullet points.", "Let me summarize the movie in two sentences.", "summarize", "Wrap-Up"],
  [96, "outline", "menguraikan garis besar", "OUT-line", "Connectors", "I've attached a brief outline of the proposed process.", "I've written a brief outline for the book club.", "outline", "Structure"],
  [97, "relevant", "relevan / berkaitan", "REL-e-vant", "Connectors", "Please share any relevant links in the thread.", "Please share any relevant notes from class.", "relevant", "Context"],
  [98, "critical", "krusial / sangat penting", "CRIT-i-cal", "Connectors", "This security fix is critical and shouldn't wait.", "Drinking water on a hot hike is critical.", "critical", "Urgency"],
  [99, "feasible", "layak / memungkinkan", "FEA-si-ble", "Connectors", "Is that target date feasible given current commitments?", "Is a quick coffee break feasible right now?", "feasible", "Planning"],
  [100, "transparently", "secara transparan / terbuka", "trans-PAR-ent-ly", "Connectors", "Let's communicate transparently about what changed and why.", "Let's talk transparently about our weekend plans.", "transparently", "Comms"]
];


/* =====================================================================
   2. Articulation Drills, Shadowing Scenarios (Sprint 1–3 & Sprint 4–5)
      & Rapid Connector-Swap Drills
   ===================================================================== */
const ARTICULATION_DRILLS = [
  {
    id: "art-1",
    word: "prioritize",
    stress: "pri-OR-i-tize",
    clusterNote: "Stress on 2nd syllable (-OR-); crisp /r/ and final /z/ sound.",
    slowLine: "pri-OR-i-tize... pri-OR-i-tize... pri-OR-i-tize.",
    naturalLine: "Today I'm prioritizing the checkout integration over lower-impact tweaks.",
    curveball: "PM asks: 'Can we squeeze three minor UI tweaks into today's release?'",
    rescueLine: "Let's prioritize the checkout fix first so we don't put Friday's milestone at risk."
  },
  {
    id: "art-2",
    word: "streamline",
    stress: "STREAM-line",
    clusterNote: "Three-consonant start /str-/ + long /ee/ vowel; don't drop the /s/ or /t/.",
    slowLine: "STREAM-line... STREAM-line... STREAM-line.",
    naturalLine: "We streamlined the six-step signup flow down to three clean steps.",
    curveball: "Lead asks: 'Why did we cut those extra form fields?'",
    rescueLine: "We streamlined the flow to prevent early drop-off while keeping required data intact."
  },
  {
    id: "art-3",
    word: "consequently",
    stress: "CON-se-quent-ly",
    clusterNote: "Stress on CON-; pronounce -quent- clearly before -ly (four syllables: CON-se-quent-ly).",
    slowLine: "CON-se-quent-ly... CON-se-quent-ly... CON-se-quent-ly.",
    naturalLine: "Latency spiked at noon; consequently, we rolled out a cache workaround.",
    curveball: "Stakeholder asks: 'What happened right after the database bottleneck?'",
    rescueLine: "We increased the cache timeout; consequently, checkout errors dropped right away."
  },
  {
    id: "art-4",
    word: "feasible",
    stress: "FEA-si-ble",
    clusterNote: "Stress on FEA-; soft /z/ sound in -si- and smooth -ble ending.",
    slowLine: "FEA-si-ble... FEA-si-ble... FEA-si-ble.",
    naturalLine: "Adding custom exports before Friday isn't feasible without hurting quality.",
    curveball: "Client asks: 'Can you deliver custom CSV reports by tomorrow morning?'",
    rescueLine: "To be transparent, tomorrow isn't feasible—I propose delivering a clean version next week."
  },
  {
    id: "art-5",
    word: "retrospective",
    stress: "re-tro-SPEC-tive",
    clusterNote: "Stress on SPEC-; watch the final -tive pronounced /tiv/, not /tyv/.",
    slowLine: "re-tro-SPEC-tive... re-tro-SPEC-tive... re-tro-SPEC-tive.",
    naturalLine: "In our retrospective, we flagged QA review delays and assigned a clear owner.",
    curveball: "Teammate asks: 'Where should we log the lessons from this sprint?'",
    rescueLine: "Let's capture that in our retrospective notes and turn it into an actionable next step."
  },
  {
    id: "art-6",
    word: "mitigate",
    stress: "MIT-i-gate",
    clusterNote: "Stress on MIT-; crisp /t/ and /g/ stops, avoid swallowing the middle vowel.",
    slowLine: "MIT-i-gate... MIT-i-gate... MIT-i-gate.",
    naturalLine: "We added a temporary workaround to mitigate user impact during investigation.",
    curveball: "Manager asks: 'How are we protecting users while debugging?'",
    rescueLine: "We're using a temporary workaround to mitigate impact until the root cause is resolved."
  }
];

const DEFAULT_SHADOW_SCENARIOS = [
  {
    id: "standup-sync",
    title: "1. Daily Standup & Scope Trade-Off Sync",
    context: "Aligning with Maya (PM) on a third-party dependency, blocker, and sprint scope.",
    turns: [
      {
        speaker: "Maya (PM)",
        role: "other",
        text: "Morning team. Let's kick off our quick sync. How are we tracking toward Friday's milestone?",
        stress: "MOR-ning team. Let's KICK OFF our quick SYNC. How are we TRACK-ing to-ward FRI-day's MILE-stone?",
        indo: "Pagi tim. Mari mulai sinkronisasi singkatnya. Bagaimana progres kita menuju tonggak pencapaian Jumat?",
        targets: ["kick off", "sync", "milestone"]
      },
      {
        speaker: "You",
        role: "user",
        text: "Morning! Yesterday I completed payment validation and moved it closer to shipping. Today I'm prioritizing checkout integration, however we hit a blocker on external sandbox credentials.",
        stress: "MOR-ning! YES-ter-day I com-PLETED pay-ment val-i-DA-tion and moved it CLO-ser to SHIP-ping. To-DAY I'm pri-OR-i-tiz-ing check-OUT in-te-GRA-tion, how-EV-er we hit a BLOCK-er on ex-TER-nal SAND-box cre-DEN-tials.",
        indo: "Pagi! Kemarin saya menuntaskan validasi pembayaran dan membawanya lebih dekat ke rilis. Hari ini saya memprioritaskan integrasi checkout, namun ada penghambat utama pada kredensial sandbox eksternal.",
        targets: ["completed", "shipping", "prioritizing", "however", "blocker"]
      },
      {
        speaker: "Maya (PM)",
        role: "other",
        text: "Got it. Do you have bandwidth for the new promo edge case, or is that a risk to our deadline?",
        stress: "Got it. Do you have BAND-width for the NEW pro-MO edge CASE, or is that a RISK to our DEAD-line?",
        indo: "Sip. Apakah kamu punya ketersediaan waktu/tenaga untuk kasus ekstrem promo baru, atau itu risiko bagi tenggat waktu?",
        targets: ["bandwidth", "risk", "deadline"]
      },
      {
        speaker: "You",
        role: "user",
        text: "To be transparent, adding that now isn't feasible without hurting quality. I propose we keep it out of scope for this sprint, finalize the core release Friday, and iterate next week.",
        stress: "To be trans-PAR-ent, AD-ding that NOW ISN'T fe-a-si-BIL-i-ty-wise with-OUT hurt-ing QUAL-i-ty. I pro-POSE we KEEP it OUT of SCOPE for this SPRINT, fi-NAL-ize the CORE re-LEASE FRI-day, and IT-er-ate NEXT week.",
        indo: "Secara transparan, menambah itu sekarang kurang layak tanpa mengorbankan kualitas. Saya usulkan kita keluarkan dari ruang lingkup sprint ini, finalisasi rilis inti Jumat, dan iterasi minggu depan.",
        targets: ["transparent", "feasible", "quality", "propose", "scope", "finalize", "iterate"]
      },
      {
        speaker: "Maya (PM)",
        role: "other",
        text: "Makes sense—that's a smart trade-off. Let's align on that and update the roadmap ticket.",
        stress: "Makes SENSE—that's a SMART TRADE-off. Let's a-LIGN on that and up-DATE the ROAD-map TICK-et.",
        indo: "Masuk akal—itu kompromi yang cerdas. Mari selaraskan soal itu dan perbarui tiket peta jalan.",
        targets: ["trade-off", "align", "update", "roadmap"]
      }
    ]
  },
  {
    id: "war-room",
    title: "2. Incident War Room & Live Troubleshooting",
    context: "Coordinating root-cause diagnosis, temporary mitigation, and status updates under pressure.",
    turns: [
      {
        speaker: "You",
        role: "user",
        text: "Thanks everyone for jumping in. Let me outline where we stand: we spotted an anomaly in API latency fifteen minutes ago, impacting roughly twenty percent of checkout requests.",
        stress: "THANKS ev-ery-one for JUMP-ing in. Let me OUT-line where we STAND: we SPOT-ted an a-NOM-a-ly in A-P-I la-TEN-cy fif-TEEN min-utes a-GO, im-PAC-ting ROUGH-ly twen-TY per-CENT of check-OUT re-QUESTS.",
        indo: "Terima kasih sudah langsung masuk. Izinkan saya menguraikan posisi kita: ada anomali latensi API 15 menit lalu, memengaruhi kurang lebih 20% permintaan checkout.",
        targets: ["outline", "anomaly", "impacting", "roughly"]
      },
      {
        speaker: "DevOps Lead",
        role: "other",
        text: "Are we still investigating the root cause?",
        stress: "Are we STILL in-VES-ti-ga-ting the ROOT CAUSE?",
        indo: "Apakah kita masih menyelidiki akar masalahnya?",
        targets: ["investigating", "root cause"]
      },
      {
        speaker: "You",
        role: "user",
        text: "Yes, logs point to a database connection bottleneck, and Tariq is diagnosing the exact query. Meanwhile, to mitigate user impact, we rolled out a temporary workaround.",
        stress: "YES, logs POINT to a da-ta-BASE con-NEC-tion BOT-tle-neck, and Ta-RIQ is di-AG-no-sing the ex-ACT que-RY. MEANT-while, to MIT-i-gate U-ser IM-pact, we rolled OUT a tem-PO-rar-y WORK-a-round.",
        indo: "Ya, log mengarah ke hambatan koneksi basis data, dan Tariq sedang mendiagnosis kueri pastinya. Sementara itu, untuk memitigasi dampak pengguna, kami menggulirkan solusi sementara.",
        targets: ["bottleneck", "diagnosing", "meanwhile", "mitigate", "workaround"]
      },
      {
        speaker: "You",
        role: "user",
        text: "Let's inform support right away so they have context, and I'll verify whether the vendor is involved before we escalate. I'm taking ownership of the status thread and will update in fifteen minutes.",
        stress: "Let's in-FORM sup-PORT right a-WAY so they HAVE CON-text, and I'll VER-i-fy if the VEN-dor is in-VOLVED be-FORE we es-CA-late. I'm TA-king OW-ner-ship of the sta-TUS thread and will up-DATE in FIF-teen min-utes.",
        indo: "Mari informasikan dukungan pelanggan segera agar mereka punya konteks, dan saya verifikasi vendor sebelum eskalasi. Saya ambil tanggung jawab utas status dan beri pembaruan 15 menit lagi.",
        targets: ["inform", "context", "verify", "escalate", "ownership", "update"]
      }
    ]
  },
  {
    id: "stakeholder-pushback",
    title: "3. Stakeholder Negotiation & Constructive Pushback",
    context: "Handling an urgent custom CSV export request mid-timeline with clear boundaries.",
    turns: [
      {
        speaker: "Stakeholder",
        role: "other",
        text: "We'd really like to implement custom CSV exports before next month's launch. Can your team handle that?",
        stress: "We'd RE-al-ly LIKE to im-PLE-ment cus-TOM C-S-V ex-PORTS be-FORE next MONTH'S launch. Can your TEAM HAN-dle that?",
        indo: "Kami ingin menerapkan ekspor CSV kustom sebelum peluncuran bulan depan. Apakah tim Anda bisa menanganinya?",
        targets: ["implement", "handle"]
      },
      {
        speaker: "You",
        role: "user",
        text: "I completely understand why that's relevant for your reporting workflow. For context, our engineering capacity is locked on security audits and performance benchmarks.",
        stress: "I com-PLETE-ly un-DER-stand why that's REL-e-vant for your re-POR-ting WORK-flow. For CON-text, our en-gi-NEER-ing ca-PAC-i-ty is LOCKED on se-CU-ri-ty AU-dits and per-FOR-mance BENCH-marks.",
        indo: "Saya paham mengapa itu relevan untuk alur pelaporan Anda. Sebagai konteks, kapasitas engineering terkunci pada audit keamanan dan tolok ukur performa.",
        targets: ["relevant", "context", "capacity", "audits", "benchmarks"]
      },
      {
        speaker: "You",
        role: "user",
        text: "We have to push back on adding it to Phase 1 to protect our baseline reliability. However, we can negotiate Phase 2—I suggest we draft a lightweight outline this week and get your feedback.",
        stress: "We HAVE to PUSH BACK on PHA-se ONE to pro-TECT our BASE-line re-li-a-BIL-i-ty. how-EV-er, we CAN ne-GO-ti-ate PHA-se TWO—I sug-GEST we DRAFT a light-WEIGHT OUT-line this WEEK and GET your FEED-back.",
        indo: "Kami harus memberi batasan pada Fase 1 demi menjaga keandalan dasar. Namun, kita bisa menegosiasikan Fase 2—saya sarankan menyusun draf garis besar minggu ini dan meminta masukan Anda.",
        targets: ["push back", "baseline", "however", "negotiate", "suggest", "draft", "outline", "feedback"]
      },
      {
        speaker: "You",
        role: "user",
        text: "Great—let me summarize what we agreed on, and please confirm via email so we keep everyone accountable.",
        stress: "GREAT—let me sum-MA-rize what we a-GREED on, and PLEASE con-FIRM via E-mail so we KEEP ev-ery-one ac-COUNT-a-ble.",
        indo: "Bagus—izinkan saya merangkum yang kita sepakati, dan mohon konfirmasinya lewat email agar semua pihak bertanggung jawab penuh.",
        targets: ["summarize", "confirm", "accountable"]
      }
    ]
  },
  {
    id: "progress-readout",
    title: "4. 2-Minute Progress Readout / Public Speaking",
    context: "Presenting quarterly/sprint results, metrics, a bottleneck fix, and next steps.",
    turns: [
      {
        speaker: "You",
        role: "user",
        text: "Good morning, everyone. Today I want to highlight our progress on the onboarding revamp and outline our next steps.",
        stress: "GOOD MORN-ing, ev-ery-one. To-DAY I want to HIGH-light our PROG-ress on the on-BOAR-ding re-VAMP and OUT-line our NEXT steps.",
        indo: "Selamat pagi semuanya. Hari ini saya ingin menyoroti progres perombakan onboarding dan menguraikan langkah berikutnya.",
        targets: ["highlight", "outline"]
      },
      {
        speaker: "You",
        role: "user",
        text: "Essentially, our main objective was to streamline the signup flow and prevent early drop-off. We executed the rollout on schedule for approximately fifty thousand users with zero critical issues.",
        stress: "es-SEN-tial-ly, our MAIN ob-JEC-tive was to STREAM-line the SIGN-up FLOW and pre-VENT ear-LY drop-OFF. We ex-E-cu-ted the ROLL-out on SCHED-ule for ap-PROX-i-mate-ly FIF-ty THOU-sand U-sers with ZE-ro CRIT-i-cal IS-sues.",
        indo: "Pada intinya, sasaran utama kami menyederhanakan alur pendaftaran dan mencegah drop-off awal. Kami mengeksekusi peluncuran sesuai jadwal untuk sekitar 50.000 pengguna tanpa kendala krusial.",
        targets: ["essentially", "objective", "streamline", "prevent", "executed", "approximately", "critical", "issues"]
      },
      {
        speaker: "You",
        role: "user",
        text: "Looking at the data, completion rate is up eighteen percent above our estimate, showing a clear trend. We hit a bottleneck in reviews; consequently, we delegated extra resources to avoid delays.",
        stress: "LOOK-ing at the DA-ta, com-PLE-tion RATE is UP eigh-TEEN per-CENT a-BOVE our ES-ti-mate, show-ING a CLEAR TREND. We HIT a BOT-tle-neck in re-VIEWS; con-se-QUENT-ly, we DEL-e-ga-ted EX-tra re-SOURCES to a-VOID de-LAYS.",
        indo: "Melihat datanya, tingkat penyelesaian naik 18% di atas estimasi, menunjukkan tren yang jelas. Ada hambatan alur di peninjauan; akibatnya, kami mendelegasikan sumber daya tambahan untuk menghindari penundaan.",
        targets: ["data", "estimate", "trend", "bottleneck", "consequently", "delegated", "avoid"]
      },
      {
        speaker: "You",
        role: "user",
        text: "In the next phase, we'll track retention, validate user input, and share updates transparently. Happy to clarify any part of this report.",
        stress: "IN the NEXT phase, we'll TRACK re-TEN-tion, val-I-date U-ser IN-put, and SHARE up-DATES trans-PAR-ent-ly. HAP-py to clar-I-fy AN-y part of this re-PORT.",
        indo: "Di fase berikutnya, kami akan melacak retensi, memvalidasi masukan pengguna, dan berbagi pembaruan secara transparan. Silakan jika ada yang perlu diklarifikasi.",
        targets: ["track", "validate", "input", "transparently", "clarify"]
      }
    ]
  },
  {
    id: "s4-feature-freeze-tradeoff",
    title: "5. [Sprint 4] Feature Freeze & Scope Creep Trade-Off",
    context: "Handling a last-minute request right before feature freeze while protecting critical path and sign-off.",
    turns: [
      {
        speaker: "Maya (PM)",
        role: "other",
        text: "Morning! Before feature freeze kicks in tomorrow, sales asked if we can add custom export filters to this sprint. What's your read on scope creep and critical path risk?",
        stress: "MORN-ing! Be-FORE FEE-cher FREEZ kicks IN to-MOR-row, SALES asked IF we CAN add cus-TOM ex-PORT FIL-ters to this SPRINT. What's your READ on SKOHP kreep and KRIT-uh-kuhl path RISK?",
        indo: "Pagi! Sebelum pembekuan fitur dimulai besok, tim sales bertanya apakah kita bisa menambah filter ekspor kustom di sprint ini. Bagaimana bacaanmu soal scope creep dan risiko jalur kritis?",
        targets: ["feature freeze", "scope creep", "critical path"]
      },
      {
        speaker: "You",
        role: "user",
        text: "To be clear, pulling custom filters in now would create scope creep and put our critical path at risk. On the flip side, we can keep the core release on track and schedule the filters right after feature freeze.",
        stress: "To be KLEER, PUL-ling cus-TOM FIL-ters in NOW would cre-AYT SKOHP kreep and PUT our KRIT-uh-kuhl path at RISK. Ahn thuh FLIP syd, we CAN keep thuh KAWR re-LEES ahn TRAK and SKED-yool thuh FIL-ters ryt AF-ter FEE-cher FREEZ.",
        indo: "Agar jelas, menarik filter kustom sekarang akan memicu scope creep dan membahayakan jalur kritis. Di sisi lain, kita bisa menjaga rilis inti tetap sesuai jadwal dan menjadwalkan filter tepat setelah feature freeze.",
        targets: ["to be clear", "scope creep", "critical path", "on the flip side", "feature freeze"]
      },
      {
        speaker: "Maya (PM)",
        role: "other",
        text: "Let's cap work in progress, cut context switching, and put custom filters into next week's grooming with a contingency buffer.",
        stress: "Let's KAP WERK in PRAH-gres, KUT KAHN-tekst SWICH-ing, and PUT cus-TOM FIL-ters IN-too nekst WEEKS GROO-ming with uh kuhn-TIN-juhn-see BUH-fer.",
        indo: "Mari batasi work in progress, kurangi context switching, dan masukkan filter kustom ke grooming minggu depan dengan contingency buffer.",
        targets: ["work in progress", "context switching", "grooming", "contingency buffer"]
      },
      {
        speaker: "You",
        role: "user",
        text: "Agreed. That helps de-risk our handoff and keeps QA sign-off clean before code freeze. I'll send a written follow-up and close the loop in the channel.",
        stress: "uh-GREED. That HELPS dee-RISK owr HAND-awf and KEEPS K-A SYN-awf KLEEN be-FAWR KOHD freez. Il SEND uh RIT-uhn FAH-loh-uhp and KLOHZ thuh loop in thuh CHAN-uhl.",
        indo: "Setuju. Itu membantu mengurangi risiko handoff dan menjaga sign-off QA tetap bersih sebelum code freeze. Saya akan kirim follow-up tertulis dan menutup alurnya di channel.",
        targets: ["de-risk", "handoff", "sign-off", "code freeze", "follow-up", "close the loop"]
      }
    ]
  },
  {
    id: "s4-root-cause-resilience",
    title: "6. [Sprint 4] Root-Cause & Incident Resilience Sync",
    context: "Walking through telemetry data, observability, bottleneck analysis, and smoke/regression testing.",
    turns: [
      {
        speaker: "You",
        role: "user",
        text: "Broadly speaking, our root-cause analysis showed that high queue latency was a symptom, not the core cause. To be precise, telemetry data caught a sharp spike right after a brief dip.",
        stress: "BRAWD-lee SPEE-king, owr ROOT-kawz uh-NAL-uh-sis SHOHD that HY kyoo lay-TEN-see wuhz uh SIMP-tuhm, naht thuh KAWR kawz. Too bee prih-SYS, tuh-LEM-uh-tree DAY-tuh KAWT uh SHAHRP spyk ryt AF-ter uh BREEF dip.",
        indo: "Secara umum, root-cause analysis menunjukkan latensi antrean yang tinggi adalah gejala, bukan penyebab utama. Lebih tepatnya, telemetry data menangkap lonjakan tajam tepat setelah penurunan singkat.",
        targets: ["broadly speaking", "root-cause analysis", "symptom", "to be precise", "telemetry data", "spike", "dip"]
      },
      {
        speaker: "Tariq (Staff Engineer)",
        role: "other",
        text: "Our bottleneck analysis and observability confirmed the worker pool hit a plateau under load. Rate limiting is our immediate mitigation while we finalize the remediation plan.",
        stress: "Owr BAHT-uhl-nek uh-NAL-uh-sis and uhb-zer-vuh-BIL-uh-tee kuhn-FERMD thuh WER-ker pool HIT uh pla-TOH UHN-der lohd. Rayt LIM-uh-ting iz owr ih-MEE-dee-uht mit-uh-GAY-shuhn hyl wee FY-nuh-lyz thuh rih-mee-dee-AY-shuhn plan.",
        indo: "Bottleneck analysis dan observability mengonfirmasi worker pool mencapai plateau saat beban naik. Rate limiting adalah mitigasi langsung sambil kami memfinalisasi remediation plan.",
        targets: ["bottleneck analysis", "observability", "plateau", "rate limiting", "mitigation", "remediation plan"]
      },
      {
        speaker: "You",
        role: "user",
        text: "In light of the updated forecast, we're adding a fail-safe and running smoke test, regression test, and edge-case testing to protect data integrity and our service-level target.",
        stress: "In lyt uhv thuh uhp-DAY-ted FAWR-kast, weer AD-ing uh FAYL-sayf and RUH-ning SMOHK test, rih-GREH-shuhn test, and EJ-kays TES-ting too pruh-TEKT DAY-tuh in-TEG-ruh-tee and owr SER-vis LEV-uhl TAR-get.",
        indo: "Mengingat forecast terbaru, kami menambah fail-safe dan menjalankan smoke test, regression test, serta edge-case testing untuk menjaga data integrity dan target service-level.",
        targets: ["in light of", "forecast", "fail-safe", "smoke test", "regression test", "edge-case testing", "data integrity", "service-level"]
      }
    ]
  },
  {
    id: "s5-exec-operating-kpi",
    title: "7. [Sprint 5] Executive Operating Model & KPI Alignment",
    context: "Aligning on strategic intent, operating model, capital efficiency, leading vs. lagging indicators, and next steps.",
    turns: [
      {
        speaker: "Rina (Product Lead)",
        role: "other",
        text: "Let's timebox this review to twenty minutes. Our overarching strategic intent is strengthening our market positioning and competitive moat while keeping strong capital efficiency and unit economics.",
        stress: "Let's TYM-bahks this rih-VYOO too TWEN-tee MIN-uhts. Owr oh-ver-AHR-king struh-TEE-jik in-TENT iz STRENG-thuh-ning owr MAHR-kit puh-ZISH-uh-ning and kuhm-PET-uh-tiv moht hyl KEE-ping STRAHNG KAP-uh-tuhl ih-FISH-uhn-see and YOO-nit ek-uh-NAHM-iks.",
        indo: "Mari batasi ulasan ini 20 menit. Strategic intent utama kita memperkuat market positioning dan competitive moat sambil menjaga capital efficiency serta unit economics yang sehat.",
        targets: ["timebox", "overarching", "strategic intent", "market positioning", "competitive moat", "capital efficiency", "unit economics"]
      },
      {
        speaker: "You",
        role: "user",
        text: "Put another way, we need cross-functional alignment and single-threaded ownership rather than siloed updates. Looking at metrics, activation is a leading indicator, while retention is a lagging key performance indicator.",
        stress: "Poot uh-NUH-ther way, wee NEED kraws-FUHNK-shuhn-uhl uh-LY-muhnt and SING-guhl THRED-ed OH-ner-ship RATH-er than SY-lohd uhp-DAYTS. LOOK-ing at MEE-triks, ak-tuh-VAY-shuhn iz uh LEE-ding in-duh-KAY-ter, hyl rih-TEN-shuhn iz uh LAG-ing kee per-FAWR-muhns in-duh-KAY-ter.",
        indo: "Dengan kata lain, kita butuh penyelarasan lintas fungsi dan kepemilikan single-threaded ketimbang pembaruan yang terkotak. Dari sisi metrik, aktivasi adalah leading indicator, sedangkan retensi adalah lagging key performance indicator.",
        targets: ["put another way", "cross-functional", "single-threaded", "siloed", "leading indicator", "lagging indicator", "key performance indicator"]
      },
      {
        speaker: "Rina (Product Lead)",
        role: "other",
        text: "Let's record the rationale in our decision log and verify whether the lift is statistically significant within a tight confidence interval.",
        stress: "Let's rih-KAWRD thuh rash-uh-NAL in owr dih-SIZH-uhn lawg and VER-uh-fy HETH-er thuh lift iz stuh-TIS-tik-lee sig-NIF-uh-kuhnt with-IN uh tyt KAHN-fuh-duhns IN-ter-vuhl.",
        indo: "Mari catat alasannya di decision log dan pastikan peningkatannya statistically significant dalam confidence interval yang jelas.",
        targets: ["rationale", "decision log", "statistically significant", "confidence interval"]
      },
      {
        speaker: "You",
        role: "user",
        text: "Going forward, let's keep updates concise and candid, align expectations upfront, and reach consensus on resource allocation before our go-to-market push.",
        stress: "GOH-ing FOHR-werd, let's KEEP uhp-DAYTS kuhn-SYS and KAN-did, uh-LYN ek-spek-TAY-shuhnz UHP-ruhnt, and REECH kuhn-SEN-suhs ahn ree-SAWRZ al-uh-KAY-shuhn bih-FAWR owr goh-too-MAHR-kit push.",
        indo: "Ke depannya, mari jaga pembaruan tetap ringkas dan jujur, menyamakan ekspektasi sejak awal, dan mencapai kesepakatan soal alokasi sumber daya sebelum dorongan go-to-market.",
        targets: ["going forward", "concise", "candid", "align expectations", "reach consensus", "resource allocation", "go-to-market"]
      }
    ]
  },
  {
    id: "s5-stakeholder-counterproposal",
    title: "8. [Sprint 5] Stakeholder Counterproposal & Expectation Setting",
    context: "Responding diplomatically to an urgent request with a counterproposal, trade-off framing, and clear boundaries.",
    turns: [
      {
        speaker: "Stakeholder",
        role: "other",
        text: "Given that our partner launch is next month, can we turn on custom rules for everyone right away?",
        stress: "GIV-uhn that owr PAHRT-ner LAWNCH iz nekst muhnth, kan wee TERN ahn kuhs-TUHM ROOLZ fawr EV-ree-wuhn ryt uh-WAY?",
        indo: "Mengingat peluncuran partner bulan depan, apakah aturan kustom bisa langsung diaktifkan untuk semua orang sekarang?",
        targets: ["given that"]
      },
      {
        speaker: "You",
        role: "user",
        text: "To be fair, I understand the urgency. However, to be precise, turning it on globally today isn't safe without a canary release and feature flag guardrails.",
        stress: "Too bee fair, I uhn-der-STAND thuh ER-juhn-see. how-EV-er, too bee prih-SYS, TER-ning it ahn GLO-buh-lee too-DAY IZ-uhnt sayf with-OUT uh KAY-nair-ee rih-LEES and FEE-cher flag GAWRD-raylz.",
        indo: "Adilnya, saya paham urgensinya. Namun, agar tepat, mengaktifkannya secara global hari ini belum aman tanpa canary release dan feature flag.",
        targets: ["to be fair", "to be precise", "canary release", "feature flag"]
      },
      {
        speaker: "You",
        role: "user",
        text: "In other words, let's use a diplomatic counterproposal: enable it behind a feature flag for pilot teams first, then expand once load testing and quality gate checks pass.",
        stress: "In UH-ther WERD-z, let's YOOZ uh dip-luh-MAT-ik KOWN-ter-pruh-poh-zuhl: ih-NAY-buhl it bih-HYND uh FEE-cher flag fawr PY-luht teemz ferst, then ik-SPAND wuhns lohd TES-ting and KWAhl-uh-tee gayt cheks pas.",
        indo: "Dengan kata lain, mari pakai counterproposal yang diplomatis: aktifkan di balik feature flag untuk tim pilot dulu, lalu perluas setelah load testing dan quality gate lolos.",
        targets: ["in other words", "diplomatic", "counterproposal", "feature flag", "load testing", "quality gate"]
      },
      {
        speaker: "You",
        role: "user",
        text: "As things stand, pilot access can start Thursday. At the end of the day, moving forward step by step keeps reliability high for everyone.",
        stress: "Az thingz stand, PY-luht AK-ses kan stahrt THERS-day. At thuh end uhv thuh day, MOO-ving FOHR-werd step by step KEEPS rih-ly-uh-BIL-uh-tee hy fawr EV-ree-wuhn.",
        indo: "Berdasarkan kondisi terkini, akses pilot bisa mulai Kamis. Pada akhirnya, melangkah ke depan secara bertahap menjaga keandalan tetap tinggi untuk semua.",
        targets: ["as things stand", "at the end of the day", "moving forward"]
      }
    ]
  },
  {
    id: "s5-postmortem-continuous-improvement",
    title: "9. [Sprint 5] Postmortem & Blameless Continuous Improvement",
    context: "Reviewing alert fatigue, false positives, data hygiene, schema validation, and blameless learning.",
    turns: [
      {
        speaker: "You",
        role: "user",
        text: "Let's keep this blameless review focused on systems and habits. Generally speaking, alert fatigue and false positives spiked when thresholds were too tight.",
        stress: "Let's KEEP this BLAYM-luhs rih-VYOO FOH-kuhst ahn SIS-tuhmz and HAB-its. JEN-er-uh-lee SPEE-king, uh-LERT fuh-TEEG and fawls PAHZ-uh-tivz spykd hwen THRESH-ohldz wer too tyt.",
        indo: "Mari jaga blameless review ini tetap fokus pada sistem dan kebiasaan. Pada umumnya, alert fatigue dan false positive melonjak saat ambang batas terlalu ketat.",
        targets: ["blameless review", "generally speaking", "alert fatigue", "false positive"]
      },
      {
        speaker: "Tariq (Staff Engineer)",
        role: "other",
        text: "In retrospect, tightening the schema and validation rule earlier would have protected data hygiene and prevented false negative gaps.",
        stress: "In REH-truh-spekt, TY-tuh-ning thuh SKEE-muh and val-uh-DAY-shuhn rool ER-lee-er wood huv pruh-TEK-ted DAY-tuh HY-jeen and prih-VEN-ted fawls NEG-uh-tiv gaps.",
        indo: "Jika dilihat kembali, memperketat schema dan validation rule lebih awal akan melindungi data hygiene serta mencegah celah false negative.",
        targets: ["in retrospect", "schema", "validation rule", "data hygiene", "false negative"]
      },
      {
        speaker: "You",
        role: "user",
        text: "By the same token, we're pairing access control, audit trail logging, and data privacy checks with a root-cause fix and test coverage expansion.",
        stress: "By thuh saym TOH-kuhn, weer PAIR-ing AK-ses kuhn-TROHL, AW-dit trayl LAH-ging, and DAY-tuh PRY-vuh-see cheks with uh ROOT-kawz fiks and test KUHV-er-ij ik-SPAN-shuhn.",
        indo: "Dengan logika yang sama, kami memadukan access control, log audit trail, dan pemeriksaan data privacy dengan root-cause fix serta perluasan test coverage.",
        targets: ["by the same token", "access control", "audit trail", "data privacy", "root-cause fix", "test coverage"]
      },
      {
        speaker: "You",
        role: "user",
        text: "For the time being, we'll run a quick bug bash and refactor the parser. All things considered, continuous improvement comes from small, steady fixes.",
        stress: "Fawr thuh tym BEE-ing, weel RUHN uh kwik buhg bash and ree-FAK-ter thuh PAHR-ser. Awl thingz kuhn-SIH-derd, kuhn-TIN-yoo-uhs im-PROOV-muhnt kuhmz fruhm smawl, STEH-dee FIK-siz.",
        indo: "Untuk sementara waktu, kita akan menggelar bug bash singkat dan me-refactor parser-nya. Mempertimbangkan semuanya, continuous improvement lahir dari perbaikan kecil yang konsisten.",
        targets: ["for the time being", "bug bash", "refactor", "all things considered", "continuous improvement"]
      }
    ]
  }
];

const CONNECTOR_SWAP_DRILLS = [
  {
    label: "Cause & Consequence",
    original: "Cleaner inputs cut errors, which in turn speeds up reporting.",
    swapped: "Cleaner inputs cut errors, and by extension reporting speeds up faster.",
    note: "Swap 'in turn' ↔ 'by extension'"
  },
  {
    label: "Precision & Clarification",
    original: "We're pausing the extra field; to be clear, the core launch is still on.",
    swapped: "We're pausing the extra field; in other words, the core launch stays on schedule.",
    note: "Swap 'to be clear' ↔ 'in other words'"
  },
  {
    label: "Balanced Trade-Off",
    original: "Shipping fast gets early feedback; on the flip side, polish waits for v2.",
    swapped: "Shipping fast gets early feedback; at the same time, polish waits for v2.",
    note: "Swap 'on the flip side' ↔ 'at the same time'"
  },
  {
    label: "Status & Next Phase",
    original: "As things stand, staging looks green; going forward, we'll run a canary first.",
    swapped: "As things stand, staging looks green; moving forward, we'll run a canary first.",
    note: "Swap 'going forward' ↔ 'moving forward'"
  },
  {
    label: "Reflective Wrap-Up",
    original: "When all is said and done, continuous improvement comes from fixing root causes.",
    swapped: "All things considered, continuous improvement comes from fixing root causes.",
    note: "Swap 'when all is said and done' ↔ 'all things considered'"
  },
  {
    label: "Condition & Framing",
    original: "Given that traffic doubles on Fridays, let's deploy earlier in the week.",
    swapped: "In light of Friday traffic doubling, let's deploy earlier in the week.",
    note: "Swap 'given that' ↔ 'in light of'"
  }
];
