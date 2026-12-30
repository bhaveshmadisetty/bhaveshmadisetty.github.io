// All copy for the site. Sources: Bhavesh's LinkedIn profile export (Profile.pdf), his public
// LinkedIn posts (see linkedin-posts.md) and his public GitHub READMEs. Nothing here is invented.
// Positioning: creative developer — an engineer who came up through video & storytelling.

export const PENDING = false;

export const PROFILE = {
  name: 'Bhavesh Madisetty',
  first: 'Bhavesh',
  role: 'creative developer',
  tagline: 'I build AI agents', // the hero line in normal (RAW) mode; Final Cut answers with '— who still edits video'
  headline: 'Creative developer.',
  headlineEm: 'Code with an editor’s eye.',
  about:
    'I spent years in creative video production — 15+ clients, turning ideas into stories and visuals people actually connect with. ' +
    'Now I build AI products the same way: complex systems that feel simple, intuitive and human.\n\n' +
    'CSE (AI/ML) at Rathinam. Forward-deployed engineer at SkySync, building its voice AI agent. ' +
    'Google Student Ambassador, and founder of Rathinam’s first AWS Student Builder Group. I respond fast. I ship faster.',
  location: 'Greater Chennai Area, India',
  linkedin: 'https://www.linkedin.com/in/bhaveshmadisetty/',
  github: 'https://github.com/bhaveshmadisetty',
  email: 'bhaveshleader@gmail.com',
  resume: '/Bhavesh_Madisetty_Resume.pdf' // built from resume/data.mjs
};

// { role, org, period, blurb }
export const EXPERIENCE = [
  {
    org: 'AWS Student Builder Group',
    role: 'Founder & Group Leader · Rathinam',
    period: 'Nov 2026 — now',
    blurb: 'Founded and lead the first AWS Student Builder Group on campus: hands-on AWS workshops from cloud basics to real deployments, build sessions and hackathons.'
  },
  {
    org: 'SkySync',
    role: 'Forward-Deployed Engineer',
    period: 'Nov 2026 — now',
    blurb: 'Part of the FDE Network of Claude Certified Architects — building SkySync’s own voice AI agent.'
  },
  {
    org: 'Google Student Ambassador',
    role: 'Google Gemini · India',
    period: 'Jul 2026 — now',
    blurb: 'Brought around 120 students into Google Meet sessions and hands-on build nights with Gemini and Nano Banana. I spread the word about new AI tools on campus and online, where one Gemini-made reel passed 1,000 views. Recognised with the Semester 1 achievement award.'
  },
  {
    org: 'Kestra',
    role: 'Open Source Contributor',
    period: 'Oct 2026 — now',
    blurb: 'Seven pull requests merged into seven Kestra plugins, five of them during Hacktoberfest 2026. The first added file sending to Telegram and closed an issue open since 2024. Next came Confluence, Power BI, Sentry and Grok fixes, then Defender XDR tasks for Microsoft 365, and Bedrock and watsonx calls that now stop on time.'
  },
  {
    org: 'SafeStorage',
    role: 'Data Analyst Intern',
    period: 'Jul — Sep 2026',
    blurb: 'Mapped digital visibility with SEMrush, Ahrefs and SimilarWeb, then prototyped an AI voice agent (speech → language model → voice) and compared voice-agent stacks on latency, reliability and cost per minute.'
  },
  {
    org: 'Padhle Akshay',
    role: 'Video Editor',
    period: '2022 — 2025',
    blurb: 'Worked closely with Akshay on the growth of his channel. I created and edited strategy videos for students, from full-length lessons to Shorts, with one aim: make study advice clear and easy to follow.'
  },
  { org: 'Freelance', role: 'Video Editor', period: '2022 — 2026', blurb: '15+ clients over 2+ years — making other people’s brands look good.' },
  { org: 'YouTube', role: 'Content Creator', period: '2022 — 2023', blurb: '' },
  {
    org: 'SEC Tech Creation',
    role: 'Technical Content Writer · Intern',
    period: '2022 — 2023',
    blurb: 'Responsible for the content across the company’s website. As its technical content writer, my job was to put technical topics into plain, readable language.'
  }
];

export const EDUCATION = [
  { org: 'Rathinam Technical Campus', role: 'B.E. Computer Science (AI & ML)', period: '2025 — 2029', blurb: 'CGPA 8.46 / 10 · Coimbatore, India.' }
];

