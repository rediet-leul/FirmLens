// server.ts
import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

// server/repository.ts
import sql2 from "mssql";

// src/data/companiesPart1.ts
var COMPANIES_PART_1 = [
  {
    id: "bits-college",
    englishName: "BITS College",
    amharicName: "\u1262\u1275\u1235 \u12AE\u120C\u1305",
    previousNames: [],
    alternativeNames: [
      "BITS College Addis Ababa",
      "Business and Information Technology Systems College",
      "\u1262\u1275\u1235 \u12AE\u120C\u1305 \u12A0\u12F2\u1235 \u12A0\u1260\u1263"
    ],
    abbreviations: ["BITS", "BITS ET"],
    yearEstablished: 2018,
    registrationInfo: "Accredited private higher education institution registered in Ethiopia under the Education and Training Authority (ETA)",
    entityType: "Higher Education Institution",
    presenceScope: "ethiopia_only",
    monogram: "BC",
    accentColor: "#1E3A5F",
    secondaryColor: "#2B5B84",
    logoStyle: "geometric",
    shortDescription: "Private Ethiopian higher education institution in Addis Ababa specializing in software engineering, information technology systems, and technology management.",
    businessDescription: "BITS College is an independent higher education institution located in Addis Ababa, Ethiopia. It focuses exclusively on applied computing, software engineering, and technology management programs designed for Ethiopia\u2019s growing digital economy. It is wholly distinct from institutions outside Ethiopia that share the BITS acronym.",
    mainSector: "Higher Education & Technology",
    industryClassification: "Private Tertiary Education \u2014 Computing & IT Management",
    productsAndServices: [
      "BSc in Software Engineering",
      "BSc in Information Technology Systems",
      "MSc in Software Engineering",
      "MSc in Information Technology Management",
      "Executive technology workshops & short-term training"
    ],
    mainBusinessActivities: [
      "Undergraduate and graduate degree instruction in software and IT",
      "Industry-aligned software engineering curriculum delivery",
      "Applied research and capstone technology projects in Addis Ababa"
    ],
    headquarters: "Addis Ababa, Ethiopia",
    operatingRegion: "Addis Ababa",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (Yeka Sub-City / Megenagna campus area)"],
      international: []
    },
    locations: [
      {
        name: "Main Campus",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "campus",
        notes: "Yeka Sub-City, Addis Ababa"
      }
    ],
    employeeCount: void 0,
    ownershipSummary: "Privately owned Ethiopian higher education institution registered locally in Addis Ababa.",
    founders: [],
    owners: [],
    shareholders: [],
    executives: [],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Expanded Graduate Cohorts in Software Engineering and IT Management",
        date: "2024",
        category: "Expansion",
        summary: "Continued enrollment growth across graduate programs tailored for working Ethiopian software engineers and technology managers."
      },
      {
        title: "Industry Collaboration on Applied Technology Capstones",
        date: "2023",
        category: "Partnership",
        summary: "Maintained project collaborations with local technology teams in Addis Ababa to prepare graduates for domestic software roles."
      }
    ],
    keywords: [
      "bits",
      "bits college",
      "software engineering",
      "information technology",
      "university",
      "college",
      "ethiopia",
      "addis ababa",
      "higher education",
      "msc software",
      "computer science",
      "coding",
      "it management"
    ],
    isEthiopianEntity: true,
    originTag: "directory"
  },
  {
    id: "ethiopian-investment-holdings",
    englishName: "Ethiopian Investment Holdings",
    amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u12A2\u1295\u1268\u1235\u1275\u1218\u1295\u1275 \u1206\u120D\u12F2\u1295\u130D\u1235",
    previousNames: [],
    alternativeNames: ["EIH", "Ethiopia Sovereign Wealth Fund"],
    abbreviations: ["EIH"],
    yearEstablished: 2021,
    registrationInfo: "Established by Council of Ministers Regulation No. 487/2021 as the strategic investment arm of the Government of Ethiopia",
    entityType: "Conglomerate / Group",
    presenceScope: "ethiopia_headquartered_international",
    monogram: "EI",
    accentColor: "#0F5132",
    secondaryColor: "#198754",
    logoStyle: "solid",
    shortDescription: "Ethiopia\u2019s sovereign wealth fund and strategic state holding company overseeing major commercial state-owned enterprises.",
    businessDescription: "Ethiopian Investment Holdings (EIH) consolidates and professionally manages strategic public enterprises on behalf of the Government of Ethiopia. Its mandate focuses on corporate governance reform, capital mobilization, and attracting co-investment into high-impact domestic infrastructure and commercial sectors.",
    mainSector: "Sovereign Investment & Holdings",
    industryClassification: "Public Investment Holding Company",
    productsAndServices: [
      "Strategic asset management across state-owned enterprises",
      "Corporate governance oversight and modernization",
      "Public-private co-investment structuring",
      "Capital markets and privatization readiness support"
    ],
    mainBusinessActivities: [
      "Stewardship of flagship commercial state enterprises in Ethiopia",
      "Cross-sector industrial and infrastructure partnership development",
      "Shareholding anchor for new domestic capital market institutions"
    ],
    headquarters: "Addis Ababa, Ethiopia",
    operatingRegion: "Nationwide & International Co-Investments",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (Headquarters)", "Nationwide via portfolio enterprises"],
      international: ["Select regional energy, aviation, and maritime corridors via subsidiaries"]
    },
    locations: [
      {
        name: "Corporate Headquarters",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "headquarters"
      }
    ],
    employeeCount: void 0,
    ownershipSummary: "Wholly owned by the Government of the Federal Democratic Republic of Ethiopia.",
    founders: ["Government of the Federal Democratic Republic of Ethiopia"],
    owners: ["Federal Democratic Republic of Ethiopia"],
    shareholders: [
      { name: "Government of Ethiopia", stake: "100%" }
    ],
    executives: [
      { name: "Brook Taye (PhD)", role: "Chief Executive Officer", category: "executive" }
    ],
    directors: [],
    subsidiaries: [
      {
        id: "ethiopian-airlines-group",
        name: "Ethiopian Airlines Group",
        amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u12A0\u12E8\u122D \u1218\u1295\u1308\u12F5 \u130D\u1229\u1355",
        sector: "Aviation & Hospitality",
        description: "Africa\u2019s largest aviation group operating passenger, cargo, MRO, training, and hospitality services.",
        relationship: "Portfolio State-Owned Enterprise",
        monogram: "ET",
        accentColor: "#0F5132",
        operatingInEthiopia: true
      },
      {
        id: "ethio-telecom",
        name: "Ethio Telecom",
        amharicName: "\u12A2\u1275\u12EE \u1274\u120C\u12AE\u121D",
        sector: "Telecommunications & Fintech",
        description: "Integrated telecommunications operator providing mobile, broadband, enterprise cloud, and telebirr mobile money.",
        relationship: "Majority State-Owned Subsidiary",
        monogram: "ET",
        accentColor: "#1B4332",
        operatingInEthiopia: true
      },
      {
        id: "commercial-bank-of-ethiopia",
        name: "Commercial Bank of Ethiopia",
        amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u1295\u130D\u12F5 \u1263\u1295\u12AD",
        sector: "Banking & Financial Services",
        description: "Ethiopia\u2019s largest commercial bank by assets, deposits, and nationwide branch footprint.",
        relationship: "Portfolio State-Owned Enterprise",
        monogram: "CB",
        accentColor: "#3B3252",
        operatingInEthiopia: true
      },
      {
        id: "ethiopian-electric-power",
        name: "Ethiopian Electric Power",
        amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u12A4\u120C\u12AD\u1275\u122A\u12AD \u1283\u12ED\u120D",
        sector: "Energy & Power Generation",
        description: "National electricity generator and high-voltage transmission operator including GERD hydropower.",
        relationship: "Portfolio State-Owned Enterprise",
        monogram: "EE",
        accentColor: "#1E3A5F",
        operatingInEthiopia: true
      },
      {
        id: "ethiopian-shipping-and-logistics",
        name: "Ethiopian Shipping & Logistics",
        amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u12E8\u1263\u1205\u122D \u1275\u122B\u1295\u1235\u1356\u122D\u1275\u1293 \u120E\u1302\u1235\u1272\u12AD\u1235",
        sector: "Maritime & Logistics",
        description: "Integrated shipping, freight forwarding, dry port, and multimodal logistics operator.",
        relationship: "Portfolio State-Owned Enterprise",
        monogram: "SL",
        accentColor: "#1E3A5F",
        operatingInEthiopia: true
      },
      {
        id: "ethiopian-securities-exchange",
        name: "Ethiopian Securities Exchange",
        amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u1230\u1290\u12F0 \u1219\u12D3\u1208 \u1295\u12CB\u12EE\u127D \u1308\u1260\u12EB",
        sector: "Capital Markets",
        description: "Ethiopia\u2019s national securities exchange licensed to trade equities and fixed-income instruments.",
        relationship: "Founding Strategic Shareholder",
        monogram: "ES",
        accentColor: "#0F5132",
        operatingInEthiopia: true
      }
    ],
    recentActivities: [
      {
        title: "Supported Launch of Ethio Telecom Public Share Offering",
        date: "October 2024",
        category: "Corporate",
        summary: "Guided the historic partial domestic privatization offering of 10% of Ethio Telecom shares to Ethiopian citizens."
      },
      {
        title: "Advanced Ethiopian Securities Exchange Capitalization",
        date: "2024",
        category: "Investment",
        summary: "Anchored institutional equity alongside domestic private banks and international investors to operationalize ESX."
      }
    ],
    keywords: ["eih", "sovereign wealth fund", "holdings", "state owned enterprises", "privatization", "investment", "ethiopia"],
    isEthiopianEntity: true,
    originTag: "directory"
  },
  {
    id: "ethiopian-airlines-group",
    englishName: "Ethiopian Airlines Group",
    amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u12A0\u12E8\u122D \u1218\u1295\u1308\u12F5 \u130D\u1229\u1355",
    previousNames: ["Ethiopian Air Lines (EAL)", "Ethiopian Airlines Enterprise"],
    alternativeNames: ["Ethiopian Airlines", "Ethiopian", "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u12A0\u12E8\u122D \u1218\u1295\u1308\u12F5"],
    abbreviations: ["ET", "EAL", "EAG"],
    yearEstablished: 1945,
    registrationInfo: "State-owned aviation holding group headquartered at Bole International Airport, Addis Ababa",
    entityType: "State-Owned Enterprise",
    presenceScope: "ethiopia_headquartered_international",
    monogram: "ET",
    accentColor: "#0F5132",
    secondaryColor: "#B45309",
    logoStyle: "split",
    shortDescription: "Ethiopia\u2019s flag carrier and Africa\u2019s largest aviation group covering passenger flights, cargo, maintenance, training, and hospitality.",
    businessDescription: "Founded in 1945, Ethiopian Airlines Group is the largest airline group in Africa by fleet size, revenue, and network reach. Operating from its primary hub at Addis Ababa Bole International Airport, the group integrates passenger airlines, global cargo logistics, aircraft maintenance and overhaul (MRO), an aviation university, catering, and airport hospitality.",
    mainSector: "Aviation & Hospitality",
    industryClassification: "Air Transportation, Cargo & Aviation Services",
    productsAndServices: [
      "International and domestic passenger air transport",
      "Global air cargo and cold-chain logistics",
      "Aircraft maintenance, repair, and overhaul (MRO)",
      "Pilot, cabin crew, and technical aviation training",
      "Airport hotel and hospitality services",
      "In-flight catering services"
    ],
    mainBusinessActivities: [
      "Hub-and-spoke international passenger connectivity through Addis Ababa",
      "Dedicated freighter cargo operations across Africa, Europe, Asia, and the Americas",
      "Regional airline joint ventures and management partnerships across Africa",
      "Aerospace component manufacturing and aviation infrastructure expansion"
    ],
    headquarters: "Bole International Airport, Addis Ababa, Ethiopia",
    operatingRegion: "Addis Ababa Hub \xB7 Global Network",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (Bole International Airport HQ)", "20+ domestic airports including Bahir Dar, Gondar, Mekelle, Dire Dawa, Hawassa, Jimma, Arba Minch"],
      international: ["Over 130 international passenger and cargo destinations across Africa, Europe, Middle East, Asia, North America, and South America"]
    },
    locations: [
      {
        name: "Global Headquarters & Main Hub",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "headquarters",
        notes: "Bole International Airport"
      },
      {
        name: "Ethiopian Cargo Terminal",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "hub",
        notes: "One of the largest air cargo terminals in Africa"
      },
      {
        name: "Ethiopian Skylight Hotel",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "office",
        notes: "Flagship airport hospitality complex"
      },
      {
        name: "Ethiopian Aviation University",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "campus"
      }
    ],
    employeeCount: "17,000+",
    ownershipSummary: "100% owned by the Government of Ethiopia under Ethiopian Investment Holdings.",
    founders: ["Imperial Ethiopian Government"],
    owners: ["Government of Ethiopia (via Ethiopian Investment Holdings)"],
    shareholders: [
      { name: "Ethiopian Investment Holdings", stake: "100%" }
    ],
    parentCompany: {
      name: "Ethiopian Investment Holdings",
      amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u12A2\u1295\u1268\u1235\u1275\u1218\u1295\u1275 \u1206\u120D\u12F2\u1295\u130D\u1235",
      linkedId: "ethiopian-investment-holdings",
      country: "Ethiopia",
      relationship: "State holding parent company"
    },
    executives: [
      { name: "Mesfin Tasew", role: "Group Chief Executive Officer", category: "executive" }
    ],
    directors: [],
    subsidiaries: [
      {
        id: "ethiopian-cargo-logistics",
        name: "Ethiopian Cargo & Logistics Services",
        amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u12AB\u122D\u130E \u12A5\u1293 \u120E\u1302\u1235\u1272\u12AD\u1235 \u12A0\u1308\u120D\u130D\u120E\u1275",
        sector: "Air Cargo & Logistics",
        description: "Dedicated air freight, cold-chain pharmaceutical, and perishable flower export logistics unit.",
        relationship: "Wholly owned strategic business unit",
        monogram: "EC",
        accentColor: "#1E3A5F",
        operatingInEthiopia: true
      },
      {
        id: "ethiopian-skylight-hotel",
        name: "Ethiopian Skylight Hotel",
        amharicName: "\u12A2\u1275\u12EE\u1335\u12EB\u1295 \u1235\u12AB\u12ED\u120B\u12ED\u1275 \u1206\u1274\u120D",
        sector: "Hospitality",
        description: "Five-star flagship airport hotel in Bole, Addis Ababa supporting transit and corporate travelers.",
        relationship: "Wholly owned hospitality subsidiary",
        monogram: "SH",
        accentColor: "#4A3728",
        operatingInEthiopia: true
      },
      {
        id: "ethiopian-aviation-university",
        name: "Ethiopian Aviation University",
        amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u12A0\u126A\u12EC\u123D\u1295 \u12E9\u1292\u1268\u122D\u1232\u1272",
        sector: "Aviation Education",
        description: "Degree-granting aviation university training pilots, technicians, engineers, and hospitality professionals.",
        relationship: "Wholly owned academic division",
        monogram: "AU",
        accentColor: "#1B4332",
        operatingInEthiopia: true
      },
      {
        id: "ethiopian-mro-services",
        name: "Ethiopian MRO Services",
        sector: "Aerospace Engineering",
        description: "Aircraft maintenance, repair, and overhaul center serving Ethiopian and third-party global airlines.",
        relationship: "Wholly owned technical division",
        monogram: "MR",
        accentColor: "#2D3748",
        operatingInEthiopia: true
      }
    ],
    recentActivities: [
      {
        title: "Bishoftu International Airport Mega-Hub Design Progress",
        date: "2024\u20132025",
        category: "Project",
        summary: "Signed design and master-planning agreements for a major new four-runway international airport near Bishoftu to relieve Bole hub capacity."
      },
      {
        title: "Fleet Modernization & Widebody Orders",
        date: "2024",
        category: "Investment",
        summary: "Expanded long-term fleet orders with Airbus and Boeing to support Vision 2035 growth targets."
      },
      {
        title: "Expansion of Addis Ababa Cargo & E-Commerce Terminal",
        date: "2024",
        category: "Expansion",
        summary: "Commissioned additional automated sorting and e-commerce logistics facilities at Bole International Airport."
      }
    ],
    keywords: ["airline", "aviation", "flight", "bole airport", "cargo", "freight", "star alliance", "bishoftu airport", "ethiopia"],
    isEthiopianEntity: true,
    originTag: "directory"
  },
  {
    id: "ethiopian-cargo-logistics",
    englishName: "Ethiopian Cargo & Logistics Services",
    amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u12AB\u122D\u130E \u12A5\u1293 \u120E\u1302\u1235\u1272\u12AD\u1235 \u12A0\u1308\u120D\u130D\u120E\u1275",
    previousNames: [],
    alternativeNames: ["Ethiopian Cargo", "ET Cargo"],
    abbreviations: ["ETC", "ET Cargo"],
    yearEstablished: 1946,
    registrationInfo: "Strategic business unit of Ethiopian Airlines Group registered in Ethiopia",
    entityType: "State-Owned Enterprise",
    presenceScope: "ethiopia_headquartered_international",
    monogram: "EC",
    accentColor: "#1E3A5F",
    secondaryColor: "#0F5132",
    logoStyle: "solid",
    shortDescription: "Africa\u2019s largest air cargo operator specializing in cold-chain flowers, pharmaceuticals, courier, and e-commerce freight.",
    businessDescription: "Ethiopian Cargo & Logistics Services is the freight division of Ethiopian Airlines Group. From its automated hub in Addis Ababa, it handles perishable agricultural exports (especially cut flowers), temperature-sensitive pharmaceuticals, general cargo, and cross-border e-commerce shipments across Africa and globally.",
    mainSector: "Air Cargo & Logistics",
    industryClassification: "Freight Air Transportation & Cold-Chain Logistics",
    productsAndServices: [
      "Dedicated freighter and belly-hold air cargo",
      "CEIV-certified pharmaceutical cold-chain handling",
      "Perishable horticulture and flower export logistics",
      "E-commerce sorting and express freight hubs",
      "Charter cargo solutions"
    ],
    mainBusinessActivities: [
      "Operating high-capacity automated cargo terminals in Addis Ababa",
      "Connecting Ethiopian exporters to European, Middle Eastern, and Asian markets"
    ],
    headquarters: "Bole International Airport, Addis Ababa, Ethiopia",
    operatingRegion: "Addis Ababa \xB7 Global Freighter Network",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (Main Cargo Terminal)", "Regional airfreight stations"],
      international: ["65+ dedicated freighter destinations worldwide"]
    },
    locations: [
      {
        name: "Addis Ababa Automated Cargo Terminal",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "hub"
      }
    ],
    employeeCount: void 0,
    ownershipSummary: "Wholly owned strategic business unit of Ethiopian Airlines Group.",
    founders: ["Ethiopian Airlines Group"],
    owners: ["Ethiopian Airlines Group"],
    shareholders: [{ name: "Ethiopian Airlines Group", stake: "100%" }],
    parentCompany: {
      name: "Ethiopian Airlines Group",
      amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u12A0\u12E8\u122D \u1218\u1295\u1308\u12F5 \u130D\u1229\u1355",
      linkedId: "ethiopian-airlines-group",
      country: "Ethiopia",
      relationship: "Parent aviation holding group"
    },
    executives: [],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Dedicated E-Commerce Fulfillment Hub Opened",
        date: "2024",
        category: "Expansion",
        summary: "Launched automated e-commerce parcel handling at Bole to accelerate African cross-border trade."
      }
    ],
    keywords: ["cargo", "logistics", "air freight", "flowers", "cold chain", "pharma", "shipping", "ecommerce"],
    isEthiopianEntity: true,
    originTag: "directory"
  },
  {
    id: "ethiopian-skylight-hotel",
    englishName: "Ethiopian Skylight Hotel",
    amharicName: "\u12A2\u1275\u12EE\u1335\u12EB\u1295 \u1235\u12AB\u12ED\u120B\u12ED\u1275 \u1206\u1274\u120D",
    previousNames: [],
    alternativeNames: ["Skylight Hotel Addis Ababa", "Skylight In-Terminal Hotel"],
    abbreviations: ["ESH"],
    yearEstablished: 2019,
    registrationInfo: "Hospitality subsidiary of Ethiopian Airlines Group in Addis Ababa, Ethiopia",
    entityType: "State-Owned Enterprise",
    presenceScope: "ethiopia_only",
    monogram: "SH",
    accentColor: "#4A3728",
    secondaryColor: "#7A5C43",
    logoStyle: "outline",
    shortDescription: "Five-star flagship airport hotel in Addis Ababa featuring conference halls, restaurants, and an in-terminal transit wing.",
    businessDescription: "Ethiopian Skylight Hotel is a large five-star hospitality property operated by Ethiopian Airlines Group steps from Bole International Airport. Following its phase two expansion, it provides over 1,000 rooms, major diplomatic banquet venues, and an in-terminal transit hotel supporting international stopover passengers.",
    mainSector: "Hospitality & Tourism",
    industryClassification: "Luxury Hotels & Conference Facilities",
    productsAndServices: [
      "Luxury guest rooms and executive suites",
      "International banquet and conference centers",
      "In-terminal airside transit hotel rooms",
      "Multi-cuisine restaurants and wellness facilities"
    ],
    mainBusinessActivities: [
      "Corporate, diplomatic, and stopover traveler accommodation in Addis Ababa",
      "Hosting major continental summits and business conventions"
    ],
    headquarters: "Bole, Addis Ababa, Ethiopia",
    operatingRegion: "Addis Ababa",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (Bole main property & Bole Terminal 2 in-terminal hotel)"],
      international: []
    },
    locations: [
      {
        name: "Skylight Hotel Main Complex",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "headquarters"
      },
      {
        name: "Skylight In-Terminal Hotel",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "branch",
        notes: "Located inside Bole International Airport"
      }
    ],
    employeeCount: void 0,
    ownershipSummary: "Wholly owned by Ethiopian Airlines Group.",
    founders: ["Ethiopian Airlines Group"],
    owners: ["Ethiopian Airlines Group"],
    shareholders: [{ name: "Ethiopian Airlines Group", stake: "100%" }],
    parentCompany: {
      name: "Ethiopian Airlines Group",
      amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u12A0\u12E8\u122D \u1218\u1295\u1308\u12F5 \u130D\u1229\u1355",
      linkedId: "ethiopian-airlines-group",
      country: "Ethiopia",
      relationship: "Parent aviation holding group"
    },
    executives: [],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Phase II Room & Banquet Expansion",
        date: "2023",
        category: "Expansion",
        summary: "Completed expansion bringing total room capacity above 1,000 keys, making it one of Africa\u2019s largest airport hotels."
      }
    ],
    keywords: ["hotel", "hospitality", "skylight", "bole", "conference", "tourism", "transit hotel"],
    isEthiopianEntity: true,
    originTag: "directory"
  },
  {
    id: "ethiopian-aviation-university",
    englishName: "Ethiopian Aviation University",
    amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u12A0\u126A\u12EC\u123D\u1295 \u12E9\u1292\u1268\u122D\u1232\u1272",
    previousNames: ["Ethiopian Aviation Academy"],
    alternativeNames: ["EAU", "Ethiopian Airlines Aviation Academy"],
    abbreviations: ["EAU", "EAA"],
    yearEstablished: 1956,
    registrationInfo: "Upgraded from Aviation Academy to full university status in 2023 under Ethiopian higher education regulation",
    entityType: "Higher Education Institution",
    presenceScope: "ethiopia_only",
    monogram: "AU",
    accentColor: "#1B4332",
    secondaryColor: "#2D6A4F",
    logoStyle: "geometric",
    shortDescription: "Specialized aviation university in Addis Ababa offering aerospace, pilot, maintenance, and hospitality degrees.",
    businessDescription: "Originally founded as the Ethiopian Aviation Academy in 1956, the institution became Ethiopian Aviation University in 2023. It trains pilots, aircraft maintenance technicians, cabin crew, and aviation management graduates from across Ethiopia and dozens of African countries.",
    mainSector: "Higher Education & Aviation",
    industryClassification: "Specialized Aerospace & Technical University",
    productsAndServices: [
      "Pilot training and flight simulator programs",
      "BSc in Aeronautical Engineering & Aviation Management",
      "Aircraft Maintenance Technician certification",
      "Hospitality, tourism, and cabin crew diplomas"
    ],
    mainBusinessActivities: [
      "Technical workforce training for Ethiopian Airlines Group and regional carriers",
      "Accredited undergraduate and postgraduate aviation degree programs"
    ],
    headquarters: "Bole, Addis Ababa, Ethiopia",
    operatingRegion: "Addis Ababa & Regional Training Centers",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (Main Campus)", "Flight training airfields in Hawassa and Dire Dawa"],
      international: []
    },
    locations: [
      {
        name: "Main Campus",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "campus"
      }
    ],
    employeeCount: void 0,
    ownershipSummary: "Wholly owned academic division of Ethiopian Airlines Group.",
    founders: ["Ethiopian Airlines Group"],
    owners: ["Ethiopian Airlines Group"],
    shareholders: [{ name: "Ethiopian Airlines Group", stake: "100%" }],
    parentCompany: {
      name: "Ethiopian Airlines Group",
      amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u12A0\u12E8\u122D \u1218\u1295\u1308\u12F5 \u130D\u1229\u1355",
      linkedId: "ethiopian-airlines-group",
      country: "Ethiopia",
      relationship: "Parent aviation holding group"
    },
    executives: [],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Transition to Accredited University Status",
        date: "2023",
        category: "Corporate",
        summary: "Elevated from a vocational aviation academy to Ethiopian Aviation University delivering BSc and MSc programs."
      }
    ],
    keywords: ["aviation university", "pilot school", "academy", "aeronautical engineering", "addis ababa", "education"],
    isEthiopianEntity: true,
    originTag: "directory"
  },
  {
    id: "ethiopian-mro-services",
    englishName: "Ethiopian MRO Services",
    amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u12A0\u12CD\u122E\u1355\u120B\u1295 \u1325\u1308\u1293 \u12A0\u1308\u120D\u130D\u120E\u1275",
    previousNames: [],
    alternativeNames: ["ET MRO", "Ethiopian Maintenance Repair & Overhaul"],
    abbreviations: ["ET MRO"],
    yearEstablished: 1957,
    registrationInfo: "Aviation maintenance division of Ethiopian Airlines Group certified by FAA, EASA, and ECAA",
    entityType: "State-Owned Enterprise",
    presenceScope: "ethiopia_only",
    monogram: "MR",
    accentColor: "#2D3748",
    secondaryColor: "#4A5568",
    logoStyle: "solid",
    shortDescription: "Largest aircraft maintenance, repair, and overhaul hub in Africa serving commercial and cargo fleets.",
    businessDescription: "Ethiopian MRO Services maintains airframes, engines, and landing gear for Ethiopian Airlines and third-party airlines across Africa and the Middle East. Operating multiple widebody hangars in Addis Ababa, it also manufactures select aircraft wire harnesses and cabin components.",
    mainSector: "Aerospace & Engineering",
    industryClassification: "Aircraft Maintenance, Repair & Overhaul",
    productsAndServices: [
      "Airframe heavy checks and line maintenance",
      "Jet engine overhaul and testing",
      "Component, avionics, and landing gear repair",
      "Aircraft wiring harness and component fabrication"
    ],
    mainBusinessActivities: [
      "Third-party airline fleet maintenance contracts across Africa",
      "Technical hangar operations at Bole International Airport"
    ],
    headquarters: "Bole International Airport, Addis Ababa, Ethiopia",
    operatingRegion: "Addis Ababa",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (Bole Hangar Complex)"],
      international: []
    },
    locations: [
      {
        name: "Primary MRO Hangar Complex",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "factory"
      }
    ],
    employeeCount: void 0,
    ownershipSummary: "Wholly owned division of Ethiopian Airlines Group.",
    founders: ["Ethiopian Airlines Group"],
    owners: ["Ethiopian Airlines Group"],
    shareholders: [{ name: "Ethiopian Airlines Group", stake: "100%" }],
    parentCompany: {
      name: "Ethiopian Airlines Group",
      amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u12A0\u12E8\u122D \u1218\u1295\u1308\u12F5 \u130D\u1229\u1355",
      linkedId: "ethiopian-airlines-group",
      country: "Ethiopia",
      relationship: "Parent aviation holding group"
    },
    executives: [],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Expanded Narrowbody & Engine Maintenance Capacity",
        date: "2024",
        category: "Expansion",
        summary: "Upgraded engine test and line maintenance capabilities to support growing regional aircraft fleets."
      }
    ],
    keywords: ["mro", "aircraft maintenance", "hangar", "aerospace", "engine overhaul", "aviation engineering"],
    isEthiopianEntity: true,
    originTag: "directory"
  },
  {
    id: "ethio-telecom",
    englishName: "Ethio Telecom",
    amharicName: "\u12A2\u1275\u12EE \u1274\u120C\u12AE\u121D",
    previousNames: [
      "Ethiopian Telecommunications Corporation (ETC)",
      "Ethiopian Telecommunications Authority (ETA)",
      "Imperial Board of Telecommunications of Ethiopia"
    ],
    alternativeNames: ["telebirr", "Ethiotelecom", "\u12A2\u1275\u12EE\u1274\u120C\u12AE\u121D"],
    abbreviations: ["ET", "ETC"],
    yearEstablished: 1894,
    registrationInfo: "Share company regulated by the Ethiopian Communications Authority (ECA)",
    entityType: "Share Company (S.C.)",
    presenceScope: "ethiopia_only",
    monogram: "ET",
    accentColor: "#1B4332",
    secondaryColor: "#0F5132",
    logoStyle: "solid",
    shortDescription: "Ethiopia\u2019s historic national telecommunications operator delivering mobile, fiber broadband, enterprise cloud, and telebirr digital payments.",
    businessDescription: "Tracing its origins to 1894, Ethio Telecom is the largest telecommunications provider in Ethiopia. Serving tens of millions of mobile and broadband customers nationwide, it also operates telebirr\u2014Ethiopia\u2019s dominant mobile money and digital financial services platform\u2014and enterprise cloud infrastructure.",
    mainSector: "Telecommunications & Fintech",
    industryClassification: "Integrated Telecommunications & Mobile Money",
    productsAndServices: [
      "Mobile voice, SMS, 4G LTE, and 5G data services",
      "Fixed-line and fiber-to-the-home (FTTH) broadband",
      "telebirr mobile money, merchant payments, and digital lending",
      "Enterprise cloud hosting and data center services",
      "International wholesale connectivity"
    ],
    mainBusinessActivities: [
      "Nationwide telecom network infrastructure deployment",
      "Financial inclusion expansion through telebirr digital wallet",
      "Digital government and enterprise connectivity solutions"
    ],
    headquarters: "Churchill Avenue, Addis Ababa, Ethiopia",
    operatingRegion: "Nationwide (all regions of Ethiopia)",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (Headquarters)", "Nationwide regional offices and retail service centers"],
      international: []
    },
    locations: [
      {
        name: "Corporate Headquarters",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "headquarters",
        notes: "Churchill Avenue"
      }
    ],
    employeeCount: "20,000+",
    ownershipSummary: "Majority state-owned via Ethiopian Investment Holdings, following a partial public share offering opened to Ethiopian citizens in 2024.",
    founders: ["Imperial Ethiopian Government"],
    owners: ["Ethiopian Investment Holdings", "Ethiopian retail shareholders (partial offering)"],
    shareholders: [
      { name: "Ethiopian Investment Holdings", stake: "Majority" },
      { name: "Public Ethiopian Investors (offered via telebirr)", stake: "Up to 10% offered" }
    ],
    parentCompany: {
      name: "Ethiopian Investment Holdings",
      amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u12A2\u1295\u1268\u1235\u1275\u1218\u1295\u1275 \u1206\u120D\u12F2\u1295\u130D\u1235",
      linkedId: "ethiopian-investment-holdings",
      country: "Ethiopia",
      relationship: "Majority state holding parent"
    },
    executives: [
      { name: "Frehiwot Tamru", role: "Chief Executive Officer", category: "executive" }
    ],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Launched First Public Share Offering via telebirr",
        date: "October 2024",
        category: "Corporate",
        summary: "Opened sale of 100 million ordinary shares (10% stake) to Ethiopian citizens ahead of listing on the Ethiopian Securities Exchange."
      },
      {
        title: "Expanded Commercial 5G Coverage Across Major Ethiopian Cities",
        date: "2024",
        category: "Expansion",
        summary: "Extended commercial 5G sites beyond Addis Ababa to regional hubs including Adama, Jigjiga, and Dire Dawa."
      },
      {
        title: "Scaled telebirr Digital Lending & Fuel Payment Ecosystem",
        date: "2024",
        category: "Product",
        summary: "Grew telebirr past 45 million registered subscribers alongside merchant QR and digital fuel payment mandates."
      }
    ],
    keywords: ["telecom", "telebirr", "etc", "internet", "5g", "mobile money", "broadband", "sim", "cloud", "ethiopia"],
    isEthiopianEntity: true,
    originTag: "directory"
  },
  {
    id: "safaricom-ethiopia",
    englishName: "Safaricom Telecommunications Ethiopia PLC",
    amharicName: "\u1233\u134B\u122A\u12AE\u121D \u1274\u120C\u12AE\u1219\u1292\u12AC\u123D\u1295\u1235 \u12A2\u1275\u12EE\u1335\u12EB",
    previousNames: [],
    alternativeNames: ["Safaricom Ethiopia", "M-Pesa Ethiopia"],
    abbreviations: ["STE"],
    yearEstablished: 2021,
    registrationInfo: "Licensed private telecommunications operator in Ethiopia (first nationwide private license issued by ECA)",
    entityType: "Subsidiary of Foreign Group",
    presenceScope: "foreign_parent_ethiopian_subsidiary",
    monogram: "SE",
    accentColor: "#0F5132",
    secondaryColor: "#16A34A",
    logoStyle: "solid",
    shortDescription: "Ethiopia\u2019s first private nationwide telecommunications operator offering 4G mobile connectivity, enterprise services, and M-Pesa mobile money.",
    businessDescription: "Safaricom Telecommunications Ethiopia PLC is a locally incorporated Ethiopian company backed by an international consortium. Following receipt of Ethiopia\u2019s first private nationwide telecom license in 2021 and commercial launch in 2022, it expanded 4G infrastructure across major regions and obtained a payment instrument issuer license to operate M-Pesa in Ethiopia.",
    mainSector: "Telecommunications & Fintech",
    industryClassification: "Mobile Network Operator & Payment Instrument Issuer",
    productsAndServices: [
      "4G mobile voice, SMS, and data plans",
      "M-Pesa mobile money transfers and merchant payments",
      "Enterprise connectivity and corporate internet",
      "Mobile handsets and retail franchise outlets"
    ],
    mainBusinessActivities: [
      "Building independent telecom tower and fiber infrastructure across Ethiopia",
      "Operating M-Pesa digital financial services licensed by NBE"
    ],
    headquarters: "Bole, Addis Ababa, Ethiopia",
    operatingRegion: "Major cities and regional corridors across Ethiopia",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (Headquarters)", "Dire Dawa", "Adama", "Bahir Dar", "Hawassa", "Jigjiga", "Gondar", "Jimma", "Mekelle and expanding cities"],
      international: []
    },
    locations: [
      {
        name: "Addis Ababa Headquarters",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "headquarters"
      },
      {
        name: "Addis Ababa Data Center",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "hub"
      }
    ],
    employeeCount: void 0,
    ownershipSummary: "Ethiopian PLC owned by the Global Partnership for Ethiopia consortium (foreign parent entities noted strictly for corporate ownership context).",
    founders: ["Global Partnership for Ethiopia Consortium"],
    owners: ["Global Partnership for Ethiopia B.V."],
    shareholders: [
      { name: "Global Partnership for Ethiopia Consortium (Safaricom PLC, Vodacom, Vodafone, Sumitomo, BII)", stake: "Majority" },
      { name: "International Finance Corporation (IFC)", stake: "Minority strategic stake" }
    ],
    parentCompany: {
      name: "Global Partnership for Ethiopia B.V.",
      country: "Netherlands / Kenya-led Consortium",
      relationship: "Foreign parent consortium (contextual reference only; Ethiopian PLC operates locally)"
    },
    executives: [
      { name: "Wim Vanhelleputte", role: "Chief Executive Officer", category: "executive" }
    ],
    directors: [],
    subsidiaries: [
      {
        id: "m-pesa-ethiopia",
        name: "M-Pesa Safaricom Ethiopia",
        amharicName: "\u12A4\u121D-\u1354\u1233 \u12A2\u1275\u12EE\u1335\u12EB",
        sector: "Fintech & Mobile Money",
        description: "Mobile financial services subsidiary licensed by the National Bank of Ethiopia to offer digital wallets and transfers.",
        relationship: "Dedicated licensed financial services unit",
        monogram: "MP",
        accentColor: "#0F5132",
        operatingInEthiopia: true
      }
    ],
    recentActivities: [
      {
        title: "Commercial Rollout of M-Pesa Mobile Money in Ethiopia",
        date: "2023\u20132024",
        category: "Product",
        summary: "Expanded agent network, bank interoperability, and merchant acceptance for M-Pesa across Ethiopia."
      },
      {
        title: "Network Tower Expansion Past 3,000+ Sites",
        date: "2024",
        category: "Expansion",
        summary: "Accelerated 4G network coverage reaching over 40% of Ethiopia\u2019s population."
      }
    ],
    keywords: ["safaricom", "mpesa", "m-pesa", "telecom", "4g", "mobile money", "network", "private telecom", "ethiopia"],
    isEthiopianEntity: true,
    originTag: "directory"
  },
  {
    id: "m-pesa-ethiopia",
    englishName: "M-Pesa Safaricom Ethiopia",
    amharicName: "\u12A4\u121D-\u1354\u1233 \u12A2\u1275\u12EE\u1335\u12EB",
    previousNames: [],
    alternativeNames: ["M-Pesa Ethiopia", "Safaricom M-Pesa"],
    abbreviations: ["M-Pesa ET"],
    yearEstablished: 2023,
    registrationInfo: "Licensed Payment Instrument Issuer authorized by the National Bank of Ethiopia (NBE)",
    entityType: "Subsidiary of Foreign Group",
    presenceScope: "foreign_parent_ethiopian_subsidiary",
    monogram: "MP",
    accentColor: "#16A34A",
    secondaryColor: "#0F5132",
    logoStyle: "solid",
    shortDescription: "Licensed mobile money platform operating in Ethiopia under Safaricom Ethiopia providing digital wallets, remittances, and merchant payments.",
    businessDescription: "M-Pesa Safaricom Ethiopia operates as the dedicated mobile financial services arm of Safaricom Telecommunications Ethiopia PLC. Authorized by the National Bank of Ethiopia in 2023, it enables person-to-person transfers, airtime purchases, bill payments, and inward diaspora remittance settlement into Ethiopian birr.",
    mainSector: "Fintech & Mobile Money",
    industryClassification: "Digital Payments & Payment Instrument Issuer",
    productsAndServices: [
      "Peer-to-peer digital money transfers",
      "Merchant QR and bill payments",
      "Airtime top-up and mobile bundles",
      "International remittance receipt in ETB"
    ],
    mainBusinessActivities: [
      "Agent network onboarding and cash-in/cash-out liquidity in Ethiopia",
      "Integration with Ethiopian commercial banks and EthSwitch"
    ],
    headquarters: "Addis Ababa, Ethiopia",
    operatingRegion: "Nationwide Digital Access",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (Operations Center)", "Agent network across active regional markets"],
      international: []
    },
    locations: [
      {
        name: "Addis Ababa Digital Finance Office",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "office"
      }
    ],
    employeeCount: void 0,
    ownershipSummary: "Operated by Safaricom Telecommunications Ethiopia PLC.",
    founders: ["Safaricom Telecommunications Ethiopia PLC"],
    owners: ["Safaricom Telecommunications Ethiopia PLC"],
    shareholders: [],
    parentCompany: {
      name: "Safaricom Telecommunications Ethiopia PLC",
      amharicName: "\u1233\u134B\u122A\u12AE\u121D \u1274\u120C\u12AE\u1219\u1292\u12AC\u123D\u1295\u1235 \u12A2\u1275\u12EE\u1335\u12EB",
      linkedId: "safaricom-ethiopia",
      country: "Ethiopia",
      relationship: "Parent Ethiopian operating company"
    },
    executives: [],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Cross-Network Interoperability & Bank Integrations",
        date: "2024",
        category: "Partnership",
        summary: "Expanded account-to-wallet links with major Ethiopian commercial banks and payment switches."
      }
    ],
    keywords: ["mpesa", "m-pesa", "wallet", "fintech", "mobile money", "payments", "remittance", "safaricom"],
    isEthiopianEntity: true,
    originTag: "directory"
  },
  {
    id: "commercial-bank-of-ethiopia",
    englishName: "Commercial Bank of Ethiopia",
    amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u1295\u130D\u12F5 \u1263\u1295\u12AD",
    previousNames: ["State Bank of Ethiopia (commercial banking split, 1963)"],
    alternativeNames: ["CBE", "CBE Birr", "CBE Noor", "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u1295\u130D\u12F5 \u1263\u1295\u12AD"],
    abbreviations: ["CBE"],
    yearEstablished: 1963,
    registrationInfo: "State-owned commercial bank licensed and supervised by the National Bank of Ethiopia (NBE); origins trace to State Bank of Ethiopia (1942)",
    entityType: "State-Owned Enterprise",
    presenceScope: "ethiopia_headquartered_international",
    monogram: "CB",
    accentColor: "#3B3252",
    secondaryColor: "#92400E",
    logoStyle: "solid",
    shortDescription: "Ethiopia\u2019s largest commercial bank serving tens of millions of depositors through nationwide branches, CBE Birr, and CBE Noor.",
    businessDescription: "Commercial Bank of Ethiopia (CBE) is the dominant financial institution in Ethiopia by total assets, branch count, and deposit mobilization. Headquartered in its landmark skyscraper in Addis Ababa\u2019s financial district, CBE finances major national infrastructure, corporate trade, and retail banking while operating CBE Birr mobile money and CBE Noor interest-free banking.",
    mainSector: "Banking & Financial Services",
    industryClassification: "State-Owned Commercial Bank",
    productsAndServices: [
      "Retail savings, checking, and time deposit accounts",
      "Corporate, SME, and national infrastructure lending",
      "Trade finance and foreign exchange services",
      "CBE Birr mobile wallet and digital banking",
      "CBE Noor interest-free (Sharia-compliant) banking"
    ],
    mainBusinessActivities: [
      "Deposit mobilization and credit intermediation across Ethiopia",
      "Primary clearing and sovereign-linked project finance",
      "Digital banking and ATM/POS infrastructure deployment"
    ],
    headquarters: "Ras Desta Damtew Street, Addis Ababa, Ethiopia",
    operatingRegion: "Nationwide across Ethiopia \xB7 Regional branches",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (Headquarters Tower)", "1,900+ branches nationwide"],
      international: ["Juba (South Sudan)", "Djibouti City (Djibouti)"]
    },
    locations: [
      {
        name: "CBE Headquarters Tower",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "headquarters",
        notes: "Financial District, Addis Ababa"
      },
      {
        name: "Djibouti Branch",
        city: "Djibouti City",
        country: "Djibouti",
        type: "branch"
      },
      {
        name: "South Sudan Subsidiary Office",
        city: "Juba",
        country: "South Sudan",
        type: "branch"
      }
    ],
    employeeCount: "40,000+",
    ownershipSummary: "100% owned by the Government of Ethiopia under Ethiopian Investment Holdings.",
    founders: ["Government of Ethiopia"],
    owners: ["Ethiopian Investment Holdings"],
    shareholders: [{ name: "Ethiopian Investment Holdings", stake: "100%" }],
    parentCompany: {
      name: "Ethiopian Investment Holdings",
      amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u12A2\u1295\u1268\u1235\u1275\u1218\u1295\u1275 \u1206\u120D\u12F2\u1295\u130D\u1235",
      linkedId: "ethiopian-investment-holdings",
      country: "Ethiopia",
      relationship: "State holding parent"
    },
    executives: [
      { name: "Abie Sano", role: "President", category: "executive" }
    ],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Digital Transaction Growth & CBE Birr Plus Expansion",
        date: "2024",
        category: "Product",
        summary: "Expanded mobile banking and digital loan access, shifting the majority of retail customer transactions to electronic channels."
      },
      {
        title: "Foreign Exchange Reform Transition",
        date: "July 2024",
        category: "Corporate",
        summary: "Adopted market-based daily foreign exchange quoting following Ethiopia\u2019s macroeconomic reform."
      }
    ],
    keywords: ["cbe", "bank", "commercial bank", "cbe birr", "cbe noor", "banking", "loans", "forex", "addis ababa", "ethiopia"],
    isEthiopianEntity: true,
    originTag: "directory"
  },
  {
    id: "ethiopian-electric-power",
    englishName: "Ethiopian Electric Power",
    amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u12A4\u120C\u12AD\u1275\u122A\u12AD \u1283\u12ED\u120D",
    previousNames: ["Ethiopian Electric Power Corporation (EEPCo)"],
    alternativeNames: ["EEP", "EEPCo", "Ethiopian Power"],
    abbreviations: ["EEP", "EEPCo"],
    yearEstablished: 2013,
    registrationInfo: "State-owned enterprise restructured from EEPCo under Council of Ministers Regulation No. 302/2013",
    entityType: "State-Owned Enterprise",
    presenceScope: "ethiopia_headquartered_international",
    monogram: "EE",
    accentColor: "#1E3A5F",
    secondaryColor: "#0F5132",
    logoStyle: "geometric",
    shortDescription: "National power generation and high-voltage transmission utility operating Ethiopia\u2019s hydropower, wind, and geothermal plants.",
    businessDescription: "Formed in 2013 when the former EEPCo split into generation/transmission and distribution entities, Ethiopian Electric Power (EEP) develops, owns, and operates Ethiopia\u2019s major power plants\u2014including the Grand Ethiopian Renaissance Dam (GERD)\u2014and exports surplus electricity to neighboring East African grids.",
    mainSector: "Energy & Power Generation",
    industryClassification: "Electric Power Generation & High-Voltage Transmission",
    productsAndServices: [
      "Hydroelectric, wind, and geothermal power generation",
      "High-voltage national transmission grid operation",
      "Cross-border electricity export sales",
      "Bulk power supply to Ethiopian Electric Utility (EEU)"
    ],
    mainBusinessActivities: [
      "Commissioning and operating renewable power generation assets",
      "Regional grid interconnectivity with Kenya, Sudan, Djibouti, and Tanzania"
    ],
    headquarters: "Addis Ababa, Ethiopia",
    operatingRegion: "Nationwide Grid & East African Exports",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (Headquarters)", "Power stations across Benishangul-Gumuz, Oromia, SNNPR, Amhara, and Tigray"],
      international: ["Cross-border bulk power supply agreements with Kenya, Djibouti, and Sudan"]
    },
    locations: [
      {
        name: "Corporate Headquarters",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "headquarters"
      },
      {
        name: "Grand Ethiopian Renaissance Dam (GERD)",
        city: "Guba",
        country: "Ethiopia",
        type: "factory",
        notes: "Benishangul-Gumuz Region"
      }
    ],
    employeeCount: void 0,
    ownershipSummary: "Wholly owned by the Government of Ethiopia.",
    founders: ["Government of Ethiopia"],
    owners: ["Ethiopian Investment Holdings"],
    shareholders: [{ name: "Ethiopian Investment Holdings", stake: "100%" }],
    parentCompany: {
      name: "Ethiopian Investment Holdings",
      amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u12A2\u1295\u1268\u1235\u1275\u1218\u1295\u1275 \u1206\u120D\u12F2\u1295\u130D\u1235",
      linkedId: "ethiopian-investment-holdings",
      country: "Ethiopia",
      relationship: "State holding parent"
    },
    executives: [],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Additional GERD Generating Units Synchronized",
        date: "2024",
        category: "Project",
        summary: "Brought additional hydropower turbines online at the Grand Ethiopian Renaissance Dam, increasing national grid capacity."
      },
      {
        title: "Expanded Power Export Revenues to Kenya",
        date: "2024",
        category: "Expansion",
        summary: "Increased cross-border renewable power delivery via the Ethiopia\u2013Kenya HVDC transmission corridor."
      }
    ],
    keywords: ["eep", "eepco", "electric", "power", "gerd", "hydropower", "energy", "wind", "transmission", "electricity"],
    isEthiopianEntity: true,
    originTag: "directory"
  },
  {
    id: "ethiopian-shipping-and-logistics",
    englishName: "Ethiopian Shipping & Logistics",
    amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u12E8\u1263\u1205\u122D \u1275\u122B\u1295\u1235\u1356\u122D\u1275\u1293 \u120E\u1302\u1235\u1272\u12AD\u1235",
    previousNames: ["Ethiopian Shipping & Logistics Services Enterprise (ESLSE)", "Ethiopian Shipping Lines"],
    alternativeNames: ["ESL", "ESLSE", "Modjo Dry Port"],
    abbreviations: ["ESL", "ESLSE"],
    yearEstablished: 1964,
    registrationInfo: "State-owned enterprise restructured via merger of Ethiopian Shipping Lines, Maritime & Transit Services, and Dry Port Enterprise (2011)",
    entityType: "State-Owned Enterprise",
    presenceScope: "ethiopia_headquartered_international",
    monogram: "SL",
    accentColor: "#1E3A5F",
    secondaryColor: "#334155",
    logoStyle: "split",
    shortDescription: "Ethiopia\u2019s national multimodal maritime carrier, freight forwarder, and dry port operator anchoring import-export trade.",
    businessDescription: "Ethiopian Shipping & Logistics (ESL) operates ocean-going vessels, multimodal container freight corridors connecting Red Sea ports (primarily Djibouti) to Ethiopian inland dry ports such as Modjo, and specialized maritime warehousing.",
    mainSector: "Maritime & Logistics",
    industryClassification: "Shipping, Multimodal Freight Forwarding & Dry Ports",
    productsAndServices: [
      "Ocean container and bulk cargo shipping",
      "Multimodal sea-rail-road freight forwarding",
      "Inland dry port operations and container warehousing",
      "Customs clearing and port agency services"
    ],
    mainBusinessActivities: [
      "Managing Ethiopia\u2019s principal dry port network led by Modjo Dry Port",
      "Coordinating container traffic between Djibouti port corridors and inland industrial parks"
    ],
    headquarters: "Addis Ababa, Ethiopia",
    operatingRegion: "Ethiopia \xB7 Djibouti Trade Corridor",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (HQ)", "Modjo, Kality, Semera, Dire Dawa, Mekelle, Hawassa, and Kombolcha dry ports"],
      international: ["Port agency presence in Djibouti and global maritime shipping lanes"]
    },
    locations: [
      {
        name: "Corporate Headquarters",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "headquarters"
      },
      {
        name: "Modjo Dry Port Hub",
        city: "Modjo",
        country: "Ethiopia",
        type: "hub",
        notes: "Ethiopia\u2019s primary inland logistics hub"
      }
    ],
    employeeCount: void 0,
    ownershipSummary: "Wholly owned by the Government of Ethiopia under Ethiopian Investment Holdings.",
    founders: ["Government of Ethiopia"],
    owners: ["Ethiopian Investment Holdings"],
    shareholders: [{ name: "Ethiopian Investment Holdings", stake: "100%" }],
    parentCompany: {
      name: "Ethiopian Investment Holdings",
      amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u12A2\u1295\u1268\u1235\u1275\u1218\u1295\u1275 \u1206\u120D\u12F2\u1295\u130D\u1235",
      linkedId: "ethiopian-investment-holdings",
      country: "Ethiopia",
      relationship: "State holding parent"
    },
    executives: [],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Modjo Dry Port Modernization Works",
        date: "2024",
        category: "Project",
        summary: "Upgraded cold-chain storage, rail sidings, and container-handling yards along the Addis\u2013Djibouti corridor."
      }
    ],
    keywords: ["esl", "eslse", "shipping", "logistics", "modjo dry port", "maritime", "freight", "djibouti", "containers"],
    isEthiopianEntity: true,
    originTag: "directory"
  }
];

