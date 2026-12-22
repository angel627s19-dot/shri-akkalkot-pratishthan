import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEFAULT_DARSHAN_TIMINGS = [
  {
    id: "morning",
    title: "Morning Darshan",
    marathiTitle: "प्रातःकालीन दर्शन",
    timeRange: "05:30 AM – 12:00 PM",
    notes: "Open daily for Paduka & Sanctum Darshan",
  },
  {
    id: "evening",
    title: "Evening Darshan",
    marathiTitle: "सायंकाळचे दर्शन",
    timeRange: "04:00 PM – 09:00 PM",
    notes: "Includes Dhoop Aarti and Shej Aarti Darshan",
  },
];

const DEFAULT_AARTI_SCHEDULE = [
  { id: "kakad", name: "Kakad Aarti", marathiName: "काकड आरती", time: "05:30 AM", description: "Sacred morning awakening prayers & Paduka Abhishek." },
  { id: "madhyan", name: "Madhyan Aarti", marathiName: "मध्यान्ह आरती", time: "12:00 PM", description: "Midday Naivedya offering followed by Mahaprasad Annadan." },
  { id: "dhoop", name: "Dhoop Aarti", marathiName: "धूप आरती", time: "07:00 PM", description: "Evening incense worship, Ashtottara and Swami naam japa." },
  { id: "shej", name: "Shej Aarti", marathiName: "शेजारती", time: "09:00 PM", description: "Serene closing prayer before Maharaj retires for the night." },
];

const DEFAULT_SEVA_ITEMS = [
  {
    slug: "mandir-seva",
    title: "Mandir Seva",
    marathiTitle: "मंदिर सेवा",
    shortDescription: "Help in daily temple maintenance and decoration.",
    description:
      "Participate in keeping the Math sanctum, courtyard, brass oil lamps, and floral garlands pristine and welcoming for thousands of devotees visiting Swami Samarth Math, Sangli.",
    benefits: [
      "Direct service inside the sacred temple premises",
      "Morning & evening floral decoration participation",
      "Peace of mind and inner spiritual discipline",
    ],
    howToParticipate: "Register as a Sevadhari or sponsor temple maintenance materials online.",
    suggestedDonation: 501,
    imageUrl: "/images/temple-exterior.jpg",
  },
  {
    slug: "annadan-seva",
    title: "Annadan Seva",
    marathiTitle: "अन्नदान सेवा",
    shortDescription: "Support free food distribution (Prasad).",
    description:
      "Annadan is regarded as Mahadaan. Daily sattvic Mahaprasad is served lovingly to visiting devotees, pilgrims, and needy citizens at the Math Bhojan Kaksh.",
    benefits: [
      "Feed hundreds of devotees every Thursday & festival",
      "Sponsor family anniversary or memorial Annadan",
      "Receive divine blessings through selfless nourishment",
    ],
    howToParticipate: "Volunteer in Bhojan Kaksh distribution or contribute toward daily Mahaprasad.",
    suggestedDonation: 1100,
    imageUrl: "/images/annadan-prasad.jpg",
  },
  {
    slug: "pooja-seva",
    title: "Pooja Seva",
    marathiTitle: "पूजा सेवा",
    shortDescription: "Sponsor pooja, aarti and special rituals.",
    description:
      "Book Sankalp Pooja, Paduka Rudrabhishek, Satyanarayan Pooja, or Guru Charitra Parayan performed with Vedic precision by the Math priests.",
    benefits: [
      "Vedic Sankalp in devotee family gotra & name",
      "Sacred Paduka Abhishek & Prasad courier/collection",
      "Special Thursday & Ekadashi Aarti sponsorship",
    ],
    howToParticipate: "Choose your desired Pooja Seva and book your Sankalp date.",
    suggestedDonation: 751,
    imageUrl: "/images/pooja-thali.jpg",
  },
  {
    slug: "sevabhav",
    title: "Sevabhav",
    marathiTitle: "सेवाभाव",
    shortDescription: "Contribute for social and charitable activities.",
    description:
      "Shri Akkalkot Pratishthan conducts regular blood donation camps, student book distribution, senior citizen assistance, and rural medical aid inspired by Swami Samarth's teachings.",
    benefits: [
      "Empower underprivileged students with books & scholarships",
      "Participate in periodic blood donation & health camps",
      "Serve society with compassion as true Ishwar Seva",
    ],
    howToParticipate: "Join our Sevabhav volunteer network or donate toward charitable drives.",
    suggestedDonation: 1501,
    imageUrl: "/images/sevabhav-seva.jpg",
  },
];

