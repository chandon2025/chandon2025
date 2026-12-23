import type { LucideIcon } from "lucide-react";
import {
  Backpack,
  BookOpen,
  Headphones,
  KeyRound,
  Laptop,
  Watch,
} from "lucide-react";

export type ItemKind = "lost" | "found";
export type ItemTone = "blue" | "mint" | "peach" | "lilac";
export type ItemStatus = "Open" | "Matched" | "Resolved";
export type ClaimStatus = "Pending" | "Under review" | "Approved" | "Rejected";

export interface CampusItem {
  id: string;
  name: string;
  category: string;
  location: string;
  date: string;
  description: string;
  kind: ItemKind;
  status: ItemStatus;
  tone: ItemTone;
  icon: LucideIcon;
  initials: string;
}

export interface ActivityEntry {
  initials: string;
  name: string;
  action: string;
  item: string;
  time: string;
  tone: ItemTone;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  icon: LucideIcon;
  tone: ItemTone;
  unread: boolean;
}

export interface ClaimRecord {
  id: string;
  person: string;
  initials: string;
  tone: ItemTone;
  item: string;
  itemId: string;
  date: string;
  status: ClaimStatus;
  proof: string;
}

export interface SuggestionPair {
  lostId: string;
  foundId: string;
  note: string;
}

export interface StudentRow {
  name: string;
  initials: string;
  email: string;
  joined: string;
  reports: number;
  status: "Active" | "Review";
}

export const campusItems: CampusItem[] = [
  {
    id: "UL-2048",
    name: "Sony wireless headphones",
    category: "Electronics",
    location: "Library · 2nd floor",
    date: "Today, 10:24 AM",
    description:
      "Black over-ear headphones with a soft carrying pouch. Last seen near the quiet study area.",
    kind: "lost",
    status: "Open",
    tone: "blue",
    icon: Headphones,
    initials: "MC",
  },
  {
    id: "UL-2047",
    name: "Canvas backpack",
    category: "Bags",
    location: "North Hall · Room 204",
    date: "Today, 9:42 AM",
    description:
      "Olive canvas backpack with a small stitched mountain patch on the front.",
    kind: "found",
    status: "Matched",
    tone: "mint",
    icon: Backpack,
    initials: "JR",
  },
  {
    id: "UL-2046",
    name: "Silver keyring",
    category: "Keys",
    location: "Student Center · Café",
    date: "Yesterday, 4:18 PM",
    description:
      "Two silver keys on a round blue enamel keyring. Turned in to the welcome desk.",
    kind: "found",
    status: "Open",
    tone: "peach",
    icon: KeyRound,
    initials: "AL",
  },
  {
    id: "UL-2045",
    name: "MacBook Air charger",
    category: "Electronics",
    location: "Science Building · Lab 3",
    date: "Yesterday, 2:06 PM",
    description:
      "White 35W USB-C adapter with a short braided cable.",
    kind: "lost",
    status: "Open",
    tone: "lilac",
    icon: Laptop,
    initials: "SK",
  },
  {
    id: "UL-2044",
    name: "Analog wristwatch",
    category: "Accessories",
    location: "East Quad · Bench 6",
    date: "Mon, May 18",
    description:
      "Small silver watch with a dark navy leather band and cream face.",
    kind: "found",
    status: "Open",
    tone: "blue",
    icon: Watch,
    initials: "TN",
  },
  {
    id: "UL-2043",
    name: "Blue study notebook",
    category: "Books & notes",
    location: "Arts Building · Studio B",
    date: "Mon, May 18",
    description:
      "A5 blue notebook with a geometric cover and handwritten lecture notes.",
    kind: "lost",
    status: "Resolved",
    tone: "mint",
    icon: BookOpen,
    initials: "DP",
  },
  {
    id: "UL-2042",
    name: "Wireless earbuds case",
    category: "Electronics",
    location: "West Gym · Locker area",
    date: "Sun, May 17",
    description:
      "Matte white charging case with a tiny star sticker on the lid.",
    kind: "lost",
    status: "Matched",
    tone: "peach",
    icon: Headphones,
    initials: "RB",
  },
  {
    id: "UL-2041",
    name: "Black daypack",
    category: "Bags",
    location: "Engineering · Atrium",
    date: "Sun, May 17",
    description:
      "Compact black daypack with a bright orange zipper pull.",
    kind: "found",
    status: "Open",
    tone: "lilac",
    icon: Backpack,
    initials: "EV",
  },
];

export const findCampusItem = (id: string): CampusItem | undefined =>
  campusItems.find((item) => item.id === id);