// src/data/companiesPart2.ts
var COMPANIES_PART_2 = [
  {
    id: "midroc-investment-group",
    englishName: "MIDROC Investment Group",
    amharicName: "\u121A\u12F5\u122E\u12AD \u12A2\u1295\u1268\u1235\u1275\u1218\u1295\u1275 \u130D\u1229\u1355",
    previousNames: ["MIDROC Ethiopia"],
    alternativeNames: ["MIDROC", "MIDROC Group Ethiopia"],
    abbreviations: ["MIG", "MIDROC"],
    yearEstablished: 1994,
    registrationInfo: "Privately held Ethiopian diversified conglomerate headquartered in Addis Ababa",
    entityType: "Conglomerate / Group",
    presenceScope: "ethiopia_only",
    monogram: "MI",
    accentColor: "#4A3728",
    secondaryColor: "#0F5132",
    logoStyle: "solid",
    shortDescription: "One of Ethiopia\u2019s largest private investment conglomerates spanning mining, cement, hospitality, agriculture, manufacturing, and healthcare.",
    businessDescription: "MIDROC Investment Group brings together dozens of operating subsidiaries across strategic Ethiopian economic sectors. Founded in the mid-1990s as MIDROC Ethiopia, the group owns major domestic assets including Sheraton Addis, Derba Midroc Cement, Ethio Agri-CEFT, and industrial manufacturing enterprises.",
    mainSector: "Diversified Conglomerate",
    industryClassification: "Multi-Sector Private Investment Group",
    productsAndServices: [
      "Hospitality and luxury hotels",
      "Cement production and construction materials",
      "Commercial agriculture, tea, and coffee estates",
      "Mining, paints, plastics, and industrial manufacturing",
      "Private healthcare and commercial real estate"
    ],
    mainBusinessActivities: [
      "Direct private investment and industrial development in Ethiopia",
      "Operation of vertically integrated agribusiness and manufacturing subsidiaries"
    ],
    headquarters: "Addis Ababa, Ethiopia",
    operatingRegion: "Nationwide across Ethiopia",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (HQ)", "Oromia, Amhara, SNNPR, and regional industrial sites"],
      international: []
    },
    locations: [
      {
        name: "Group Headquarters",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "headquarters"
      }
    ],
    employeeCount: void 0,
    ownershipSummary: "Privately owned conglomerate founded by Sheikh Mohammed Hussein Ali Al-Amoudi.",
    founders: ["Sheikh Mohammed Hussein Ali Al-Amoudi"],
    owners: ["Sheikh Mohammed Hussein Ali Al-Amoudi"],
    shareholders: [],
    executives: [
      { name: "Jemal Ahmed", role: "Chief Executive Officer", category: "executive" }
    ],
    directors: [],
    subsidiaries: [
      {
        id: "sheraton-addis",
        name: "Sheraton Addis",
        amharicName: "\u1238\u122B\u1270\u1295 \u12A0\u12F2\u1235",
        sector: "Hospitality",
        description: "Iconic five-star Luxury Collection hotel in central Addis Ababa hosting diplomatic and international events.",
        relationship: "Group hospitality subsidiary",
        monogram: "SA",
        accentColor: "#4A3728",
        operatingInEthiopia: true
      },
      {
        id: "derba-midroc-cement",
        name: "Derba Midroc Cement PLC",
        amharicName: "\u12F0\u122D\u1263 \u121A\u12F5\u122E\u12AD \u1232\u121A\u1295\u1276",
        sector: "Construction & Manufacturing",
        description: "Major Ethiopian cement manufacturer located north of Addis Ababa in Oromia Region.",
        relationship: "Group industrial subsidiary",
        monogram: "DM",
        accentColor: "#2D3748",
        operatingInEthiopia: true
      },
      {
        id: "ethio-agri-ceft",
        name: "Ethio Agri-CEFT PLC",
        amharicName: "\u12A2\u1275\u12EE \u12A0\u130D\u122A-\u1234\u134D\u1275",
        sector: "Agriculture & Coffee",
        description: "Large-scale commercial producer and exporter of Ethiopian coffee, tea, spices, and agricultural commodities.",
        relationship: "Group agribusiness subsidiary",
        monogram: "EA",
        accentColor: "#0F5132",
        operatingInEthiopia: true
      }
    ],
    recentActivities: [
      {
        title: "Group-Wide Rebranding & Corporate Consolidation",
        date: "2021\u20132024",
        category: "Corporate",
        summary: "Streamlined subsidiary governance under the unified MIDROC Investment Group structure."
      },
      {
        title: "Agricultural Export & Manufacturing Capacity Investments",
        date: "2024",
        category: "Investment",
        summary: "Continued capital upgrades across coffee estates, tea processing, and domestic building material plants."
      }
    ],
    keywords: ["midroc", "conglomerate", "holding", "sheraton addis", "derba cement", "agri-ceft", "al-amoudi", "ethiopia"],
    isEthiopianEntity: true,
    originTag: "directory"
  },
  {
    id: "sheraton-addis",
    englishName: "Sheraton Addis",
    amharicName: "\u1238\u122B\u1270\u1295 \u12A0\u12F2\u1235",
    previousNames: [],
    alternativeNames: ["Sheraton Addis, a Luxury Collection Hotel"],
    abbreviations: [],
    yearEstablished: 1998,
    registrationInfo: "Ethiopian hospitality asset owned by MIDROC Investment Group",
    entityType: "Private Limited Company (PLC)",
    presenceScope: "ethiopia_only",
    monogram: "SA",
    accentColor: "#4A3728",
    secondaryColor: "#92400E",
    logoStyle: "outline",
    shortDescription: "Landmark five-star luxury hotel in central Addis Ababa owned by MIDROC Investment Group.",
    businessDescription: "Opened in 1998, Sheraton Addis is a flagship luxury hotel situated overlooking central Addis Ababa. Owned by MIDROC Investment Group and managed under Marriott\u2019s Luxury Collection brand, it serves visiting heads of state, diplomatic missions, and international business conferences.",
    mainSector: "Hospitality & Tourism",
    industryClassification: "Luxury Hotels & Diplomatic Venues",
    productsAndServices: [
      "Luxury rooms, suites, and private villas",
      "Grand Ballroom and summit venues",
      "Fine dining and leisure amenities"
    ],
    mainBusinessActivities: ["Five-star hospitality and diplomatic conference hosting in Addis Ababa"],
    headquarters: "Taitu Street, Addis Ababa, Ethiopia",
    operatingRegion: "Addis Ababa",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (Taitu Street)"],
      international: []
    },
    locations: [
      {
        name: "Sheraton Addis Hotel",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "headquarters"
      }
    ],
    employeeCount: void 0,
    ownershipSummary: "Owned by MIDROC Investment Group (operated under franchise/management with The Luxury Collection).",
    founders: ["MIDROC Investment Group"],
    owners: ["MIDROC Investment Group"],
    shareholders: [],
    parentCompany: {
      name: "MIDROC Investment Group",
      amharicName: "\u121A\u12F5\u122E\u12AD \u12A2\u1295\u1268\u1235\u1275\u1218\u1295\u1275 \u130D\u1229\u1355",
      linkedId: "midroc-investment-group",
      country: "Ethiopia",
      relationship: "Parent conglomerate"
    },
    executives: [],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Hosted High-Level African Union & Diplomatic Summits",
        date: "2024",
        category: "Corporate",
        summary: "Served as a primary venue for major multilateral forums and bilateral meetings in Addis Ababa."
      }
    ],
    keywords: ["sheraton", "hotel", "luxury", "midroc", "addis ababa", "hospitality", "conference"],
    isEthiopianEntity: true,
    originTag: "directory"
  },
  {
    id: "derba-midroc-cement",
    englishName: "Derba Midroc Cement PLC",
    amharicName: "\u12F0\u122D\u1263 \u121A\u12F5\u122E\u12AD \u1232\u121A\u1295\u1276",
    previousNames: [],
    alternativeNames: ["Derba Cement", "DMC"],
    abbreviations: ["DMC"],
    yearEstablished: 2006,
    registrationInfo: "Ethiopian Private Limited Company under MIDROC Investment Group",
    entityType: "Private Limited Company (PLC)",
    presenceScope: "ethiopia_only",
    monogram: "DM",
    accentColor: "#2D3748",
    secondaryColor: "#4A5568",
    logoStyle: "solid",
    shortDescription: "Major Ethiopian cement producer supplying Portland and Pozzolana cement for national infrastructure and real estate.",
    businessDescription: "Derba Midroc Cement PLC operates one of Ethiopia\u2019s largest integrated cement plants in the Sululta/Derba area north of Addis Ababa. It serves commercial real estate developers, contractors, and major public infrastructure projects across Ethiopia.",
    mainSector: "Construction & Manufacturing",
    industryClassification: "Cement & Building Materials Manufacturing",
    productsAndServices: [
      "Ordinary Portland Cement (OPC)",
      "Portland Pozzolana Cement (PPC)",
      "Bulk and bagged industrial cement supply"
    ],
    mainBusinessActivities: ["Integrated clinker and cement manufacturing in Oromia Region", "National bulk logistics distribution"],
    headquarters: "Addis Ababa / Derba, Ethiopia",
    operatingRegion: "Addis Ababa & Oromia Region",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (Corporate Office)", "Derba, Oromia Region (Manufacturing Plant)"],
      international: []
    },
    locations: [
      {
        name: "Derba Cement Plant",
        city: "Derba (North Shewa)",
        country: "Ethiopia",
        type: "factory"
      },
      {
        name: "Addis Ababa Head Office",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "headquarters"
      }
    ],
    employeeCount: void 0,
    ownershipSummary: "Subsidiary of MIDROC Investment Group.",
    founders: ["MIDROC Investment Group"],
    owners: ["MIDROC Investment Group"],
    shareholders: [],
    parentCompany: {
      name: "MIDROC Investment Group",
      amharicName: "\u121A\u12F5\u122E\u12AD \u12A2\u1295\u1268\u1235\u1275\u1218\u1295\u1275 \u130D\u1229\u1355",
      linkedId: "midroc-investment-group",
      country: "Ethiopia",
      relationship: "Parent conglomerate"
    },
    executives: [],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Sustained Supply for Corridor & Urban Infrastructure",
        date: "2024",
        category: "Corporate",
        summary: "Remained a key domestic supplier of bulk cement to Addis Ababa urban development and highway works."
      }
    ],
    keywords: ["cement", "derba", "midroc", "construction", "manufacturing", "building materials", "opc", "ppc"],
    isEthiopianEntity: true,
    originTag: "directory"
  },
  {
    id: "ethio-agri-ceft",
    englishName: "Ethio Agri-CEFT PLC",
    amharicName: "\u12A2\u1275\u12EE \u12A0\u130D\u122A-\u1234\u134D\u1275",
    previousNames: [],
    alternativeNames: ["Agri-CEFT", "Ethio Agri CEFT"],
    abbreviations: [],
    yearEstablished: 1997,
    registrationInfo: "Ethiopian Private Limited Company under MIDROC Investment Group",
    entityType: "Private Limited Company (PLC)",
    presenceScope: "ethiopia_only",
    monogram: "EA",
    accentColor: "#0F5132",
    secondaryColor: "#2D6A4F",
    logoStyle: "geometric",
    shortDescription: "Leading Ethiopian agribusiness operating coffee plantations, tea estates, flower farms, and spice processing centers.",
    businessDescription: "Ethio Agri-CEFT PLC is a diversified agricultural producer and exporter in Ethiopia. It manages highland coffee and tea estates alongside horticultural and food crop operations across southwestern and central Ethiopia.",
    mainSector: "Agriculture & Coffee",
    industryClassification: "Commercial Farming, Coffee & Tea Export",
    productsAndServices: [
      "Washed and natural Ethiopian Arabica coffee",
      "Black and green tea estates (Wushwush, Gumero)",
      "Spices, honey, and food crops",
      "Horticulture and agricultural export products"
    ],
    mainBusinessActivities: ["Agricultural estate management", "Processing and international commodity export from Ethiopia"],
    headquarters: "Addis Ababa, Ethiopia",
    operatingRegion: "Southwest & Central Ethiopia",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (HQ)", "Estates in Kaffa (Wushwush), Illubabor (Gumero), Limmu, and Oromia"],
      international: []
    },
    locations: [
      {
        name: "Corporate Office",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "headquarters"
      },
      {
        name: "Wushwush & Gumero Tea Estates",
        city: "Bonga / Gore",
        country: "Ethiopia",
        type: "factory"
      }
    ],
    employeeCount: void 0,
    ownershipSummary: "Subsidiary of MIDROC Investment Group.",
    founders: ["MIDROC Investment Group"],
    owners: ["MIDROC Investment Group"],
    shareholders: [],
    parentCompany: {
      name: "MIDROC Investment Group",
      amharicName: "\u121A\u12F5\u122E\u12AD \u12A2\u1295\u1268\u1235\u1275\u1218\u1295\u1275 \u130D\u1229\u1355",
      linkedId: "midroc-investment-group",
      country: "Ethiopia",
      relationship: "Parent conglomerate"
    },
    executives: [],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Export Expansion of Traceable Highland Coffee",
        date: "2024",
        category: "Expansion",
        summary: "Expanded specialty and traceable green coffee shipments to European and Asian roasters."
      }
    ],
    keywords: ["coffee", "tea", "agriculture", "agribusiness", "export", "midroc", "wushwush", "gumero", "spices"],
    isEthiopianEntity: true,
    originTag: "directory"
  },
  {
    id: "awash-bank",
    englishName: "Awash Bank S.C.",
    amharicName: "\u12A0\u12CB\u123D \u1263\u1295\u12AD",
    previousNames: ["Awash International Bank S.C."],
    alternativeNames: ["Awash Bank", "AIB", "\u12A0\u12CB\u123D \u12A2\u1295\u1270\u122D\u1293\u123D\u1293\u120D \u1263\u1295\u12AD"],
    abbreviations: ["AB", "AIB"],
    yearEstablished: 1994,
    registrationInfo: "First private commercial bank licensed in post-1991 Ethiopia by the National Bank of Ethiopia",
    entityType: "Share Company (S.C.)",
    presenceScope: "ethiopia_only",
    monogram: "AB",
    accentColor: "#1E3A5F",
    secondaryColor: "#D97706",
    logoStyle: "split",
    shortDescription: "Ethiopia\u2019s pioneer and largest private commercial bank offering retail, corporate, diaspora, and AwashBirr digital banking.",
    businessDescription: "Established in 1994 as the first private bank in modern Ethiopia, Awash Bank S.C. has grown into the country\u2019s largest private commercial bank by assets, profitability, and branch footprint. It operates AwashBirr Pro mobile banking and Awash Ikhlas interest-free banking.",
    mainSector: "Banking & Financial Services",
    industryClassification: "Private Commercial Bank",
    productsAndServices: [
      "Retail & corporate deposits and loans",
      "AwashBirr Pro digital wallet & mobile banking",
      "Awash Ikhlas interest-free banking",
      "Trade finance, remittances, and foreign exchange",
      "SME & agribusiness credit lines"
    ],
    mainBusinessActivities: ["Nationwide private commercial banking", "Digital payments and credit expansion"],
    headquarters: "Ras Abebe Aregay Street, Addis Ababa, Ethiopia",
    operatingRegion: "Nationwide across Ethiopia",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (Awash Towers HQ)", "900+ branches nationwide"],
      international: []
    },
    locations: [
      {
        name: "Awash Towers Headquarters",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "headquarters"
      }
    ],
    employeeCount: "18,000+",
    ownershipSummary: "Widely held Ethiopian share company owned by domestic private shareholders.",
    founders: ["Founding Ethiopian private shareholders (1994)"],
    owners: ["Public Ethiopian shareholders"],
    shareholders: [],
    executives: [
      { name: "Tsehay Shiferaw", role: "Chief Executive Officer", category: "executive" }
    ],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Expanded AwashBirr Pro Digital Ecosystem",
        date: "2024",
        category: "Product",
        summary: "Grew digital wallet adoption and merchant settlement features across urban and regional centers."
      },
      {
        title: "30th Anniversary Milestone & Branch Growth",
        date: "November 2024",
        category: "Corporate",
        summary: "Marked three decades as Ethiopia\u2019s first private commercial bank with continued asset and capital growth."
      }
    ],
    keywords: ["awash bank", "aib", "private bank", "awashbirr", "banking", "loans", "finance", "ethiopia"],
    isEthiopianEntity: true,
    originTag: "directory"
  },
  {
    id: "dashen-bank",
    englishName: "Dashen Bank S.C.",
    amharicName: "\u12F3\u123D\u1295 \u1263\u1295\u12AD",
    previousNames: [],
    alternativeNames: ["Dashen Bank", "Amole", "Dashen Sharik"],
    abbreviations: ["DB"],
    yearEstablished: 1995,
    registrationInfo: "Licensed private share company bank regulated by the National Bank of Ethiopia",
    entityType: "Share Company (S.C.)",
    presenceScope: "ethiopia_only",
    monogram: "DB",
    accentColor: "#1E3A5F",
    secondaryColor: "#334155",
    logoStyle: "solid",
    shortDescription: "Major Ethiopian private commercial bank recognized for digital innovation, Amole payments, and corporate trade finance.",
    businessDescription: "Founded in 1995, Dashen Bank S.C. is one of Ethiopia\u2019s largest private commercial banks. Headquartered in Addis Ababa\u2019s Lideta financial corridor, it offers retail, corporate, and interest-free banking (Sharik) alongside its Amole digital wallet and payment platform.",
    mainSector: "Banking & Financial Services",
    industryClassification: "Private Commercial Bank",
    productsAndServices: [
      "Retail & corporate banking accounts",
      "Amole digital banking & merchant platform",
      "Sharik interest-free banking",
      "International trade finance & card services"
    ],
    mainBusinessActivities: ["Commercial lending and deposit services across Ethiopia", "Omnichannel digital banking"],
    headquarters: "Sudan Street, Lideta Sub-City, Addis Ababa, Ethiopia",
    operatingRegion: "Nationwide across Ethiopia",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (HQ Tower)", "800+ branches nationwide"],
      international: []
    },
    locations: [
      {
        name: "Dashen Bank Headquarters",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "headquarters"
      }
    ],
    employeeCount: void 0,
    ownershipSummary: "Privately owned Ethiopian share company.",
    founders: ["Founding Ethiopian private shareholders (1995)"],
    owners: ["Ethiopian private shareholders"],
    shareholders: [],
    executives: [
      { name: "Asfaw Alemu", role: "Chief Executive Officer", category: "executive" }
    ],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Digital Lending & Super-App Upgrades",
        date: "2024",
        category: "Product",
        summary: "Launched enhanced digital credit products and instant merchant settlements in collaboration with domestic fintechs."
      }
    ],
    keywords: ["dashen bank", "amole", "sharik", "private bank", "banking", "cards", "ethiopia"],
    isEthiopianEntity: true,
    originTag: "directory"
  },
  {
    id: "bank-of-abyssinia",
    englishName: "Bank of Abyssinia S.C.",
    amharicName: "\u12A0\u1262\u1232\u1292\u12EB \u1263\u1295\u12AD",
    previousNames: [],
    alternativeNames: ["BoA", "Abyssinia Bank", "Apollo Digital Bank"],
    abbreviations: ["BoA", "BOA"],
    yearEstablished: 1996,
    registrationInfo: "Private share company bank licensed by the National Bank of Ethiopia",
    entityType: "Share Company (S.C.)",
    presenceScope: "ethiopia_only",
    monogram: "BA",
    accentColor: "#92400E",
    secondaryColor: "#4A3728",
    logoStyle: "solid",
    shortDescription: "Leading Ethiopian private bank known for self-service ITM branches, Apollo digital banking, and SME finance.",
    businessDescription: "Bank of Abyssinia S.C. (BoA) is one of Ethiopia\u2019s top private commercial banks. Established in 1996, it pioneered interactive teller machines (ITMs) and fully digital account onboarding in Ethiopia via its Apollo platform.",
    mainSector: "Banking & Financial Services",
    industryClassification: "Private Commercial Bank",
    productsAndServices: [
      "Retail & corporate banking",
      "Apollo digital-only banking platform",
      "Ameen interest-free banking",
      "Virtual banking & Interactive Teller Machines (ITMs)"
    ],
    mainBusinessActivities: ["Digital-first commercial banking in Ethiopia", "Corporate lending and forex intermediation"],
    headquarters: "Ras Desta Damtew Street, Addis Ababa, Ethiopia",
    operatingRegion: "Nationwide across Ethiopia",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (HQ)", "800+ branches and virtual banking centers nationwide"],
      international: []
    },
    locations: [
      {
        name: "Corporate Headquarters",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "headquarters"
      }
    ],
    employeeCount: void 0,
    ownershipSummary: "Privately held Ethiopian share company.",
    founders: ["Founding Ethiopian private shareholders (1996)"],
    owners: ["Ethiopian private shareholders"],
    shareholders: [],
    executives: [
      { name: "Bekalu Zeleke", role: "Chief Executive Officer", category: "executive" }
    ],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Expansion of Virtual Banking Centers & Apollo",
        date: "2024",
        category: "Expansion",
        summary: "Scaled self-service video-assisted banking kiosks across major commercial districts in Addis Ababa and regional capitals."
      }
    ],
    keywords: ["bank of abyssinia", "boa", "apollo", "ameen", "private bank", "itm", "banking", "ethiopia"],
    isEthiopianEntity: true,
    originTag: "directory"
  },
  {
    id: "chapa",
    englishName: "Chapa Financial Technologies S.C.",
    amharicName: "\u127B\u1353 \u134B\u12ED\u1293\u1295\u123B\u120D \u1274\u12AD\u1296\u120E\u1302\u1235",
    previousNames: [],
    alternativeNames: ["Chapa", "Chapa Pay"],
    abbreviations: [],
    yearEstablished: 2020,
    registrationInfo: "Licensed Payment Gateway Operator authorized by the National Bank of Ethiopia (NBE)",
    entityType: "Share Company (S.C.)",
    presenceScope: "ethiopia_only",
    monogram: "CH",
    accentColor: "#0F5132",
    secondaryColor: "#16A34A",
    logoStyle: "geometric",
    shortDescription: "Ethiopian fintech payment gateway enabling businesses, nonprofits, and developers to accept online local and international payments.",
    businessDescription: "Chapa Financial Technologies S.C. builds digital payment infrastructure tailored for the Ethiopian market. Licensed by the National Bank of Ethiopia, Chapa connects merchants to telebirr, CBE Birr, M-Pesa, domestic bank transfers, and international card channels through developer-friendly APIs.",
    mainSector: "Fintech & Payments",
    industryClassification: "Payment Gateway Operator & Financial Technology",
    productsAndServices: [
      "Online payment gateway & checkout APIs",
      "Local wallet aggregation (telebirr, CBE Birr, M-Pesa)",
      "Bulk payouts & payroll disbursement tools",
      "Invoice links & merchant settlement dashboards"
    ],
    mainBusinessActivities: ["Digital payment orchestration for Ethiopian merchants and platforms"],
    headquarters: "Bole, Addis Ababa, Ethiopia",
    operatingRegion: "Addis Ababa \xB7 Nationwide Digital Merchants",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (HQ)", "Merchants nationwide"],
      international: []
    },
    locations: [
      {
        name: "Engineering & Corporate Office",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "headquarters"
      }
    ],
    employeeCount: void 0,
    ownershipSummary: "Privately held Ethiopian fintech share company.",
    founders: ["Nael Hailemariam", "Israel Goytom"],
    owners: [],
    shareholders: [],
    executives: [
      { name: "Nael Hailemariam", role: "Co-Founder & Chief Executive Officer", category: "executive" }
    ],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Multi-Channel Checkout & Merchant Settlement Updates",
        date: "2024",
        category: "Product",
        summary: "Expanded API integrations across major Ethiopian mobile money wallets and commercial banks."
      }
    ],
    keywords: ["chapa", "fintech", "payment gateway", "api", "checkout", "startup", "ethiopia", "online payments"],
    isEthiopianEntity: true,
    originTag: "directory"
  },
  {
    id: "kacha",
    englishName: "Kacha Digital Financial Service S.C.",
    amharicName: "\u12AB\u127B \u12F2\u1302\u1273\u120D \u134B\u12ED\u1293\u1295\u123B\u120D \u1230\u122D\u126A\u1235",
    previousNames: [],
    alternativeNames: ["Kacha", "Kacha Mobile Money"],
    abbreviations: [],
    yearEstablished: 2022,
    registrationInfo: "First private Payment Instrument Issuer licensed by the National Bank of Ethiopia (NBE)",
    entityType: "Share Company (S.C.)",
    presenceScope: "ethiopia_only",
    monogram: "KA",
    accentColor: "#92400E",
    secondaryColor: "#D97706",
    logoStyle: "solid",
    shortDescription: "Ethiopia\u2019s first licensed private mobile money platform offering digital wallets, micro-savings, and merchant payments.",
    businessDescription: "Kacha Digital Financial Service S.C. became the first private company authorized by the National Bank of Ethiopia to issue payment instruments. Backed by Ethiopian institutional shareholders, Kacha delivers mobile wallet services across Ethiopia including cashless transfers, remittances, and digital savings.",
    mainSector: "Fintech & Payments",
    industryClassification: "Payment Instrument Issuer / Mobile Money",
    productsAndServices: [
      "Mobile money digital wallet (USSD & mobile app)",
      "Peer-to-peer transfers & bank integration",
      "Micro-savings & digital credit partnerships",
      "Merchant & utility bill payments"
    ],
    mainBusinessActivities: ["Private mobile financial inclusion and agent network operations in Ethiopia"],
    headquarters: "Addis Ababa, Ethiopia",
    operatingRegion: "Nationwide Digital & Agent Network",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (HQ)", "Growing agent network across Ethiopia"],
      international: []
    },
    locations: [
      {
        name: "Corporate Headquarters",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "headquarters"
      }
    ],
    employeeCount: void 0,
    ownershipSummary: "Ethiopian share company backed by founding investors and domestic financial institutions.",
    founders: ["Abraham Tilahun"],
    owners: [],
    shareholders: [],
    executives: [
      { name: "Abraham Tilahun", role: "Chief Executive Officer", category: "executive" }
    ],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Digital Lending & Interoperability Partnerships",
        date: "2024",
        category: "Partnership",
        summary: "Signed partnerships with Ethiopian commercial banks and MFIs to expand micro-credit and wallet liquidity."
      }
    ],
    keywords: ["kacha", "mobile money", "fintech", "wallet", "digital finance", "payments", "ussd"],
    isEthiopianEntity: true,
    originTag: "directory"
  },
  {
    id: "arifpay",
    englishName: "Arifpay Financial Technologies S.C.",
    amharicName: "\u12A0\u122A\u134D\u1354\u12ED \u134B\u12ED\u1293\u1295\u123B\u120D \u1274\u12AD\u1296\u120E\u1302\u1235",
    previousNames: [],
    alternativeNames: ["Arifpay", "ArifPay"],
    abbreviations: [],
    yearEstablished: 2021,
    registrationInfo: "Licensed Payment System Operator (PSO) regulated by the National Bank of Ethiopia (NBE)",
    entityType: "Share Company (S.C.)",
    presenceScope: "ethiopia_only",
    monogram: "AP",
    accentColor: "#1B4332",
    secondaryColor: "#0F5132",
    logoStyle: "outline",
    shortDescription: "Ethiopian payment system operator supplying POS terminals, QR acceptance, and e-commerce gateway infrastructure.",
    businessDescription: "Arifpay Financial Technologies S.C. builds modern merchant acquiring tools across Ethiopia. Licensed as a Payment System Operator by NBE, Arifpay deploys smart POS devices, soft-POS solutions, and digital checkout gateways connecting Ethiopian banks and mobile wallets.",
    mainSector: "Fintech & Payments",
    industryClassification: "Payment System Operator (POS & Digital Acquiring)",
    productsAndServices: [
      "Smart POS terminals & merchant acquiring",
      "Online checkout gateway",
      "QR code merchant payments",
      "Bank & wallet settlement aggregation"
    ],
    mainBusinessActivities: ["Deploying cashless merchant payment hardware and software across Ethiopia"],
    headquarters: "Bole, Addis Ababa, Ethiopia",
    operatingRegion: "Addis Ababa & Major Ethiopian Cities",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (HQ)", "POS merchant network in regional cities"],
      international: []
    },
    locations: [
      {
        name: "Addis Ababa Headquarters",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "headquarters"
      }
    ],
    employeeCount: void 0,
    ownershipSummary: "Privately owned Ethiopian share company.",
    founders: ["Rediet Tadesse", "Bernard Laurendeau"],
    owners: [],
    shareholders: [],
    executives: [],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "POS Deployment Scaling Across Retail Chains",
        date: "2024",
        category: "Expansion",
        summary: "Expanded multi-wallet POS terminal coverage across hotels, supermarkets, and hospitality businesses in Ethiopia."
      }
    ],
    keywords: ["arifpay", "pos", "payment system operator", "fintech", "merchant", "qr payment", "ethiopia"],
    isEthiopianEntity: true,
    originTag: "directory"
  },
  {
    id: "ethswitch",
    englishName: "EthSwitch S.C.",
    amharicName: "\u12A2\u1275\u1235\u12CA\u127D \u12A0.\u121B",
    previousNames: [],
    alternativeNames: ["EthSwitch", "Ethiopia National Switch", "EthioPay"],
    abbreviations: ["ES"],
    yearEstablished: 2011,
    registrationInfo: "National payment switch share company licensed by the National Bank of Ethiopia",
    entityType: "Share Company (S.C.)",
    presenceScope: "ethiopia_only",
    monogram: "ES",
    accentColor: "#1E3A5F",
    secondaryColor: "#0F5132",
    logoStyle: "geometric",
    shortDescription: "Ethiopia\u2019s national retail payment switch enabling ATM, POS, mobile wallet, and real-time account interoperability.",
    businessDescription: "EthSwitch S.C. was established by the National Bank of Ethiopia and all Ethiopian commercial banks to operate the national interoperable payment infrastructure. It clears interbank ATM withdrawals, POS card payments, instant P2P transfers, and cross-wallet transactions through the EthioPay system.",
    mainSector: "Fintech & Payments",
    industryClassification: "National Payment Infrastructure & Clearing Switch",
    productsAndServices: [
      "National ATM & POS interoperability switch",
      "EthioPay instant interbank & wallet transfers",
      "National QR code payment standard",
      "Card personalization & shared infrastructure"
    ],
    mainBusinessActivities: ["Operating core electronic clearing rails across all licensed Ethiopian banks and wallet issuers"],
    headquarters: "Addis Ababa, Ethiopia",
    operatingRegion: "Nationwide Financial Infrastructure",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (HQ & Data Centers)", "Nationwide clearing across partner banks"],
      international: []
    },
    locations: [
      {
        name: "Corporate Headquarters",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "headquarters"
      }
    ],
    employeeCount: void 0,
    ownershipSummary: "Owned by the National Bank of Ethiopia, commercial banks, MFIs, and payment instrument issuers.",
    founders: ["National Bank of Ethiopia & Ethiopian Commercial Banks"],
    owners: ["NBE & Ethiopian financial institutions"],
    shareholders: [],
    executives: [
      { name: "Yilebes Addis", role: "Chief Executive Officer", category: "executive" }
    ],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Scaled Wallet-to-Bank & QR Interoperability",
        date: "2024",
        category: "Product",
        summary: "Onboarded additional banks and mobile money operators onto instant interoperable transfer rails."
      }
    ],
    keywords: ["ethswitch", "ethiopay", "switch", "atm", "interoperability", "clearing", "national switch", "fintech"],
    isEthiopianEntity: true,
    originTag: "directory"
  },
  {
    id: "ethiopian-commodity-exchange",
    englishName: "Ethiopian Commodity Exchange",
    amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u121D\u122D\u1275 \u1308\u1260\u12EB",
    previousNames: [],
    alternativeNames: ["ECX", "Ethiopia Commodity Exchange"],
    abbreviations: ["ECX"],
    yearEstablished: 2008,
    registrationInfo: "Statutory national commodity exchange established under Proclamation No. 550/2007",
    entityType: "Regulatory / Exchange Entity",
    presenceScope: "ethiopia_only",
    monogram: "EX",
    accentColor: "#0F5132",
    secondaryColor: "#92400E",
    logoStyle: "solid",
    shortDescription: "Ethiopia\u2019s centralized marketplace for trading, grading, warehousing, and clearing coffee, sesame, pulses, and agricultural commodities.",
    businessDescription: "Launched in 2008, the Ethiopian Commodity Exchange (ECX) modernized Ethiopia\u2019s agricultural supply chain by connecting farmers, cooperatives, traders, and exporters through transparent electronic price discovery, regional grading warehouses, and guaranteed T+1 clearing.",
    mainSector: "Agriculture & Markets",
    industryClassification: "Commodity Exchange & Grading Infrastructure",
    productsAndServices: [
      "Electronic spot trading platform for agricultural commodities",
      "Quality grading, cupping, and certification laboratories",
      "Regional warehouse receipt & inventory management",
      "Central clearing, settlement, and market price dissemination"
    ],
    mainBusinessActivities: ["Trading coffee, sesame, white pea beans, green mung beans, soybeans, and maize"],
    headquarters: "Mexico Square / Chelelek Al-Sam Tower, Addis Ababa, Ethiopia",
    operatingRegion: "Nationwide regional trading centers & warehouses",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (Main Trading Floor)", "20+ regional branches and warehouses across coffee & grain belts"],
      international: []
    },
    locations: [
      {
        name: "Addis Ababa Headquarters & Trading Floor",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "headquarters"
      }
    ],
    employeeCount: void 0,
    ownershipSummary: "Public institution overseen by the Government of Ethiopia and the Ethiopia Commodity Exchange Authority.",
    founders: ["Government of Ethiopia (led by Dr. Eleni Gabre-Madhin)"],
    owners: ["Government of Ethiopia"],
    shareholders: [],
    executives: [],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Digital Traceability & e-Trade Platform Upgrades",
        date: "2024",
        category: "Product",
        summary: "Expanded electronic traceability tagging to support export compliance for Ethiopian coffee and sesame."
      }
    ],
    keywords: ["ecx", "commodity exchange", "coffee", "sesame", "beans", "trading", "warehouse", "agriculture"],
    isEthiopianEntity: true,
    originTag: "directory"
  },
  {
    id: "ethiopian-securities-exchange",
    englishName: "Ethiopian Securities Exchange",
    amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u1230\u1290\u12F0 \u1219\u12D3\u1208 \u1295\u12CB\u12EE\u127D \u1308\u1260\u12EB",
    previousNames: [],
    alternativeNames: ["ESX", "Ethiopia Stock Exchange"],
    abbreviations: ["ESX"],
    yearEstablished: 2023,
    registrationInfo: "Public-private share company licensed by the Ethiopian Capital Market Authority (ECMA)",
    entityType: "Regulatory / Exchange Entity",
    presenceScope: "ethiopia_only",
    monogram: "SX",
    accentColor: "#0F5132",
    secondaryColor: "#1E3A5F",
    logoStyle: "geometric",
    shortDescription: "Ethiopia\u2019s first organized securities exchange providing regulated markets for equities, corporate bonds, and treasury bills.",
    businessDescription: "Established under Ethiopia\u2019s capital market reform proclamation as a public-private partnership, the Ethiopian Securities Exchange (ESX) enables domestic companies and the government to raise long-term local capital via equity listings and fixed-income markets.",
    mainSector: "Capital Markets",
    industryClassification: "National Stock & Securities Exchange",
    productsAndServices: [
      "Main and growth-tier equity listing markets",
      "Fixed-income market for treasury bills & corporate bonds",
      "Electronic trading and market surveillance systems",
      "Issuer readiness & capital market academy"
    ],
    mainBusinessActivities: ["Operating Ethiopia\u2019s national secondary capital market"],
    headquarters: "Addis Ababa, Ethiopia",
    operatingRegion: "Addis Ababa \xB7 National Market",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (Exchange Headquarters)"],
      international: []
    },
    locations: [
      {
        name: "ESX Exchange Headquarters",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "headquarters"
      }
    ],
    employeeCount: void 0,
    ownershipSummary: "Public-private share company anchored by Ethiopian Investment Holdings, Ethiopian banks, insurers, and institutional partners.",
    founders: ["Ethiopian Investment Holdings & Private Financial Institutions"],
    owners: ["Ethiopian Investment Holdings (25% cap)", "Domestic banks, insurers & international institutional investors"],
    shareholders: [
      { name: "Ethiopian Investment Holdings", stake: "25%" },
      { name: "Private Ethiopian banks, insurers & institutional investors", stake: "75%" }
    ],
    parentCompany: {
      name: "Ethiopian Investment Holdings",
      amharicName: "\u12E8\u12A2\u1275\u12EE\u1335\u12EB \u12A2\u1295\u1268\u1235\u1275\u1218\u1295\u1275 \u1206\u120D\u12F2\u1295\u130D\u1235",
      linkedId: "ethiopian-investment-holdings",
      country: "Ethiopia",
      relationship: "Founding anchor shareholder"
    },
    executives: [
      { name: "Tilahun Esmael Kassahun (PhD)", role: "Chief Executive Officer", category: "executive" }
    ],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Official Exchange Operational Launch",
        date: "January 2025",
        category: "Corporate",
        summary: "Launched Ethiopia\u2019s first securities exchange trading operations, marking a historic milestone in the country\u2019s financial sector."
      },
      {
        title: "Capital Raise Oversubscribed by Private Banks & Investors",
        date: "2024",
        category: "Investment",
        summary: "Exceeded initial capital mobilization target with backing from domestic commercial banks and regional exchanges."
      }
    ],
    keywords: ["esx", "stock exchange", "securities", "capital market", "ecma", "bonds", "equities", "ipo", "ethiopia"],
    isEthiopianEntity: true,
    originTag: "directory"
  },
  {
    id: "bgi-ethiopia",
    englishName: "BGI Ethiopia PLC",
    amharicName: "\u1262\u1302\u12A0\u12ED \u12A2\u1275\u12EE\u1335\u12EB",
    previousNames: ["St. George Brewery (founded 1922)"],
    alternativeNames: ["St. George Beer", "\u1245\u12F1\u1235 \u130A\u12EE\u122D\u130A\u1235 \u1262\u122B", "Castel Winery Ethiopia"],
    abbreviations: ["BGI"],
    yearEstablished: 1998,
    registrationInfo: "Ethiopian beverage manufacturing subsidiary operating St. George Brewery (est. 1922)",
    entityType: "Subsidiary of Foreign Group",
    presenceScope: "foreign_parent_ethiopian_subsidiary",
    monogram: "BG",
    accentColor: "#92400E",
    secondaryColor: "#4A3728",
    logoStyle: "solid",
    shortDescription: "Ethiopia\u2019s oldest brewer and major beverage producer behind St. George Beer, Castel Beer, Doppel, and Rift Valley wine.",
    businessDescription: "BGI Ethiopia PLC operates multiple breweries and wineries across Ethiopia, anchored by the historic St. George Brewery in Addis Ababa\u2014established in 1922 as Ethiopia\u2019s first modern brewery. It produces flagship beer, non-alcoholic malt, and wine brands for the Ethiopian market.",
    mainSector: "Food & Beverage Manufacturing",
    industryClassification: "Brewing & Beverage Production",
    productsAndServices: [
      "St. George Beer, Castel Beer, and Doppel",
      "Sen\u2019q non-alcoholic malt beverages",
      "Rift Valley & Acacia wines (Ziway winery)"
    ],
    mainBusinessActivities: ["Industrial brewing, bottling, and domestic beverage distribution across Ethiopia"],
    headquarters: "Mexico Area, Addis Ababa, Ethiopia",
    operatingRegion: "Nationwide manufacturing & distribution",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (St. George Brewery HQ)", "Kombolcha", "Hawassa", "Zebidar", "Raya", "Ziway Winery"],
      international: []
    },
    locations: [
      {
        name: "St. George Brewery Headquarters",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "factory"
      },
      {
        name: "Castel Winery",
        city: "Batu / Ziway",
        country: "Ethiopia",
        type: "factory"
      }
    ],
    employeeCount: void 0,
    ownershipSummary: "Ethiopian operating subsidiary owned by the French beverage group Groupe Castel (foreign parent noted for corporate context only).",
    founders: ["Groupe Castel (acquisition of St. George Brewery)"],
    owners: ["Groupe Castel"],
    shareholders: [],
    parentCompany: {
      name: "Groupe Castel",
      country: "France",
      relationship: "Foreign parent group (contextual reference only; BGI Ethiopia operates locally)"
    },
    executives: [],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Consolidation of Acquired Regional Breweries",
        date: "2022\u20132024",
        category: "Corporate",
        summary: "Integrated operations across Meta, Zebidar, and Raya brewing sites to strengthen nationwide supply capacity."
      }
    ],
    keywords: ["bgi", "st george", "brewery", "beer", "beverage", "senq", "rift valley wine", "manufacturing", "ethiopia"],
    isEthiopianEntity: true,
    originTag: "directory"
  }
];

