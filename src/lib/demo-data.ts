export interface DemoBuilding {
  id: string;
  code: string;
  name: string;
  type: string;
  floors: number;
  latitude: number;
  longitude: number;
  openIssues: number;
  resolvedIssues: number;
  healthPct: number;
}

export interface DemoIssue {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  categoryName: string;
  categorySlug: string;
  categoryColor: string;
  buildingId: string;
  buildingName: string;
  buildingCode: string;
  floor: string;
  locationDetail: string;
  latitude: number;
  longitude: number;
  status: "SUBMITTED" | "UNDER_REVIEW" | "ASSIGNED" | "IN_PROGRESS" | "AWAITING_VERIFICATION" | "RESOLVED" | "REOPENED";
  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  urgency: "LOW" | "MEDIUM" | "HIGH" | "EMERGENCY";
  priorityScore: number;
  priorityReasons: string[];
  supporterCount: number;
  reporterName: string;
  assignedStaff?: string;
  createdAt: string;
  resolvedAt?: string;
}

// Clearly labelled sample coordinates around Alliance University, Anekal, Bengaluru
export const DEMO_BUILDINGS: DemoBuilding[] = [
  { id: "b-ab1", code: "AB-1", name: "Academic Block 1 (Engineering)", type: "Academic", floors: 5, latitude: 12.7306, longitude: 77.7069, openIssues: 5, resolvedIssues: 14, healthPct: 82 },
  { id: "b-ab2", code: "AB-2", name: "Academic Block 2 (Business)", type: "Academic", floors: 4, latitude: 12.7314, longitude: 77.7078, openIssues: 3, resolvedIssues: 11, healthPct: 91 },
  { id: "b-lib", code: "LIB", name: "Central Library", type: "Library", floors: 3, latitude: 12.7301, longitude: 77.7082, openIssues: 2, resolvedIssues: 9, healthPct: 94 },
  { id: "b-h1", code: "HST-A", name: "Hostel Block A (Boys)", type: "Hostel", floors: 6, latitude: 12.7292, longitude: 77.7064, openIssues: 6, resolvedIssues: 16, healthPct: 74 },
  { id: "b-h2", code: "HST-B", name: "Hostel Block B (Girls)", type: "Hostel", floors: 6, latitude: 12.7294, longitude: 77.7091, openIssues: 3, resolvedIssues: 12, healthPct: 88 },
  { id: "b-aud", code: "AUD", name: "University Auditorium", type: "Academic", floors: 2, latitude: 12.7319, longitude: 77.7066, openIssues: 2, resolvedIssues: 7, healthPct: 90 },
  { id: "b-fc", code: "FC", name: "Food Court & Student Center", type: "Utility", floors: 2, latitude: 12.7302, longitude: 77.7058, openIssues: 4, resolvedIssues: 8, healthPct: 76 },
  { id: "b-sp", code: "SPT", name: "Sports Complex", type: "Sports", floors: 2, latitude: 12.7287, longitude: 77.7076, openIssues: 1, resolvedIssues: 6, healthPct: 96 },
];