// Projects as storyboards: each one is a scene of hand-drawn shots.
// Every caption comes from Profile.pdf, his LinkedIn posts or the project's own public README.
// icon = a pencil pictogram key from ui.js (P).
export const PROJECTS = [
  {
    title: 'Arbiter',
    note: 'Best Use of Gemma 4 · team of 4, I orchestrated the build',
    links: [{ label: 'Code', href: 'https://github.com/bhaveshmadisetty/hacktoberfest-hack-day-coimbatore-x-init-club-and-idea-club-team-lastofus' }],
    shots: [
      { icon: 'radar', head: 'The brief', text: 'Drift monitors raise alarms. Arbiter explains why the drift happened and whether it matters.' },
      { icon: 'gem', head: 'Gemma 4, four roles', text: 'Reasoner, Evaluator, Operator, Narrator — retrain, roll back, investigate, or do nothing.' },
      { icon: 'users', head: 'Human in the loop', text: 'Low confidence goes to a person, with a plain-English reason.' },
      { icon: 'check', head: 'The replay', text: '20-event replay: 20/20 root causes right, 60% fewer alerts, 96 tests passing.' }
    ]
  },
  {
    title: 'ClauseForge',
    note: 'Coding tasks for AI agents · team Last of Us, Top 15 at the InnoData AI Hackathon',
    links: [
      { label: 'Code', href: 'https://github.com/bhaveshmadisetty/ClauseForge' },
      { label: 'Write-up', href: 'https://builder.aws.com/content/3O8reaAuNsFivbVs6jZbsR2gmSA' }
    ],
    shots: [
      { icon: 'editor', head: 'The brief', text: 'A factory that builds real coding challenges for AI agents, checked for fairness and solvability.' },
      { icon: 'check', head: 'Validated', text: '9 of 9 generated tasks accepted — 210 fail-to-pass tests, 62/62 near-miss mutants caught.' },
      { icon: 'shield', head: 'No regressions', text: '1,436 regression tests protect every task, all set in the pallets/click codebase.' },
      { icon: 'bulb', head: 'Blind solve', text: 'Opus solved 9/9, Haiku 7/9.' },
      { icon: 'radar', head: 'Bugs in the benchmark', text: 'Along the way I found and reported 3 faulty reference answers in MBPP+.', href: 'https://github.com/evalplus/evalplus/issues/361' },
      { icon: 'coin', head: 'Cheap to run', text: 'About $0.89 per accepted task (API-equivalent estimate).' }
    ]
  },
  {
    title: 'Kestra plugins',
    note: '7 merged open-source PRs',
    links: [{ label: 'GitHub', href: 'https://github.com/bhaveshmadisetty' }],
    shots: [
      { icon: 'bolt', head: 'AI', text: 'Bedrock and watsonx calls now stop at the task’s timeout.', href: 'https://github.com/kestra-io/plugin-ai/pull/664' },
      { icon: 'shield', head: 'Microsoft 365', text: 'Defender XDR tasks: alerts, incidents, threat hunting.', href: 'https://github.com/kestra-io/plugin-microsoft365/pull/130' },
      { icon: 'pages', head: 'Confluence', text: 'Cursor pagination fixed — List now gets every page.', href: 'https://github.com/kestra-io/plugin-confluence/pull/76' },
      { icon: 'key', head: 'Power BI', text: 'A fresh access token for every dataset refresh.', href: 'https://github.com/kestra-io/plugin-powerbi/pull/104' },
      { icon: 'send', head: 'Telegram', text: 'Send files from Kestra storage as attachments.', href: 'https://github.com/kestra-io/plugin-telegram/pull/56' },
      { icon: 'bell', head: 'Sentry', text: 'Events now report for warning and success runs too.', href: 'https://github.com/kestra-io/plugin-sentry/pull/74' },
      { icon: 'regex', head: 'Transform', text: 'Two Grok parsing examples fixed to run as documented.', href: 'https://github.com/kestra-io/plugin-transform/pull/131' }
    ]
  },
  {
    title: 'Nice Try',
    note: 'AI website blocker · live on the Chrome Web Store',
    links: [
      { label: 'Install', href: 'https://chromewebstore.google.com/detail/bbjkdmehkbleabibnmlgcnckmaolpfjg' },
      { label: 'Code', href: 'https://github.com/bhaveshmadisetty/nice-try' }
    ],
    shots: [
      { icon: 'shield', head: 'The brief', text: 'Block all of YouTube and you lose the tutorial too. So block the distraction, not the site.' },
      { icon: 'editor', head: 'Your mission', text: 'Write what you’re working on. Each tab’s title is judged against it.' },
      { icon: 'lock', head: 'The wall', text: 'Drift off and the page goes dark, the media stops, and you have to explain yourself.' },
      { icon: 'bolt', head: 'AI only when needed', text: 'Instant offline rules handle most tabs. The AI judges only the unclear ones.' },
      { icon: 'key', head: 'Your key, your data', text: 'Bring your own AI key. No tracking, no analytics.' }
    ]
  },
  {
    title: 'CostGuard',
    note: '1st Prize · IT Happens @ RAALE #10, a 3-hour build',
    links: [{ label: 'Code', href: 'https://github.com/bhaveshmadisetty/costguard' }],
    shots: [
      { icon: 'coin', head: 'The brief', text: 'Catch an expensive cloud change before it is deployed, not on next month’s bill.' },
      { icon: 'pages', head: 'Read the plan', text: 'Takes a Terraform plan and works out what changes on Azure.' },
      { icon: 'chart', head: 'Real prices', text: 'Matches each resource to Microsoft’s public price list and caches it in SQLite.' },
      { icon: 'shield', head: 'Over budget? Stop.', text: 'If the monthly increase breaks the limit, the pipeline fails.' }
    ]
  },
  {
    title: 'Meera',
    note: 'Hinglish voice agent for a kirana shop · 10 days, in public',
    links: [
      { label: 'Code', href: 'https://github.com/bhaveshmadisetty/voice-for-bharat-bhavesh' },
      { label: 'Write-up', href: 'https://dev.to/itzbhavs/i-built-a-voice-agent-that-answers-a-kirana-shops-phone-in-hinglish-heres-everything-i-learned-3765' }
    ],
    shots: [
      { icon: 'phone', head: 'The brief', text: 'Answer Sharma Kirana Store’s phone in Hinglish — take the order, read it back, never invent a price.' },
      { icon: 'chart', head: 'Live mandi rates', text: 'Prices from the Government of India daily feed. The maths runs in code; the model only reads the final number.' },
      { icon: 'lock', head: 'Consent in code', text: 'Remembers a customer only after a real “yes” — a first name and the order, nothing more.' },
      { icon: 'users', head: 'Handoff', text: 'Returns go to Kavita, a specialist agent, on the same call with the context.' },
      { icon: 'check', head: 'Honest metrics', text: 'A dashboard that counts “not reached”, not “failed”, and groups failures by cause.' },
      { icon: 'bolt', head: 'Stack', text: 'Murf Falcon voice, LiveKit, Deepgram, SQLite memory, a Next.js front end.' }
    ]
  },
  {
    title: 'SkillPath AI',
    note: 'Seven-agent career coach · PromptWars × RTC',
    links: [
      { label: 'Live', href: 'https://skillpath-ai123456.streamlit.app/' },
      { label: 'Code', href: 'https://github.com/bhaveshmadisetty/skillpath-ai' }
    ],
    shots: [
      { icon: 'route', head: 'The brief', text: 'An AI career coach that finds your skill gaps and adapts as you progress.' },
      { icon: 'users', head: 'Seven agents', text: 'Profile, CareerMatch, Roadmap, Resource, Assessment, Evaluator, Mentor.' },
      { icon: 'quiz', head: 'Prove it', text: 'Quiz results feed the Evaluator, which reshapes the roadmap.' },
      { icon: 'check', head: 'AI explains, code decides', text: 'Python, Streamlit and Gemini, with offline fallbacks and 92 tests.' }
    ]
  },
  {
    title: 'Saferena',
    note: 'RAG mental-health platform',
    links: [
      { label: 'Live', href: 'https://saferena.vercel.app' },
      { label: 'Code', href: 'https://github.com/bhaveshmadisetty/saferena' }
    ],
    shots: [
      { icon: 'chat', head: 'The brief', text: 'Built in three weeks for a friend: free, private, no account. Not a therapist — and it says so.' },
      { icon: 'book', head: 'Retrieve', text: 'RAG pipeline — TF-IDF vs MiniLM embeddings benchmarked, Hinglish queries included.' },
      { icon: 'shield', head: 'Keep it safe', text: 'Crisis classifier tested on 101 labelled messages; zero missed high-risk cases is a hard test.' },
      { icon: 'rocket', head: 'Ship', text: 'The full pipeline broke Vercel’s 512 MB limit, so a ~1 MB TF-IDF build ships — both live in one codebase.' }
    ]
  },
  {
    title: 'LANITE',
    note: 'Offline voice typing for Windows',
    links: [{ label: 'Code', href: 'https://github.com/bhaveshmadisetty/lanite' }],
    shots: [
      { icon: 'lock', head: 'The brief', text: 'Couldn’t afford ₹1,000+ a month for voice typing, so I built my own — your voice never leaves your computer.' },
      { icon: 'mic', head: 'Hold to talk', text: 'Hold Ctrl + Win and speak; Silero VAD trims the silence.' },
      { icon: 'bolt', head: 'Transcribe', text: 'faster-whisper (CTranslate2), 100% local — about 4× faster in v2.0.' },
      { icon: 'cursor', head: 'Type anywhere', text: 'Words land at your cursor — VS Code, Word, Discord.' },
      { icon: 'film', head: 'The launch ad', text: 'I cut its 30-second motion-graphics launch ad.', href: 'https://www.linkedin.com/posts/bhaveshmadisetty_motiongraphics-saas-sideproject-ugcPost-7448725482554155008-k9Tb/' }
    ]
  },
  {
    title: 'JustiFlow IN',
    note: 'AI judicial workflow portal · team project, Yudhishthira at Rathinam',
    links: [{ label: 'Live', href: 'https://justi-flow.vercel.app/' }],
    shots: [
      { icon: 'scale', head: 'The brief', text: 'Not another digital filing cabinet — a court workflow that thinks.' },
      { icon: 'users', head: 'Four desks', text: 'Role-based dashboards for judges, advocates, clerks and citizens.' },
      { icon: 'lock', head: 'E-filing', text: 'Encrypted filing, auto-tagged with a 16-digit CNR.' },
      { icon: 'calendar', head: 'Smart scheduling', text: 'ML scores case complexity to balance load; hearings land conflict-free.' },
      { icon: 'rocket', head: 'Stack', text: 'Next.js, Tailwind, Supabase and FastAPI on Vercel.' }
    ]
  },
  {
    title: 'Smart Cargo',
    note: 'Theft detection · TNImpact hackathon',
    links: [{ label: 'Write-up', href: 'https://www.linkedin.com/posts/bhaveshmadisetty_we-showed-up-to-an-iot-hardware-hackathon-ugcPost-7443712868992335872-bbLG/' }],
    shots: [
      { icon: 'truck', head: 'The brief', text: 'An IoT hardware hackathon, and we had no hardware — so the whole system runs on the web.' },
      { icon: 'chart', head: 'Telemetry', text: 'Motion, door, vibration and temperature, simulated in real time.' },
      { icon: 'radar', head: 'Edge ML', text: 'Flagged a “Physical Breach” at 99% confidence in the live demo.' },
      { icon: 'shield', head: 'Jammer defence', text: 'Reacts when the GPS/GSM network drops.' }
    ]
  },
  {
    title: 'Noise landing page',
    note: 'Scroll-driven landing page concept',
    links: [{ label: 'Live', href: 'https://noise-airwave-6.vercel.app/' }],
    shots: [
      { icon: 'film', head: 'The brief', text: 'A page that sells, not a brochure — dark palette, warm gold, lots of air.' },
      { icon: 'layers', head: 'Exploded view', text: 'A product teardown that comes apart as you scroll.' },
      { icon: 'play', head: '45 frames', text: 'Scroll-synced frames, preloaded and tied to the render loop.' },
      { icon: 'bolt', head: 'Make it load', text: '15 MB of assets against 3G, plus mobile viewport layout fixes.' }
    ]
  },
  {
    title: 'CodeLens',
    note: 'AI code execution + explanation',
    links: [{ label: 'Write-up', href: 'https://www.linkedin.com/posts/bhaveshmadisetty_buildinpublic-firstyear-studentdeveloper-share-7441082069541322752-Rhog/' }],
    shots: [
      { icon: 'editor', head: 'Write', text: 'Code in a Monaco editor, right in the browser.' },
      { icon: 'play', head: 'Run', text: 'Judge0 executes it, with a fallback wrapper for when its sandbox won’t start.' },
      { icon: 'bulb', head: 'Explain', text: 'deepseek-coder, running locally through Ollama: explain, fix my code, smart hint.' }
    ]
  }
];