// src/data/curatedTraditional.ts
var ACCESS_DATE = "2026-12-25";
function computeSummary(claims) {
  const urls = new Set(
    claims.map((c) => c.sourceUrl).filter((u) => Boolean(u))
  );
  return {
    totalClaims: claims.length,
    verifiedClaims: claims.filter((c) => c.verificationStatus === "verified").length,
    unverifiedClaims: claims.filter((c) => c.verificationStatus === "unverified").length,
    disputedClaims: claims.filter((c) => c.verificationStatus === "disputed").length,
    outdatedClaims: claims.filter((c) => c.verificationStatus === "outdated").length,
    distinctSources: urls.size
  };
}
var RAW_CURATED_COMPANIES = [
  {
    id: "kadisco-paint-and-adhesive",
    englishName: "Kadisco Paint and Adhesive Industry S.C.",
    amharicName: "\u12AB\u12F2\u1235\u12AE \u1354\u12ED\u1295\u1275 \u12A4\u1295\u12F5 \u12A0\u12F5\u1204\u1232\u126D \u12A2\u1295\u12F5\u1235\u1275\u122A \u12A0\u12AD\u1232\u12EE\u1295 \u121B\u1205\u1260\u122D",
    previousNames: ["Kadisco Chemical Industry"],
    alternativeNames: ["Kadisco Asian Paints", "Kadisco Paint"],
    abbreviations: ["Kadisco"],
    yearEstablished: 1968,
    registrationInfo: void 0,
    entityType: "Share Company (S.C.)",
    presenceScope: "foreign_parent_ethiopian_subsidiary",
    monogram: "KP",
    accentColor: "#1E3A5F",
    secondaryColor: "#3B6E9C",
    logoStyle: "solid",
    shortDescription: "Long-standing Ethiopian manufacturer of decorative, industrial, and automotive paints, adhesives, and waterproofing coatings.",
    businessDescription: "Kadisco traces its origins to the late 1960s in Addis Ababa (starting as an automotive parts and adhesive trading venture) and began manufacturing adhesives in 1979. In February 2015, India-based Asian Paints Limited acquired a 51% controlling stake through its subsidiary Berger International for approximately USD 18.95 million. Today the business operates as Kadisco Asian Paints from the Akaki Kality Industrial Zone in Addis Ababa.",
    mainSector: "Manufacturing & Industrial Goods",
    industryClassification: "Paints, Coatings & Adhesives Manufacturing",
    productsAndServices: [
      "Decorative & architectural paints",
      "Industrial & automotive refinish coatings",
      "Adhesives",
      "Wood coatings",
      "Waterproofing solutions & construction chemicals"
    ],
    mainBusinessActivities: [
      "Coatings and paint manufacturing",
      "Adhesive manufacturing",
      "Domestic retail & industrial distribution"
    ],
    headquarters: "Akaki Kality Industrial Zone, Addis Ababa, Ethiopia",
    operatingRegion: "Ethiopia",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (Akaki Kality)"],
      international: []
    },
    locations: [
      {
        name: "Akaki Kality Manufacturing Plant & HQ",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "factory",
        notes: "Akaki Kality Industrial Zone"
      }
    ],
    employeeCount: void 0,
    ownershipSummary: "Asian Paints Limited acquired a 51% controlling stake in February 2015 via Berger International; remaining local shareholding structure is not publicly documented in the sources reviewed.",
    founders: [],
    owners: ["Asian Paints Limited (51% via Berger International, Feb 2015)"],
    shareholders: [
      {
        name: "Asian Paints Limited (via Berger International)",
        stake: "51%",
        notes: "Acquired February 2015 (~USD 18.95M reported)",
        verificationStatus: "verified"
      }
    ],
    parentCompany: {
      name: "Asian Paints Limited",
      country: "India",
      relationship: "Majority parent shareholder (51% acquired Feb 2015)"
    },
    executives: [
      {
        name: "Sujit Joshi",
        role: "General Manager (cited in 2021\u201322 Asian Paints annual report)",
        category: "executive",
        verificationStatus: "outdated",
        asOfDate: "2021\u20132022"
      }
    ],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Asian Paints acquired 51% stake via Berger International",
        date: "February 2015",
        category: "Ownership",
        summary: "Reported deal value approximately USD 18.95 million.",
        verificationStatus: "verified"
      }
    ],
    keywords: ["paint", "coatings", "adhesive", "waterproofing", "kadisco", "asian paints", "akaki kality"],
    isEthiopianEntity: true,
    originTag: "directory",
    datasetTier: "curated_traditional",
    identityStatus: "verified",
    dataGaps: [
      "Official commercial registration verification of Amharic legal name spelling",
      "Commercial registration number / TIN",
      "Current employee count",
      "Founders and remaining 49% shareholder breakdown",
      "Current CEO/GM (last verified citation is from 2021\u201322)"
    ],
    claims: [
      {
        fieldKey: "identity",
        claimText: "Operates as Kadisco Asian Paints from Akaki Kality Industrial Zone, Addis Ababa; roots in late 1960s, adhesive manufacturing started 1979.",
        sourceName: "Kadisco Asian Paints Official Site",
        sourceUrl: "https://www.kadiscoasianpaints.com",
        sourceType: "official_site",
        publicationDate: null,
        accessDate: ACCESS_DATE,
        verificationStatus: "verified",
        evidenceNotes: "Official company history confirms Addis Ababa manufacturing base and heritage."
      },
      {
        fieldKey: "ownership",
        claimText: "Asian Paints acquired a 51% stake via Berger International in February 2015 (~USD 18.95M).",
        sourceName: "2Merkato Business News / EthioJobs",
        sourceUrl: "https://www.2merkato.com",
        sourceType: "news",
        publicationDate: "2015-02",
        accessDate: ACCESS_DATE,
        verificationStatus: "verified",
        evidenceNotes: "Corroborated across EthioJobs corporate profile and 2Merkato reporting."
      },
      {
        fieldKey: "leadership",
        claimText: "Sujit Joshi listed as General Manager.",
        sourceName: "Asian Paints Annual Report (2021\u201322)",
        sourceUrl: "https://www.kadiscoasianpaints.com",
        sourceType: "official_site",
        publicationDate: "2022",
        accessDate: ACCESS_DATE,
        verificationStatus: "outdated",
        evidenceNotes: "Role citation is over 4 years old; current GM requires fresh confirmation."
      },
      {
        fieldKey: "employees",
        claimText: "Not found in reviewed public sources.",
        sourceName: "FirmLens Research Audit",
        sourceUrl: null,
        sourceType: "web",
        publicationDate: null,
        accessDate: ACCESS_DATE,
        verificationStatus: "unverified",
        evidenceNotes: "Omitted rather than estimated."
      },
      {
        fieldKey: "amharic_name",
        claimText: "\u12AB\u12F2\u1235\u12AE \u1354\u12ED\u1295\u1275 \u12A4\u1295\u12F5 \u12A0\u12F5\u1204\u1232\u126D \u12A2\u1295\u12F5\u1235\u1275\u122A \u12A0\u12AD\u1232\u12EE\u1295 \u121B\u1205\u1260\u122D",
        sourceName: "Team Research Submission (Hasset Bits)",
        sourceUrl: null,
        sourceType: "registry",
        publicationDate: "2026-12-25",
        accessDate: ACCESS_DATE,
        verificationStatus: "unverified",
        evidenceNotes: 'Team-supplied Amharic legal name (Share Company / \u12A0\u12AD\u1232\u12EE\u1295 \u121B\u1205\u1260\u122D); note spelling "\u12A2\u1295\u12F5\u1235\u1275\u122A" vs standard "\u12A2\u1295\u12F1\u1235\u1275\u122A". Pending official commercial registration certificate.'
      }
    ]
  },
  {
    id: "alema-farms-plc",
    englishName: "Alema Farms PLC",
    amharicName: "\u12A0\u1208\u121B \u134B\u122D\u121D\u1235 \u1283\u120B \u12E8\u1270 \u12E8\u130D \u121B\u1205\u1260\u122D",
    previousNames: [],
    alternativeNames: ["Alema Farms"],
    abbreviations: [],
    yearEstablished: 1993,
    registrationInfo: void 0,
    entityType: "Private Limited Company (PLC)",
    presenceScope: "ethiopia_only",
    monogram: "AF",
    accentColor: "#1B4332",
    secondaryColor: "#2D6A4F",
    logoStyle: "solid",
    shortDescription: "Integrated Ethiopian poultry, egg, hatchery, and agro-processing enterprise headquartered in Bishoftu.",
    businessDescription: "Established in 1993 in Bishoftu (Debre Zeit) by two Ethiopian veterans \u2014 Major Alemayehu Amdemariam and Lieutenant Lemma Asfaw \u2014 with reported starting capital of 1,500 ETB. Alema Farms grew into a pioneer private poultry producer (parent farms, hatcheries, meat processing, retail supermarkets) and partnered with Netherlands-based De Heus Animal Nutrition (Koudijs) on a separate joint venture, Alema Koudijs Feed PLC, which has received IFC financing disclosures.",
    mainSector: "Agriculture & Agro-Processing",
    industryClassification: "Poultry Farming & Animal Feed Production",
    productsAndServices: [
      "Poultry & eggs",
      "Parent farm & hatchery operations",
      "Processed poultry meat",
      "Retail supermarket distribution"
    ],
    mainBusinessActivities: [
      "Integrated poultry farming",
      "Hatchery and meat processing",
      "Related animal feed joint venture (Alema Koudijs Feed PLC)"
    ],
    headquarters: "Bishoftu (Debre Zeit), Oromia, Ethiopia",
    operatingRegion: "Oromia, Ethiopia",
    countriesOfOperation: {
      ethiopia: ["Bishoftu (Debre Zeit)"],
      international: []
    },
    locations: [
      {
        name: "Bishoftu Integrated Farm & HQ",
        city: "Bishoftu",
        country: "Ethiopia",
        type: "farm"
      }
    ],
    employeeCount: "Over 500 permanent (historical \u2014 date not confirmed)",
    ownershipSummary: "Co-founded privately in 1993 by Alemayehu Amdemariam and Lemma Asfaw. Current shareholder register is not publicly disclosed.",
    founders: ["Major Alemayehu Amdemariam", "Lieutenant Lemma Asfaw"],
    owners: [],
    shareholders: [],
    executives: [],
    directors: [],
    subsidiaries: [
      {
        name: "Alema Koudijs Feed PLC (JV)",
        sector: "Animal Feed Manufacturing",
        description: "Joint venture with Netherlands-based De Heus Animal Nutrition (Koudijs) in Bishoftu; separate legal entity backed by IFC project financing.",
        relationship: "Joint Venture (related business)",
        monogram: "AK",
        accentColor: "#2D6A4F",
        operatingInEthiopia: true
      }
    ],
    recentActivities: [
      {
        title: "IFC financing disclosure for related JV Alema Koudijs Feed PLC",
        date: void 0,
        category: "Investment",
        summary: "IFC published project disclosure supporting feed production expansion and storage at Alema Koudijs Feed PLC in Bishoftu (distinct legal entity from Alema Farms PLC).",
        verificationStatus: "verified"
      }
    ],
    keywords: ["poultry", "eggs", "bishoftu", "debre zeit", "alema", "koudijs", "feed", "ifc", "agro"],
    isEthiopianEntity: true,
    originTag: "directory",
    datasetTier: "curated_traditional",
    identityStatus: "verified",
    dataGaps: [
      "Official commercial registration verification of Amharic name",
      "Commercial registration number / TIN",
      "Current shareholders and exact equity splits",
      "Current executive leadership / directors",
      "Current verified employee headcount"
    ],
    claims: [
      {
        fieldKey: "established_founders",
        claimText: "Founded in 1993 in Bishoftu by Major Alemayehu Amdemariam and Lieutenant Lemma Asfaw.",
        sourceName: "Alema Farms Official Site",
        sourceUrl: "https://www.alemafarms.com",
        sourceType: "official_site",
        publicationDate: null,
        accessDate: ACCESS_DATE,
        verificationStatus: "verified",
        evidenceNotes: "Confirmed on official company history page."
      },
      {
        fieldKey: "joint_venture",
        claimText: "Related joint venture Alema Koudijs Feed PLC (with De Heus / Koudijs) in Bishoftu disclosed IFC financing.",
        sourceName: "International Finance Corporation (IFC) Disclosures",
        sourceUrl: "https://www.ifc.org",
        sourceType: "multilateral",
        publicationDate: null,
        accessDate: ACCESS_DATE,
        verificationStatus: "verified",
        evidenceNotes: "Kept distinct from parent/related entity Alema Farms PLC."
      },
      {
        fieldKey: "employees",
        claimText: "Over 500 permanent employees (historical figure).",
        sourceName: "FirmLens Research Draft (prior profile)",
        sourceUrl: "https://www.alemafarms.com",
        sourceType: "official_site",
        publicationDate: null,
        accessDate: ACCESS_DATE,
        verificationStatus: "outdated",
        evidenceNotes: "Historical figure without confirmed publication date; needs current verification."
      },
      {
        fieldKey: "amharic_name",
        claimText: "\u12A0\u1208\u121B \u134B\u122D\u121D\u1235 \u1283\u120B \u12E8\u1270 \u12E8\u130D \u121B\u1205\u1260\u122D",
        sourceName: "Team Research Submission (Hasset Bits)",
        sourceUrl: null,
        sourceType: "registry",
        publicationDate: "2026-12-25",
        accessDate: ACCESS_DATE,
        verificationStatus: "unverified",
        evidenceNotes: "Team-supplied Amharic legal name (PLC / \u1283\u120B \u12E8\u1270 \u12E8\u130D \u121B\u1205\u1260\u122D); pending verification against official Ethiopian commercial registration certificate."
      }
    ]
  },
  {
    id: "sunshine-construction-plc",
    englishName: "Sunshine Construction PLC",
    amharicName: "\u1233\u1295\u123B\u12ED\u1295 \u12E8\u12AE\u1295\u1235\u1275\u122B\u12AD\u123D\u1295 \u1235\u122B \u1283 \u12E8\u1270 \u12E8\u130D \u121B",
    previousNames: ["Sunshine Construction (sole proprietorship)"],
    alternativeNames: ["Sunshine Investment Group"],
    abbreviations: ["Sunshine"],
    yearEstablished: 1984,
    registrationInfo: void 0,
    entityType: "Private Limited Company (PLC)",
    presenceScope: "ethiopia_only",
    monogram: "SC",
    accentColor: "#7A5C43",
    secondaryColor: "#A17C5A",
    logoStyle: "solid",
    shortDescription: "Flagship Ethiopian road, bridge, building, and real estate contractor founded by Samuel Tafesse.",
    businessDescription: "Started as a sole proprietorship in 1984 by Samuel Tafesse and incorporated as a PLC in 1993. Sunshine Construction PLC anchors the broader Sunshine Investment Group, executing major road and bridge infrastructure, residential real estate, commercial buildings, and hospitality developments in Addis Ababa including the Marriott Executive Apartments.",
    mainSector: "Construction & Infrastructure",
    industryClassification: "General Construction & Real Estate Development",
    productsAndServices: [
      "Road & bridge construction",
      "Commercial & residential buildings",
      "Real estate development",
      "Hospitality developments"
    ],
    mainBusinessActivities: [
      "Civil engineering & infrastructure contracting",
      "Residential and commercial development"
    ],
    headquarters: "Addis Ababa, Ethiopia",
    operatingRegion: "Ethiopia",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa", "Nationwide project sites"],
      international: []
    },
    locations: [
      {
        name: "Corporate Headquarters",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "headquarters"
      }
    ],
    employeeCount: "3,000+ (construction) vs 4,131 (group-wide \u2014 different scopes)",
    ownershipSummary: "Privately founded by Samuel Tafesse under the Sunshine Investment Group umbrella; exact shareholder percentages are not publicly disclosed.",
    founders: ["Samuel Tafesse"],
    owners: ["Samuel Tafesse (founder / President & CEO of group)"],
    shareholders: [],
    parentCompany: {
      name: "Sunshine Investment Group",
      country: "Ethiopia",
      relationship: "Group umbrella / parent conglomerate"
    },
    executives: [
      {
        name: "Samuel Tafesse",
        role: "Founder, President & CEO (Sunshine Investment Group)",
        category: "founder",
        verificationStatus: "verified"
      }
    ],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Developed Marriott Executive Apartments Addis Ababa",
        date: void 0,
        category: "Project",
        summary: "Cited by Forbes as the first Marriott-branded property in Africa.",
        verificationStatus: "verified"
      }
    ],
    keywords: ["sunshine", "construction", "roads", "bridges", "real estate", "samuel tafesse", "marriott"],
    isEthiopianEntity: true,
    originTag: "directory",
    datasetTier: "curated_traditional",
    identityStatus: "verified",
    dataGaps: [
      "Official commercial registration verification of Amharic name",
      "Commercial registration number / TIN",
      "Exact shareholder percentages",
      "Confirmed current GM of Sunshine Construction PLC (separate from group CEO)"
    ],
    claims: [
      {
        fieldKey: "established_founder",
        claimText: "Founded in 1984 as a sole proprietorship by Samuel Tafesse; incorporated as a PLC in 1993.",
        sourceName: "Sunshine Investment Group Official Site",
        sourceUrl: "https://www.sunshineinvestmentgroup.net",
        sourceType: "official_site",
        publicationDate: null,
        accessDate: ACCESS_DATE,
        verificationStatus: "verified",
        evidenceNotes: "Official company history confirms founding dates and founder."
      },
      {
        fieldKey: "projects",
        claimText: "Developed Marriott Executive Apartments in Addis Ababa.",
        sourceName: "Forbes",
        sourceUrl: "https://www.forbes.com",
        sourceType: "news",
        publicationDate: null,
        accessDate: ACCESS_DATE,
        verificationStatus: "verified",
        evidenceNotes: "Corroborated hospitality project milestone."
      },
      {
        fieldKey: "employees",
        claimText: "Over 3,000 (construction unit) vs 4,131 (group-wide businesses).",
        sourceName: "Sunshine Investment Group Official Site",
        sourceUrl: "https://www.sunshineinvestmentgroup.net",
        sourceType: "official_site",
        publicationDate: null,
        accessDate: ACCESS_DATE,
        verificationStatus: "disputed",
        evidenceNotes: "Different reporting scopes (PLC vs. group); must not be merged without specifying scope and year."
      },
      {
        fieldKey: "amharic_name",
        claimText: "\u1233\u1295\u123B\u12ED\u1295 \u12E8\u12AE\u1295\u1235\u1275\u122B\u12AD\u123D\u1295 \u1235\u122B \u1283 \u12E8\u1270 \u12E8\u130D \u121B",
        sourceName: "Team Research Submission (Hasset Bits)",
        sourceUrl: null,
        sourceType: "registry",
        publicationDate: "2026-12-25",
        accessDate: ACCESS_DATE,
        verificationStatus: "unverified",
        evidenceNotes: "Team-supplied Amharic legal name (PLC / \u1283 \u12E8\u1270 \u12E8\u130D \u121B); pending verification against official Ethiopian commercial registration certificate."
      }
    ]
  },
  {
    id: "kangaroo-shoe-factory-plc",
    englishName: "Kangaroo Shoe Factory PLC",
    amharicName: "\u12AB\u1295\u130B\u122E \u132B\u121B \u134B\u1265\u122A\u12AB \u1283\u120B/\u12E8\u1270/\u12E8\u130D/\u121B\u1205\u1260\u122D",
    previousNames: [],
    alternativeNames: ["Kangaroo Shoes", "Kangaroo Shoe"],
    abbreviations: ["Kangaroo"],
    yearEstablished: 1982,
    registrationInfo: void 0,
    entityType: "Private Limited Company (PLC)",
    presenceScope: "ethiopia_only",
    monogram: "KS",
    accentColor: "#5C3A21",
    secondaryColor: "#8B5A2B",
    logoStyle: "solid",
    shortDescription: "Established Ethiopian leather footwear manufacturer operating since 1982 with affiliated tannery and export-readiness programs.",
    businessDescription: "Founded in Addis Ababa in 1982 (initially with around 65 workers), Kangaroo Shoe Factory PLC manufactures men\u2019s, women\u2019s, athletic, and work footwear. According to GIZ leather-sector documentation, it employs over 400 people with capacity up to 1,600 pairs per day, supported by affiliated tannery and foam production units.",
    mainSector: "Manufacturing & Industrial Goods",
    industryClassification: "Leather Footwear Manufacturing",
    productsAndServices: [
      "Men\u2019s and women\u2019s leather shoes",
      "Loafers and work boots",
      "Athletic footwear"
    ],
    mainBusinessActivities: [
      "Footwear manufacturing",
      "Domestic sales and export market development"
    ],
    headquarters: "Addis Ababa, Ethiopia",
    operatingRegion: "Ethiopia",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa"],
      international: []
    },
    locations: [
      {
        name: "Footwear Factory",
        city: "Addis Ababa",
        country: "Ethiopia",
        type: "factory"
      }
    ],
    employeeCount: "Over 400 (GIZ profile)",
    ownershipSummary: void 0,
    founders: [],
    owners: [],
    shareholders: [],
    executives: [],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Featured in GIZ Sustainable Industrial Clusters trade promotion",
        date: "2024",
        category: "Partnership",
        summary: "Supported for international buyer linkages and leather-sector export showcases.",
        verificationStatus: "verified"
      }
    ],
    keywords: ["kangaroo", "shoe", "footwear", "leather", "giz", "manufacturing", "addis ababa"],
    isEthiopianEntity: true,
    originTag: "directory",
    datasetTier: "curated_traditional",
    identityStatus: "verified",
    dataGaps: [
      "Official commercial registration verification of Amharic name",
      "Commercial registration number / TIN",
      "Founders, owners, and shareholders",
      "Directors and CEO/GM",
      "Verified list of active export destination countries & volumes"
    ],
    claims: [
      {
        fieldKey: "identity_capacity",
        claimText: "Established 1982 in Addis Ababa; over 400 employees; production capacity up to 1,600 pairs/day.",
        sourceName: "GIZ (Deutsche Gesellschaft f\xFCr Internationale Zusammenarbeit)",
        sourceUrl: "https://www.giz.de",
        sourceType: "multilateral",
        publicationDate: "2024",
        accessDate: ACCESS_DATE,
        verificationStatus: "verified",
        evidenceNotes: "Documented in GIZ Ethiopian leather sector / Sustainable Industrial Clusters materials."
      },
      {
        fieldKey: "ownership",
        claimText: "Founders, owners, and directors not found in public sources reviewed.",
        sourceName: "FirmLens Research Audit",
        sourceUrl: null,
        sourceType: "web",
        publicationDate: null,
        accessDate: ACCESS_DATE,
        verificationStatus: "unverified",
        evidenceNotes: "Explicitly left blank rather than inferred."
      },
      {
        fieldKey: "amharic_name",
        claimText: "\u12AB\u1295\u130B\u122E \u132B\u121B \u134B\u1265\u122A\u12AB \u1283\u120B/\u12E8\u1270/\u12E8\u130D/\u121B\u1205\u1260\u122D",
        sourceName: "Team Research Submission (Hasset Bits)",
        sourceUrl: null,
        sourceType: "registry",
        publicationDate: "2026-12-25",
        accessDate: ACCESS_DATE,
        verificationStatus: "unverified",
        evidenceNotes: "Team-supplied Amharic legal name (PLC / \u1283\u120B/\u12E8\u1270/\u12E8\u130D/\u121B\u1205\u1260\u122D); pending verification against official Ethiopian commercial registration certificate."
      }
    ]
  },
  {
    id: "bal-ethiopia-plc",
    englishName: "Bal Ethiopia PLC",
    amharicName: void 0,
    previousNames: [],
    alternativeNames: [],
    abbreviations: [],
    yearEstablished: void 0,
    registrationInfo: void 0,
    entityType: "Unconfirmed Entity",
    presenceScope: "ethiopia_only",
    monogram: "BE",
    accentColor: "#7F1D1D",
    secondaryColor: "#991B1B",
    logoStyle: "outline",
    shortDescription: "UNCONFIRMED ENTITY \u2014 Independent search found no matching Ethiopian corporate registry record. Do NOT conflate with BGI Ethiopia PLC.",
    businessDescription: 'FirmLens investigated "Bal Ethiopia PLC" independently as requested. No prominent official company website, regulatory filing, or credible commercial registry record matched the exact name "Bal Ethiopia PLC." Similar-sounding businesses exist (e.g., Ball Trading PLC, Ebalcom Engineering & Trading PLC, or BGI Ethiopia PLC), which are distinct names and must NOT be treated as the same company without verified registration proof.',
    mainSector: "Unconfirmed / Pending Verification",
    industryClassification: "Not found",
    productsAndServices: [],
    mainBusinessActivities: [],
    headquarters: "Not found",
    operatingRegion: "Ethiopia (unconfirmed)",
    countriesOfOperation: {
      ethiopia: [],
      international: []
    },
    locations: [],
    employeeCount: void 0,
    ownershipSummary: "Not found. Entity identity itself has not been confirmed in public records.",
    founders: [],
    owners: [],
    shareholders: [],
    executives: [],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Independent identity audit completed \u2014 no reliable match found",
        date: "2026-12-25",
        category: "Corporate",
        summary: "Flagged as unverified to prevent AI conflation with BGI Ethiopia PLC or other similarly named firms.",
        verificationStatus: "unverified"
      }
    ],
    keywords: ["bal ethiopia", "unverified", "unconfirmed", "audit", "identity check"],
    isEthiopianEntity: true,
    originTag: "directory",
    datasetTier: "curated_traditional",
    identityStatus: "unverified",
    dataGaps: [
      "Confirmed legal existence / Ministry of Trade registration certificate",
      "Sector and business activities",
      "Amharic name, headquarters, founders, owners, directors, and employees",
      "Official website or primary public record"
    ],
    claims: [
      {
        fieldKey: "identity",
        claimText: 'No prominent verified public record matches "Bal Ethiopia PLC." Do NOT conflate with BGI Ethiopia PLC, Ball Trading PLC, or Ebalcom Engineering & Trading PLC.',
        sourceName: "FirmLens Independent Investigation (Web Search Audit)",
        sourceUrl: null,
        sourceType: "web",
        publicationDate: "2026-12-25",
        accessDate: ACCESS_DATE,
        verificationStatus: "unverified",
        evidenceNotes: "Negative-result audit documented honestly. Requires user-supplied TIN, trade license, or sector/address to continue investigation."
      },
      {
        fieldKey: "amharic_name_mismatch",
        claimText: 'Team research submitted "\u1262.\u1302.\u12A0\u12ED \u12A2\u1275\u12EE\u1335\u12EB \u1283\u120B/\u12E8\u1270/\u12E8\u130D/\u121B\u1205\u1260\u122D" (B.G.I. Ethiopia PLC) for this slot; it was NOT attached to Bal Ethiopia PLC.',
        sourceName: "Team Research Submission (Hasset Bits) \u2014 Rejected Mismatch",
        sourceUrl: null,
        sourceType: "registry",
        publicationDate: "2026-12-25",
        accessDate: ACCESS_DATE,
        verificationStatus: "disputed",
        evidenceNotes: '"\u1262.\u1302.\u12A0\u12ED \u12A2\u1275\u12EE\u1335\u12EB" transliterates to B.G.I. Ethiopia PLC, a distinct brewery/beverage company. FirmLens kept Bal Ethiopia PLC\u2019s Amharic name blank ("Not found") to avoid conflating two separate entities.'
      }
    ]
  },
  {
    id: "moha-soft-drinks-sc",
    englishName: "MOHA Soft Drinks Industry S.C.",
    amharicName: "\u121E\u1210 \u12E8\u1208\u1235\u120B\u1233\u1293 \u1218\u1320\u1326\u127D \u12A2\u1295\u12F1\u1235\u1275\u122A \u1283/\u12E8\u1270/\u12E8\u130D\u120D \u121B\u1205\u1260\u122D",
    previousNames: [],
    alternativeNames: ["MOHA Soft Drinks", "MOHA"],
    abbreviations: ["MOHA"],
    yearEstablished: 1996,
    registrationInfo: void 0,
    entityType: "Share Company (S.C.)",
    presenceScope: "ethiopia_only",
    monogram: "MS",
    accentColor: "#1E40AF",
    secondaryColor: "#2563EB",
    logoStyle: "solid",
    shortDescription: "Major Ethiopian PepsiCo-franchised soft drink and bottled water manufacturer operating eight plants nationwide.",
    businessDescription: "Established on 15 May 1996 after acquiring four state-owned bottling plants from the Ethiopian Privatization Agency (Nifas Silk, Teklehaimanot, Gondar, and Dessie). MOHA later expanded to eight plants including Summit, Hawassa, Bure, and Mekelle, producing Pepsi, Mirinda, 7UP, Kool, and Tossa Minch water.",
    mainSector: "Food & Beverage Manufacturing",
    industryClassification: "Carbonated Beverages & Bottled Water Manufacturing",
    productsAndServices: [
      "Pepsi-Cola",
      "Mirinda (Orange, Tonic, Apple)",
      "7UP",
      "Kool & Tossa Minch bottled water"
    ],
    mainBusinessActivities: [
      "Beverage bottling and manufacturing across 8 plants",
      "Nationwide distribution"
    ],
    headquarters: "Addis Ababa, Ethiopia",
    operatingRegion: "Ethiopia",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa (Nifas Silk, Teklehaimanot, Summit)", "Hawassa", "Bure", "Dessie", "Gondar", "Mekelle"],
      international: []
    },
    locations: [
      { name: "Nifas Silk Plant", city: "Addis Ababa", country: "Ethiopia", type: "factory" },
      { name: "Teklehaimanot Plant", city: "Addis Ababa", country: "Ethiopia", type: "factory" },
      { name: "Summit Plant", city: "Addis Ababa", country: "Ethiopia", type: "factory" },
      { name: "Hawassa Plant", city: "Hawassa", country: "Ethiopia", type: "factory" },
      { name: "Bure Plant", city: "Bure", country: "Ethiopia", type: "factory" },
      { name: "Dessie Plant", city: "Dessie", country: "Ethiopia", type: "factory" },
      { name: "Gondar Plant", city: "Gondar", country: "Ethiopia", type: "factory" },
      { name: "Mekelle Plant", city: "Mekelle", country: "Ethiopia", type: "factory" }
    ],
    employeeCount: "4,057 (date not stated on official page)",
    ownershipSummary: "Historically named after and linked to shareholder Mohammed Hussein Ali Al-Amoudi under the MIDROC Ethiopia umbrella; current exact shareholder percentages are not publicly filed online.",
    founders: [],
    owners: ["Mohammed Hussein Ali Al-Amoudi / MIDROC Ethiopia (historical ownership)"],
    shareholders: [],
    parentCompany: {
      name: "MIDROC Investment Group",
      linkedId: "midroc-investment-group",
      country: "Ethiopia",
      relationship: "Associated conglomerate umbrella (historical)"
    },
    executives: [],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Founded via privatization of 4 state-owned plants",
        date: "1996-05-15",
        category: "Corporate",
        summary: "Acquired Nifas Silk, Teklehaimanot, Gondar, and Dessie plants from the Ethiopian Privatization Agency.",
        verificationStatus: "verified"
      }
    ],
    keywords: ["moha", "pepsi", "mirinda", "7up", "kool", "tossa", "beverage", "midroc"],
    isEthiopianEntity: true,
    originTag: "directory",
    datasetTier: "curated_traditional",
    identityStatus: "verified",
    dataGaps: [
      "Official commercial registration verification of legal form (Amharic submission uses PLC / \u1283/\u12E8\u1270/\u12E8\u130D\u120D \u121B\u1205\u1260\u122D vs English S.C.)",
      "Commercial registration number / TIN",
      "Current CEO/GM name",
      "Current exact shareholder percentages",
      "Dated employee count and current operational status of all regional plants (e.g., Mekelle)"
    ],
    claims: [
      {
        fieldKey: "established_plants",
        claimText: "Established 15 May 1996; operates 8 plants (Nifas Silk, Teklehaimanot, Summit, Hawassa, Bure, Dessie, Gondar, Mekelle).",
        sourceName: "MOHA Soft Drinks Official Site",
        sourceUrl: "https://www.mohasoftdrinks.com",
        sourceType: "official_site",
        publicationDate: null,
        accessDate: ACCESS_DATE,
        verificationStatus: "verified",
        evidenceNotes: "Listed directly on official company website."
      },
      {
        fieldKey: "ownership",
        claimText: "Historically linked to Mohammed Hussein Ali Al-Amoudi and MIDROC Ethiopia umbrella.",
        sourceName: "MIDROC Investment Group Official Site",
        sourceUrl: "https://www.midrocinvestmentgroup.com",
        sourceType: "official_site",
        publicationDate: null,
        accessDate: ACCESS_DATE,
        verificationStatus: "outdated",
        evidenceNotes: "Historical association confirmed; current equity register requires verification."
      },
      {
        fieldKey: "employees",
        claimText: "Approximately 4,057 employees.",
        sourceName: "MOHA Soft Drinks Official Site",
        sourceUrl: "https://www.mohasoftdrinks.com",
        sourceType: "official_site",
        publicationDate: null,
        accessDate: ACCESS_DATE,
        verificationStatus: "outdated",
        evidenceNotes: "Publication date of headcount figure is not stated."
      },
      {
        fieldKey: "amharic_name",
        claimText: "\u121E\u1210 \u12E8\u1208\u1235\u120B\u1233\u1293 \u1218\u1320\u1326\u127D \u12A2\u1295\u12F1\u1235\u1275\u122A \u1283/\u12E8\u1270/\u12E8\u130D\u120D \u121B\u1205\u1260\u122D",
        sourceName: "Team Research Submission (Hasset Bits)",
        sourceUrl: null,
        sourceType: "registry",
        publicationDate: "2026-12-25",
        accessDate: ACCESS_DATE,
        verificationStatus: "disputed",
        evidenceNotes: "Legal-form discrepancy: team-supplied Amharic name uses PLC suffix (\u1283/\u12E8\u1270/\u12E8\u130D\u120D \u121B\u1205\u1260\u122D) while English profile lists S.C. (Share Company / \u12A0\u12AD\u1232\u12EE\u1295 \u121B\u1205\u1260\u122D). Needs official commercial registration check."
      }
    ]
  },
  {
    id: "aser-construction-plc",
    englishName: "ASER Construction PLC",
    amharicName: "\u12A0\u1230\u122D \u12AE\u1295\u1235\u1275\u122B\u12AD\u123D\u1295 \u1283\u120B \u12E8\u1270 \u12E8\u130D \u121B\u1205\u1260\u122D",
    previousNames: [],
    alternativeNames: ["ASER Construction", "ASER"],
    abbreviations: ["ASER"],
    yearEstablished: 2008,
    registrationInfo: "Grade-1 local construction contractor (per public project reporting)",
    entityType: "Private Limited Company (PLC)",
    presenceScope: "ethiopia_only",
    monogram: "AC",
    accentColor: "#374151",
    secondaryColor: "#6B7280",
    logoStyle: "solid",
    shortDescription: "Grade-1 Ethiopian infrastructure and construction contractor executing roads, bridges, water works, and urban development projects.",
    businessDescription: "ASER Construction PLC is a major Ethiopian Grade-1 contractor delivering road construction, bridges, urban infrastructure, and heavy engineering projects, including contracts with the Ethiopian Roads Authority.",
    mainSector: "Construction & Infrastructure",
    industryClassification: "Grade-1 Civil & Infrastructure Contracting",
    productsAndServices: [
      "Road & bridge construction",
      "Urban development infrastructure",
      "Water works & buildings"
    ],
    mainBusinessActivities: ["Civil engineering contracting", "Public infrastructure delivery"],
    headquarters: "Addis Ababa, Ethiopia",
    operatingRegion: "Ethiopia",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa", "Nationwide infrastructure sites"],
      international: []
    },
    locations: [
      { name: "Headquarters", city: "Addis Ababa", country: "Ethiopia", type: "headquarters" }
    ],
    employeeCount: "DISPUTED: 4,900+ vs 1,800 permanent + 8,000 temporary",
    ownershipSummary: void 0,
    founders: [],
    owners: [],
    shareholders: [],
    executives: [
      {
        name: "Eng. Yemane Abreha (Yemane Abrha)",
        role: "General Manager",
        category: "executive",
        verificationStatus: "verified"
      }
    ],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Executed road construction agreements with Ethiopian Roads Authority",
        date: void 0,
        category: "Project",
        summary: "Reported in Ethiopian infrastructure news coverage (2Merkato / AllAfrica).",
        verificationStatus: "verified"
      }
    ],
    keywords: ["aser", "construction", "grade-1", "roads", "bridges", "yemane abreha"],
    isEthiopianEntity: true,
    originTag: "directory",
    datasetTier: "curated_traditional",
    identityStatus: "verified",
    dataGaps: [
      "Official commercial registration verification of Amharic name",
      "Commercial registration number / TIN",
      "Founders, owners, and shareholder breakdown",
      "Resolution of conflicting employee headcount figures on official site"
    ],
    claims: [
      {
        fieldKey: "leadership",
        claimText: "Eng. Yemane Abreha (Yemane Abrha) serves as General Manager and represents ASER in Ethiopian Roads Authority project agreements.",
        sourceName: "2Merkato Business News",
        sourceUrl: "https://www.2merkato.com",
        sourceType: "news",
        publicationDate: null,
        accessDate: ACCESS_DATE,
        verificationStatus: "verified",
        evidenceNotes: "Corroborated across 2Merkato and AllAfrica reporting."
      },
      {
        fieldKey: "employees",
        claimText: 'Official site states "4,900+ construction employees" while also stating "1,800 permanent and 8,000 temporary" (totaling 9,800).',
        sourceName: "ASER Construction Official Site",
        sourceUrl: "https://www.aserplc.com",
        sourceType: "official_site",
        publicationDate: null,
        accessDate: ACCESS_DATE,
        verificationStatus: "disputed",
        evidenceNotes: "Internal numerical discrepancy on aserplc.com \u2014 flagged as disputed until clarified by company."
      },
      {
        fieldKey: "amharic_name",
        claimText: "\u12A0\u1230\u122D \u12AE\u1295\u1235\u1275\u122B\u12AD\u123D\u1295 \u1283\u120B \u12E8\u1270 \u12E8\u130D \u121B\u1205\u1260\u122D",
        sourceName: "Team Research Submission (Hasset Bits)",
        sourceUrl: null,
        sourceType: "registry",
        publicationDate: "2026-12-25",
        accessDate: ACCESS_DATE,
        verificationStatus: "unverified",
        evidenceNotes: "Team-supplied Amharic legal name (PLC / \u1283\u120B \u12E8\u1270 \u12E8\u130D \u121B\u1205\u1260\u122D); pending verification against official Ethiopian commercial registration certificate."
      }
    ]
  },
  {
    id: "kerchanshe-group",
    englishName: "Kerchanshe Group",
    amharicName: "\u1240\u122D\u132B\u1295\u123A \u1275\u122C\u12F2\u1295\u130D \u1283\u120B\u134A\u1290\u1271 \u12E8\u1270\u12C8\u1230\u1290 \u12E8\u130D\u120D \u121B\u1205\u1260\u122D",
    previousNames: [],
    alternativeNames: ["Kerchanshe Trading PLC", "Kerchanshe Coffee"],
    abbreviations: ["Kerchanshe"],
    yearEstablished: 1990,
    registrationInfo: void 0,
    entityType: "Conglomerate / Group",
    presenceScope: "ethiopia_headquartered_international",
    monogram: "KG",
    accentColor: "#3F2E21",
    secondaryColor: "#6D4C41",
    logoStyle: "solid",
    shortDescription: "Major Ethiopian coffee producer and exporter diversified into agro-industry, manufacturing, transport, construction, and automotive.",
    businessDescription: "Rooted in the Degefa family\u2019s Bale Mountain coffee farming legacy and established in 1990 under founder and CEO Israel Degefa, Kerchanshe Group has grown into Ethiopia\u2019s largest coffee producer and exporter, operating dozens of washing stations across Sidamo, Yirgacheffe, and Guji while diversifying into manufacturing, logistics, construction, and automotive sectors.",
    mainSector: "Agriculture & Agro-Processing",
    industryClassification: "Coffee Export & Diversified Conglomerate",
    productsAndServices: [
      "Washed and natural Ethiopian specialty coffee export",
      "Agricultural production",
      "Manufacturing & automotive activities",
      "Transport, logistics & construction"
    ],
    mainBusinessActivities: [
      "Coffee washing, processing & global export",
      "Multi-sector conglomerate operations"
    ],
    headquarters: "Addis Ababa, Ethiopia",
    operatingRegion: "Ethiopia (Sidamo, Yirgacheffe, Guji, Addis Ababa)",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa", "Guji", "Sidamo", "Yirgacheffe"],
      international: ["Global coffee export markets"]
    },
    locations: [
      { name: "Group Headquarters", city: "Addis Ababa", country: "Ethiopia", type: "headquarters" },
      { name: "Coffee Washing Stations Network (63\u201367 reported)", city: "Guji / Sidamo / Yirgacheffe", country: "Ethiopia", type: "station" }
    ],
    employeeCount: "Over 1,900 permanent (plus seasonal staff)",
    ownershipSummary: "Founded by Israel Degefa (Degefa family coffee legacy). Exact shareholder percentages across group subsidiaries are not publicly disclosed.",
    founders: ["Israel Degefa"],
    owners: [],
    shareholders: [],
    executives: [
      {
        name: "Israel Degefa",
        role: "Founder & Chief Executive Officer",
        category: "founder",
        verificationStatus: "verified"
      }
    ],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Expanded from coffee export into manufacturing, transport, construction & automotive",
        date: void 0,
        category: "Expansion",
        summary: "Documented on Kerchanshe Group corporate profile.",
        verificationStatus: "verified"
      }
    ],
    keywords: ["kerchanshe", "coffee", "export", "israel degefa", "sidamo", "guji", "yirgacheffe"],
    isEthiopianEntity: true,
    originTag: "directory",
    datasetTier: "curated_traditional",
    identityStatus: "verified",
    dataGaps: [
      "Official commercial registration verification of Amharic name (trading PLC vs group umbrella)",
      "Commercial registration number / TIN",
      "Exact shareholder structure across group entities",
      "Reconciliation of 63 vs 67 washing station counts"
    ],
    claims: [
      {
        fieldKey: "established_leadership",
        claimText: "Founded 1990 (Degefa family coffee heritage); led by Founder & CEO Israel Degefa.",
        sourceName: "Kerchanshe Group Official Site",
        sourceUrl: "https://www.kerchanshegroup.com",
        sourceType: "official_site",
        publicationDate: null,
        accessDate: ACCESS_DATE,
        verificationStatus: "verified",
        evidenceNotes: "Corroborated across kerchanshegroup.com and kerchanshecoffee.com."
      },
      {
        fieldKey: "employees",
        claimText: "Over 1,900 permanent staff (plus seasonal workers).",
        sourceName: "Kerchanshe Coffee Official Site",
        sourceUrl: "https://www.kerchanshecoffee.com",
        sourceType: "official_site",
        publicationDate: null,
        accessDate: ACCESS_DATE,
        verificationStatus: "verified",
        evidenceNotes: "Self-reported figure on official website."
      },
      {
        fieldKey: "operations",
        claimText: "Washing stations count reported as 63 on one official page and 67 on another.",
        sourceName: "Kerchanshe Group / Kerchanshe Coffee Sites",
        sourceUrl: "https://www.kerchanshecoffee.com",
        sourceType: "official_site",
        publicationDate: null,
        accessDate: ACCESS_DATE,
        verificationStatus: "disputed",
        evidenceNotes: "Minor count discrepancy between corporate group and coffee sites (63 vs 67)."
      },
      {
        fieldKey: "amharic_name",
        claimText: "\u1240\u122D\u132B\u1295\u123A \u1275\u122C\u12F2\u1295\u130D \u1283\u120B\u134A\u1290\u1271 \u12E8\u1270\u12C8\u1230\u1290 \u12E8\u130D\u120D \u121B\u1205\u1260\u122D",
        sourceName: "Team Research Submission (Hasset Bits)",
        sourceUrl: null,
        sourceType: "registry",
        publicationDate: "2026-12-25",
        accessDate: ACCESS_DATE,
        verificationStatus: "unverified",
        evidenceNotes: "Team-supplied Amharic legal name corresponds to Kerchanshe Trading PLC (coffee/trading legal entity under Kerchanshe Group); pending verification against official commercial registration certificate."
      }
    ]
  },
  {
    id: "jerr-plc",
    englishName: "JERR PLC",
    amharicName: "\u1300\u122D \u1283\u120B\u134A\u1290\u1271 \u12E8\u1270\u12C8\u1230\u1290 \u12E8\u130D\u120D \u121B\u1205\u1260\u122D",
    previousNames: [],
    alternativeNames: ["JERR"],
    abbreviations: ["JERR"],
    yearEstablished: 2006,
    registrationInfo: void 0,
    entityType: "Private Limited Company (PLC)",
    presenceScope: "ethiopia_only",
    monogram: "JR",
    accentColor: "#0F4C5C",
    secondaryColor: "#1E6F84",
    logoStyle: "solid",
    shortDescription: "Diversified Ethiopian industrial, steel processing, agro-manufacturing, and trading company established in 2006.",
    businessDescription: "Founded in 2006 in Addis Ababa by three brothers with initial capital of ETB 4.5 million starting in transport and logistics. JERR PLC has expanded into steel processing (JS Metal Industry in Bishoftu, commenced July 2021), agro-processing pipelines (edible oil, animal feed, CSB++, PP packaging bags), and mechanized farming (Jawi and Humera). The company claims current capital exceeding ETB 11.4\u201311.54 billion (self-reported, not independently audited in public filings reviewed).",
    mainSector: "Manufacturing & Industrial Goods",
    industryClassification: "Steel Processing, Agro-Processing & Diversified Trading",
    productsAndServices: [
      "Sheet metals, welded tubes, corrugated iron sheets, nails & wire (JS Metal Industry)",
      "Edible oil & agro-processing pipelines",
      "Animal feed & CSB++",
      "Polypropylene (PP) packaging bags",
      "Mechanized farm produce (soybeans, sesame, rice, pulses)"
    ],
    mainBusinessActivities: [
      "Steel & metal manufacturing",
      "Agro-industrial manufacturing",
      "Transport, logistics & import-export trading"
    ],
    headquarters: "Addis Ababa, Ethiopia",
    operatingRegion: "Ethiopia (Addis Ababa, Bishoftu, Jawi, Humera)",
    countriesOfOperation: {
      ethiopia: ["Addis Ababa", "Bishoftu (JS Metal Industry)", "Jawi", "Humera"],
      international: []
    },
    locations: [
      { name: "Corporate Headquarters", city: "Addis Ababa", country: "Ethiopia", type: "headquarters" },
      { name: "JS Metal Industry Plant", city: "Bishoftu", country: "Ethiopia", type: "factory", notes: "15,000 sqm; commenced July 2021" }
    ],
    employeeCount: void 0,
    ownershipSummary: "Founded by three brothers (individual names not publicly listed on the official pages reviewed).",
    founders: [],
    owners: [],
    shareholders: [],
    executives: [],
    directors: [],
    subsidiaries: [
      {
        name: "JS Metal Industry",
        sector: "Steel & Metal Processing",
        description: "Bishoftu steel processing unit started July 2021 (~1B ETB initial capital reported).",
        relationship: "Operating industrial unit",
        monogram: "JM",
        accentColor: "#1E6F84",
        operatingInEthiopia: true
      }
    ],
    recentActivities: [
      {
        title: "JS Metal Industry began steel production in Bishoftu",
        date: "July 2021",
        category: "Expansion",
        summary: "Reported 292,000-ton annual capacity across sheet metal, tubes, tiles, and wire.",
        verificationStatus: "verified"
      }
    ],
    keywords: ["jerr", "steel", "js metal", "edible oil", "pp bags", "animal feed", "bishoftu", "importer"],
    isEthiopianEntity: true,
    originTag: "directory",
    datasetTier: "curated_traditional",
    identityStatus: "verified",
    dataGaps: [
      "Official commercial registration verification of Amharic name",
      "Commercial registration number / TIN",
      "Individual founder names, shareholders, and directors",
      "Total employee count",
      "Independent audit verification of self-reported ETB 11.4B\u201311.54B capital"
    ],
    claims: [
      {
        fieldKey: "established",
        claimText: "Founded 2006 in Addis Ababa with initial capital of ETB 4.5 million; JS Metal Industry began production July 2021 in Bishoftu.",
        sourceName: "JERR PLC Official Site",
        sourceUrl: "https://www.jerr.et",
        sourceType: "official_site",
        publicationDate: null,
        accessDate: ACCESS_DATE,
        verificationStatus: "verified",
        evidenceNotes: "Confirmed on jerrplc.com and jerr.et."
      },
      {
        fieldKey: "capital",
        claimText: "Current capital reported as exceeding ETB 11.4 billion to 11.54 billion.",
        sourceName: "JERR PLC Official Site",
        sourceUrl: "https://www.jerrplc.com",
        sourceType: "official_site",
        publicationDate: null,
        accessDate: ACCESS_DATE,
        verificationStatus: "unverified",
        evidenceNotes: "Self-reported company claim; not corroborated by independent audited financials in public records reviewed."
      },
      {
        fieldKey: "amharic_name",
        claimText: "\u1300\u122D \u1283\u120B\u134A\u1290\u1271 \u12E8\u1270\u12C8\u1230\u1290 \u12E8\u130D\u120D \u121B\u1205\u1260\u122D",
        sourceName: "Team Research Submission (Hasset Bits)",
        sourceUrl: null,
        sourceType: "registry",
        publicationDate: "2026-12-25",
        accessDate: ACCESS_DATE,
        verificationStatus: "unverified",
        evidenceNotes: "Team-supplied Amharic legal name (PLC / \u1283\u120B\u134A\u1290\u1271 \u12E8\u1270\u12C8\u1230\u1290 \u12E8\u130D\u120D \u121B\u1205\u1260\u122D); pending verification against official Ethiopian commercial registration certificate."
      }
    ]
  },
  {
    id: "buluko-textile-sc",
    englishName: "Buluko Textile Share Company",
    amharicName: void 0,
    previousNames: [
      "Ayka Addis Textile & Investment Group",
      "Ayka Addis",
      "\u12A0\u12ED\u12AB \u12A0\u12F2\u1235 \u1274\u12AD\u1235\u1273\u12ED\u120D \u12A4\u1295\u12F5 \u12A2\u1295\u1268\u1235\u1275\u1218\u1295\u1275 \u130D\u1229\u1355 \u1283\u1208/\u12E8\u1270/\u12E8\u130D/\u121B\u1205\u1260\u122D"
    ],
    alternativeNames: ["Buluko Textile", "Ayka Textile"],
    abbreviations: ["Buluko"],
    yearEstablished: 2023,
    registrationInfo: "Reorganized in 2023 under Oromia Region public enterprise ownership (facility originally built ~2006\u20132010 as Ayka Addis)",
    entityType: "Share Company (S.C.)",
    presenceScope: "ethiopia_only",
    monogram: "BT",
    accentColor: "#3B3252",
    secondaryColor: "#5B4E77",
    logoStyle: "solid",
    shortDescription: "Vertically integrated textile and garment manufacturer in Alem Gena (Sheger City), formerly operating as Ayka Addis.",
    businessDescription: "Operating from a 19.85-hectare single campus in Alem Gena (Furi sub-city, Sheger City, Oromia) near the Sebeta dry port and Addis Ababa\u2013Djibouti railway, Buluko Textile Share Company houses five integrated plants covering spinning, knitting, dyeing, printing, finishing, and garment assembly. The campus originally opened as Turkish-owned Ayka Addis before transitioning under Oromia public enterprise oversight and relaunching as Buluko Textile S.C. in 2023.",
    mainSector: "Manufacturing & Industrial Goods",
    industryClassification: "Vertically Integrated Textile & Apparel Manufacturing",
    productsAndServices: [
      "Cotton spinning & yarn",
      "Circular knitting",
      "Dyeing, printing & finishing",
      "Finished garment assembly"
    ],
    mainBusinessActivities: [
      "End-to-end textile manufacturing",
      "Domestic & export garment production"
    ],
    headquarters: "Alem Gena, Furi Sub-City, Sheger City, Oromia, Ethiopia",
    operatingRegion: "Oromia, Ethiopia",
    countriesOfOperation: {
      ethiopia: ["Alem Gena (Sheger City, Oromia)"],
      international: []
    },
    locations: [
      {
        name: "Buluko Integrated Textile Campus (19.85 ha)",
        city: "Alem Gena, Sheger City",
        country: "Ethiopia",
        type: "factory",
        notes: "Near Sebeta dry port & Addis Ababa\u2013Djibouti railway"
      }
    ],
    employeeCount: "2,000+ (current); ~7,500 historical peak under Ayka Addis (2013\u201314)",
    ownershipSummary: "Transitioned in 2023 under Oromia regional public enterprise ownership following closure/transition of former foreign-invested Ayka Addis.",
    founders: [],
    owners: ["Oromia regional public enterprise ownership (since 2023)"],
    shareholders: [],
    executives: [
      {
        name: "Habib Mamo Ahmed",
        role: "Chief Executive Officer",
        category: "executive",
        verificationStatus: "verified"
      }
    ],
    directors: [],
    subsidiaries: [],
    recentActivities: [
      {
        title: "Relaunched former Ayka Addis campus as Buluko Textile Share Company",
        date: "2023",
        category: "Ownership",
        summary: "Acquired/reorganized under Oromia public enterprise oversight.",
        verificationStatus: "verified"
      }
    ],
    keywords: ["buluko", "textile", "garment", "ayka addis", "ayka", "alem gena", "sheger", "oromia"],
    isEthiopianEntity: true,
    originTag: "directory",
    datasetTier: "curated_traditional",
    identityStatus: "verified",
    dataGaps: [
      "Official Amharic registered name for reorganized Buluko Textile Share Company (only predecessor Ayka Addis Amharic name submitted)",
      "Commercial registration number / TIN",
      "Exact shareholder equity split within Oromia public enterprise structure",
      "Full board of directors list"
    ],
    claims: [
      {
        fieldKey: "identity_leadership",
        claimText: "19.85-ha campus in Alem Gena (Sheger City, Oromia) housing 5 integrated plants; CEO is Habib Mamo Ahmed; 2,000+ current employees.",
        sourceName: "Buluko Textile Official Site",
        sourceUrl: "https://www.bulukotextile.com.et",
        sourceType: "official_site",
        publicationDate: null,
        accessDate: ACCESS_DATE,
        verificationStatus: "verified",
        evidenceNotes: "Confirmed directly on bulukotextile.com.et."
      },
      {
        fieldKey: "transition",
        claimText: "Originally built as Ayka Addis; reorganized and relaunched under Oromia public enterprise oversight in 2023.",
        sourceName: "Buluko Textile Official Site",
        sourceUrl: "https://www.bulukotextile.com.et",
        sourceType: "official_site",
        publicationDate: "2023",
        accessDate: ACCESS_DATE,
        verificationStatus: "verified",
        evidenceNotes: "Legacy Ayka Addis ownership history preserved separately from current entity."
      },
      {
        fieldKey: "employees_historical",
        claimText: "~7,500 employees reported at 2013\u201314 peak (under former Ayka Addis).",
        sourceName: "Historical Sector Reports",
        sourceUrl: null,
        sourceType: "web",
        publicationDate: "2014",
        accessDate: ACCESS_DATE,
        verificationStatus: "outdated",
        evidenceNotes: "Historical peak belongs to the prior Ayka Addis operation; current Buluko figure is 2,000+."
      },
      {
        fieldKey: "amharic_name_historical",
        claimText: "Predecessor entity Amharic name: \u12A0\u12ED\u12AB \u12A0\u12F2\u1235 \u1274\u12AD\u1235\u1273\u12ED\u120D \u12A4\u1295\u12F5 \u12A2\u1295\u1268\u1235\u1275\u1218\u1295\u1275 \u130D\u1229\u1355 \u1283\u1208/\u12E8\u1270/\u12E8\u130D/\u121B\u1205\u1260\u122D",
        sourceName: "Team Research Submission (Hasset Bits)",
        sourceUrl: null,
        sourceType: "registry",
        publicationDate: "2026-12-25",
        accessDate: ACCESS_DATE,
        verificationStatus: "outdated",
        evidenceNotes: 'Belongs to predecessor Ayka Addis Textile & Investment Group PLC (note spelling "\u1283\u1208" vs standard "\u1283\u120B"), not the current 2023 entity Buluko Textile Share Company. Stored under Previous names for searchability.'
      }
    ]
  }
];
var CURATED_TRADITIONAL_COMPANIES = RAW_CURATED_COMPANIES.map((company) => ({
  ...company,
  evidenceSummary: computeSummary(company.claims ?? [])
}));

