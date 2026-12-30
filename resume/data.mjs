// The one place to edit the resume. `npm run resume` turns it into the PDF the website serves.
// Every line is backed by a merged PR, a certificate, a public post or the previous resume. Don't add guesses.
// **bold** and [text](url) work in any line. {prs} and {plugins} are filled in from GitHub at build time.

export const PDF_NAME = 'Bhavesh_Madisetty_Resume.pdf';

// used when GitHub can't be reached; the live number only ever raises it
export const KESTRA = { prs: 7, plugins: 7 };

export const HEAD = {
  name: 'Bhavesh Madisetty',
  // public details only: the phone number lives in resume/private.json (gitignored)
  email: 'bhaveshleader@gmail.com',
  links: [
    ['bhaveshmadisetty.github.io', 'https://bhaveshmadisetty.github.io'],
    ['linkedin.com/in/bhaveshmadisetty', 'https://www.linkedin.com/in/bhaveshmadisetty/'],
    ['github.com/bhaveshmadisetty', 'https://github.com/bhaveshmadisetty']
  ]
};

export const SECTIONS = [
  {
    title: 'Education',
    items: [
      { org: 'Rathinam Technical Campus', right: '2025 – 2029', sub: 'B.E. Computer Science and Engineering (AI & ML) · CGPA 8.46/10 · Coimbatore, India' }
    ]
  },
  {
    title: 'Experience',
    items: [
      {
        org: 'SkySync', role: 'Forward-Deployed Engineer', right: 'Nov 2026 – Present',
        points: ['Design, build and deploy AI agents on Claude for clients, as part of a network of Claude Certified Architects']
      },
      {
        org: 'Kestra', role: 'Open Source Contributor (workflow orchestration, used by 30,000+ organisations)', right: 'Oct 2026 – Present',
        points: [
          'Merged **{prs} pull requests across {plugins} plugins** (Java), including AI, Microsoft 365, Telegram and Power BI',
          'Added [Microsoft Defender XDR tasks](https://github.com/kestra-io/plugin-microsoft365/pull/130) for alerts, incidents and threat hunting, plus a polling trigger',
          'Fixed [ignored timeouts on Amazon Bedrock and watsonx calls](https://github.com/kestra-io/plugin-ai/pull/664): a 5 s limit ran for 30 s, now stops at 5.2 s',
          'Closed a 2-year-old issue by adding [file sending to Telegram](https://github.com/kestra-io/plugin-telegram/pull/56); shipped in v1.3.0'
        ]
      },
      {
        org: 'SafeStorage', role: 'Data Analyst Intern, AI Initiatives', right: 'Jul 2026 – Sep 2026',
        points: [
          'Built a real-time voice AI agent prototype for customer calls using Pipecat and LiveKit',
          'Benchmarked 13 voice AI vendors on latency, reliability and cost; built a search-visibility dashboard'
        ]
      },
      {
        org: 'Freelance', role: 'Video Editor (Vedantu, edtech companies, agencies, creators)', right: '2023 – Present',
        points: ['Edited for 18+ clients, with 100M+ total views, including Vedantu’s Tamil and Telugu YouTube channels']
      }
    ]
  },
  {
    title: 'Projects',
    items: [
      {
        org: 'ClauseForge', href: 'https://github.com/bhaveshmadisetty/ClauseForge', role: 'Python, Claude, AWS EC2', right: 'Dec 2026',
        points: [
          'Generates coding tasks for AI agents and checks they are solvable: 9 of 9 accepted, 62 of 62 bad solutions caught',
          '**Top 15 finalist**, InnoData AI Hackathon. Reported 3 faulty reference answers in MBPP+ ([#361](https://github.com/evalplus/evalplus/issues/361), [#362](https://github.com/evalplus/evalplus/issues/362), [#363](https://github.com/evalplus/evalplus/issues/363))'
        ]
      },
      {
        org: 'Arbiter', role: 'Python, FastAPI, Next.js, Gemma 4, Docker', right: 'Oct 2026',
        points: ['Led a team of 4 to **Best Use of Gemma 4** among 75+ teams at Hacktoberfest Hack Day (MLH). Explains why an ML model drifted and what to do; cut alerts by 60% on a 20-event replay, with 96 passing tests']
      },
      {
        org: 'Nice Try', href: 'https://chromewebstore.google.com/detail/bbjkdmehkbleabibnmlgcnckmaolpfjg', role: 'JavaScript, Chrome Extension (MV3), LLM APIs, Firebase', right: 'Aug 2026 – Present',
        points: ['Published on the Chrome Web Store: an AI website blocker that checks if a page fits your task']
      },
      {
        org: 'Meera', href: 'https://github.com/bhaveshmadisetty/voice-for-bharat-bhavesh', role: 'Python, LiveKit, Deepgram, Murf Falcon, SQLite, Next.js', right: '2026',
        points: ['Hinglish phone agent for a grocery shop: live government prices, consent enforced in code, agent handoff']
      },
      {
        org: 'Saferena', href: 'https://github.com/bhaveshmadisetty/saferena', role: 'RAG, TF-IDF and MiniLM embeddings, Vercel', right: '2026',
        points: ['RAG mental-health support site; its crisis classifier is tested on 101 labelled messages']
      },
      {
        org: 'CostGuard', role: 'Python, Terraform, Azure Retail Prices API, SQLite', right: '2026',
        points: ['Fails the pipeline when a Terraform plan breaks budget. **1st Prize**, IT Happens @ RAALE #10 (3-hour build)']
      }
    ]
  },
  {
    title: 'Leadership & Achievements',
    items: [
      {
        org: 'AWS Student Builder Group, Rathinam', role: 'Founder and Group Leader', right: 'Nov 2026 – Present',
        points: ['Started the campus’s first group and ran its launch event; published an [EC2 case study](https://builder.aws.com/content/3O8reaAuNsFivbVs6jZbsR2gmSA) on AWS Builder Center']
      },
      {
        org: 'Google Student Ambassador', role: 'Google India', right: 'Jul 2026 – Present',
        points: ['Hosted hands-on Gemini build nights for 70+ students; received the Semester 1 achievement award']
      },
      {
        org: 'Competitions', right: '2026',
        points: ['**TECHgium** (L&T Technology Services): 2 projects shortlisted for the proof-of-concept round · **India Runs On Voice** (Scaler × Wispr Flow): Top 500 of 30,000+ · **Smart Motion Hackathon**, CIT Coimbatore: top 7 of 2,700+']
      }
    ]
  },
  {
    title: 'Skills & Certifications',
    lines: [
      ['Languages', 'Python, Java, TypeScript, JavaScript, SQL, C'],
      ['AI & agents', 'Claude, Gemini, Gemma, RAG, MCP, tool calling, LLM evaluation, voice agents (LiveKit, Pipecat)'],
      ['Tools', 'FastAPI, Next.js, React, Docker, Terraform, AWS EC2, SQLite, Git'],
      ['Certifications', '**Claude Certified Architect – Foundations** (Anthropic, Nov 2026), NPTEL Joy of Computing Using Python (Gold Medal, IIT Madras), Google AI Essentials, Design Thinking (IIT Bombay), Aptis C (British Council)'],
      ['Spoken', 'English, Hindi, Telugu, Tamil']
    ]
  }
];