// Achievements (section id "credits"): awards, selections and credentials — each one from his own posts.
// Ordered by weight, biggest first (the user's call): selections & leadership, then certs, then wins.
export const CREDITS = [
  { award: 'Founder & Group Leader', where: 'AWS Student Builder Group · Rathinam’s first', for: 'Selected 2026' },
  { award: 'Claude Certified Architect', where: 'Anthropic', for: 'Foundations' },
  { award: 'Google Student Ambassador', where: 'Google · Gemini', for: 'Selected 2026' },
  { award: 'Best Use of Gemma 4', where: 'Hacktoberfest Hack Day Coimbatore 2026', for: 'Arbiter, 75+ teams' },
  { award: '1st Prize', where: 'IT Happens @ RAALE #10', for: 'CostGuard' },
  { award: 'Grand Finalist', where: 'India Runs On Voice · Scaler × Wispr Flow', for: 'Top 500 of 30,000+' },
  { award: 'Top 15 Finalist', where: 'InnoData AI Hackathon', for: 'ClauseForge' },
  { award: 'Top 7 of 2,700+', where: 'Smart Motion Hackathon · CIT Coimbatore', for: 'Selected 2026' },
  { award: 'Two projects shortlisted', where: 'TECHgium · L&T Technology Services', for: 'Proof-of-concept round' },
  { award: 'Gold Medal', where: 'NPTEL · IIT Madras', for: 'Joy of Computing Using Python' },
  { award: 'Aptis — C', where: 'British Council', for: 'CEFR C level' }
];