// src/data/internalEvidence.ts
var INTERNAL_EVIDENCE_VAULT = {
  "bits-college": [
    {
      sourceUrl: "https://bitscollege.edu.et/",
      publisher: "BITS College Addis Ababa",
      publicationDate: "2024",
      dateAccessed: "2026-12-24",
      factSupported: "Programs offered, campus location in Addis Ababa, Ethiopian institutional identity distinct from international namesakes",
      verificationStatus: "primary_registry"
    }
  ],
  "ethiopian-investment-holdings": [
    {
      sourceUrl: "https://eih.et/",
      publisher: "Ethiopian Investment Holdings",
      publicationDate: "2024",
      dateAccessed: "2026-12-24",
      factSupported: "Founding regulation 487/2021, portfolio enterprises, mandate, leadership",
      verificationStatus: "primary_registry"
    }
  ],
  "ethiopian-airlines-group": [
    {
      sourceUrl: "https://corporate.ethiopianairlines.com/",
      publisher: "Ethiopian Airlines Group",
      publicationDate: "2025",
      dateAccessed: "2026-12-24",
      factSupported: "Corporate structure, subsidiaries, hub network, leadership, fleet expansion",
      verificationStatus: "primary_registry"
    }
  ],
  "ethio-telecom": [
    {
      sourceUrl: "https://www.ethiotelecom.et/",
      publisher: "Ethio Telecom",
      publicationDate: "2024",
      dateAccessed: "2026-12-24",
      factSupported: "History, telebirr, 5G rollout, 2024 share offering",
      verificationStatus: "primary_registry"
    }
  ],
  "safaricom-ethiopia": [
    {
      sourceUrl: "https://www.safaricom.et/",
      publisher: "Safaricom Telecommunications Ethiopia PLC",
      publicationDate: "2024",
      dateAccessed: "2026-12-24",
      factSupported: "ECA license, M-Pesa authorization, parent consortium context",
      verificationStatus: "primary_registry"
    }
  ],
  "commercial-bank-of-ethiopia": [
    {
      sourceUrl: "https://combanketh.et/",
      publisher: "Commercial Bank of Ethiopia",
      publicationDate: "2024",
      dateAccessed: "2026-12-24",
      factSupported: "History, headquarters, CBE Birr, branch network, leadership",
      verificationStatus: "primary_registry"
    }
  ],
  "ethiopian-securities-exchange": [
    {
      sourceUrl: "https://esx.et/",
      publisher: "Ethiopian Securities Exchange",
      publicationDate: "2025",
      dateAccessed: "2026-12-24",
      factSupported: "Shareholding structure, official launch, ECMA licensing",
      verificationStatus: "primary_registry"
    }
  ],
  chapa: [
    {
      sourceUrl: "https://chapa.co/",
      publisher: "Chapa Financial Technologies S.C.",
      publicationDate: "2024",
      dateAccessed: "2026-12-24",
      factSupported: "NBE payment gateway license, founders, services",
      verificationStatus: "corroborated"
    }
  ]
};
function getLegacyClaimsForCompany(companyId) {
  const entries = INTERNAL_EVIDENCE_VAULT[companyId];
  if (!entries || entries.length === 0) {
    return [
      {
        fieldKey: "legacy_record",
        claimText: "Legacy directory record retained from earlier repository dataset without claim-level source URLs.",
        sourceName: "Legacy Repository Dataset (Unverified)",
        sourceUrl: null,
        sourceType: "directory",
        publicationDate: null,
        accessDate: "2026-12-25",
        verificationStatus: "unverified",
        evidenceNotes: "Requires claim-level source verification before relying on this profile for due diligence."
      }
    ];
  }
  return entries.map((e) => ({
    fieldKey: "profile_reference",
    claimText: e.factSupported,
    sourceName: e.publisher,
    sourceUrl: e.sourceUrl,
    sourceType: "official_site",
    publicationDate: e.publicationDate || null,
    accessDate: e.dateAccessed,
    verificationStatus: "unverified",
    evidenceNotes: "Homepage-level reference inherited from legacy dataset; individual claims (headcount, leadership, events) have not yet been audited claim-by-claim."
  }));
}

