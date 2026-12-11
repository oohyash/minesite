/* ==========================================================================
   yash. — single-file configuration
   edit anything here; no need to touch index.html, styles.css, or app.js.
   ========================================================================== */

window.SITE_CONFIG = {
  // 1. identity, theme & opening
  identity: {
    brandMark: "yash.",
    fullName: "Yash Nahata",
    roleLine: "build & ship",
    location: "pune, india",
    timezone: "Asia/Kolkata",
    availabilityText: "open for work",
    showAvailability: true,
    showOpeningAnimation: true,
    profileImage: "assets/yash-pfp.webp",
    // defaultTheme options:
    //   "paper" -> warm archival paper with soft section color shifts
    //   "pop"   -> bold colorful risograph paper (red, green, blue, purple)
    //   "dusk"  -> moody midnight archival cotton paper (dark mode)
    defaultTheme: "pop"
  },

  // 2. contact & links (swap whatsappNumber & phoneDisplay with your real number anytime)
  contact: {
    whatsappNumber: "917350144306",       // digits only with country code, e.g. "919876543210"
    phoneDisplay: "+91 73501 44306",      // displayed & copied phone string
    email: "yashnahata933@gmail.com",
    githubUrl: "https://github.com/oohyash", // icon-only subtle link in About
    socials: [
      { label: "linkedin", url: "" },
      { label: "instagram", url: "" }
    ]
  },

  // 3. hero
  hero: {
    headline: "hey, i'm yash.",
    subtext: "i'm yash nahata — a CSE student who likes building fast websites for businesses, tinkering with ai automations, and designing clean interfaces. when i'm not coding, i'm usually reading a novel 📚 or playing the flute 🪈.",
    primaryCta: "get in touch",
    secondaryCta: "see my work"
  },
  // 4. about (minimal, real, zero jargon)
  about: {
    enabled: true,
    title: "about",
    caption: "yash nahata · pune",
    paragraphs: [
    ],
    focusLabel: "things i actually work with",
    focus: [
      "website development",
      "ai agents & chatbots",
      "n8n",
      "antigravity",
      "google business profile & local seo"
    ],
    profilesLabel: "find me around",
    // Tip: for GeoGuessr, you can replace "/me/profile" with your public "/user/<id>" link anytime
    profiles: [
      { id: "github", name: "GitHub", handle: "@oohyash", url: "https://github.com/oohyash", color: "#24292F", slot: "p-github" },
      { id: "letterboxd", name: "Letterboxd", handle: "films", url: "https://boxd.it/8KzQV", color: "#00E054", slot: "p-letterboxd" },
      { id: "strava", name: "Strava", handle: "runs", url: "https://strava.app.link/FvIWy8twE8b", color: "#FC4C02", slot: "p-strava" },
      { id: "duolingo", name: "Duolingo", handle: "streak", url: "https://www.duolingo.com/profile/oohyash?via=share_profile_link", color: "#58CC02", slot: "p-duolingo" },
      { id: "chess", name: "Chess.com", handle: "@ooohyash", url: "https://www.chess.com/member/ooohyash", color: "#81B64C", slot: "p-chess" },
      { id: "steam", name: "Steam", handle: "noandyash", url: "https://steamcommunity.com/id/noandyash/", color: "#2A75BB", slot: "p-steam" },
      { id: "geoguessr", name: "GeoGuessr", handle: "maps", url: "https://www.geoguessr.com/me/profile", color: "#E12D39", slot: "p-geoguessr" }
    ]
  },

  // 5. playable vinyl disc music player (uses official previewUrl; drop local mp3 in localAudioUrl for full tracks)
  music: {
    enabled: true,
    tracks: [
      {
        id: "pink-floyd",
        shortLabel: "pink floyd",
        title: "Comfortably Numb",
        artist: "Pink Floyd",
        album: "The Wall / Prism",
        cover: "assets/music/prism.webp",
        prismMode: true,
        aura: ["#E05A47", "#E09F24", "#F2D03B", "#2B8A63", "#2E5CE6", "#7A5AF8"],
        previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/af/1b/39/af1b3957-d1d3-06c9-d547-633cb081b677/mzaf_3421307010114212683.plus.aac.p.m4a",
        localAudioUrl: ""
      },
      {
        id: "nge",
        shortLabel: "evangelion",
        title: "Fly Me to the Moon",
        artist: "Yoko Takahashi",
        album: "Neon Genesis Evangelion",
        cover: "assets/music/nge.webp",
        prismMode: false,
        aura: ["#7A5AF8", "#E05A47", "#38BDF8", "#A855F7", "#F472B6", "#6366F1"],
        previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/b8/ca/26/b8ca26ca-8095-8cfd-7503-28af60701756/mzaf_15922928081932375990.plus.aac.p.m4a",
        localAudioUrl: ""
      },
      {
        id: "dune",
        shortLabel: "dune",
        title: "Ripples in the Sand",
        artist: "Hans Zimmer",
        album: "Dune (OST)",
        cover: "assets/music/dune.webp",
        prismMode: false,
        aura: ["#E09F24", "#D97706", "#E05A47", "#2E5CE6", "#F59E0B", "#B45309"],
        previewUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/bd/11/ce/bd11cebf-5d77-62b2-f0ce-f0786748b588/mzaf_8292990639614397575.plus.aac.p.m4a",
        localAudioUrl: ""
      }
    ]
  },

  // 6. what i do (compact homepage list + visual interactive demo studio)
  whatIDo: {
    enabled: true,
    title: "what i do",
    subtitle: "websites, bots & automations — pick one to see real examples.",
    triggerBtn: "explore my 5 skills",
    modalTitle: "what i do",
    modalSubtitle: "real screenshots & live visuals from websites, bots, and systems i built.",
    items: [
      {
        id: "websites",
        index: "01",
        visible: true,
        accent: "cobalt",
        colorHex: "#2E5CE6",
        tag: "sites & portfolios",
        title: "websites",
        short: "fast sites for businesses, academies & studios",
        summary: "clean, fast websites built from scratch — studios, academies, clinics, and personal brands built to load fast on any phone.",
        image: "assets/services/websites.webp",
        imageAlt: "Vibrant pixel browser window illustration",
        enquiryTypeId: "website",
        gallery: [
          { src: "assets/clients/9inealpha/desktop-hero.webp", title: "Hero & instant actions — 9INE ALPHA", site: "9inealpha.com", url: "https://9inealpha.com", tag: "desktop" },
          { src: "assets/clients/9inealpha/desktop-explorer.webp", title: "14-point interactive vehicle care explorer", site: "9inealpha.com", url: "https://9inealpha.com", tag: "interactive" },
          { src: "assets/clients/kinza/desktop-hero.webp", title: "Academy hero & EN / हिं / मरा switch", site: "kinzamartialarts.in", url: "https://kinzamartialarts.in", tag: "desktop" },
          { src: "assets/clients/kinza/desktop-programs.webp", title: "5 martial arts program switcher", site: "kinzamartialarts.in", url: "https://kinzamartialarts.in", tag: "programs" },
          { src: "assets/showcase/yash-pop-desktop.webp", title: "Pop theme & pixel grid portfolio", site: "yashnahata.in", url: "https://yashnahata.in", tag: "portfolio" },
          { src: "assets/showcase/yash-dusk-desktop.webp", title: "Dusk dark theme & vinyl side deck", site: "yashnahata.in", url: "https://yashnahata.in", tag: "dark theme" }
        ]
      },
      {
        id: "web-ai-bot",
        index: "02",
        visible: true,
        accent: "emerald",
        colorHex: "#2B8A63",
        tag: "24×7 site chat",
        title: "website ai bots",
        short: "custom chat assistants right on your site",
        summary: "smart chat assistants embedded right inside your website that answer prices, timings & insurance questions and send leads to WhatsApp.",
        image: "assets/services/web-ai-bot.webp",
        imageAlt: "Vibrant pixel chat bot emerging from browser",
        enquiryTypeId: "web_ai_bot",
        gallery: [
          { src: "assets/clients/9inealpha/desktop-ai-bot.webp", title: "Ask Alpha AI — live concierge widget on 9INE ALPHA", site: "9inealpha.com", url: "https://9inealpha.com", tag: "live ai bot" },
          { src: "assets/clients/9inealpha/mobile-view.webp", title: "Mobile sticky Ask Alpha AI trigger", site: "9inealpha.com", url: "https://9inealpha.com", tag: "mobile view" },
          { src: "assets/services/web-ai-bot.webp", title: "Custom prompt chips & lead handoff", site: "yashnahata.in", url: "https://yashnahata.in", tag: "concept" }
        ]
      },
      {
        id: "ai-automations",
        index: "03",
        visible: true,
        accent: "violet",
        colorHex: "#7A5AF8",
        tag: "n8n workflows",
        title: "ai automations",
        short: "n8n & custom workflows that save hours",
        summary: "workflows using n8n & custom scripts that connect forms, whatsapp, sheets, and enquiries so repetitive follow-ups run automatically.",
        image: "assets/services/ai-automations.webp",
        imageAlt: "Connected pixel workflow nodes illustration",
        enquiryTypeId: "ai_automation",
        gallery: [
          { src: "assets/clients/kinza/desktop-trial.webp", title: "Instant WhatsApp admission & trial routing", site: "kinzamartialarts.in", url: "https://kinzamartialarts.in", tag: "lead flow" },
          { src: "assets/showcase/yash-pop-desktop.webp", title: "3-language structured WhatsApp enquiry builder", site: "yashnahata.in", url: "https://yashnahata.in", tag: "automation" },
          { src: "assets/services/ai-automations.webp", title: "n8n form -> AI filter -> Sheet -> phone alert", site: "yashnahata.in", url: "https://yashnahata.in", tag: "workflow" }
        ]
      },
      {
        id: "creative-packaging",
        index: "04",
        visible: true,
        accent: "coral",
        colorHex: "#E05A47",
        tag: "brands & boxes",
        title: "creative & packaging design",
        short: "box layouts, tags, seals & brand visuals",
        summary: "box layouts, labels, visual identity systems, and custom web aesthetics designed to feel distinct in hand and on screen.",
        image: "assets/services/creative-packaging.webp",
        imageAlt: "Colorful isometric craft box and wax seal illustration",
        enquiryTypeId: "packaging_design",
        gallery: [
          { src: "assets/services/creative-packaging.webp", title: "Box sleeves, seals & custom print layouts", site: "yashnahata.in", url: "https://yashnahata.in", tag: "packaging" },
          { src: "assets/clients/kinza/desktop-hero.webp", title: "High-impact red & black dojo brand aesthetic", site: "kinzamartialarts.in", url: "https://kinzamartialarts.in", tag: "brand UI" },
          { src: "assets/showcase/yash-dusk-desktop.webp", title: "Multi-theme editorial & pixel art direction", site: "yashnahata.in", url: "https://yashnahata.in", tag: "art direction" },
          { src: "assets/clients/9inealpha/desktop-hero.webp", title: "Gold-on-obsidian luxury studio visual identity", site: "9inealpha.com", url: "https://9inealpha.com", tag: "brand system" }
        ]
      },
      {
        id: "gbp-seo",
        index: "05",
        visible: true,
        accent: "marigold",
        colorHex: "#E09F24",
        tag: "maps & ranking",
        title: "google business & seo",
        short: "maps setup & local search visibility",
        summary: "setting up google business profiles, service schemas, and fast mobile landing pages so nearby customers actually find and call you.",
        image: "assets/services/gbp-seo.webp",
        imageAlt: "Map pin on pixel grid with rising SEO bars",
        enquiryTypeId: "gbp_seo",
        gallery: [
          { src: "assets/clients/9inealpha/desktop-showcase.webp", title: "Structured rate card & Talegaon local SEO", site: "9inealpha.com", url: "https://9inealpha.com", tag: "local seo" },
          { src: "assets/clients/kinza/desktop-programs.webp", title: "Keyword-rich local class pages & Google review link", site: "kinzamartialarts.in", url: "https://kinzamartialarts.in", tag: "maps & seo" },
          { src: "assets/services/gbp-seo.webp", title: "Verified categories, directions & direct call funnel", site: "yashnahata.in", url: "https://yashnahata.in", tag: "gbp setup" }
        ]
      }
    ]
  },

  // 7. industries i build for (medium card below clients -> opens 12-category modal)
  whoIBuildFor: {
    enabled: true,
    cardTag: "12 business types",
    cardSummary: "jewellery, clinics, cafes, real estate, coaching & 7 more.",
    triggerBtn: "browse all 12",
    title: "industries i build for",
    subtitle: "tailor-made designs for indian businesses — built to bring real calls and enquiries.",
    items: [
      { id: "jewellery", name: "Jewellery Shops", popular: true, image: "assets/niches/jewellery.webp", benefit: "Showcase gold, polki & diamond designs and get high-value buyer calls." },
      { id: "restaurants", name: "Restaurants & Cafes", popular: true, image: "assets/niches/restaurants.webp", benefit: "Show your mouth-watering menu and take direct table reservations." },
      { id: "dentists", name: "Dentists & Clinics", popular: true, image: "assets/niches/dentists.webp", benefit: "Patients see your treatments and book appointments in one tap." },
      { id: "doctors", name: "Doctors & Medical", popular: true, image: "assets/niches/doctors.webp", benefit: "Build patient confidence and get direct phone inquiries easily." },
      { id: "realestate", name: "Real Estate Agents", popular: true, image: "assets/niches/realestate.webp", benefit: "Show luxury photos of flats, villas & plots to serious high-budget buyers." },
      { id: "ngos", name: "Foundations & NGOs", popular: false, image: "assets/niches/ngos.webp", benefit: "Share your noble charity work, social proof, and receive direct donations." },
      { id: "salons", name: "Salons & Spas", popular: false, image: "assets/niches/salons.webp", benefit: "Attract premium clients with style galleries and instant slot bookings." },
      { id: "gyms", name: "Gyms & Fitness Centers", popular: false, image: "assets/niches/gyms.webp", benefit: "Display your workout equipment, coaches, and monthly membership plans." },
      { id: "interiors", name: "Interior Designers", popular: false, image: "assets/niches/interiors.webp", benefit: "Display stunning before-after home transformations like a luxury magazine." },
      { id: "coaching", name: "Coaching & Classes", popular: false, image: "assets/niches/coaching.webp", benefit: "Get new student admissions with clear batch timings, fees, and results." },
      { id: "wedding", name: "Wedding Photographers", popular: false, image: "assets/niches/wedding.webp", benefit: "Impress brides and grooms with a grand cinematic portfolio showcase." },
      { id: "legal", name: "CAs & Lawyers", popular: false, image: "assets/niches/legal.webp", benefit: "Look like a dependable, highly respected firm to high-value corporate clients." }
    ]
  },

  // 8. personal projects (collapsible below clients — separate from client work!)
  // projects: {
  //   enabled: true,
  //   defaultOpen: false,
  //   title: "my projects",
  //   teaser: "side builds & experiments i made for myself — tap to expand",
  //   items: [
  //     {
  //       id: "typeinflow",
  //       visible: true,
  //       badge: "personal project",
  //       year: "2026",
  //       name: "TypeInFlow (KeyFlow)",
  //       tagline: "minimal typing speed test",
  //       url: "https://typeinflow.netlify.app",
  //       urlLabel: "typeinflow.netlify.app",
  //       summary: "built a fast, distraction-free typing speed test web app to practice words, real code snippets, and quotes with instant feedback.",
  //       features: [
  //         "15s, 30s, 60s & 2min timers",
  //         "words, code & quotes modes",
  //         "live WPM & accuracy tracking",
  //         "keyboard-first clean dark UI"
  //       ],
  //       images: [
  //         { src: "assets/projects/typeinflow/desktop.webp", caption: "desktop — live typing arena & mode switcher", type: "desktop" },
  //         { src: "assets/projects/typeinflow/mobile.webp", caption: "mobile — responsive test layout", type: "mobile" }
  //       ]
  //     }
  //   ]
  // },

  // 9. clients (real businesses & studios — add future clients here easily)
  clients: {
    enabled: true,
    title: "clients",
    subtitle: "real businesses & studios that worked with me to build their website.",
    items: [
      {
        id: "9inealpha",
        visible: true,
        badge: "client work",
        name: "9INE ALPHA",
        tagline: "the car's parlour — detailing & protection studio",
        location: "talegaon dabhade, pune",
        year: "2026",
        url: "https://9inealpha.com",
        urlLabel: "9inealpha.com",
        summary: "built a fast website for nilesh sawadkar's 2 & 4-wheeler detailing studio with an interactive vehicle explorer, service rate card, and direct whatsapp booking.",
        features: [
          "3D interactive vehicle care explorer (interior & exterior)",
          "built-in 'Ask Alpha AI' website assistant",
          "live studio rate card with 1-tap WhatsApp booking",
          "before & after gallery + car insurance renewal"
        ],
        images: [
          { src: "assets/clients/9inealpha/desktop-hero.webp", caption: "desktop — hero & quick whatsapp actions", type: "desktop" },
          { src: "assets/clients/9inealpha/desktop-explorer.webp", caption: "desktop — 14-point interactive vehicle care explorer", type: "desktop" },
          { src: "assets/clients/9inealpha/desktop-showcase.webp", caption: "desktop — official detailing rate card", type: "desktop" },
          { src: "assets/clients/9inealpha/desktop-ai-bot.webp", caption: "desktop — live Ask Alpha AI concierge", type: "desktop" },
          { src: "assets/clients/9inealpha/desktop-gallery.webp", caption: "desktop — before & after car & bike restorations", type: "desktop" },
          { src: "assets/clients/9inealpha/mobile-view.webp", caption: "mobile — sticky call, whatsapp & Ask Alpha AI", type: "mobile" }
        ]
      },
      {
        id: "kinzaclasses",
        visible: true,
        badge: "client work",
        name: "Kinza Martial Arts",
        tagline: "karate, kickboxing, boxing, mma & self-defence",
        location: "pimpri-chinchwad, pune",
        year: "2026",
        url: "https://kinzamartialarts.in",
        urlLabel: "kinzamartialarts.in",
        summary: "built a fast, high-impact academy website for Sensei Mohin Bagwan featuring 3-language support (EN, हिन्दी, मराठी), program switchers, online admission, and 1-tap trial bookings.",
        features: [
          "instant EN / हिन्दी / मराठी language toggle",
          "interactive 5-art training program tabs",
          "head coach profile, class batches & fee structure",
          "2-day FREE trial CTA, online admission & WhatsApp bar"
        ],
        images: [
          { src: "assets/clients/kinza/desktop-hero.webp", caption: "desktop — bold dojo hero & language switcher", type: "desktop" },
          { src: "assets/clients/kinza/desktop-programs.webp", caption: "desktop — karate, kickboxing, boxing & mma tabs", type: "desktop" },
          { src: "assets/clients/kinza/desktop-showcase.webp", caption: "desktop — Sensei Mohin Bagwan & class batches", type: "desktop" },
          { src: "assets/clients/kinza/desktop-trial.webp", caption: "desktop — contact, admission & Google review card", type: "desktop" },
          { src: "assets/clients/kinza/mobile-hero.webp", caption: "mobile — sticky call, free trial & whatsapp bar", type: "mobile" },
          { src: "assets/clients/kinza/mobile-programs.webp", caption: "mobile — training disciplines carousel", type: "mobile" }
        ]
      },
      // {
      //   id: "drsalke",
      //   visible: true,
      //   badge: "client work",
      //   name: "Dr. Salke Dental Care",
      //   tagline: "dental & implant centre",
      //   location: "pune, india",
      //   year: "2026",
      //   url: "https://drsalkedentalcare.netlify.app/",
      //   urlLabel: "drsalkedentalcare.netlify.app",
      //   summary: "clean, calm clinic website built for patient trust — featuring fast appointment scheduling, full treatment cards, google review highlights, and whatsapp consultation.",
      //   features: [
      //     "fast consultation booking form & WhatsApp chat",
      //     "clear treatment cards (root canal, implants, braces, cosmetic)",
      //     "doctor expertise & 4.4★ Google reviews",
      //     "one-tap Google Maps clinic directions"
      //   ],
      //   images: [
      //     { src: "assets/clients/drsalke/desktop-hero.webp", caption: "desktop — hero & instant consultation form", type: "desktop" },
      //     { src: "assets/clients/drsalke/desktop-services.webp", caption: "desktop — advanced dental services grid", type: "desktop" },
      //     { src: "assets/clients/drsalke/mobile.webp", caption: "mobile — patient booking & WhatsApp bar", type: "mobile" }
      //   ]
      // }
    ]
  },

  // 10. client reviews
  reviews: {
    enabled: true,
    items: [
      {
        name: "Nilesh Sawadkar",
        role: "Owner, 9INE ALPHA Detailing Studio — Talegaon",
        phone: "+91 97621 05775",
        phoneHref: "tel:+919762105775",
        avatar: "assets/clients/9inealpha/owner-nilesh.webp",
        quote: "Yash ne hamare detailing studio ke liye 9inealpha.com banaya aur sach bolu toh expected se kaafi better nikla. Ab customers ko direct rate card aur services dikh jaati hain aur WhatsApp pe seedha inquiry aati hai. Phone pe bhi site ekdum smooth chalti hai — aur jab bhi kuch update karwana ho, ek message pe kaam ho jata hai."
      }
    ]
  },

  // 11. why your business needs a website (medium card below clients -> opens 5-reason modal)
  whyWebsite: {
    enabled: true,
    cardTag: "5 key reasons",
    cardSummary: "instagram & justdial get crowded fast. see what a real website changes.",
    triggerBtn: "see why it matters",
    title: "why your business needs a website",
    subtitle: "instagram & justdial get crowded fast. here is how a real website brings more calls and trust.",
    items: [
      {
        index: "01",
        icon: "search",
        accent: "cobalt",
        title: "Customers Find You on Google",
        desc: "When people search for your service in your city, your website shows up right alongside your Google Business listing."
      },
      {
        index: "02",
        icon: "crown",
        accent: "marigold",
        title: "Look 100% Trustworthy",
        desc: "People check online before they call. A clean, fast site proves you're a real, established business from the first tap."
      },
      {
        index: "03",
        icon: "phone24",
        accent: "emerald",
        title: "Calls & Orders 24×7",
        desc: "Your website works day and night — visitors check your work, menu, or catalog and send direct WhatsApp messages anytime."
      },
      {
        index: "04",
        icon: "rocket",
        accent: "coral",
        title: "Stand Out Locally",
        desc: "Show your best photos, reviews, and offers in one clean place instead of getting buried inside noisy social feeds."
      },
      {
        index: "05",
        icon: "growth",
        accent: "violet",
        title: "Grow Faster With One Link",
        desc: "Share one neat link across Instagram bio, WhatsApp status, visiting cards, and your Google Business profile."
      }
    ]
  },

  // 12. the personal touch / why work with me
  whyWorkWithMe: {
    enabled: true,
    title: "why work with me",
    subtitle: "big agencies charge heavy fees and disappear. you deal directly with me, every single time.",
    items: [
      { icon: "bolt", accent: "marigold", title: "Fast Delivery (3–5 Days)", desc: "No waiting for months. Your website goes live and starts working within days." },
      { icon: "phone", accent: "cobalt", title: "Looks Silky on Phones", desc: "Over 85% of Indian customers browse on mobile, so every page is tuned for phones first." },
      { icon: "chat", accent: "emerald", title: "Direct WhatsApp Button", desc: "Every button connects visitors straight to your WhatsApp with a clean pre-filled message." },
      { icon: "handshake", accent: "coral", title: "Friendly Support After Launch", desc: "Need to swap a photo, timing, or phone number later? Just drop me a WhatsApp message." }
    ]
  },

  // 12. enquiries & 3-language form modal (English, मराठी, हिन्दी)
  enquiries: {
    sectionTitle: "reach out",
    sectionSubtitle: "pick a quick link or open the enquiry form in english, marathi, or hindi.",
    quickTitle: "quick whatsapp enquiries",
    modalTriggerTitle: "send an enquiry",
    modalTriggerSub: "available in English, मराठी & हिन्दी — formats your message ready to open in WhatsApp.",
    modalTriggerBtn: "open enquiry form",
    types: [
      {
        id: "website",
        labels: { en: "website", mr: "वेबसाइट", hi: "वेबसाइट" },
        quickMessages: {
          en: "Hi Yash, I visited your site and would like to talk about making a website.",
          mr: "नमस्कार यश, मी तुमची वेबसाइट पाहिली. मला एका वेबसाइटबद्दल बोलायचे आहे.",
          hi: "नमस्ते यश, मैंने आपकी वेबसाइट देखी। मुझे एक वेबसाइट बनवाने के बारे में बात करनी है।"
        }
      },
      {
        id: "web_ai_bot",
        labels: { en: "website ai bot", mr: "वेबसाइट AI बॉट", hi: "वेबसाइट AI बॉट" },
        quickMessages: {
          en: "Hi Yash, I'd like to add an AI chatbot on my website.",
          mr: "नमस्कार यश, मला माझ्या वेबसाइटवर AI चॅटबॉट लावायचा आहे.",
          hi: "नमस्ते यश, मुझे अपनी वेबसाइट पर एक AI चैटबॉट लगवाना है।"
        }
      },
      {
        id: "ai_automation",
        labels: { en: "ai automation", mr: "AI ऑटोमेशन", hi: "AI ऑटोमेशन" },
        quickMessages: {
          en: "Hi Yash, I want to automate a daily workflow for my work/business.",
          mr: "नमस्कार यश, मला माझ्या कामासाठी AI ऑटोमेशनबद्दल विचारायचे आहे.",
          hi: "नमस्ते यश, मुझे अपने काम के लिए AI ऑटोमेशन के बारे में बात करनी है।"
        }
      },
      {
        id: "packaging_design",
        labels: { en: "creative / packaging", mr: "क्रिएटिव्ह / पॅकेजिंग", hi: "क्रिएटिव / पैकेजिंग" },
        quickMessages: {
          en: "Hi Yash, I need creative or packaging design work.",
          mr: "नमस्कार यश, मला क्रिएटिव्ह किंवा पॅकेजिंग डिझाइन हवे आहे.",
          hi: "नमस्ते यश, मुझे क्रिएटिव या पैकेजिंग डिज़ाइन का काम करवाना है।"
        }
      },
      {
        id: "gbp_seo",
        labels: { en: "google business / seo", mr: "Google बिझनेस / SEO", hi: "Google बिज़नेस / SEO" },
        quickMessages: {
          en: "Hi Yash, I need help with Google Business Profile setup and local SEO.",
          mr: "नमस्कार यश, मला Google बिझनेस प्रोफाइल आणि लोकल SEO साठी मदत हवी आहे.",
          hi: "नमस्ते यश, मुझे अपने Google बिज़नेस प्रोफाइल और लोकल SEO में मदद चाहिए।"
        }
      },
      {
        id: "general",
        labels: { en: "just saying hi", mr: "सामान्य संपर्क", hi: "सामान्य बातचीत" },
        quickMessages: {
          en: "Hi Yash, saw your site and wanted to connect.",
          mr: "नमस्कार यश, तुमची वेबसाइट पाहिली आणि तुमच्याशी संपर्क साधायचा होता.",
          hi: "नमस्ते यश, आपकी वेबसाइट देखी और आपसे जुड़ना था।"
        }
      }
    ],

    languages: {
      en: {
        tabLabel: "English",
        formHeading: "send an enquiry",
        formSub: "pick a topic, write a quick note, and open it right in whatsapp.",
        typeLabel: "what is this about?",
        nameLabel: "your name",
        namePlaceholder: "e.g. Rohan Kulkarni",
        orgLabel: "business / college / project (optional)",
        orgPlaceholder: "e.g. Studio / Shop / Department",
        noteLabel: "short note",
        notePlaceholder: "a couple of lines about what you want to build or ask...",
        replyLabel: "preferred reply",
        replyOptions: [
          { value: "WhatsApp", label: "whatsapp" },
          { value: "Phone Call", label: "phone call" }
        ],
        previewLabel: "message preview",
        submitBtn: "open in whatsapp",
        copyBtn: "copy message",
        validationName: "please enter your name.",
        validationNote: "please add a short note.",
        placeholderPhoneHint: "tip: replace whatsappNumber in config.js with your real number to open chat directly.",
        buildMessage: ({ typeLabel, name, org, note, reply }) => {
          const lines = [`Hi Yash,`, `Enquiry: ${typeLabel}`, `Name: ${name}`];
          if (org) lines.push(`Business / Project: ${org}`);
          lines.push(`Note: ${note}`);
          lines.push(`Preferred reply: ${reply}`);
          return lines.join("\n");
        }
      },
      mr: {
        tabLabel: "मराठी",
        formHeading: "चौकशी पाठवा",
        formSub: "विषय निवडा, थोडक्यात माहिती लिहा आणि थेट WhatsApp वर पाठवा.",
        typeLabel: "कशाबद्दल बोलायचे आहे?",
        nameLabel: "तुमचे नाव",
        namePlaceholder: "उदा. रोहन कुलकर्णी",
        orgLabel: "व्यवसाय / संस्था / प्रोजेक्ट (ऐच्छिक)",
        orgPlaceholder: "उदा. दुकान / स्टुडिओ / कॉलेज",
        noteLabel: "थोडक्यात माहिती",
        notePlaceholder: "तुम्हाला नेमके काय बनवायचे आहे किंवा कशाबद्दल विचारायचे आहे ते दोन ओळींत लिहा...",
        replyLabel: "संपर्काची पसंती",
        replyOptions: [
          { value: "WhatsApp", label: "WhatsApp मेसेज" },
          { value: "फोन कॉल", label: "फोन कॉल" }
        ],
        previewLabel: "मेसेज प्रीव्ह्यू",
        submitBtn: "WhatsApp वर पाठवा",
        copyBtn: "मेसेज कॉपी करा",
        validationName: "कृपया तुमचे नाव लिहा.",
        validationNote: "कृपया थोडक्यात माहिती लिहा.",
        placeholderPhoneHint: "टीप: थेट चॅट उघडण्यासाठी config.js मध्ये तुमचा खरा WhatsApp नंबर टाका.",
        buildMessage: ({ typeLabel, name, org, note, reply }) => {
          const lines = [`नमस्कार यश,`, `विषय: ${typeLabel}`, `नाव: ${name}`];
          if (org) lines.push(`व्यवसाय / प्रोजेक्ट: ${org}`);
          lines.push(`माहिती: ${note}`);
          lines.push(`संपर्काची पसंती: ${reply}`);
          return lines.join("\n");
        }
      },
      hi: {
        tabLabel: "हिन्दी",
        formHeading: "संदेश भेजें",
        formSub: "विषय चुनें, संक्षेप में लिखें और सीधे WhatsApp पर भेजें।",
        typeLabel: "किस बारे में बात करनी है?",
        nameLabel: "आपका नाम",
        namePlaceholder: "जैसे: रोहन कुलकर्णी",
        orgLabel: "व्यवसाय / प्रोजेक्ट / संस्था (वैकल्पिक)",
        orgPlaceholder: "जैसे: दुकान / स्टूडियो / कॉलेज",
        noteLabel: "संक्षिप्त जानकारी",
        notePlaceholder: "आप क्या बनवाना चाहते हैं या किस बारे में पूछना चाहते हैं, दो पंक्तियों में लिखें...",
        replyLabel: "संपर्क का तरीका",
        replyOptions: [
          { value: "WhatsApp", label: "WhatsApp मैसेज" },
          { value: "फ़ोन कॉल", label: "फ़ोन कॉल" }
        ],
        previewLabel: "मैसेज प्रीव्यू",
        submitBtn: "WhatsApp पर भेजें",
        copyBtn: "मैसेज कॉपी करें",
        validationName: "कृपया अपना नाम लिखें।",
        validationNote: "कृपया थोड़ी जानकारी लिखें।",
        placeholderPhoneHint: "टिप: सीधे चैट खोलने के लिए config.js में अपना असली WhatsApp नंबर डालें।",
        buildMessage: ({ typeLabel, name, org, note, reply }) => {
          const lines = [`नमस्ते यश,`, `विषय: ${typeLabel}`, `नाम: ${name}`];
          if (org) lines.push(`व्यवसाय / प्रोजेक्ट: ${org}`);
          lines.push(`विवरण: ${note}`);
          lines.push(`संपर्क का तरीका: ${reply}`);
          return lines.join("\n");
        }
      }
    }
  }
};
