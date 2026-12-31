import { PrismaClient, IssueStatus, UrgencyLevel, Role, NotificationType } from "@prisma/client";
import bcrypt from "bcryptjs";
import { calculatePriority } from "../src/lib/priority";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Campus Fix database for Alliance University, Bengaluru...");

  // 1. Campus
  const campus = await prisma.campus.upsert({
    where: { code: "ALLIANCE-BLR" },
    update: {},
    create: {
      code: "ALLIANCE-BLR",
      name: "Alliance University, Bengaluru",
      city: "Bengaluru",
      country: "India",
      latitude: 12.7303,
      longitude: 77.7074,
      isDefault: true,
    },
  });

  // 2. Buildings (clearly labelled sample coordinates)
  const buildingData = [
    { code: "AB-1", name: "Academic Block 1 (Engineering)", type: "Academic", floors: 5, latitude: 12.7306, longitude: 77.7069, description: "Sample location: School of Engineering & Computer Science labs." },
    { code: "AB-2", name: "Academic Block 2 (Business)", type: "Academic", floors: 4, latitude: 12.7314, longitude: 77.7078, description: "Sample location: School of Business lecture halls and faculty offices." },
    { code: "LIB", name: "Central Library", type: "Library", floors: 3, latitude: 12.7301, longitude: 77.7082, description: "Sample location: Digital library, study pods, and archives." },
    { code: "HST-A", name: "Hostel Block A (Boys)", type: "Hostel", floors: 6, latitude: 12.7292, longitude: 77.7064, description: "Sample location: Student residence block A with dining hall." },
    { code: "HST-B", name: "Hostel Block B (Girls)", type: "Hostel", floors: 6, latitude: 12.7294, longitude: 77.7091, description: "Sample location: Student residence block B." },
    { code: "AUD", name: "University Auditorium", type: "Academic", floors: 2, latitude: 12.7319, longitude: 77.7066, description: "Sample location: Convocation & cultural auditorium." },
    { code: "FC", name: "Food Court & Student Center", type: "Utility", floors: 2, latitude: 12.7302, longitude: 77.7058, description: "Sample location: Dining court, student clubs, and stationery." },
    { code: "SPT", name: "Sports Complex", type: "Sports", floors: 2, latitude: 12.7287, longitude: 77.7076, description: "Sample location: Indoor badminton courts, gym, and outdoor track." },
  ];

  const buildings: Record<string, { id: string; code: string; name: string; type: string; latitude: number; longitude: number }> = {};
  for (const b of buildingData) {
    const rec = await prisma.building.upsert({
      where: { campusId_code: { campusId: campus.id, code: b.code } },
      update: { name: b.name, type: b.type, floors: b.floors },
      create: { ...b, campusId: campus.id, isSample: true },
    });
    buildings[b.code] = rec;
  }

  // 3. Categories (exact 10 requested)
  const categoryData = [
    { slug: "electrical", name: "Electrical", icon: "Zap", color: "#f59e0b", impactWeight: 5, defaultSlaHours: 12, description: "Power outages, sockets, lighting, panels, AC wiring" },
    { slug: "water-and-plumbing", name: "Water and Plumbing", icon: "Droplets", color: "#06b6d4", impactWeight: 4, defaultSlaHours: 18, description: "Leaks, taps, drinking water, washrooms, drainage" },
    { slug: "internet-and-wifi", name: "Internet and Wi-Fi", icon: "Wifi", color: "#0ea5e9", impactWeight: 3, defaultSlaHours: 24, description: "Campus Wi-Fi, LAN ports, Eduroam, access points" },
    { slug: "cleanliness", name: "Cleanliness", icon: "Sparkles", color: "#10b981", impactWeight: 2, defaultSlaHours: 24, description: "Housekeeping, waste bins, restrooms, corridors" },
    { slug: "furniture", name: "Furniture", icon: "Armchair", color: "#f97316", impactWeight: 1, defaultSlaHours: 72, description: "Desks, chairs, whiteboards, doors, cupboards" },
    { slug: "classroom-equipment", name: "Classroom Equipment", icon: "Projector", color: "#6366f1", impactWeight: 2, defaultSlaHours: 24, description: "Projectors, microphones, smart boards, HDMI cables" },
    { slug: "accessibility", name: "Accessibility", icon: "Accessibility", color: "#8b5cf6", impactWeight: 5, defaultSlaHours: 16, description: "Ramps, elevators, handrails, braille signage, tactile paths" },
    { slug: "hostel-maintenance", name: "Hostel Maintenance", icon: "Building2", color: "#ec4899", impactWeight: 3, defaultSlaHours: 36, description: "Rooms, geysers, laundry, hostel security doors" },
    { slug: "transport", name: "Transport", icon: "Bus", color: "#14b8a6", impactWeight: 3, defaultSlaHours: 24, description: "Campus shuttles, bus stops, parking lighting, signage" },
    { slug: "other", name: "Other", icon: "HelpCircle", color: "#64748b", impactWeight: 1, defaultSlaHours: 48, description: "General campus improvement requests" },
  ];

  const categories: Record<string, { id: string; slug: string; impactWeight: number }> = {};
  for (const c of categoryData) {
    const rec = await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, color: c.color, icon: c.icon, impactWeight: c.impactWeight },
      create: c,
    });
    categories[c.slug] = rec;
  }

  // 4. Users (Student, Maintenance Staff, Admin)
  const passwordHash = await bcrypt.hash("CampusFix@2026", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@campusfix.edu" },
    update: {},
    create: {
      email: "admin@campusfix.edu",
      name: "Dr. Kavita Rao",
      role: Role.ADMIN,
      department: "Campus Operations",
      passwordHash,
      preference: { create: { language: "en", voiceLanguage: "en-IN", defaultCampusId: campus.id } },
    },
  });

  const staffElec = await prisma.user.upsert({
    where: { email: "rajesh.staff@campusfix.edu" },
    update: {},
    create: {
      email: "rajesh.staff@campusfix.edu",
      name: "Rajesh Kumar",
      role: Role.STAFF,
      department: "Electrical & HVAC",
      passwordHash,
      preference: { create: { language: "kn", voiceLanguage: "kn-IN", defaultCampusId: campus.id } },
    },
  });

  const staffIt = await prisma.user.upsert({
    where: { email: "vikram.it@campusfix.edu" },
    update: {},
    create: {
      email: "vikram.it@campusfix.edu",
      name: "Vikram IT Team",
      role: Role.STAFF,
      department: "Network & AV Systems",
      passwordHash,
      preference: { create: { language: "en", voiceLanguage: "en-IN", defaultCampusId: campus.id } },
    },
  });

  const student1 = await prisma.user.upsert({
    where: { email: "aarav.student@campusfix.edu" },
    update: {},
    create: {
      email: "aarav.student@campusfix.edu",
      name: "Aarav Sharma",
      role: Role.STUDENT,
      department: "B.Tech CSE",
      studentId: "AU-2024-CSE-042",
      passwordHash,
      preference: { create: { language: "hi", voiceLanguage: "hi-IN", defaultCampusId: campus.id } },
    },
  });

  const student2 = await prisma.user.upsert({
    where: { email: "ananya.student@campusfix.edu" },
    update: {},
    create: {
      email: "ananya.student@campusfix.edu",
      name: "Ananya Reddy",
      role: Role.STUDENT,
      department: "BBA Honours",
      studentId: "AU-2025-BBA-118",
      passwordHash,
      preference: { create: { language: "en", voiceLanguage: "en-IN", defaultCampusId: campus.id } },
    },
  });

  // 5. Realistic issues across all statuses
  const seedIssues = [
    {
      ticketNumber: "CF-26-10001",
      title: "High-voltage corridor panel sparking intermittently",
      description: "Electrical distribution box near Lab 302 sparks when air conditioning kicks in. Corridor lights flicker every few minutes.",
      buildingCode: "AB-1",
      categorySlug: "electrical",
      floor: "3rd Floor",
      locationDetail: "East Wing Corridor near Lab 302",
      status: IssueStatus.IN_PROGRESS,
      urgency: UrgencyLevel.EMERGENCY,
      isImmediateDanger: true,
      supporterCount: 16,
      hoursAgo: 5,
      reporterId: student1.id,
      staffId: staffElec.id,
      note: "Isolated breaker and replacing damaged busbar terminal.",
    },
    {
      ticketNumber: "CF-26-10002",
      title: "Wi-Fi dead zone across Hostel A 4th floor",
      description: "Eduroam disconnects every 3 minutes in rooms 401-418, severely disrupting evening lectures and assignments.",
      buildingCode: "HST-A",
      categorySlug: "internet-and-wifi",
      floor: "4th Floor",
      locationDetail: "Rooms 401 - 418",
      status: IssueStatus.ASSIGNED,
      urgency: UrgencyLevel.HIGH,
      isImmediateDanger: false,
      supporterCount: 22,
      hoursAgo: 18,
      reporterId: student1.id,
      staffId: staffIt.id,
      note: "Access point AP-HA-04 rebooted; replacement PoE injector scheduled.",
    },
    {
      ticketNumber: "CF-26-10003",
      title: "Water seepage from washroom ceiling on 2nd floor",
      description: "Continuous dripping onto corridor tiles outside the dining area causing a slip hazard for students.",
      buildingCode: "FC",
      categorySlug: "water-and-plumbing",
      floor: "2nd Floor",
      locationDetail: "North Washroom Entrance",
      status: IssueStatus.UNDER_REVIEW,
      urgency: UrgencyLevel.HIGH,
      isImmediateDanger: false,
      supporterCount: 11,
      hoursAgo: 40,
      reporterId: student2.id,
    },
    {
      ticketNumber: "CF-26-10004",
      title: "Wheelchair ramp handrail loose at library entrance",
      description: "Right-hand steel rail wobbles noticeably when bearing weight near the main glass entrance door.",
      buildingCode: "LIB",
      categorySlug: "accessibility",
      floor: "Ground Floor",
      locationDetail: "Main Entrance Ramp",
      status: IssueStatus.AWAITING_VERIFICATION,
      urgency: UrgencyLevel.HIGH,
      isImmediateDanger: false,
      supporterCount: 9,
      hoursAgo: 28,
      reporterId: student2.id,
      staffId: staffElec.id,
      note: "Anchor bolts replaced and rail load-tested. Ready for admin verification.",
    },
    {
      ticketNumber: "CF-26-10005",
      title: "HDMI projector flickering during morning lectures",
      description: "Display turns blank intermittently in Lecture Hall 204 during slides and video playback.",
      buildingCode: "AB-2",
      categorySlug: "classroom-equipment",
      floor: "2nd Floor",
      locationDetail: "Lecture Hall 204",
      status: IssueStatus.RESOLVED,
      urgency: UrgencyLevel.MEDIUM,
      isImmediateDanger: false,
      supporterCount: 6,
      hoursAgo: 96,
      resolvedHoursAgo: 70,
      reporterId: student2.id,
      staffId: staffIt.id,
      note: "Replaced faulty wall-plate HDMI coupler and tested 1080p signal.",
    },
    {
      ticketNumber: "CF-26-10006",
      title: "Broken desk hinge in Seminar Room 108",
      description: "Three student chairs in the front row have loose armrests and wobbly bases.",
      buildingCode: "AB-2",
      categorySlug: "furniture",
      floor: "1st Floor",
      locationDetail: "Seminar Room 108",
      status: IssueStatus.SUBMITTED,
      urgency: UrgencyLevel.LOW,
      isImmediateDanger: false,
      supporterCount: 3,
      hoursAgo: 8,
      reporterId: student1.id,
    },
    {
      ticketNumber: "CF-26-10007",
      title: "Overflowing waste bins near outdoor food court",
      description: "Recycling bins behind the juice stall have been full since yesterday evening.",
      buildingCode: "FC",
      categorySlug: "cleanliness",
      floor: "Ground Floor",
      locationDetail: "Outdoor Seating Rear Exit",
      status: IssueStatus.RESOLVED,
      urgency: UrgencyLevel.LOW,
      isImmediateDanger: false,
      supporterCount: 4,
      hoursAgo: 72,
      resolvedHoursAgo: 62,
      reporterId: student2.id,
      staffId: staffElec.id,
    },
    {
      ticketNumber: "CF-26-10008",
      title: "Solar water heater pressure drop in Hostel B",
      description: "Hot water stops flowing after 7:30 AM on floors 4 and 5.",
      buildingCode: "HST-B",
      categorySlug: "hostel-maintenance",
      floor: "5th Floor",
      locationDetail: "West Wing Bathrooms",
      status: IssueStatus.REOPENED,
      urgency: UrgencyLevel.HIGH,
      isImmediateDanger: false,
      supporterCount: 14,
      hoursAgo: 82,
      reporterId: student2.id,
      staffId: staffElec.id,
      note: "Pressure returned briefly but dropped again next morning; reopened for valve replacement.",
    },
    {
      ticketNumber: "CF-26-10009",
      title: "Shuttle bus stop shelter light out near South Gate",
      description: "Evening shuttle waiting area is completely dark after 6:30 PM.",
      buildingCode: "SPT",
      categorySlug: "transport",
      floor: "Ground Floor",
      locationDetail: "South Gate Shuttle Bay",
      status: IssueStatus.RESOLVED,
      urgency: UrgencyLevel.MEDIUM,
      isImmediateDanger: false,
      supporterCount: 8,
      hoursAgo: 120,
      resolvedHoursAgo: 100,
      reporterId: student1.id,
      staffId: staffElec.id,
    },
    {
      ticketNumber: "CF-26-10010",
      title: "Auditorium stage mic receiver battery latch damaged",
      description: "Wireless mic #2 cuts out during rehearsal unless taped shut.",
      buildingCode: "AUD",
      categorySlug: "classroom-equipment",
      floor: "1st Floor",
      locationDetail: "Main Stage AV Booth",
      status: IssueStatus.IN_PROGRESS,
      urgency: UrgencyLevel.MEDIUM,
      isImmediateDanger: false,
      supporterCount: 5,
      hoursAgo: 20,
      reporterId: student1.id,
      staffId: staffIt.id,
    },
  ];

  for (const item of seedIssues) {
    const existing = await prisma.issue.findUnique({ where: { ticketNumber: item.ticketNumber } });
    if (existing) continue;

    const bld = buildings[item.buildingCode];
    const cat = categories[item.categorySlug];
    const prio = calculatePriority({
      urgency: item.urgency,
      categorySlug: cat.slug,
      categoryImpactWeight: cat.impactWeight,
      supporterCount: item.supporterCount,
      hoursUnresolved: item.hoursAgo,
      buildingType: bld.type,
      isImmediateDanger: item.isImmediateDanger,
      reopenedCount: item.status === IssueStatus.REOPENED ? 1 : 0,
    });

    const createdAt = new Date(Date.now() - item.hoursAgo * 3600000);
    const resolvedAt = item.resolvedHoursAgo
      ? new Date(Date.now() - item.resolvedHoursAgo * 3600000)
      : null;

    const issue = await prisma.issue.create({
      data: {
        ticketNumber: item.ticketNumber,
        title: item.title,
        description: item.description,
        originalLanguage: "en",
        campusId: campus.id,
        buildingId: bld.id,
        categoryId: cat.id,
        reporterId: item.reporterId,
        floor: item.floor,
        locationDetail: item.locationDetail,
        latitude: bld.latitude + (Math.random() - 0.5) * 0.0004,
        longitude: bld.longitude + (Math.random() - 0.5) * 0.0004,
        status: item.status,
        urgency: item.urgency,
        priority: prio.level,
        priorityScore: prio.score,
        priorityReasons: prio.reasons,
        supporterCount: item.supporterCount,
        isImmediateDanger: item.isImmediateDanger,
        reopenedCount: item.status === IssueStatus.REOPENED ? 1 : 0,
        createdAt,
        resolvedAt,
        verifiedAt: resolvedAt,
      },
    });

    await prisma.statusHistory.create({
      data: {
        issueId: issue.id,
        changedById: item.reporterId,
        fromStatus: null,
        toStatus: IssueStatus.SUBMITTED,
        note: "Issue reported via Campus Fix portal.",
        createdAt,
      },
    });

    if (item.status !== IssueStatus.SUBMITTED) {
      await prisma.statusHistory.create({
        data: {
          issueId: issue.id,
          changedById: admin.id,
          fromStatus: IssueStatus.SUBMITTED,
          toStatus: item.status,
          note: item.note ?? `Moved to ${item.status}.`,
          createdAt: new Date(createdAt.getTime() + 2 * 3600000),
        },
      });
    }

    if (item.staffId) {
      await prisma.assignment.create({
        data: {
          issueId: issue.id,
          staffId: item.staffId,
          assignedById: admin.id,
          note: "Assigned based on building zone and category expertise.",
          isActive: true,
        },
      });

      if (item.note) {
        await prisma.workNote.create({
          data: {
            issueId: issue.id,
            authorId: item.staffId,
            content: item.note,
            isInternal: false,
          },
        });
      }
    }

    await prisma.notification.create({
      data: {
        userId: item.reporterId,
        issueId: issue.id,
        type: item.status === IssueStatus.RESOLVED ? NotificationType.RESOLVED : NotificationType.STATUS_CHANGE,
        title: `${item.ticketNumber} updated`,
        message: `${item.title} is now ${item.status.replaceAll("_", " ")}.`,
        isRead: item.status === IssueStatus.RESOLVED,
      },
    });
  }

  console.log("Seed complete!");
  console.log("Demo Accounts (password: CampusFix@2026):");
  console.log("  Admin:   admin@campusfix.edu");
  console.log("  Staff:   rajesh.staff@campusfix.edu | vikram.it@campusfix.edu");
  console.log("  Student: aarav.student@campusfix.edu | ananya.student@campusfix.edu");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