// src/data/companies.ts
var LEGACY_DIRECTORY_COMPANIES = [
  ...COMPANIES_PART_1,
  ...COMPANIES_PART_2
].map((company) => {
  const claims = getLegacyClaimsForCompany(company.id);
  const distinctSources = new Set(
    claims.map((c) => c.sourceUrl).filter((u) => Boolean(u))
  ).size;
  return {
    ...company,
    datasetTier: "legacy_directory",
    identityStatus: "unverified",
    claims,
    dataGaps: ["Claim-level source verification pending on legacy directory record"],
    evidenceSummary: {
      totalClaims: claims.length,
      verifiedClaims: claims.filter((c) => c.verificationStatus === "verified").length,
      unverifiedClaims: claims.filter((c) => c.verificationStatus === "unverified").length,
      disputedClaims: claims.filter((c) => c.verificationStatus === "disputed").length,
      outdatedClaims: claims.filter((c) => c.verificationStatus === "outdated").length,
      distinctSources
    }
  };
});
var ETHIOPIAN_COMPANIES = [
  ...CURATED_TRADITIONAL_COMPANIES,
  ...LEGACY_DIRECTORY_COMPANIES
];
var ALL_SECTORS = Array.from(
  new Set(ETHIOPIAN_COMPANIES.map((c) => c.mainSector))
).sort();