export const DEMO_ISSUES: DemoIssue[] = [
  {
    id: "demo-1",
    ticketNumber: "CF-26-10412",
    title: "High-voltage corridor panel sparking intermittently",
    description: "Electrical distribution box near Lab 302 sparks when air conditioning kicks in. Needs urgent inspection.",
    categoryName: "Electrical",
    categorySlug: "electrical",
    categoryColor: "#f59e0b",
    buildingId: "b-ab1",
    buildingName: "Academic Block 1 (Engineering)",
    buildingCode: "AB-1",
    floor: "3rd Floor",
    locationDetail: "East Wing Corridor near Lab 302",
    latitude: 12.7307,
    longitude: 77.7071,
    status: "IN_PROGRESS",
    priority: "CRITICAL",
    urgency: "EMERGENCY",
    priorityScore: 95,
    priorityReasons: ["Marked as emergency urgency by reporter", "Critical utility/safety category impact", "18 supporters confirming this issue"],
    supporterCount: 18,
    reporterName: "Aarav Sharma",
    assignedStaff: "Rajesh Kumar",
    createdAt: new Date(Date.now() - 4 * 3600000).toISOString(),
  },
  {
    id: "demo-2",
    ticketNumber: "CF-26-10409",
    title: "Wi-Fi dead zone across Hostel A 4th floor",
    description: "Eduroam drops every 3 minutes in rooms 401-418, affecting evening online exams and submissions.",
    categoryName: "Internet and Wi-Fi",
    categorySlug: "internet-and-wifi",
    categoryColor: "#0ea5e9",
    buildingId: "b-h1",
    buildingName: "Hostel Block A (Boys)",
    buildingCode: "HST-A",
    floor: "4th Floor",
    locationDetail: "Rooms 401 - 418",
    latitude: 12.7293,
    longitude: 77.7065,
    status: "ASSIGNED",
    priority: "HIGH",
    urgency: "HIGH",
    priorityScore: 78,
    priorityReasons: ["High urgency reported", "24 students/staff affected (widespread)", "Located in high-traffic hostel zone"],
    supporterCount: 24,
    reporterName: "Rohan Nair",
    assignedStaff: "Vikram IT Team",
    createdAt: new Date(Date.now() - 18 * 3600000).toISOString(),
  },
  {
    id: "demo-3",
    ticketNumber: "CF-26-10398",
    title: "Water seepage from washroom ceiling on 2nd floor",
    description: "Steady dripping onto corridor tiles creating a slip hazard outside seminar hall.",
    categoryName: "Water and Plumbing",
    categorySlug: "water-and-plumbing",
    categoryColor: "#06b6d4",
    buildingId: "b-fc",
    buildingName: "Food Court & Student Center",
    buildingCode: "FC",
    floor: "2nd Floor",
    locationDetail: "North Washroom Entry",
    latitude: 12.7303,
    longitude: 77.7059,
    status: "UNDER_REVIEW",
    priority: "HIGH",
    urgency: "HIGH",
    priorityScore: 72,
    priorityReasons: ["High urgency reported", "Critical utility/safety category impact", "Unresolved for over 36 hours"],
    supporterCount: 11,
    reporterName: "Ananya Reddy",
    createdAt: new Date(Date.now() - 40 * 3600000).toISOString(),
  },
  {
    id: "demo-4",
    ticketNumber: "CF-26-10387",
    title: "Wheelchair ramp handrail loose at library entrance",
    description: "Right-hand steel rail wobbles noticeably when bearing weight near the main glass door.",
    categoryName: "Accessibility",
    categorySlug: "accessibility",
    categoryColor: "#8b5cf6",
    buildingId: "b-lib",
    buildingName: "Central Library",
    buildingCode: "LIB",
    floor: "Ground Floor",
    locationDetail: "Main Entrance Ramp",
    latitude: 12.7301,
    longitude: 77.7083,
    status: "AWAITING_VERIFICATION",
    priority: "HIGH",
    urgency: "HIGH",
    priorityScore: 74,
    priorityReasons: ["Critical utility/safety category impact", "Located in high-traffic library zone"],
    supporterCount: 9,
    reporterName: "Meera Krishnan",
    assignedStaff: "Suresh Civil",
    createdAt: new Date(Date.now() - 26 * 3600000).toISOString(),
  },
  {
    id: "demo-5",
    ticketNumber: "CF-26-10374",
    title: "HDMI projector flickering during morning lectures",
    description: "Screen goes blank every 10 minutes in Room 204 during PowerPoint presentations.",
    categoryName: "Classroom Equipment",
    categorySlug: "classroom-equipment",
    categoryColor: "#6366f1",
    buildingId: "b-ab2",
    buildingName: "Academic Block 2 (Business)",
    buildingCode: "AB-2",
    floor: "2nd Floor",
    locationDetail: "Lecture Hall 204",
    latitude: 12.7315,
    longitude: 77.7077,
    status: "RESOLVED",
    priority: "MEDIUM",
    urgency: "MEDIUM",
    priorityScore: 46,
    priorityReasons: ["Standard medium urgency", "Located in high-traffic academic zone"],
    supporterCount: 6,
    reporterName: "Karthik Gowda",
    assignedStaff: "Vikram IT Team",
    createdAt: new Date(Date.now() - 96 * 3600000).toISOString(),
    resolvedAt: new Date(Date.now() - 62 * 3600000).toISOString(),
  },
  {
    id: "demo-6",
    ticketNumber: "CF-26-10361",
    title: "Overflowing recycling bins behind food court",
    description: "Bins have not been cleared since yesterday evening near the outdoor seating area.",
    categoryName: "Cleanliness",
    categorySlug: "cleanliness",
    categoryColor: "#10b981",
    buildingId: "b-fc",
    buildingName: "Food Court & Student Center",
    buildingCode: "FC",
    floor: "Ground Floor",
    locationDetail: "Outdoor Seating Rear Exit",
    latitude: 12.7300,
    longitude: 77.7057,
    status: "RESOLVED",
    priority: "LOW",
    urgency: "LOW",
    priorityScore: 28,
    priorityReasons: ["Low urgency impact"],
    supporterCount: 4,
    reporterName: "Priya Menon",
    assignedStaff: "Facility Hygiene Crew",
    createdAt: new Date(Date.now() - 72 * 3600000).toISOString(),
    resolvedAt: new Date(Date.now() - 60 * 3600000).toISOString(),
  },
];

export const DEMO_TRENDS = [
  { day: "Mon", reported: 12, resolved: 9 },
  { day: "Tue", reported: 19, resolved: 15 },
  { day: "Wed", reported: 14, resolved: 16 },
  { day: "Thu", reported: 17, resolved: 14 },
  { day: "Fri", reported: 22, resolved: 19 },
  { day: "Sat", reported: 9, resolved: 11 },
  { day: "Sun", reported: 7, resolved: 8 },
];