async function main() {
  const isProd = process.env.NODE_ENV === "production";
  console.log(`Seeding Shri Akkalkot Pratishthan database (env=${isProd ? "production" : "development"})...`);

  // 1. Permissions
  const permissionsData = [
    { key: "dashboard.view", label: "View Dashboard", module: "Dashboard", description: "Access admin overview and live metrics" },
    { key: "pages.manage", label: "Manage Pages & Menus", module: "CMS", description: "Create, edit, publish, and delete CMS pages" },
    { key: "events.manage", label: "Manage Events & Utsav", module: "Events", description: "Manage temple events, festivals, and registrations" },
    { key: "donations.view", label: "View Donations", module: "Donations", description: "View donation records and receipts" },
    { key: "donations.manage", label: "Manage & Export Donations", module: "Donations", description: "Manage donations, verify records, and export reports" },
    { key: "volunteers.manage", label: "Manage Sevabhav & Volunteers", module: "Sevabhav", description: "Manage volunteer directory and service hours" },
    { key: "gallery.manage", label: "Manage Gallery & Albums", module: "Gallery", description: "Upload, categorize, and delete gallery media" },
    { key: "users.manage", label: "Manage Users & Roles", module: "Users", description: "Manage user accounts, roles, and access status" },
    { key: "reports.view", label: "View & Export Reports", module: "Reports", description: "View analytics and export Excel/PDF reports" },
    { key: "settings.manage", label: "Manage System Settings", module: "Settings", description: "Configure appearance, SMTP, SEO, security, and tools" },
    { key: "contact.manage", label: "Manage Contact & Newsletter", module: "Communications", description: "Respond to devotee messages and manage subscribers" },
    { key: "audit.view", label: "View Audit Logs", module: "Security", description: "Inspect administrative action logs" },
  ];

  const permissionMap = new Map<string, string>();
  for (const p of permissionsData) {
    const record = await prisma.permission.upsert({
      where: { key: p.key },
      update: { label: p.label, module: p.module, description: p.description },
      create: p,
    });
    permissionMap.set(p.key, record.id);
  }

  // 2. Roles
  const rolesConfig: Array<{ name: string; displayName: string; description: string; perms: string[] }> = [
    {
      name: "SUPER_ADMIN",
      displayName: "Super Admin",
      description: "Full unrestricted authority across all Math modules and security settings",
      perms: permissionsData.map((p) => p.key),
    },
    {
      name: "ADMIN",
      displayName: "Admin",
      description: "Temple administrator managing day-to-day CMS, events, donations, and volunteers",
      perms: permissionsData.map((p) => p.key),
    },
    {
      name: "CONTENT_MANAGER",
      displayName: "Content Manager",
      description: "Editor responsible for CMS pages, gallery media, and contact inquiries",
      perms: ["dashboard.view", "pages.manage", "gallery.manage", "contact.manage"],
    },
    {
      name: "EVENT_MANAGER",
      displayName: "Event Manager",
      description: "Manages Utsav events, poojas, and devotee event registrations",
      perms: ["dashboard.view", "events.manage", "gallery.manage", "reports.view"],
    },
    {
      name: "DONATION_MANAGER",
      displayName: "Donation Manager",
      description: "Manages verified temple donations, receipts, and financial reports",
      perms: ["dashboard.view", "donations.view", "donations.manage", "reports.view"],
    },
    {
      name: "VOLUNTEER_MANAGER",
      displayName: "Volunteer Manager",
      description: "Coordinates Sevabhav volunteers and service hours",
      perms: ["dashboard.view", "volunteers.manage", "reports.view"],
    },
    {
      name: "DEVOTEE",
      displayName: "Registered Devotee",
      description: "Registered devotee portal access for donation history and event registrations",
      perms: [],
    },
  ];

  const roleMap = new Map<string, string>();
  for (const r of rolesConfig) {
    const role = await prisma.role.upsert({
      where: { name: r.name },
      update: { displayName: r.displayName, description: r.description, isSystem: true },
      create: { name: r.name, displayName: r.displayName, description: r.description, isSystem: true },
    });
    roleMap.set(r.name, role.id);

    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    for (const permKey of r.perms) {
      const permId = permissionMap.get(permKey);
      if (permId) {
        await prisma.rolePermission.create({
          data: { roleId: role.id, permissionId: permId },
        });
      }
    }
  }

  // 3. Core Admin & Staff Accounts
  const adminPasswordHash = await bcrypt.hash("Admin@2026!", 10);
  const managerPasswordHash = await bcrypt.hash("Manager@2026!", 10);
  const devoteePasswordHash = await bcrypt.hash("Devotee@2026!", 10);

  const superAdmin = await prisma.user.upsert({
    where: { email: "admin@akkalkotpratishthan.org" },
    update: { name: "Admin", roleId: roleMap.get("SUPER_ADMIN")!, status: "ACTIVE", emailVerified: true },
    create: {
      name: "Admin",
      email: "admin@akkalkotpratishthan.org",
      phone: "+91 94212 34567",
      passwordHash: adminPasswordHash,
      roleId: roleMap.get("SUPER_ADMIN")!,
      status: "ACTIVE",
      emailVerified: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "content@akkalkotpratishthan.org" },
    update: { roleId: roleMap.get("CONTENT_MANAGER")! },
    create: {
      name: "Content Coordinator",
      email: "content@akkalkotpratishthan.org",
      phone: "+91 94212 11101",
      passwordHash: managerPasswordHash,
      roleId: roleMap.get("CONTENT_MANAGER")!,
      status: "ACTIVE",
      emailVerified: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "events@akkalkotpratishthan.org" },
    update: { roleId: roleMap.get("EVENT_MANAGER")! },
    create: {
      name: "Utsav Coordinator",
      email: "events@akkalkotpratishthan.org",
      phone: "+91 94212 11102",
      passwordHash: managerPasswordHash,
      roleId: roleMap.get("EVENT_MANAGER")!,
      status: "ACTIVE",
      emailVerified: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "donations@akkalkotpratishthan.org" },
    update: { roleId: roleMap.get("DONATION_MANAGER")! },
    create: {
      name: "Trust Treasurer",
      email: "donations@akkalkotpratishthan.org",
      phone: "+91 94212 11103",
      passwordHash: managerPasswordHash,
      roleId: roleMap.get("DONATION_MANAGER")!,
      status: "ACTIVE",
      emailVerified: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "seva@akkalkotpratishthan.org" },
    update: { roleId: roleMap.get("VOLUNTEER_MANAGER")! },
    create: {
      name: "Sevabhav Coordinator",
      email: "seva@akkalkotpratishthan.org",
      phone: "+91 94212 11104",
      passwordHash: managerPasswordHash,
      roleId: roleMap.get("VOLUNTEER_MANAGER")!,
      status: "ACTIVE",
      emailVerified: true,
    },
  });

  const sampleDevotee = await prisma.user.upsert({
    where: { email: "devotee@akkalkotpratishthan.org" },
    update: { roleId: roleMap.get("DEVOTEE")! },
    create: {
      name: "Rahul Patil",
      email: "devotee@akkalkotpratishthan.org",
      phone: "+91 98220 44551",
      passwordHash: devoteePasswordHash,
      roleId: roleMap.get("DEVOTEE")!,
      status: "ACTIVE",
      emailVerified: true,
    },
  });

  // 4. Website Settings & SEO Settings
  await prisma.websiteSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      siteTitle: "Shri Akkalkot Pratishthan",
      tagline: "सेवा हीच खरी भक्ती आहे...",
      orgName: "Shri Akkalkot Pratishthan",
      description: "Official website of Shri Akkalkot Pratishthan, Swami Samarth Math, Sangli.",
      contactEmail: "info@akkalkotpratishthan.org",
      contactPhone: "+91 94212 34567",
      secondaryPhone: "+91 0233 123 4567",
      address: "Swami Samarth Math, Sangli, Maharashtra - 416416",
      darshanTimingsJson: JSON.stringify(DEFAULT_DARSHAN_TIMINGS),
      aartiScheduleJson: JSON.stringify(DEFAULT_AARTI_SCHEDULE),
      sevaItemsJson: JSON.stringify(DEFAULT_SEVA_ITEMS),
    },
  });

  await prisma.sEOSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      metaTitle: "Shri Akkalkot Pratishthan | Swami Samarth Math, Sangli",
      metaDescription: "Explore the divine legacy of Shri Akkalkot Pratishthan, Swami Samarth Math, Sangli.",
      keywords: "Akkalkot, Swami Samarth, Math, Sangli, Darshan, Aarti, Seva, Donations",
      enableSitemap: true,
    },
  });

  // 5. Page Categories & CMS Pages
  const categories = [
    { name: "About Us", slug: "about-us", sortOrder: 1 },
    { name: "Swami Samarth", slug: "swami-samarth", sortOrder: 2 },
    { name: "Math Information", slug: "math-information", sortOrder: 3 },
    { name: "Seva & Spiritual", slug: "seva-spiritual", sortOrder: 4 },
  ];

  const catMap = new Map<string, string>();
  for (const cat of categories) {
    const c = await prisma.pageCategory.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, sortOrder: cat.sortOrder },
      create: cat,
    });
    catMap.set(cat.slug, c.id);
  }

  const cmsPages = [
    {
      title: "About Shri Akkalkot Pratishthan",
      slug: "about-us",
      categoryId: catMap.get("about-us"),
      status: "PUBLISHED",
      showInMenu: true,
      menuOrder: 1,
      featuredImage: "/images/temple-exterior.jpg",
      bannerImage: "/images/hero-swami-temple.jpg",
      excerpt: "Shri Akkalkot Pratishthan is dedicated to the divine legacy of Bhagwan Shri Swami Samarth.",
      content: `<p><strong>Shri Akkalkot Pratishthan, Swami Samarth Math, Sangli</strong> is dedicated to preserving and spreading the timeless spiritual legacy of Bhagwan Shri Swami Samarth Maharaj.</p><p>Established with devotion and community service at its core, the Math welcomes thousands of devotees for daily Darshan, Kakad &amp; Shej Aarti, Annadan Mahaprasad, Guru Charitra Parayan, and compassionate Sevabhav programs across Sangli district.</p><p>With the guiding assurance <em>“भिऊ नकोस, मी तुझ्या पाठीशी आहे...”</em> (Fear not, I am always with you), the Pratishthan continues to inspire faith, humility, and selfless service across generations.</p>`,
      metaTitle: "About Us | Shri Akkalkot Pratishthan",
      metaDescription: "Know more about Shri Akkalkot Pratishthan, its mission, vision and spiritual legacy in Sangli.",
      keywords: "swami samarth, akkalkot, spirituality, temple, sangli",
      authorId: superAdmin.id,
    },
    {
      title: "Math History & Spiritual Lineage",
      slug: "math-history",
      categoryId: catMap.get("math-information"),
      status: "PUBLISHED",
      showInMenu: false,
      menuOrder: 2,
      featuredImage: "/images/swami-paduka.jpg",
      bannerImage: "/images/hero-swami-temple.jpg",
      excerpt: "Continuing the sacred Dattatreya tradition of Akkalkot Maharaj in Sangli.",
      content: `<p>Founded by devoted disciples who carried the sacred Paduka blessings from Akkalkot to Sangli, the Swami Samarth Math has grown from a humble prayer sanctuary into a vibrant spiritual and charitable center.</p><p>Every Thursday, devotees gather in hundreds for Guru Charitra readings, Palakhi Seva, and Annadan.</p>`,
      metaTitle: "Math History | Swami Samarth Math, Sangli",
      metaDescription: "History and sacred lineage of Swami Samarth Math, Sangli.",
      keywords: "math history, akkalkot swami, sangli",
      authorId: superAdmin.id,
    },
    {
      title: "Trust & Management",
      slug: "trust-management",
      categoryId: catMap.get("math-information"),
      status: "PUBLISHED",
      showInMenu: false,
      menuOrder: 3,
      featuredImage: "/images/bhajan-gathering.jpg",
      bannerImage: "/images/hero-swami-temple.jpg",
      excerpt: "Guided by dedicated trustees committed to transparency and devotional service.",
      content: `<p>Shri Akkalkot Pratishthan operates as a registered public charitable &amp; religious trust in Sangli, Maharashtra. The Board of Trustees oversees daily worship, temple upkeep, transparent donation accounting, and social welfare initiatives.</p>`,
      metaTitle: "Trust & Management | Shri Akkalkot Pratishthan",
      metaDescription: "Trustees and transparent governance at Shri Akkalkot Pratishthan, Sangli.",
      keywords: "trust, management, akkalkot pratishthan",
      authorId: superAdmin.id,
    },
    {
      title: "Darshan & Sanctum Guidelines",
      slug: "darshan-guidelines",
      categoryId: catMap.get("seva-spiritual"),
      status: "PUBLISHED",
      showInMenu: false,
      menuOrder: 4,
      featuredImage: "/images/swami-murti-darshan.jpg",
      bannerImage: "/images/hero-swami-temple.jpg",
      excerpt: "Guidelines for peaceful Darshan, Abhishek Seva, and Mahaprasad.",
      content: `<p>Devotees are requested to maintain silence in the Garbhagriha sanctum, wear modest traditional attire during Abhishek Seva, and cooperate with Sevadharis in the Darshan queue during Thursday and Utsav days.</p>`,
      metaTitle: "Darshan Guidelines | Swami Samarth Math, Sangli",
      metaDescription: "Guidelines for visitors at Swami Samarth Math, Sangli.",
      keywords: "darshan, queue, guidelines, sangli",
      authorId: superAdmin.id,
    },
  ];

  for (const page of cmsPages) {
    await prisma.page.upsert({
      where: { slug: page.slug },
      update: { title: page.title, content: page.content, featuredImage: page.featuredImage },
      create: page,
    });
  }

  // 6. Navigation Menus (Header & Footer)
  const existingMenus = await prisma.menu.count();
  if (existingMenus === 0) {
    const headerItems = [
      { label: "Home", href: "/", sortOrder: 1, children: [] },
      {
        label: "Shri Swami Samarth",
        href: "/swami-samarth",
        sortOrder: 2,
        children: [
          { label: "About Shri Swami Samarth", href: "/swami-samarth#about", sortOrder: 1 },
          { label: "Life & History", href: "/swami-samarth#life", sortOrder: 2 },
          { label: "Teachings & Miracles", href: "/swami-samarth#teachings", sortOrder: 3 },
          { label: "Sacred Quotes", href: "/swami-samarth#quotes", sortOrder: 4 },
        ],
      },
      {
        label: "Math Information",
        href: "/math-information",
        sortOrder: 3,
        children: [
          { label: "About the Math", href: "/math-information#about", sortOrder: 1 },
          { label: "Our History", href: "/math-information#history", sortOrder: 2 },
          { label: "Mission & Vision", href: "/math-information#mission", sortOrder: 3 },
          { label: "Facilities", href: "/math-information#facilities", sortOrder: 4 },
          { label: "Trust & Management", href: "/math-information#trust", sortOrder: 5 },
        ],
      },
      {
        label: "Darshan & Aarti",
        href: "/darshan-aarti",
        sortOrder: 4,
        children: [
          { label: "Darshan Timings", href: "/darshan-aarti#timings", sortOrder: 1 },
          { label: "Aarti Schedule", href: "/darshan-aarti#aarti", sortOrder: 2 },
          { label: "Special Darshan & Seva", href: "/darshan-aarti#special", sortOrder: 3 },
          { label: "Online Darshan", href: "/darshan-aarti#online", sortOrder: 4 },
        ],
      },
      {
        label: "Events & Utsav",
        href: "/events",
        sortOrder: 5,
        children: [
          { label: "Upcoming Events", href: "/events?filter=upcoming", sortOrder: 1 },
          { label: "Annual Festivals", href: "/events?filter=ANNUAL_FESTIVAL", sortOrder: 2 },
          { label: "Special Poojas", href: "/events?filter=SPECIAL_POOJA", sortOrder: 3 },
          { label: "Past Events", href: "/events?filter=past", sortOrder: 4 },
        ],
      },
      {
        label: "Gallery",
        href: "/gallery",
        sortOrder: 6,
        children: [
          { label: "All Photos & Videos", href: "/gallery", sortOrder: 1 },
          { label: "Mandir Darshan", href: "/gallery?category=MANDIR_DARSHAN", sortOrder: 2 },
          { label: "Utsav & Events", href: "/gallery?category=UTSAV_EVENTS", sortOrder: 3 },
          { label: "Aarti & Pooja", href: "/gallery?category=AARTI_POOJA", sortOrder: 4 },
          { label: "Sevabhav", href: "/gallery?category=SEVABHAV", sortOrder: 5 },
        ],
      },
      {
        label: "Seva",
        href: "/seva",
        sortOrder: 7,
        children: [
          { label: "Our Seva", href: "/seva", sortOrder: 1 },
          { label: "Mandir Seva", href: "/seva/mandir-seva", sortOrder: 2 },
          { label: "Annadan Seva", href: "/seva/annadan-seva", sortOrder: 3 },
          { label: "Pooja Seva", href: "/seva/pooja-seva", sortOrder: 4 },
          { label: "Sevabhav (Volunteer)", href: "/sevabhav", sortOrder: 5 },
        ],
      },
      { label: "Donations", href: "/donate", sortOrder: 8, children: [] },
      { label: "Contact", href: "/contact", sortOrder: 9, children: [] },
    ];

    for (const item of headerItems) {
      const parent = await prisma.menu.create({
        data: { label: item.label, href: item.href, location: "HEADER", sortOrder: item.sortOrder },
      });
      for (const child of item.children) {
        await prisma.menu.create({
          data: {
            label: child.label,
            href: child.href,
            location: "HEADER",
            parentId: parent.id,
            sortOrder: child.sortOrder,
          },
        });
      }
    }

    const footerQuick = [
      { label: "Home", href: "/", sortOrder: 1 },
      { label: "Shri Swami Samarth", href: "/swami-samarth", sortOrder: 2 },
      { label: "Math Information", href: "/math-information", sortOrder: 3 },
      { label: "Darshan & Aarti", href: "/darshan-aarti", sortOrder: 4 },
    ];
    for (const f of footerQuick) {
      await prisma.menu.create({ data: { ...f, location: "FOOTER_QUICK" } });
    }

    const footerUseful = [
      { label: "Events & Utsav", href: "/events", sortOrder: 1 },
      { label: "Gallery", href: "/gallery", sortOrder: 2 },
      { label: "Seva & Volunteering", href: "/sevabhav", sortOrder: 3 },
      { label: "Contact", href: "/contact", sortOrder: 4 },
    ];
    for (const f of footerUseful) {
      await prisma.menu.create({ data: { ...f, location: "FOOTER_USEFUL" } });
    }
  }

  // 7. Events & Utsav (Upcoming relative to Dec 2026 & Past Events)
  const eventsData = [
    {
      title: "Shri Swami Maharaj Palkhi Sohala",
      marathiTitle: "श्री स्वामी महाराजांची पालखी सोहळा",
      slug: "shri-swami-maharaj-palkhi-sohala",
      description:
        "Grand traditional Palkhi procession with bhajan, dhol-tasha, and Mahaprasad. Devotees are invited to join in large numbers with devotion and discipline.",
      category: "UPCOMING_EVENT",
      eventDate: new Date("2026-12-27T09:00:00+05:30"),
      startTime: "09:00 AM onwards",
      endTime: "01:30 PM",
      location: "Swami Samarth Math, Sangli",
      imageUrl: "/images/palkhi-utsav.jpg",
      isFeatured: true,
    },
    {
      title: "Makar Sankrant Utsav",
      marathiTitle: "मकर संक्रांत उत्सव",
      slug: "makar-sankrant-utsav-2027",
      description: "Tilgul Mahaprasad distribution, sacred Paduka Abhishek, and Vishwa Shanti Mahapooja at the Math sanctum.",
      category: "ANNUAL_FESTIVAL",
      eventDate: new Date("2027-01-14T08:00:00+05:30"),
      startTime: "08:00 AM onwards",
      endTime: "12:30 PM",
      location: "Swami Samarth Math, Sangli",
      imageUrl: "/images/pooja-thali.jpg",
      isFeatured: true,
    },
    {
      title: "Swami Samarth Jayanti Mahotsav",
      marathiTitle: "श्री स्वामी समर्थ प्रकट दिन सोहळा",
      slug: "swami-samarth-jayanti-2027",
      description: "Grand Prakat Din celebration featuring Kakad Aarti, Guru Charitra Parayan Samapti, Maha Aarti, and Annadan Seva.",
      category: "ANNUAL_FESTIVAL",
      eventDate: new Date("2027-03-26T06:00:00+05:30"),
      startTime: "06:00 AM onwards",
      endTime: "09:30 PM",
      location: "Swami Samarth Math, Sangli",
      imageUrl: "/images/swami-murti-darshan.jpg",
      isFeatured: true,
    },
    {
      title: "Mahashivratri Rudrabhishek & Maha Aarti",
      marathiTitle: "महाशिवरात्री उत्सव",
      slug: "mahashivratri-utsav-2027",
      description: "Special Laghurudra Abhishek, Bilva Archana, night-long Bhajan Sandhya, and Maha Aarti.",
      category: "SPECIAL_POOJA",
      eventDate: new Date("2027-03-08T07:00:00+05:30"),
      startTime: "07:00 PM onwards",
      endTime: "11:30 PM",
      location: "Swami Samarth Math, Sangli",
      imageUrl: "/images/aarti-lamp.jpg",
      isFeatured: false,
    },
    {
      title: "Guru Purnima Mahotsav",
      marathiTitle: "गुरुपौर्णिमा महोत्सव",
      slug: "guru-purnima-mahotsav-2027",
      description: "Sacred Guru Paduka Poojan, Abhishek, Bhajan Sandhya, and Devotee Annadan Mahaprasad.",
      category: "ANNUAL_FESTIVAL",
      eventDate: new Date("2027-07-18T06:00:00+05:30"),
      startTime: "06:00 PM onwards",
      endTime: "10:00 PM",
      location: "Swami Samarth Math, Sangli",
      imageUrl: "/images/swami-paduka.jpg",
      isFeatured: true,
    },
    {
      title: "Swami Samarth Jayanti 2026",
      marathiTitle: "श्री स्वामी समर्थ जयंती २०२६",
      slug: "swami-samarth-jayanti-2026",
      description: "Memorable 2026 Prakat Din celebration attended by thousands of devotees in Sangli.",
      category: "ANNUAL_FESTIVAL",
      eventDate: new Date("2026-04-12T08:00:00+05:30"),
      startTime: "08:00 AM",
      endTime: "09:00 PM",
      location: "Swami Samarth Math, Sangli",
      imageUrl: "/images/temple-exterior.jpg",
      isFeatured: false,
    },
    {
      title: "Shravan Bhajan Sandhya",
      marathiTitle: "श्रावण भजन संध्या",
      slug: "shravan-bhajan-sandhya-2026",
      description: "Soulful evening abhang and devotional kirtan rendered by local bhajan mandals.",
      category: "CULTURAL_PROGRAM",
      eventDate: new Date("2026-08-15T18:00:00+05:30"),
      startTime: "06:00 PM",
      endTime: "09:00 PM",
      location: "Spiritual Hall, Math, Sangli",
      imageUrl: "/images/bhajan-gathering.jpg",
      isFeatured: false,
    },
  ];

  for (const ev of eventsData) {
    await prisma.event.upsert({
      where: { slug: ev.slug },
      update: { title: ev.title, imageUrl: ev.imageUrl, eventDate: ev.eventDate },
      create: ev,
    });
  }

  // 8. Gallery Albums & Media
  const albums = [
    { title: "Mandir Darshan", slug: "mandir-darshan", category: "MANDIR_DARSHAN", coverImageUrl: "/images/temple-exterior.jpg", sortOrder: 1 },
    { title: "Utsav & Events", slug: "utsav-events", category: "UTSAV_EVENTS", coverImageUrl: "/images/palkhi-utsav.jpg", sortOrder: 2 },
    { title: "Aarti & Pooja", slug: "aarti-pooja", category: "AARTI_POOJA", coverImageUrl: "/images/aarti-lamp.jpg", sortOrder: 3 },
    { title: "Sevabhav & Annadan", slug: "sevabhav-annadan", category: "SEVABHAV", coverImageUrl: "/images/sevabhav-seva.jpg", sortOrder: 4 },
    { title: "Special Moments", slug: "special-moments", category: "SPECIAL_MOMENTS", coverImageUrl: "/images/swami-paduka.jpg", sortOrder: 5 },
  ];

  const albumMap = new Map<string, string>();
  for (const a of albums) {
    const rec = await prisma.galleryAlbum.upsert({
      where: { slug: a.slug },
      update: { title: a.title, coverImageUrl: a.coverImageUrl },
      create: a,
    });
    albumMap.set(a.category, rec.id);
  }

  const existingMedia = await prisma.galleryMedia.count();
  if (existingMedia === 0) {
    const mediaSeed = [
      { title: "Math Darshan", category: "MANDIR_DARSHAN", fileUrl: "/images/temple-exterior.jpg", description: "Morning sunlight illuminating Shri Swami Samarth Math, Sangli", isFeatured: true },
      { title: "Swami Samarth Maharaj", category: "MANDIR_DARSHAN", fileUrl: "/images/swami-murti-darshan.jpg", description: "Sanctum idol adorned with fresh marigold & rose garlands", isFeatured: true },
      { title: "Bhaktanchi Bheed", category: "MATH_ACTIVITIES", fileUrl: "/images/bhajan-gathering.jpg", description: "Devotees gathered peacefully for Thursday Bhajan & Discourse", isFeatured: true },
      { title: "Sandhya Aarti", category: "AARTI_POOJA", fileUrl: "/images/aarti-lamp.jpg", description: "Sacred five-wick Panch-Aarti performed in the sanctum", isFeatured: true },
      { title: "Utsav Sohala", category: "UTSAV_EVENTS", fileUrl: "/images/palkhi-utsav.jpg", description: "Grand Palkhi procession during Swami Samarth Jayanti", isFeatured: true },
      { title: "Swami Samarth Paduka", category: "SPECIAL_MOMENTS", fileUrl: "/images/swami-paduka.jpg", description: "Holy Paduka decorated with marigolds & fragrant roses", isFeatured: true },
      { title: "Pooja Vidhi", category: "AARTI_POOJA", fileUrl: "/images/pooja-thali.jpg", description: "Traditional Pooja Thali prepared for morning Sankalp Abhishek", isFeatured: false },
      { title: "Sevabhav Family", category: "SEVABHAV", fileUrl: "/images/sevabhav-seva.jpg", description: "Dedicated Sevadharis serving temple visitors with warmth", isFeatured: true },
      { title: "Annadan Mahaprasad", category: "SEVABHAV", fileUrl: "/images/annadan-prasad.jpg", description: "Sattvic Mahaprasad served daily in the Math dining hall", isFeatured: true },
      { title: "Sanctum Meditation", category: "SPECIAL_MOMENTS", fileUrl: "/images/hero-swami-temple.jpg", description: "Serene divine presence inside the carved temple mandapam", isFeatured: false },
      { title: "Morning Prayer Sunrise", category: "SPECIAL_MOMENTS", fileUrl: "/images/devotee-sunrise.jpg", description: "Early morning prayer at the dawn of Kakad Aarti", isFeatured: false },
      { title: "Temple Hundi & Kalash", category: "AARTI_POOJA", fileUrl: "/images/donation-kalash.jpg", description: "Sacred brass kalash and temple offering altar", isFeatured: false },
    ];
    for (const m of mediaSeed) {
      await prisma.galleryMedia.create({
        data: {
          ...m,
          albumId: albumMap.get(m.category) ?? albumMap.get("MANDIR_DARSHAN"),
          mediaType: "IMAGE",
          mimeType: "image/jpeg",
          uploadedById: superAdmin.id,
        },
      });
    }
  }

  // 9. Development-Only Sample Data (Never seeded as fake financial/analytics records in production!)
  if (!isProd) {
    const devUsersCount = await prisma.user.count();
    if (devUsersCount <= 6) {
      const sampleUsers = [
        { name: "Sneha Deshmukh", email: "sneha.deshmukh@example.org", phone: "+91 98231 55201", role: "CONTENT_MANAGER", status: "ACTIVE" },
        { name: "Prakash Jadhav", email: "prakash.jadhav@example.org", phone: "+91 98231 55202", role: "DEVOTEE", status: "ACTIVE" },
        { name: "Anita Kulkarni", email: "anita.kulkarni@example.org", phone: "+91 98231 55203", role: "DEVOTEE", status: "ACTIVE" },
        { name: "Mahesh More", email: "mahesh.more@example.org", phone: "+91 98231 55204", role: "DEVOTEE", status: "ACTIVE" },
        { name: "Pooja Shinde", email: "pooja.shinde@example.org", phone: "+91 98231 55205", role: "DEVOTEE", status: "ACTIVE" },
        { name: "Sagar Patil", email: "sagar.patil@example.org", phone: "+91 98231 55206", role: "EVENT_MANAGER", status: "ACTIVE" },
        { name: "Divya Gaikwad", email: "divya.gaikwad@example.org", phone: "+91 98231 55207", role: "DEVOTEE", status: "ACTIVE" },
      ];
      for (const u of sampleUsers) {
        await prisma.user.upsert({
          where: { email: u.email },
          update: {},
          create: {
            name: u.name,
            email: u.email,
            phone: u.phone,
            passwordHash: devoteePasswordHash,
            roleId: roleMap.get(u.role)!,
            status: u.status,
            emailVerified: true,
          },
        });
      }
    }

    const existingDonations = await prisma.donation.count();
    if (existingDonations === 0) {
      const sampleDonors = [
        { name: "Rahul Patil", email: "rahul.patil@example.org", phone: "+91 98220 44551", amount: 1100, mode: "UPI", cat: "ANNADAN_SEVA", daysAgo: 1, userId: sampleDevotee.id },
        { name: "Sneha Deshmukh", email: "sneha.deshmukh@example.org", phone: "+91 98231 55201", amount: 501, mode: "RAZORPAY", cat: "MANDIR_SEVA", daysAgo: 2 },
        { name: "Prakash Jadhav", email: "prakash.jadhav@example.org", phone: "+91 98231 55202", amount: 2100, mode: "CARD", cat: "POOJA_SEVA", daysAgo: 3 },
        { name: "Anita Kulkarni", email: "anita.kulkarni@example.org", phone: "+91 98231 55203", amount: 1500, mode: "UPI", cat: "GENERAL_FUND", daysAgo: 5 },
        { name: "Mahesh More", email: "mahesh.more@example.org", phone: "+91 98231 55204", amount: 501, mode: "NET_BANKING", cat: "ANNADAN_SEVA", daysAgo: 6 },
        { name: "Pooja Shinde", email: "pooja.shinde@example.org", phone: "+91 98231 55205", amount: 2501, mode: "UPI", cat: "UTSAV_NIDHI", daysAgo: 8 },
        { name: "Sagar Patil", email: "sagar.patil@example.org", phone: "+91 98231 55206", amount: 1000, mode: "UPI", cat: "MANDIR_SEVA", daysAgo: 10 },
        { name: "Divya Gaikwad", email: "divya.gaikwad@example.org", phone: "+91 98231 55207", amount: 751, mode: "RAZORPAY", cat: "POOJA_SEVA", daysAgo: 12 },
        { name: "Vikram Chavan", email: "vikram.chavan@example.org", phone: "+91 98231 55208", amount: 5100, mode: "UPI", cat: "ANNADAN_SEVA", daysAgo: 15 },
        { name: "Sunita Joshi", email: "sunita.joshi@example.org", phone: "+91 98231 55209", amount: 11000, mode: "RAZORPAY", cat: "UTSAV_NIDHI", daysAgo: 19 },
      ];

      for (let i = 0; i < sampleDonors.length; i++) {
        const d = sampleDonors[i];
        const donatedAt = new Date(Date.now() - d.daysAgo * 86400_000);
        const donor = await prisma.donor.create({
          data: {
            fullName: d.name,
            email: d.email,
            phone: d.phone,
            userId: d.userId ?? null,
          },
        });
        const receiptNumber = `SAP-2026-${String(1001 + i).padStart(4, "0")}`;
        const donation = await prisma.donation.create({
          data: {
            receiptNumber,
            donorId: donor.id,
            userId: d.userId ?? null,
            category: d.cat,
            amountPaise: d.amount * 100,
            paymentMode: d.mode,
            status: "SUCCESS",
            transactionId: `pay_dev_${10001 + i}`,
            utrNumber: d.mode === "UPI" ? `UTR635400${100 + i}` : null,
            donatedAt,
          },
        });
        await prisma.paymentTransaction.create({
          data: {
            donationId: donation.id,
            provider: "RAZORPAY",
            orderId: `order_dev_${10001 + i}`,
            paymentId: `pay_dev_${10001 + i}`,
            amountPaise: d.amount * 100,
            status: "CAPTURED",
            verifiedServerSide: true,
            webhookVerified: true,
            verifiedAt: donatedAt,
          },
        });
      }
    }

    const existingVolunteers = await prisma.volunteer.count();
    if (existingVolunteers === 0) {
      const volunteersSeed = [
        { fullName: "Rahul Patil", email: "rahul.patil@example.org", phone: "+91 98220 44551", roleTitle: "Annadan Lead", initiative: "ANNADAN_SEVA", serviceHours: 48, status: "ACTIVE" },
        { fullName: "Sneha Deshmukh", email: "sneha.deshmukh@example.org", phone: "+91 98231 55201", roleTitle: "Pooja & Decor Sevadhari", initiative: "TEMPLE_SEVA", serviceHours: 36, status: "ACTIVE" },
        { fullName: "Sagar Patil", email: "sagar.patil@example.org", phone: "+91 98231 55206", roleTitle: "Blood Camp Coordinator", initiative: "BLOOD_DONATION", serviceHours: 24, status: "ACTIVE" },
        { fullName: "Anita Kulkarni", email: "anita.kulkarni@example.org", phone: "+91 98231 55203", roleTitle: "Vidya Sahayya Mentor", initiative: "EDUCATION_SUPPORT", serviceHours: 32, status: "ACTIVE" },
        { fullName: "Kiran Bhosale", email: "kiran.bhosale@example.org", phone: "+91 98231 55210", roleTitle: "Palkhi Crowd Sevadhari", initiative: "EVENT_SUPPORT", serviceHours: 14, status: "PENDING" },
      ];
      for (const v of volunteersSeed) {
        const vol = await prisma.volunteer.create({ data: v });
        await prisma.volunteerActivity.create({
          data: {
            volunteerId: vol.id,
            title: `${v.roleTitle} Weekly Seva`,
            hoursLogged: 4,
            notes: "Thursday Mahaprasad & evening Aarti coordination",
            verifiedById: superAdmin.id,
          },
        });
      }
    }

    const existingViews = await prisma.pageViewLog.count();
    if (existingViews === 0) {
      const paths = [
        { path: "/", title: "Home", weight: 42 },
        { path: "/events", title: "Events & Utsav", weight: 28 },
        { path: "/gallery", title: "Gallery", weight: 24 },
        { path: "/donate", title: "Donations", weight: 20 },
        { path: "/math-information", title: "Math Information", weight: 18 },
        { path: "/darshan-aarti", title: "Darshan & Aarti", weight: 16 },
        { path: "/seva", title: "Seva", weight: 14 },
        { path: "/contact", title: "Contact Us", weight: 12 },
      ];
      const batch: Array<{ path: string; pageTitle: string; visitorKey: string; isNewVisitor: boolean; viewedAt: Date }> = [];
      for (let day = 0; day < 180; day++) {
        const baseDate = new Date(Date.now() - day * 86400_000);
        const wave = 1 + Math.sin(day / 2.5) * 0.35 + ((180 - day) / 180) * 0.5;
        for (const p of paths) {
          const hits = Math.max(1, Math.round((p.weight / 18) * wave));
          for (let h = 0; h < hits; h++) {
            batch.push({
              path: p.path,
              pageTitle: p.title,
              visitorKey: `dev-visitor-${(day * 5 + h) % 65}`,
              isNewVisitor: (day + h) % 3 !== 0,
              viewedAt: new Date(baseDate.getTime() - h * 1800_000),
            });
          }
        }
      }
      await prisma.pageViewLog.createMany({ data: batch });
    }

    const existingNotifs = await prisma.notification.count();
    if (existingNotifs === 0) {
      await prisma.notification.createMany({
        data: [
          {
            title: "New Donation Received",
            message: "Sunita Joshi contributed ₹11,000 toward Utsav Nidhi.",
            type: "DONATION",
            linkUrl: "/admin/donations",
            isRead: false,
          },
          {
            title: "New Volunteer Registered",
            message: "Kiran Bhosale applied for Palkhi Crowd Sevadhari.",
            type: "VOLUNTEER",
            linkUrl: "/admin/sevabhav",
            isRead: false,
          },
          {
            title: "Upcoming Palkhi Sohala",
            message: "Shri Swami Maharaj Palkhi Sohala scheduled for Dec 27, 2026.",
            type: "EVENT",
            linkUrl: "/admin/events",
            isRead: false,
          },
        ],
      });
    }

    const existingMsgs = await prisma.contactMessage.count();
    if (existingMsgs === 0) {
      await prisma.contactMessage.create({
        data: {
          fullName: "Prashant Kulkarni",
          email: "prashant.k@example.org",
          phone: "+91 98501 22334",
          subject: "Thursday Abhishek Seva Timing Inquiry",
          message: "Shri Swami Samarth. Could you share the morning Abhishek slot availability for this Thursday?",
          status: "NEW",
        },
      });
    }
  }

  console.log("Database seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