// server/db.ts
import sql from "mssql";
var poolPromise = null;
var lastConnectError = null;
function getDbConfigSummary() {
  const server = process.env.DB_SERVER?.trim() || null;
  const user = process.env.DB_USER?.trim() || null;
  const password = process.env.DB_PASSWORD || null;
  const database = process.env.DB_NAME?.trim() || "FirmLens";
  return {
    configured: Boolean(server && user && password),
    server: server ? "[configured]" : null,
    database
  };
}
function getLastDbError() {
  return lastConnectError;
}
async function getSqlPool() {
  const server = process.env.DB_SERVER?.trim();
  const user = process.env.DB_USER?.trim();
  const password = process.env.DB_PASSWORD;
  const database = process.env.DB_NAME?.trim() || "FirmLens";
  const portRaw = Number(process.env.DB_PORT || "1433");
  const port = Number.isInteger(portRaw) && portRaw > 0 && portRaw < 65536 ? portRaw : 1433;
  if (!server || !user || !password) {
    lastConnectError = "SQL Server environment variables are not configured.";
    return null;
  }
  if (!poolPromise) {
    const config = {
      server,
      port,
      database,
      user,
      password,
      connectionTimeout: 8e3,
      requestTimeout: 15e3,
      pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 3e4
      },
      options: {
        encrypt: process.env.DB_ENCRYPT !== "false",
        trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE === "true"
      }
    };
    poolPromise = sql.connect(config).then((pool) => {
      lastConnectError = null;
      return pool;
    }).catch((err) => {
      lastConnectError = err instanceof Error ? err.message : "Unable to connect to SQL Server";
      poolPromise = null;
      throw err;
    });
  }
  try {
    return await poolPromise;
  } catch {
    return null;
  }
}