// Writing: things he has written in public.
export const NOTES = [
  {
    title: 'My hackathon project was a CLI. The judges needed a URL. I had about four hours.',
    where: 'AWS Builder Center',
    href: 'https://builder.aws.com/content/3O8reaAuNsFivbVs6jZbsR2gmSA'
  },
  {
    title: 'A teammate’s GitHub was hijacked — and the malware landed in my repo',
    where: 'LinkedIn',
    href: 'https://www.linkedin.com/posts/bhaveshmadisetty_cybersecurity-github-opensource-share-7534309840836354048-fJvd/'
  },
  {
    title: 'I built a voice agent that answers a kirana shop’s phone in Hinglish',
    where: 'DEV',
    href: 'https://dev.to/itzbhavs/i-built-a-voice-agent-that-answers-a-kirana-shops-phone-in-hinglish-heres-everything-i-learned-3765'
  },
  {
    title: 'A model claiming “they agreed” is not consent',
    where: 'LinkedIn',
    href: 'https://www.linkedin.com/posts/bhaveshmadisetty_ai-voiceai-voiceagents-share-7493350042422943744-4zH7/'
  },
  {
    title: 'You didn’t build a landing page. You built a brochure.',
    where: 'LinkedIn',
    href: 'https://www.linkedin.com/posts/bhaveshmadisetty_if-your-landing-page-can-be-built-in-an-hour-ugcPost-7449031644361154560-cukK/'
  },
  {
    title: 'My first open-source PR: file sending for Kestra’s Telegram plugin',
    where: 'LinkedIn',
    href: 'https://www.linkedin.com/posts/bhaveshmadisetty_opensource-hacktoberfest-kestra-ugcPost-7515828369733742593-nM6L/'
  },
  {
    title: 'Making an agent work is exciting. Making it work reliably is engineering.',
    where: 'LinkedIn',
    href: 'https://www.linkedin.com/posts/bhaveshmadisetty_claudeai-anthropic-agenticai-share-7527663797940154368-Z8My/'
  }
];

