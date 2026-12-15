/**
 * Centralized portfolio data for Md. Tanzil Hossen (Mehedi Hasan Tanzil).
 * Written in a concise, sincere first-person DIU CSE voice and structured
 * to power every section, accordion, project card, and roadmap stage.
 */
window.PORTFOLIO_DATA = {
  profile: {
    name: "Md. Tanzil Hossen",
    altName: "Mehedi Hasan Tanzil",
    monogram: "TH",
    role: "Aspiring Software Developer | CSE Student",
    institution: "Daffodil International University",
    location: "Dhaka, Bangladesh",
    heroIntro:
      "Hi, I’m a 3rd-year CSE undergrad Student at DIU, aspiring Software Engineer, and Research Enthusiast. Focused on mastering core programming (C, C++, Java) and web fundamentals (HTML, CSS) while diving into the world of Data Science and Machine Learning.",
    email: "tanzil242-15-842@diu.edu.bd",
    gmailComposeUrl:
      "https://mail.google.com/mail/?view=cm&fs=1&to=tanzil242-15-842@diu.edu.bd",
    resumeUrl: ""
  },

  about: {
    paragraphs: [
      "Hello, I’m Md. Tanzil Hossen—a 3rd-year Computer Science & Engineering student at Daffodil International University (DIU) who enjoys turning ideas into working code.",
      "Right now, I’m building my foundation as an aspiring Software Engineer. I work with C, C++, Java, HTML, and CSS, focusing on writing clean logic, solving problems, and understanding how software works under the hood.",
      "Beyond regular development, I’m genuinely curious about Data Science and Machine Learning. I don’t just want to use these tools—I want to explore how they work and push them further. As a research enthusiast, my goal is to contribute to meaningful research in ML and Data Science while building practical, data-driven applications."
    ],
    interests: [
      "Software Engineering",
      "Programming and Problem Solving",
      "Web Development",
      "Research",
      "Data Science & Machine Learning"
    ],
    facts: [
      {
        label: "University",
        value: "Daffodil International University"
      },
      {
        label: "Department",
        value: "Computer Science and Engineering"
      },
      {
        label: "Status",
        value: "Undergraduate student"
      }
    ]
  },

  skills: {
    marqueeItems: [
      "C",
      "C++",
      "Java",
      "Python",
      "Flex & Bison",
      "SQL",
      "Cisco Packet Tracer",
      "HTML & CSS",
      "Git & GitHub",
      "OOP",
      "Data Structures & Algorithms",
      "Compiler Design",
      "Computer Networking"
    ],
    categories: [
      {
        id: "languages",
        number: "01",
        title: "Programming languages",
        summary:
          "Core imperative and object-oriented languages I use for coursework, problem solving, and building software applications.",
        items: ["C", "C++", "Java", "Python"],
        badge: "CORE CODE"
      },
      {
        id: "cs-core",
        number: "02",
        title: "Computer science",
        summary:
          "Academic foundations in formal language design, structured algorithms, relational data modeling, and network architecture.",
        items: [
          "Object-Oriented Programming (OOP)",
          "Data Structures and Algorithms",
          "Compiler Design",
          "Database Management Systems",
          "Computer Networking"
        ],
        badge: "THEORY & SYSTEMS"
      },
      {
        id: "tools",
        number: "03",
        title: "Tools and technologies",
        summary:
          "Practical tools I rely on to specify grammars, query relational schemas, simulate clinic topologies, and collaborate cleanly.",
        items: [
          "Flex & Bison",
          "HTML and CSS",
          "SQL",
          "Cisco Packet Tracer",
          "Git and GitHub"
        ],
        badge: "TOOLKIT"
      },
      {
        id: "soft",
        number: "04",
        title: "Soft skills",
        summary:
          "Collaborative habits developed across university sprints, lab teamwork, and continuous self-directed learning.",
        items: [
          "Problem solving",
          "Teamwork",
          "Communication",
          "Time management",
          "Continuous learning"
        ],
        badge: "COLLABORATION"
      }
    ]
  },

  projects: [
    {
      id: "bhojonhub",
      index: "01",
      hue: "pine",
      title: "BhojonHub",
      subtitle: "Collaborative Restaurant Management System",
      category: "Software development",
      filterGroup: "software",
      tags: ["Software Development", "Team Project"],
      description:
        "A restaurant management system built to practise real software development as a team.",
      extendedSummary:
        "BhojonHub was built collaboratively to practise real-world software engineering workflows—organising menus, order flow, billing coordination, and team module integration.",
      highlights: [
        "Practised collaborative Git workflows and divided software modules across the team",
        "Organises menu items, customer orders, and restaurant operations clearly",
        "Built with focus on structured workflow reliability and everyday usability"
      ],
      visualType: "bhojonhub",
      image: "./assets/proj-bhojonhub.jpg",
      imageAlt:
        "Modern tablet displaying a restaurant order interface on a warm oak table",
      githubUrl: "https://github.com/tanzil-aur"
    },
    {
      id: "zscript",
      index: "02",
      hue: "navy",
      title: "ZScript | Mini Programming Language",
      subtitle: "Custom Lexer, Parser & Grammar Pipeline",
      category: "Compiler Design",
      filterGroup: "systems",
      tags: ["Compiler Design", "Flex", "Bison"],
      description:
        "Created my own mini programming language during my Compiler Design course.",
      extendedSummary:
        "ZScript explores language design from first principles—defining lexical tokens with Flex and grammar rules with Bison to parse and validate custom language constructs.",
      highlights: [
        "Lexical specification written in Flex for keywords, identifiers, and operators",
        "Context-free grammar and syntax parsing implemented using Bison",
        "Demonstrates expression evaluation, structured statements, and syntax error checking"
      ],
      visualType: "zscript",
      image: "./assets/proj-zscript.jpg",
      imageAlt:
        "Developer laptop displaying abstract compiler syntax highlighting and parse trees",
      githubUrl: "https://github.com/tanzil-aur"
    },
    {
      id: "medilinks",
      index: "03",
      hue: "teal",
      title: "MediLinks | Multi-Clinic Healthcare Network",
      subtitle: "Connected Healthcare Clinic Topology",
      category: "Computer Networks",
      filterGroup: "systems",
      tags: ["Computer Networks", "Cisco Packet Tracer"],
      description:
        "A network design project for connecting multiple healthcare clinics.",
      extendedSummary:
        "MediLinks models a multi-branch healthcare network simulated in Cisco Packet Tracer—connecting distributed clinics with structured IP addressing and reliable inter-clinic routing.",
      highlights: [
        "Designed and tested end-to-end multi-clinic connectivity in Cisco Packet Tracer",
        "Structured IP subnetting and routing across separate clinical branches",
        "Focused on clean network segmentation and dependable inter-site communication"
      ],
      visualType: "medilinks",
      image: "./assets/proj-medilinks.jpg",
      imageAlt:
        "Enterprise fiber-optic network switch and patch cables inside a glass rack",
      githubUrl: "https://github.com/tanzil-aur"
    },
    {
      id: "library-management",
      index: "04",
      hue: "umber",
      title: "Library Management System",
      subtitle: "Digital Book Catalog & Circulation Records",
      category: "Database & Software Development",
      filterGroup: "database",
      tags: ["Database & Software Development", "Relational Schema"],
      description:
        "Organises library information and manages library operations digitally.",
      extendedSummary:
        "A structured digital catalog and borrowing management application designed to organise books, member records, and issue-return tracking cleanly.",
      highlights: [
        "Organises book inventory, member records, and circulation history digitally",
        "Structured database schema for accurate search and availability tracking",
        "Replaces manual paper tracking with clear, repeatable library operations"
      ],
      visualType: "library",
      image: "./assets/proj-library.jpg",
      imageAlt:
        "Sunlit university library with oak bookshelves and a laptop on a reading desk",
      githubUrl: "https://github.com/tanzil-aur"
    },
    {
      id: "hospital-management",
      index: "05",
      hue: "slate",
      title: "Hospital Management System",
      subtitle: "Healthcare Information & Administration",
      category: "Software Development",
      filterGroup: "software",
      tags: ["Software Development", "Healthcare Admin"],
      description:
        "Manages hospital information and organises healthcare administration processes.",
      extendedSummary:
        "Built to bring clarity to hospital record-keeping—organising patient records, doctor schedules, and daily healthcare administration workflows in one place.",
      highlights: [
        "Manages patient registration, doctor schedules, and administrative records",
        "Organises healthcare workflows so daily information stays structured and accessible",
        "Designed for clarity, data consistency, and straightforward staff operation"
      ],
      visualType: "hospital",
      image: "./assets/proj-hospital.jpg",
      imageAlt:
        "Minimalist modern clinical reception desk with a digital administration tablet",
      githubUrl: "https://github.com/tanzil-aur"
    }
  ],

  career: {
    milestones: [
      {
        number: "01",
        title: "Core Foundation",
        timeline: "2024 – Present",
        status: "In Progress",
        statusTone: "active",
        items: [
          "Building a strong base in Computer Science & Engineering at DIU.",
          "Mastering core programming logic and problem-solving using C, C++, and Java.",
          "Learning web fundamentals (HTML & CSS) and software development basics."
        ]
      },
      {
        number: "02",
        title: "Exploring Data & ML",
        timeline: "Current Focus",
        status: "In Progress",
        statusTone: "current",
        items: [
          "Transitioning into Python and core Data Science tools (NumPy, Pandas, Scikit-learn).",
          "Understanding how Machine Learning algorithms work under the hood.",
          "Building and publishing practical, data-driven projects on GitHub."
        ]
      },
      {
        number: "03",
        title: "Research & Experience",
        timeline: "Final Year (2027)",
        status: "Upcoming",
        statusTone: "upcoming",
        items: [
          "Conducting undergraduate research / thesis in Machine Learning & Data Science.",
          "Aiming to publish a research paper in a recognized conference or journal.",
          "Gaining industry experience through a Software Engineering or ML internship."
        ]
      },
      {
        number: "04",
        title: "Engineer & Researcher",
        timeline: "Long-Term Vision",
        status: "Goal",
        statusTone: "goal",
        items: [
          "Working as a Software Engineer / ML Engineer building scalable, intelligent applications.",
          "Contributing to applied AI research and pursuing higher studies (M.Sc. / R&D)."
        ]
      }
    ]
  },

  socials: [
    {
      id: "linkedin",
      label: "LinkedIn",
      handle: "tanzil-hossen-920804389",
      url: "https://www.linkedin.com/in/tanzil-hossen-920804389/"
    },
    {
      id: "github",
      label: "GitHub",
      handle: "github.com/tanzil-aur",
      url: "https://github.com/tanzil-aur"
    },
    {
      id: "facebook",
      label: "Facebook",
      handle: "tanzil.h.mehedi",
      url: "https://www.facebook.com/tanzil.h.mehedi"
    },
    {
      id: "gmail",
      label: "Gmail",
      handle: "tanzil242-15-842@diu.edu.bd",
      url: "https://mail.google.com/mail/?view=cm&fs=1&to=tanzil242-15-842@diu.edu.bd"
    }
  ]
};