// server/validation.ts
import { z } from "zod";
var companyQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  sector: z.string().trim().max(120).optional(),
  tier: z.enum(["all", "curated_traditional", "legacy_directory", "live_research"]).optional(),
  status: z.enum(["all", "verified", "unverified", "disputed", "outdated"]).optional()
});
var companyIdSchema = z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/i, "Invalid company identifier");
var researchRequestSchema = z.object({
  query: z.string().trim().min(2, "Please enter at least 2 characters.").max(120, "Company name must be 120 characters or fewer.")
});
function sanitizeHttpUrl(raw) {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
function normalizeSlug(name) {
  return name.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-").replace(/-+/g, "-").slice(0, 64);
}

// server/repository.ts
var fallbackLiveCompanies = /* @__PURE__ */ new Map();
function parseJsonArray(raw, fallback = []) {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}
function summarizeClaims(claims) {
  const urls = new Set(
    claims.map((c) => c.sourceUrl).filter((u) => Boolean(u))
  );
  return {
    totalClaims: claims.length,
    verifiedClaims: claims.filter((c) => c.verificationStatus === "verified").length,
    unverifiedClaims: claims.filter((c) => c.verificationStatus === "unverified").length,
    disputedClaims: claims.filter((c) => c.verificationStatus === "disputed").length,
    outdatedClaims: claims.filter((c) => c.verificationStatus === "outdated").length,
    distinctSources: urls.size
  };
}
function computeMonogram(name) {
  const parts = name.replace(/[^a-zA-Z0-9\s]/g, " ").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "FL";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}
async function getDataSourceStatus() {
  const summary = getDbConfigSummary();
  const pool = await getSqlPool();
  if (pool) {
    try {
      const countsRes = await pool.request().query(`
        SELECT dataset_tier, COUNT(*) AS cnt
        FROM dbo.companies
        GROUP BY dataset_tier;
      `);
      const byTier = {};
      for (const row of countsRes.recordset) {
        byTier[String(row.dataset_tier)] = Number(row.cnt);
      }
      const curated2 = byTier.curated_traditional || 0;
      const legacy2 = byTier.legacy_directory || 0;
      const live2 = byTier.live_research || 0;
      return {
        mode: "sql_server",
        connected: true,
        message: `Connected to SQL Server database "${summary.database}".`,
        counts: {
          curatedTraditional: curated2,
          legacyDirectory: legacy2,
          liveResearch: live2,
          total: curated2 + legacy2 + live2
        }
      };
    } catch {
    }
  }
  const all = getAllFallbackCompanies();
  const curated = all.filter((c) => c.datasetTier === "curated_traditional").length;
  const legacy = all.filter((c) => c.datasetTier === "legacy_directory").length;
  const live = all.filter((c) => c.datasetTier === "live_research").length;
  return {
    mode: "fallback_seed",
    connected: false,
    message: summary.configured ? `SQL Server unavailable (${getLastDbError() || "schema pending"}). Serving audited seed dataset.` : "Local SQL Server not connected to this cloud host. Serving audited seed dataset; live AI research is stored for the current session only.",
    counts: {
      curatedTraditional: curated,
      legacyDirectory: legacy,
      liveResearch: live,
      total: all.length
    }
  };
}
function getAllFallbackCompanies() {
  const baseIds = new Set(ETHIOPIAN_COMPANIES.map((c) => c.id));
  const extras = Array.from(fallbackLiveCompanies.values()).filter(
    (c) => !baseIds.has(c.id)
  );
  return [...ETHIOPIAN_COMPANIES, ...extras];
}
function applyClientFilters(companies, filters) {
  const q = filters.q?.trim().toLowerCase() || "";
  const sector = filters.sector?.trim() || "";
  const tier = filters.tier && filters.tier !== "all" ? filters.tier : null;
  const status = filters.status && filters.status !== "all" ? filters.status : null;
  return companies.filter((c) => {
    if (tier && c.datasetTier !== tier) return false;
    if (sector && sector !== "All" && c.mainSector !== sector) return false;
    if (status) {
      const hasIdentity = c.identityStatus === status;
      const hasClaim = (c.claims ?? []).some((cl) => cl.verificationStatus === status);
      if (!hasIdentity && !hasClaim) return false;
    }
    if (q) {
      const haystack = [
        c.englishName,
        c.amharicName || "",
        ...c.previousNames,
        ...c.alternativeNames,
        ...c.abbreviations,
        c.mainSector,
        c.shortDescription,
        ...c.keywords
      ].join(" ").toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}
async function hydrateCompanyRows(pool, rows) {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => String(r.id));
  const makeInQuery = (table, extraSql = "") => {
    const req = pool.request();
    const placeholders = ids.map((id, i) => {
      req.input(`id${i}`, sql2.NVarChar(80), id);
      return `@id${i}`;
    });
    return req.query(
      `SELECT * FROM ${table} WHERE company_id IN (${placeholders.join(",")}) ${extraSql}`
    );
  };
  const [aliasesRes, peopleRes, ownersRes, locsRes, prodRes, relsRes, evtsRes, claimsRes] = await Promise.all([
    makeInQuery("dbo.company_aliases"),
    (() => {
      const req = pool.request();
      const placeholders = ids.map((id, i) => {
        req.input(`id${i}`, sql2.NVarChar(80), id);
        return `@id${i}`;
      });
      return req.query(`
          SELECT cp.company_id, p.full_name, cp.role_title, cp.category, cp.verification_status, cp.as_of_date
          FROM dbo.company_people cp
          INNER JOIN dbo.people p ON p.id = cp.person_id
          WHERE cp.company_id IN (${placeholders.join(",")})
        `);
    })(),
    makeInQuery("dbo.ownership_shareholders"),
    makeInQuery("dbo.locations"),
    makeInQuery("dbo.products_services"),
    makeInQuery("dbo.company_relationships"),
    makeInQuery("dbo.company_events"),
    (() => {
      const req = pool.request();
      const placeholders = ids.map((id, i) => {
        req.input(`id${i}`, sql2.NVarChar(80), id);
        return `@id${i}`;
      });
      return req.query(`
          SELECT ce.company_id, ce.field_key, ce.claim_text, ce.verification_status, ce.evidence_notes,
                 s.source_name, s.source_url, s.source_type, s.publication_date, s.accessed_date
          FROM dbo.claim_evidence ce
          LEFT JOIN dbo.sources s ON s.id = ce.source_id
          WHERE ce.company_id IN (${placeholders.join(",")})
          ORDER BY ce.id ASC
        `);
    })()
  ]);
  const groupBy = (list) => {
    const map = /* @__PURE__ */ new Map();
    for (const item of list) {
      const k = String(item.company_id);
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(item);
    }
    return map;
  };
  const aliasesMap = groupBy(aliasesRes.recordset);
  const peopleMap = groupBy(peopleRes.recordset);
  const ownersMap = groupBy(ownersRes.recordset);
  const locsMap = groupBy(locsRes.recordset);
  const prodMap = groupBy(prodRes.recordset);
  const relsMap = groupBy(relsRes.recordset);
  const evtsMap = groupBy(evtsRes.recordset);
  const claimsMap = groupBy(claimsRes.recordset);
  return rows.map((row) => {
    const id = String(row.id);
    const aliases = aliasesMap.get(id) ?? [];
    const people = peopleMap.get(id) ?? [];
    const owners = ownersMap.get(id) ?? [];
    const locs = locsMap.get(id) ?? [];
    const prods = prodMap.get(id) ?? [];
    const rels = relsMap.get(id) ?? [];
    const evts = evtsMap.get(id) ?? [];
    const rawClaims = claimsMap.get(id) ?? [];
    const claims = rawClaims.map((c) => ({
      fieldKey: String(c.field_key),
      claimText: String(c.claim_text),
      sourceName: c.source_name ? String(c.source_name) : "Source not recorded",
      sourceUrl: sanitizeHttpUrl(c.source_url),
      sourceType: c.source_type ? String(c.source_type) : "web",
      publicationDate: c.publication_date ? String(c.publication_date) : null,
      accessDate: c.accessed_date ? new Date(String(c.accessed_date)).toISOString().slice(0, 10) : (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
      verificationStatus: String(c.verification_status),
      evidenceNotes: c.evidence_notes ? String(c.evidence_notes) : void 0
    }));
    const parentRow = rels.find((r) => r.relationship_kind === "parent");
    const subsidiaries = rels.filter((r) => r.relationship_kind !== "parent").map((r) => ({
      id: r.related_company_id ? String(r.related_company_id) : void 0,
      name: String(r.related_name),
      amharicName: r.related_amharic ? String(r.related_amharic) : void 0,
      sector: r.related_sector ? String(r.related_sector) : "General Business",
      description: r.related_description ? String(r.related_description) : "",
      relationship: String(r.relationship_label),
      monogram: computeMonogram(String(r.related_name)),
      accentColor: "#374151",
      operatingInEthiopia: Boolean(r.operating_in_et)
    }));
    const leadership = people.map((p) => ({
      name: String(p.full_name),
      role: String(p.role_title),
      category: String(p.category),
      cat: String(p.category),
      verificationStatus: String(p.verification_status),
      asOfDate: p.as_of_date ? String(p.as_of_date) : void 0
    }));
    const shareholders = owners.map((o) => ({
      name: String(o.shareholder_name),
      stake: o.stake_text ? String(o.stake_text) : void 0,
      notes: o.notes ? String(o.notes) : void 0,
      verificationStatus: String(o.verification_status)
    }));
    const locations = locs.map((l) => ({
      name: String(l.location_name),
      city: String(l.city),
      country: String(l.country),
      type: String(l.location_type),
      notes: l.notes ? String(l.notes) : void 0
    }));
    const recentActivities = evts.map((e) => ({
      title: String(e.title),
      date: e.event_date ? String(e.event_date) : void 0,
      category: String(e.category),
      summary: String(e.summary),
      verificationStatus: String(e.verification_status)
    }));
    return {
      id,
      englishName: String(row.english_name),
      amharicName: row.amharic_name ? String(row.amharic_name) : void 0,
      previousNames: aliases.filter((a) => a.alias_type === "previous").map((a) => String(a.alias_name)),
      alternativeNames: aliases.filter((a) => a.alias_type === "alternative").map((a) => String(a.alias_name)),
      abbreviations: aliases.filter((a) => a.alias_type === "abbreviation").map((a) => String(a.alias_name)),
      yearEstablished: row.year_established ? Number(row.year_established) : void 0,
      registrationInfo: row.registration_info ? String(row.registration_info) : void 0,
      entityType: String(row.entity_type),
      presenceScope: String(row.presence_scope),
      monogram: String(row.monogram),
      accentColor: String(row.accent_color),
      secondaryColor: String(row.secondary_color),
      logoStyle: String(row.logo_style),
      shortDescription: String(row.short_description),
      businessDescription: String(row.business_description),
      mainSector: String(row.main_sector),
      industryClassification: String(row.industry_classification),
      productsAndServices: prods.filter((p) => p.item_kind === "product_service").map((p) => String(p.item_name)),
      mainBusinessActivities: prods.filter((p) => p.item_kind === "business_activity").map((p) => String(p.item_name)),
      headquarters: row.headquarters ? String(row.headquarters) : "Not found",
      operatingRegion: row.operating_region ? String(row.operating_region) : "Ethiopia",
      countriesOfOperation: {
        ethiopia: parseJsonArray(row.ethiopia_regions_json),
        international: parseJsonArray(row.intl_regions_json)
      },
      locations,
      employeeCount: row.employee_count ? String(row.employee_count) : void 0,
      ownershipSummary: row.ownership_summary ? String(row.ownership_summary) : void 0,
      founders: leadership.filter((l) => l.cat === "founder").map((l) => l.name),
      owners: leadership.filter((l) => l.cat === "owner").map((l) => l.name),
      shareholders,
      parentCompany: parentRow ? {
        name: String(parentRow.related_name),
        amharicName: parentRow.related_amharic ? String(parentRow.related_amharic) : void 0,
        linkedId: parentRow.related_company_id ? String(parentRow.related_company_id) : void 0,
        country: parentRow.related_country ? String(parentRow.related_country) : "Ethiopia",
        relationship: String(parentRow.relationship_label)
      } : void 0,
      executives: leadership.filter((l) => l.cat === "executive" || l.cat === "founder"),
      directors: leadership.filter((l) => l.cat === "director"),
      subsidiaries,
      recentActivities,
      keywords: parseJsonArray(row.keywords_json),
      isEthiopianEntity: true,
      originTag: String(row.origin_tag),
      datasetTier: String(row.dataset_tier),
      identityStatus: String(row.identity_status),
      dataGaps: parseJsonArray(row.data_gaps_json),
      claims,
      evidenceSummary: summarizeClaims(claims)
    };
  });
}
async function listCompanies(filters = {}) {
  const pool = await getSqlPool();
  if (pool) {
    try {
      const req = pool.request();
      const where = [];
      if (filters.tier && filters.tier !== "all") {
        req.input("tier", sql2.NVarChar(32), filters.tier);
        where.push("c.dataset_tier = @tier");
      }
      if (filters.sector && filters.sector !== "All") {
        req.input("sector", sql2.NVarChar(120), filters.sector);
        where.push("c.main_sector = @sector");
      }
      if (filters.q && filters.q.trim()) {
        req.input("q", sql2.NVarChar(200), `%${filters.q.trim()}%`);
        where.push(`(
          c.english_name LIKE @q
          OR c.amharic_name LIKE @q
          OR c.main_sector LIKE @q
          OR c.short_description LIKE @q
          OR c.keywords_json LIKE @q
          OR EXISTS (
            SELECT 1 FROM dbo.company_aliases a
            WHERE a.company_id = c.id AND a.alias_name LIKE @q
          )
        )`);
      }
      const whereSql = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";
      const res = await req.query(`
        SELECT c.*
        FROM dbo.companies c
        ${whereSql}
        ORDER BY
          CASE c.dataset_tier
            WHEN 'curated_traditional' THEN 0
            WHEN 'live_research' THEN 1
            ELSE 2
          END,
          c.english_name ASC
      `);
      const hydrated = await hydrateCompanyRows(pool, res.recordset);
      if (filters.status && filters.status !== "all") {
        return hydrated.filter(
          (c) => c.identityStatus === filters.status || (c.claims ?? []).some((cl) => cl.verificationStatus === filters.status)
        );
      }
      return hydrated;
    } catch {
    }
  }
  return applyClientFilters(getAllFallbackCompanies(), filters);
}
async function getCompanyById(id) {
  const pool = await getSqlPool();
  if (pool) {
    try {
      const res = await pool.request().input("id", sql2.NVarChar(80), id).query("SELECT * FROM dbo.companies WHERE id = @id");
      if (res.recordset.length > 0) {
        const hydrated = await hydrateCompanyRows(pool, res.recordset);
        return hydrated[0] ?? null;
      }
      return null;
    } catch {
    }
  }
  const all = getAllFallbackCompanies();
  return all.find((c) => c.id === id) ?? null;
}
async function insertCompanyIfMissing(pool, company) {
  const existing = await pool.request().input("id", sql2.NVarChar(80), company.id).query("SELECT id FROM dbo.companies WHERE id = @id");
  if (existing.recordset.length > 0) {
    return "skipped_existing";
  }
  const tx = new sql2.Transaction(pool);
  await tx.begin();
  try {
    await new sql2.Request(tx).input("id", sql2.NVarChar(80), company.id).input("english_name", sql2.NVarChar(255), company.englishName).input("amharic_name", sql2.NVarChar(255), company.amharicName ?? null).input("year_established", sql2.Int, company.yearEstablished ?? null).input("registration_info", sql2.NVarChar(1e3), company.registrationInfo ?? null).input("entity_type", sql2.NVarChar(100), company.entityType).input("presence_scope", sql2.NVarChar(60), company.presenceScope).input("dataset_tier", sql2.NVarChar(32), company.datasetTier ?? "legacy_directory").input("identity_status", sql2.NVarChar(20), company.identityStatus ?? "unverified").input("monogram", sql2.NVarChar(8), company.monogram).input("accent_color", sql2.NVarChar(16), company.accentColor).input("secondary_color", sql2.NVarChar(16), company.secondaryColor).input("logo_style", sql2.NVarChar(20), company.logoStyle).input("short_description", sql2.NVarChar(600), company.shortDescription.slice(0, 600)).input("business_description", sql2.NVarChar(sql2.MAX), company.businessDescription).input("main_sector", sql2.NVarChar(120), company.mainSector).input("industry_classification", sql2.NVarChar(200), company.industryClassification).input("headquarters", sql2.NVarChar(255), company.headquarters ?? null).input("operating_region", sql2.NVarChar(200), company.operatingRegion ?? null).input("employee_count", sql2.NVarChar(120), company.employeeCount ?? null).input("ownership_summary", sql2.NVarChar(sql2.MAX), company.ownershipSummary ?? null).input("keywords_json", sql2.NVarChar(sql2.MAX), JSON.stringify(company.keywords ?? [])).input("ethiopia_regions_json", sql2.NVarChar(sql2.MAX), JSON.stringify(company.countriesOfOperation?.ethiopia ?? [])).input("intl_regions_json", sql2.NVarChar(sql2.MAX), JSON.stringify(company.countriesOfOperation?.international ?? [])).input("data_gaps_json", sql2.NVarChar(sql2.MAX), JSON.stringify(company.dataGaps ?? [])).input("is_ethiopian_entity", sql2.Bit, 1).input("origin_tag", sql2.NVarChar(24), company.originTag ?? "directory").query(`
        INSERT INTO dbo.companies (
          id, english_name, amharic_name, year_established, registration_info,
          entity_type, presence_scope, dataset_tier, identity_status,
          monogram, accent_color, secondary_color, logo_style,
          short_description, business_description, main_sector, industry_classification,
          headquarters, operating_region, employee_count, ownership_summary,
          keywords_json, ethiopia_regions_json, intl_regions_json, data_gaps_json,
          is_ethiopian_entity, origin_tag
        ) VALUES (
          @id, @english_name, @amharic_name, @year_established, @registration_info,
          @entity_type, @presence_scope, @dataset_tier, @identity_status,
          @monogram, @accent_color, @secondary_color, @logo_style,
          @short_description, @business_description, @main_sector, @industry_classification,
          @headquarters, @operating_region, @employee_count, @ownership_summary,
          @keywords_json, @ethiopia_regions_json, @intl_regions_json, @data_gaps_json,
          @is_ethiopian_entity, @origin_tag
        )
      `);
    const insertAliases = async (list, type) => {
      for (const alias of list) {
        await new sql2.Request(tx).input("company_id", sql2.NVarChar(80), company.id).input("alias_name", sql2.NVarChar(255), alias.slice(0, 255)).input("alias_type", sql2.NVarChar(32), type).query(
          "INSERT INTO dbo.company_aliases (company_id, alias_name, alias_type) VALUES (@company_id, @alias_name, @alias_type)"
        );
      }
    };
    await insertAliases(company.previousNames ?? [], "previous");
    await insertAliases(company.alternativeNames ?? [], "alternative");
    await insertAliases(company.abbreviations ?? [], "abbreviation");
    const insertPerson = async (name, role, category, status = "unverified", asOf) => {
      const pRes = await new sql2.Request(tx).input("full_name", sql2.NVarChar(255), name.slice(0, 255)).query(`
          DECLARE @pid INT;
          SELECT @pid = id FROM dbo.people WHERE full_name = @full_name;
          IF @pid IS NULL
          BEGIN
            INSERT INTO dbo.people (full_name) VALUES (@full_name);
            SET @pid = SCOPE_IDENTITY();
          END
          SELECT @pid AS person_id;
        `);
      const personId = Number(pRes.recordset[0].person_id);
      await new sql2.Request(tx).input("company_id", sql2.NVarChar(80), company.id).input("person_id", sql2.Int, personId).input("role_title", sql2.NVarChar(200), role.slice(0, 200)).input("category", sql2.NVarChar(20), category).input("verification_status", sql2.NVarChar(20), status).input("as_of_date", sql2.NVarChar(50), asOf ?? null).query(`
          INSERT INTO dbo.company_people (company_id, person_id, role_title, category, verification_status, as_of_date)
          VALUES (@company_id, @person_id, @role_title, @category, @verification_status, @as_of_date)
        `);
    };
    for (const f of company.founders ?? []) {
      await insertPerson(f, "Founder", "founder", company.identityStatus ?? "unverified");
    }
    for (const e of company.executives ?? []) {
      await insertPerson(e.name, e.role, e.category, e.verificationStatus ?? "unverified", e.asOfDate);
    }
    for (const d of company.directors ?? []) {
      await insertPerson(d.name, d.role, "director", d.verificationStatus ?? "unverified", d.asOfDate);
    }
    for (const sh of company.shareholders ?? []) {
      await new sql2.Request(tx).input("company_id", sql2.NVarChar(80), company.id).input("shareholder_name", sql2.NVarChar(300), sh.name.slice(0, 300)).input("stake_text", sql2.NVarChar(120), sh.stake ?? null).input("notes", sql2.NVarChar(500), sh.notes ?? null).input("verification_status", sql2.NVarChar(20), sh.verificationStatus ?? "unverified").query(`
          INSERT INTO dbo.ownership_shareholders (company_id, shareholder_name, stake_text, notes, verification_status)
          VALUES (@company_id, @shareholder_name, @stake_text, @notes, @verification_status)
        `);
    }
    for (const loc of company.locations ?? []) {
      await new sql2.Request(tx).input("company_id", sql2.NVarChar(80), company.id).input("location_name", sql2.NVarChar(255), loc.name.slice(0, 255)).input("city", sql2.NVarChar(120), loc.city.slice(0, 120)).input("country", sql2.NVarChar(120), loc.country.slice(0, 120)).input("location_type", sql2.NVarChar(32), loc.type).input("notes", sql2.NVarChar(500), loc.notes ?? null).query(`
          INSERT INTO dbo.locations (company_id, location_name, city, country, location_type, notes)
          VALUES (@company_id, @location_name, @city, @country, @location_type, @notes)
        `);
    }
    for (const p of company.productsAndServices ?? []) {
      await new sql2.Request(tx).input("company_id", sql2.NVarChar(80), company.id).input("item_name", sql2.NVarChar(300), p.slice(0, 300)).input("item_kind", sql2.NVarChar(24), "product_service").query("INSERT INTO dbo.products_services (company_id, item_name, item_kind) VALUES (@company_id, @item_name, @item_kind)");
    }
    for (const a of company.mainBusinessActivities ?? []) {
      await new sql2.Request(tx).input("company_id", sql2.NVarChar(80), company.id).input("item_name", sql2.NVarChar(300), a.slice(0, 300)).input("item_kind", sql2.NVarChar(24), "business_activity").query("INSERT INTO dbo.products_services (company_id, item_name, item_kind) VALUES (@company_id, @item_name, @item_kind)");
    }
    if (company.parentCompany) {
      await new sql2.Request(tx).input("company_id", sql2.NVarChar(80), company.id).input("related_company_id", sql2.NVarChar(80), null).input("related_name", sql2.NVarChar(255), company.parentCompany.name.slice(0, 255)).input("related_amharic", sql2.NVarChar(255), company.parentCompany.amharicName ?? null).input("related_country", sql2.NVarChar(120), company.parentCompany.country).input("relationship_kind", sql2.NVarChar(32), "parent").input("relationship_label", sql2.NVarChar(200), company.parentCompany.relationship.slice(0, 200)).input("verification_status", sql2.NVarChar(20), company.identityStatus ?? "unverified").query(`
          INSERT INTO dbo.company_relationships (company_id, related_company_id, related_name, related_amharic, related_country, relationship_kind, relationship_label, verification_status)
          VALUES (@company_id, @related_company_id, @related_name, @related_amharic, @related_country, @relationship_kind, @relationship_label, @verification_status)
        `);
    }
    for (const sub of company.subsidiaries ?? []) {
      await new sql2.Request(tx).input("company_id", sql2.NVarChar(80), company.id).input("related_company_id", sql2.NVarChar(80), null).input("related_name", sql2.NVarChar(255), sub.name.slice(0, 255)).input("related_amharic", sql2.NVarChar(255), sub.amharicName ?? null).input("related_sector", sql2.NVarChar(120), sub.sector.slice(0, 120)).input("related_description", sql2.NVarChar(600), sub.description.slice(0, 600)).input("relationship_kind", sql2.NVarChar(32), sub.relationship.toLowerCase().includes("joint") ? "joint_venture" : "subsidiary").input("relationship_label", sql2.NVarChar(200), sub.relationship.slice(0, 200)).input("operating_in_et", sql2.Bit, sub.operatingInEthiopia ? 1 : 0).input("verification_status", sql2.NVarChar(20), company.identityStatus ?? "unverified").query(`
          INSERT INTO dbo.company_relationships (company_id, related_company_id, related_name, related_amharic, related_sector, related_description, relationship_kind, relationship_label, operating_in_et, verification_status)
          VALUES (@company_id, @related_company_id, @related_name, @related_amharic, @related_sector, @related_description, @relationship_kind, @relationship_label, @operating_in_et, @verification_status)
        `);
    }
    for (const evt of company.recentActivities ?? []) {
      await new sql2.Request(tx).input("company_id", sql2.NVarChar(80), company.id).input("title", sql2.NVarChar(300), evt.title.slice(0, 300)).input("event_date", sql2.NVarChar(60), evt.date ?? null).input("category", sql2.NVarChar(40), evt.category).input("summary", sql2.NVarChar(1e3), evt.summary.slice(0, 1e3)).input("verification_status", sql2.NVarChar(20), evt.verificationStatus ?? "unverified").query(`
          INSERT INTO dbo.company_events (company_id, title, event_date, category, summary, verification_status)
          VALUES (@company_id, @title, @event_date, @category, @summary, @verification_status)
        `);
    }
    for (const claim of company.claims ?? []) {
      let sourceId = null;
      const safeUrl = sanitizeHttpUrl(claim.sourceUrl);
      if (safeUrl) {
        const sRes = await new sql2.Request(tx).input("source_name", sql2.NVarChar(255), claim.sourceName.slice(0, 255)).input("source_url", sql2.NVarChar(1e3), safeUrl).input("source_type", sql2.NVarChar(40), claim.sourceType ?? "web").input("publication_date", sql2.NVarChar(50), claim.publicationDate ?? null).input("accessed_date", sql2.Date, claim.accessDate).query(`
            DECLARE @sid INT;
            SELECT @sid = id FROM dbo.sources WHERE source_url = @source_url;
            IF @sid IS NULL
            BEGIN
              INSERT INTO dbo.sources (source_name, source_url, source_type, publication_date, accessed_date)
              VALUES (@source_name, @source_url, @source_type, @publication_date, @accessed_date);
              SET @sid = SCOPE_IDENTITY();
            END
            SELECT @sid AS source_id;
          `);
        sourceId = Number(sRes.recordset[0].source_id);
      }
      await new sql2.Request(tx).input("company_id", sql2.NVarChar(80), company.id).input("source_id", sql2.Int, sourceId).input("field_key", sql2.NVarChar(80), claim.fieldKey.slice(0, 80)).input("claim_text", sql2.NVarChar(1e3), claim.claimText.slice(0, 1e3)).input("verification_status", sql2.NVarChar(20), claim.verificationStatus).input("evidence_notes", sql2.NVarChar(1e3), claim.evidenceNotes ?? null).query(`
          INSERT INTO dbo.claim_evidence (company_id, source_id, field_key, claim_text, verification_status, evidence_notes)
          VALUES (@company_id, @source_id, @field_key, @claim_text, @verification_status, @evidence_notes)
        `);
    }
    await tx.commit();
    return "inserted";
  } catch (err) {
    await tx.rollback();
    throw err;
  }
}
async function saveResearchedCompany(company) {
  const pool = await getSqlPool();
  if (pool) {
    try {
      await insertCompanyIfMissing(pool, company);
      return "sql_server";
    } catch {
    }
  }
  fallbackLiveCompanies.set(company.id, company);
  return "session_only";
}
async function logResearchRun(entry) {
  const pool = await getSqlPool();
  if (!pool) return;
  try {
    await pool.request().input("query_text", sql2.NVarChar(255), entry.queryText.slice(0, 255)).input("company_id", sql2.NVarChar(80), entry.companyId ?? null).input("outcome", sql2.NVarChar(32), entry.outcome).input("model_name", sql2.NVarChar(80), entry.modelName).input("grounding_used", sql2.Bit, entry.groundingUsed ? 1 : 0).input("citation_count", sql2.Int, entry.citationCount).input("error_summary", sql2.NVarChar(500), entry.errorSummary ? entry.errorSummary.slice(0, 500) : null).query(`
        INSERT INTO dbo.research_runs (query_text, company_id, outcome, model_name, grounding_used, citation_count, error_summary)
        VALUES (@query_text, @company_id, @outcome, @model_name, @grounding_used, @citation_count, @error_summary)
      `);
  } catch {
  }
}

// server.ts
dotenv.config();
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var PORT = Number(process.env.PORT) || 3e3;
var isProduction = process.env.NODE_ENV === "production";
var MODEL_NAME = "gemini-helium";
function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } }
  });
}
var rateBucket = /* @__PURE__ */ new Map();
var RATE_LIMIT_WINDOW_MS = 6e4;
var RATE_LIMIT_MAX = 12;
function isRateLimited(ip) {
  const now = Date.now();
  const prev = (rateBucket.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  if (prev.length >= RATE_LIMIT_MAX) {
    rateBucket.set(ip, prev);
    return true;
  }
  prev.push(now);
  rateBucket.set(ip, prev);
  return false;
}
var DISQUALIFIED_FOREIGN_PATTERNS = [
  /\bbits\s+pilani\b/i,
  /\bpilani\b/i,
  /\bbits\s+goa\b/i,
  /\bbits\s+hyderabad\b/i,
  /\bbits\s+dubai\b/i,
  /\bbit\s+mesra\b/i,
  /\biit\s+/i,
  /\binfosys\b/i,
  /\btata\b/i,
  /\bwipro\b/i,
  /\breliance\s+industries\b/i,
  /\bapple\s*(inc\.?)?$/i,
  /\bmicrosoft\b/i,
  /\btesla\b/i,
  /\bamazon\b/i,
  /\balibaba\b/i,
  /\bnetflix\b/i,
  /\bgoogle\b/i,
  /\balphabet\b/i,
  /\bmeta\s+platforms\b/i,
  /\bfacebook\b/i,
  /\bspacex\b/i,
  /\bsamsung\b/i,
  /\bnvidia\b/i,
  /\bwalmart\b/i,
  /\bboeing\b/i,
  /\bairbus\b/i,
  /\bmcdonald'?s\b/i,
  /\bstarbucks\b/i,
  /\buber\b/i,
  /\bairbnb\b/i,
  /\bharvard\b/i,
  /\bstanford\b/i,
  /\boxford\b/i,
  /\bcambridge\b/i
];
function isExplicitForeignQuery(rawQuery) {
  const trimmed = rawQuery.trim();
  if (!trimmed) return false;
  return DISQUALIFIED_FOREIGN_PATTERNS.some((pattern) => pattern.test(trimmed));
}
function isQuotaError(err) {
  if (!err || typeof err !== "object") return false;
  const e = err;
  const msg = typeof e.message === "string" ? e.message : "";
  return e.status === 429 || msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED");
}
function parseJsonSafely(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed);
  } catch {
    const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fencedMatch && fencedMatch[1]) {
      try {
        return JSON.parse(fencedMatch[1].trim());
      } catch {
      }
    }
    const firstBrace = trimmed.indexOf("{");
    const lastBrace = trimmed.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}