export const recentActivity: ActivityEntry[] = [
  {
    initials: "JR",
    name: "Jordan Rivera",
    action: "found a possible match for",
    item: "Canvas backpack",
    time: "12 min ago",
    tone: "mint",
  },
  {
    initials: "AL",
    name: "Avery Lee",
    action: "submitted a claim on",
    item: "Silver keyring",
    time: "48 min ago",
    tone: "peach",
  },
  {
    initials: "MC",
    name: "Maya Chen",
    action: "reported a lost item",
    item: "Sony wireless headphones",
    time: "2 hours ago",
    tone: "blue",
  },
];

export const initialNotifications: NotificationItem[] = [
  {
    id: "n1",
    title: "A possible match was found",
    detail: "Your lost headphones may match a found item at the Library.",
    time: "12 min ago",
    icon: Headphones,
    tone: "blue",
    unread: true,
  },
  {
    id: "n2",
    title: "New claim request",
    detail: "Avery Lee submitted a claim for the silver keyring.",
    time: "48 min ago",
    icon: KeyRound,
    tone: "peach",
    unread: true,
  },
  {
    id: "n3",
    title: "Your report was updated",
    detail: "The blue study notebook is now marked as resolved.",
    time: "Yesterday",
    icon: BookOpen,
    tone: "mint",
    unread: false,
  },
  {
    id: "n4",
    title: "Welcome to UniLost",
    detail:
      "Your campus community is ready to help reunite you with your things.",
    time: "May 18",
    icon: Backpack,
    tone: "lilac",
    unread: false,
  },
];

export const suggestionPairs: SuggestionPair[] = [
  {
    lostId: "UL-2048",
    foundId: "UL-2042",
    note: "Both describe personal audio devices reported near the library and gym.",
  },
  {
    lostId: "UL-2045",
    foundId: "UL-2047",
    note: "The report mentions a white charging adapter; the found-item post includes a similar accessory detail.",
  },
  {
    lostId: "UL-2043",
    foundId: "UL-2044",
    note: "A recent item report has overlapping campus timing and nearby East Quad activity.",
  },
];

export const sampleClaims: ClaimRecord[] = [
  {
    id: "CL-0148",
    person: "Avery Lee",
    initials: "AL",
    tone: "peach",
    item: "Silver keyring",
    itemId: "UL-2046",
    date: "Today, 11:10 AM",
    status: "Pending",
    proof: "Key description + photo",
  },
  {
    id: "CL-0147",
    person: "Jordan Rivera",
    initials: "JR",
    tone: "mint",
    item: "Canvas backpack",
    itemId: "UL-2047",
    date: "Today, 9:32 AM",
    status: "Under review",
    proof: "Distinctive patch detail",
  },
  {
    id: "CL-0146",
    person: "Maya Chen",
    initials: "MC",
    tone: "blue",
    item: "Blue study notebook",
    itemId: "UL-2043",
    date: "Yesterday",
    status: "Approved",
    proof: "Course notes + cover",
  },
  {
    id: "CL-0145",
    person: "Sam Kim",
    initials: "SK",
    tone: "lilac",
    item: "MacBook Air charger",
    itemId: "UL-2045",
    date: "May 18",
    status: "Rejected",
    proof: "Not enough identifying detail",
  },
];

export const monthlyActivity = [
  { month: "Dec", reports: 45, returns: 25 },
  { month: "Jan", reports: 58, returns: 33 },
  { month: "Feb", reports: 52, returns: 38 },
  { month: "Mar", reports: 72, returns: 47 },
  { month: "Apr", reports: 67, returns: 50 },
  { month: "May", reports: 89, returns: 66 },
];

export const studentRows: StudentRow[] = [
  {
    name: "Maya Chen",
    initials: "MC",
    email: "maya.chen@northbridge.edu",
    joined: "Sep 12, 2023",
    reports: 6,
    status: "Active",
  },
  {
    name: "Jordan Rivera",
    initials: "JR",
    email: "jordan.r@northbridge.edu",
    joined: "Jan 08, 2024",
    reports: 9,
    status: "Active",
  },
  {
    name: "Avery Lee",
    initials: "AL",
    email: "avery.lee@northbridge.edu",
    joined: "Mar 21, 2024",
    reports: 4,
    status: "Active",
  },
  {
    name: "Sam Kim",
    initials: "SK",
    email: "sam.kim@northbridge.edu",
    joined: "Aug 31, 2024",
    reports: 2,
    status: "Review",
  },
];

export const reporterNames: Record<string, string> = {
  MC: "Maya Chen",
  JR: "Jordan Rivera",
  AL: "Avery Lee",
  SK: "Sam Kim",
  TN: "Taylor Nguyen",
  DP: "Devon Patel",
  RB: "Riley Brooks",
  EV: "Elena Vega",
};