export const SKILLS = [
  'Python', 'FastAPI', 'RAG / LLM systems', 'Voice AI agents', 'Agentic AI', 'MCP', 'LiveKit', 'React', 'Next.js',
  'Streamlit', 'Java', 'Edge AI', 'Video editing', 'Motion graphics', 'Visual storytelling', 'Claude Certified Architect', 'Design thinking'
];

// Sticky-note briefs a visitor can hand him. Each one is a scripted "agent run":
// the steps are shown as tool calls, dropped onto the timeline as clips, then the
// matching section cuts in. Step labels only reference facts already on the page.
export const BRIEFS = [
  { id: 'work', prompt: 'roll the showreel.', section: 'work', steps: ['find(projects)', 'open(arbiter)', 'open(clauseforge)', 'open(kestra)'] },
  { id: 'why', prompt: 'editor → AI dev? explain.', section: 'about', steps: ['read(profile)', 'trim(15+ client edits)', 'splice(ai_agents)'] },
  { id: 'shipped', prompt: 'what have you shipped?', section: 'credits', steps: ['found(aws_sbg: rathinam)', 'git(kestra: 7 merged)', 'win(best use of gemma 4)', 'open(achievements)'] },
  { id: 'hire', prompt: 'free for the next project?', section: 'talk', steps: ['check(inbox)', 'find(contact)'] }
];

// sections on the V1 track of the timeline
export const CHAPTERS = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'work', label: 'Projects' },
  { id: 'credits', label: 'Achievements' },
  { id: 'talk', label: 'Contact' }
];