var ETHIOPIA_RESEARCH_SYSTEM_INSTRUCTION = `You are a careful corporate intelligence researcher specializing exclusively in Ethiopia.

STRICT GEOGRAPHIC & IDENTITY DISAMBIGUATION RULE:
- ONLY return a company profile if there is reliable web evidence of a company officially registered in Ethiopia, headquartered in Ethiopia, OR operating a verified Ethiopian subsidiary, branch, factory, campus, or office.
- NEVER conflate two similarly named companies (e.g., NEVER merge "Bal Ethiopia PLC" with "BGI Ethiopia PLC", or "BITS College" in Addis Ababa with "BITS Pilani" in India).
- If the query refers to a foreign company with NO qualifying Ethiopian entity, OR if no credible source confirms the exact Ethiopian entity, return {"found": false, "isEthiopianEntity": false, "reason": "No verified Ethiopian entity matched this query."}.

STRICT ANTI-FABRICATION RULE:
- Rely ONLY on facts backed by Google Search results retrieved in this turn.
- NEVER invent registration numbers, TINs, founders, owners, shareholders, employee counts, publication dates, or financial figures.
- Leave unknown fields null or empty arrays, and explicitly list missing items in dataGaps.
- Return JSON ONLY matching the requested schema.`;
var RESEARCH_OUTPUT_SCHEMA = {
  type: "object",
  properties: {
    found: { type: "boolean" },
    isEthiopianEntity: { type: "boolean" },
    reason: { type: "string" },
    englishName: { type: "string" },
    amharicName: { type: "string" },
    previousNames: { type: "array", items: { type: "string" } },
    alternativeNames: { type: "array", items: { type: "string" } },
    abbreviations: { type: "array", items: { type: "string" } },
    yearEstablished: { type: "integer" },
    registrationInfo: { type: "string" },
    entityType: {
      type: "string",
      enum: [
        "State-Owned Enterprise",
        "Private Limited Company (PLC)",
        "Share Company (S.C.)",
        "Subsidiary of Foreign Group",
        "Higher Education Institution",
        "Public-Private Joint Venture",
        "Conglomerate / Group",
        "Regulatory / Exchange Entity"
      ]
    },
    presenceScope: {
      type: "string",
      enum: [
        "ethiopia_only",
        "ethiopia_headquartered_international",
        "foreign_parent_ethiopian_subsidiary"
      ]
    },
    shortDescription: { type: "string" },
    businessDescription: { type: "string" },
    mainSector: { type: "string" },
    industryClassification: { type: "string" },
    productsAndServices: { type: "array", items: { type: "string" } },
    mainBusinessActivities: { type: "array", items: { type: "string" } },
    headquarters: { type: "string" },
    operatingRegion: { type: "string" },
    ethiopiaOperations: { type: "array", items: { type: "string" } },
    internationalOperations: { type: "array", items: { type: "string" } },
    locations: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          city: { type: "string" },
          country: { type: "string" },
          type: {
            type: "string",
            enum: ["headquarters", "factory", "branch", "office", "campus", "hub", "farm", "station"]
          },
          notes: { type: "string" }
        },
        required: ["name", "city", "country", "type"]
      }
    },
    employeeCount: { type: "string" },
    ownershipSummary: { type: "string" },
    founders: { type: "array", items: { type: "string" } },
    owners: { type: "array", items: { type: "string" } },
    shareholders: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          stake: { type: "string" },
          notes: { type: "string" }
        },
        required: ["name"]
      }
    },
    parentCompany: {
      type: "object",
      properties: {
        name: { type: "string" },
        amharicName: { type: "string" },
        country: { type: "string" },
        relationship: { type: "string" }
      },
      required: ["name", "country", "relationship"]
    },
    executives: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          role: { type: "string" }
        },
        required: ["name", "role"]
      }
    },
    directors: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          role: { type: "string" }
        },
        required: ["name", "role"]
      }
    },
    subsidiaries: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          sector: { type: "string" },
          description: { type: "string" },
          relationship: { type: "string" },
          operatingInEthiopia: { type: "boolean" }
        },
        required: ["name"]
      }
    },
    recentActivities: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          date: { type: "string" },
          category: { type: "string" },
          summary: { type: "string" }
        },
        required: ["title"]
      }
    },
    dataGaps: { type: "array", items: { type: "string" } },
    keywords: { type: "array", items: { type: "string" } }
  },
  required: ["found", "isEthiopianEntity"]
};
var ACCENT_PALETTE = [
  ["#1E3A5F", "#3B6E9C"],
  ["#0F4C5C", "#1E6F84"],
  ["#7A5C43", "#A17C5A"],
  ["#2D3748", "#4A5568"],
  ["#1B4332", "#2D6A4F"],
  ["#3B3252", "#5B4E77"]
];
function pickAccentPair(seed) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = hash * 31 + seed.charCodeAt(i) >>> 0;
  }
  return ACCENT_PALETTE[hash % ACCENT_PALETTE.length];
}
function computeMonogram2(name) {
  const parts = name.replace(/[^a-zA-Z0-9\s]/g, " ").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "FL";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}
function asStringArray(value) {
  if (!Array.isArray(value)) return [];
  return value.filter((item) => typeof item === "string").map((s) => s.trim()).filter(Boolean);
}
async function startServer() {
  const app = express();
  app.set("trust proxy", true);
  app.use(express.json({ limit: "1mb" }));
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });
  app.get("/api/status", async (_req, res) => {
    try {
      const status = await getDataSourceStatus();
      res.json(status);
    } catch {
      res.status(500).json({ error: "Unable to determine database status." });
    }
  });
  app.get("/api/companies", async (req, res) => {
    const parsed = companyQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid query parameters." });
      return;
    }
    try {
      const companies = await listCompanies(parsed.data);
      const status = await getDataSourceStatus();
      res.json({
        companies,
        total: companies.length,
        source: status.mode,
        connected: status.connected
      });
    } catch {
      res.status(500).json({ error: "Failed to load company directory." });
    }
  });
  app.get("/api/companies/:id", async (req, res) => {
    const parsed = companyIdSchema.safeParse(req.params.id);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid company identifier." });
      return;
    }
    try {
      const company = await getCompanyById(parsed.data);
      if (!company) {
        res.status(404).json({ error: "Company not found." });
        return;
      }
      res.json({ company });
    } catch {
      res.status(500).json({ error: "Failed to load company profile." });
    }
  });
  app.post("/api/research", async (req, res) => {
    const ip = req.ip || "unknown";
    if (isRateLimited(ip)) {
      res.status(429).json({
        error: "Too many research requests. Please wait a minute and try again."
      });
      return;
    }
    const parsedBody = researchRequestSchema.safeParse(req.body);
    if (!parsedBody.success) {
      res.status(400).json({
        error: parsedBody.error.issues[0]?.message || "Please enter a valid company name (2 to 120 characters)."
      });
      return;
    }
    const rawQuery = parsedBody.data.query;
    if (isExplicitForeignQuery(rawQuery)) {
      await logResearchRun({
        queryText: rawQuery,
        outcome: "disqualified_foreign",
        modelName: MODEL_NAME,
        groundingUsed: false,
        citationCount: 0
      });
      res.json({ found: false, message: "No qualifying Ethiopian entity matched this query." });
      return;
    }
    const existingSlug = normalizeSlug(rawQuery);
    const existing = existingSlug ? await getCompanyById(existingSlug) : null;
    if (existing) {
      res.json({ found: true, company: existing, fromDatabase: true });
      return;
    }
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: "Live web-grounded research is unavailable because GEMINI_API_KEY is not configured on the server."
      });
      return;
    }
    try {
      const prompt = `Research the exact business or institution matching: "${rawQuery}".
1. Confirm from Google Search results whether an active Ethiopian company or Ethiopian subsidiary/branch exists with this exact name (do NOT merge with a similarly named company).
2. If unconfirmed or purely foreign, return found=false and isEthiopianEntity=false.
3. If found, return only facts supported by search results. Leave unknown fields empty/null and list them in dataGaps.`;
      const interaction = await ai.interactions.create({
        model: MODEL_NAME,
        input: prompt,
        system_instruction: ETHIOPIA_RESEARCH_SYSTEM_INSTRUCTION,
        tools: [{ type: "google_search" }],
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: RESEARCH_OUTPUT_SCHEMA
        }
      });
      const rawText = interaction.output_text ?? "";
      const parsed = parseJsonSafely(rawText);
      if (!parsed) {
        await logResearchRun({
          queryText: rawQuery,
          outcome: "error",
          modelName: MODEL_NAME,
          groundingUsed: true,
          citationCount: 0,
          errorSummary: "Malformed JSON from grounded research response."
        });
        res.status(502).json({
          error: "Could not structure grounded research output. Please try again."
        });
        return;
      }
      const found = parsed.found === true && parsed.isEthiopianEntity === true;
      const englishName = typeof parsed.englishName === "string" ? parsed.englishName.trim() : "";
      if (!found || !englishName) {
        await logResearchRun({
          queryText: rawQuery,
          outcome: "not_found",
          modelName: MODEL_NAME,
          groundingUsed: true,
          citationCount: 0
        });
        res.json({
          found: false,
          message: typeof parsed.reason === "string" && parsed.reason.trim() ? parsed.reason.trim() : "Company not found in verified Ethiopian web sources."
        });
        return;
      }
      const accessDate = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
      const seenUrls = /* @__PURE__ */ new Set();
      const claims = [];
      for (const step of interaction.steps ?? []) {
        if (step.type === "model_output") {
          for (const block of step.content ?? []) {
            if (block.type === "text") {
              for (const ann of block.annotations ?? []) {
                if (ann.type === "url_citation" && ann.url) {
                  const safeUrl = sanitizeHttpUrl(ann.url);
                  if (!safeUrl || seenUrls.has(safeUrl)) continue;
                  seenUrls.add(safeUrl);
                  let sourceName = "Public Web Source";
                  try {
                    sourceName = new URL(safeUrl).hostname.replace(/^www\./, "");
                  } catch {
                  }
                  claims.push({
                    fieldKey: "web_grounding",
                    claimText: ann.title?.trim() || `Web search citation for ${englishName}`,
                    sourceName,
                    sourceUrl: safeUrl,
                    sourceType: "ai_search",
                    publicationDate: null,
                    // Unknown unless explicitly extracted from document
                    accessDate,
                    verificationStatus: "unverified",
                    evidenceNotes: "Retrieved via Gemini Google Search grounding. Pending human source review before marking verified."
                  });
                }
              }
            }
          }
        }
      }
      if (claims.length === 0) {
        await logResearchRun({
          queryText: rawQuery,
          outcome: "grounding_failed",
          modelName: MODEL_NAME,
          groundingUsed: true,
          citationCount: 0,
          errorSummary: "No url_citation annotations returned; refused to publish unsupported claims."
        });
        res.status(422).json({
          found: false,
          groundingMissing: true,
          error: "No verifiable web sources were returned for this query. FirmLens refuses to publish AI claims without source citations."
        });
        return;
      }
      const id = normalizeSlug(englishName) || `et-${Date.now()}`;
      const [accentColor, secondaryColor] = pickAccentPair(englishName);
      const subsidiariesRaw = Array.isArray(parsed.subsidiaries) ? parsed.subsidiaries : [];
      const executivesRaw = Array.isArray(parsed.executives) ? parsed.executives : [];
      const directorsRaw = Array.isArray(parsed.directors) ? parsed.directors : [];
      const shareholdersRaw = Array.isArray(parsed.shareholders) ? parsed.shareholders : [];
      const locationsRaw = Array.isArray(parsed.locations) ? parsed.locations : [];
      const activitiesRaw = Array.isArray(parsed.recentActivities) ? parsed.recentActivities : [];
      const companyProfile = {
        id,
        englishName,
        amharicName: typeof parsed.amharicName === "string" && parsed.amharicName.trim() ? parsed.amharicName.trim() : void 0,
        previousNames: asStringArray(parsed.previousNames),
        alternativeNames: asStringArray(parsed.alternativeNames),
        abbreviations: asStringArray(parsed.abbreviations),
        yearEstablished: typeof parsed.yearEstablished === "number" && parsed.yearEstablished >= 1800 && parsed.yearEstablished <= 2030 ? parsed.yearEstablished : void 0,
        registrationInfo: typeof parsed.registrationInfo === "string" && parsed.registrationInfo.trim() ? parsed.registrationInfo.trim() : void 0,
        entityType: typeof parsed.entityType === "string" ? parsed.entityType : "Private Limited Company (PLC)",
        presenceScope: typeof parsed.presenceScope === "string" ? parsed.presenceScope : "ethiopia_only",
        monogram: computeMonogram2(englishName),
        accentColor,
        secondaryColor,
        logoStyle: "solid",
        shortDescription: typeof parsed.shortDescription === "string" && parsed.shortDescription.trim() ? parsed.shortDescription.trim() : `Ethiopian business profile generated from ${claims.length} web citation(s).`,
        businessDescription: typeof parsed.businessDescription === "string" && parsed.businessDescription.trim() ? parsed.businessDescription.trim() : "Details limited to retrieved web citations. Pending human review.",
        mainSector: typeof parsed.mainSector === "string" && parsed.mainSector.trim() ? parsed.mainSector.trim() : "General Business",
        industryClassification: typeof parsed.industryClassification === "string" && parsed.industryClassification.trim() ? parsed.industryClassification.trim() : "Not found",
        productsAndServices: asStringArray(parsed.productsAndServices),
        mainBusinessActivities: asStringArray(parsed.mainBusinessActivities),
        headquarters: typeof parsed.headquarters === "string" && parsed.headquarters.trim() ? parsed.headquarters.trim() : "Not found",
        operatingRegion: typeof parsed.operatingRegion === "string" && parsed.operatingRegion.trim() ? parsed.operatingRegion.trim() : "Ethiopia",
        countriesOfOperation: {
          ethiopia: asStringArray(parsed.ethiopiaOperations),
          international: asStringArray(parsed.internationalOperations)
        },
        locations: locationsRaw.filter((l) => Boolean(l && typeof l === "object" && typeof l.name === "string")).map((l) => ({
          name: String(l.name).trim(),
          city: typeof l.city === "string" && l.city.trim() ? l.city.trim() : "Not found",
          country: typeof l.country === "string" && l.country.trim() ? l.country.trim() : "Ethiopia",
          type: typeof l.type === "string" ? l.type : "office",
          notes: typeof l.notes === "string" && l.notes.trim() ? l.notes.trim() : void 0
        })),
        employeeCount: typeof parsed.employeeCount === "string" && parsed.employeeCount.trim() ? parsed.employeeCount.trim() : void 0,
        ownershipSummary: typeof parsed.ownershipSummary === "string" && parsed.ownershipSummary.trim() ? parsed.ownershipSummary.trim() : void 0,
        founders: asStringArray(parsed.founders),
        owners: asStringArray(parsed.owners),
        shareholders: shareholdersRaw.filter((s) => Boolean(s && typeof s === "object" && typeof s.name === "string")).map((s) => ({
          name: String(s.name).trim(),
          stake: typeof s.stake === "string" && s.stake.trim() ? s.stake.trim() : void 0,
          notes: typeof s.notes === "string" && s.notes.trim() ? s.notes.trim() : void 0,
          verificationStatus: "unverified"
        })),
        parentCompany: parsed.parentCompany && typeof parsed.parentCompany === "object" && typeof parsed.parentCompany.name === "string" ? {
          name: String(parsed.parentCompany.name).trim(),
          amharicName: typeof parsed.parentCompany.amharicName === "string" ? String(parsed.parentCompany.amharicName).trim() : void 0,
          country: typeof parsed.parentCompany.country === "string" ? String(parsed.parentCompany.country).trim() : "Ethiopia",
          relationship: typeof parsed.parentCompany.relationship === "string" ? String(parsed.parentCompany.relationship).trim() : "Parent company"
        } : void 0,
        executives: executivesRaw.filter((e) => Boolean(e && typeof e === "object" && typeof e.name === "string")).map((e) => ({
          name: String(e.name).trim(),
          role: typeof e.role === "string" ? e.role.trim() : "Executive",
          category: "executive",
          verificationStatus: "unverified"
        })),
        directors: directorsRaw.filter((d) => Boolean(d && typeof d === "object" && typeof d.name === "string")).map((d) => ({
          name: String(d.name).trim(),
          role: typeof d.role === "string" ? d.role.trim() : "Director",
          category: "director",
          verificationStatus: "unverified"
        })),
        subsidiaries: subsidiariesRaw.filter((s) => Boolean(s && typeof s === "object" && typeof s.name === "string")).map((s) => {
          const sName = String(s.name).trim();
          const [sAccent] = pickAccentPair(sName);
          return {
            name: sName,
            sector: typeof s.sector === "string" ? s.sector.trim() : "General Business",
            description: typeof s.description === "string" ? s.description.trim() : "",
            relationship: typeof s.relationship === "string" ? s.relationship.trim() : "Subsidiary",
            monogram: computeMonogram2(sName),
            accentColor: sAccent,
            operatingInEthiopia: s.operatingInEthiopia !== false
          };
        }),
        recentActivities: activitiesRaw.filter((a) => Boolean(a && typeof a === "object" && typeof a.title === "string")).map((a) => ({
          title: String(a.title).trim(),
          date: typeof a.date === "string" && a.date.trim() ? a.date.trim() : void 0,
          category: typeof a.category === "string" ? a.category : "Corporate",
          summary: typeof a.summary === "string" ? a.summary.trim() : "",
          verificationStatus: "unverified"
        })),
        keywords: asStringArray(parsed.keywords),
        dataGaps: asStringArray(parsed.dataGaps),
        isEthiopianEntity: true,
        originTag: "live_research",
        datasetTier: "live_research",
        identityStatus: "unverified",
        claims,
        evidenceSummary: {
          totalClaims: claims.length,
          verifiedClaims: 0,
          unverifiedClaims: claims.length,
          disputedClaims: 0,
          outdatedClaims: 0,
          distinctSources: seenUrls.size
        }
      };
      const persistedTo = await saveResearchedCompany(companyProfile);
      await logResearchRun({
        queryText: rawQuery,
        companyId: companyProfile.id,
        outcome: "found_saved",
        modelName: MODEL_NAME,
        groundingUsed: true,
        citationCount: claims.length
      });
      res.json({
        found: true,
        company: companyProfile,
        persistedTo
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Research request failed";
      if (isQuotaError(err)) {
        await logResearchRun({
          queryText: rawQuery,
          outcome: "quota_blocked",
          modelName: MODEL_NAME,
          groundingUsed: false,
          citationCount: 0,
          errorSummary: "Gemini/Search grounding quota exceeded (429)."
        });
        res.status(429).json({
          error: "Live grounded research is temporarily rate-limited. FirmLens will not generate unverified claims without web citations. Please retry shortly."
        });
        return;
      }
      await logResearchRun({
        queryText: rawQuery,
        outcome: "error",
        modelName: MODEL_NAME,
        groundingUsed: true,
        citationCount: 0,
        errorSummary: message
      });
      res.status(502).json({
        error: "Unable to complete grounded corporate lookup right now. Please try again shortly."
      });
    }
  });
  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (req, res) => {
      if (req.path.startsWith("/api/")) {
        res.status(404).json({ error: "Not found" });
        return;
      }
      const indexHtml = path.join(distDir, "index.html");
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(500).send("Application build not found.");
      }
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FirmLens server listening on http://localhost:${PORT}`);
  });
}
startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
