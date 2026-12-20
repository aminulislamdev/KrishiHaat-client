// Fixed lists shared by forms, filters and badges.

// All 64 districts of Bangladesh, alphabetical.
export const DISTRICTS = [
  "Bagerhat", "Bandarban", "Barguna", "Barishal", "Bhola", "Bogura",
  "Brahmanbaria", "Chandpur", "Chapainawabganj", "Chattogram", "Chuadanga",
  "Cox's Bazar", "Cumilla", "Dhaka", "Dinajpur", "Faridpur", "Feni",
  "Gaibandha", "Gazipur", "Gopalganj", "Habiganj", "Jamalpur", "Jashore",
  "Jhalokati", "Jhenaidah", "Joypurhat", "Khagrachhari", "Khulna",
  "Kishoreganj", "Kurigram", "Kushtia", "Lakshmipur", "Lalmonirhat",
  "Madaripur", "Magura", "Manikganj", "Meherpur", "Moulvibazar",
  "Munshiganj", "Mymensingh", "Naogaon", "Narail", "Narayanganj",
  "Narsingdi", "Natore", "Netrokona", "Nilphamari", "Noakhali", "Pabna",
  "Panchagarh", "Patuakhali", "Pirojpur", "Rajbari", "Rajshahi", "Rangamati",
  "Rangpur", "Satkhira", "Shariatpur", "Sherpur", "Sirajganj", "Sunamganj",
  "Sylhet", "Tangail", "Thakurgaon",
] as const;

export const CROP_CATEGORIES = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
] as const;

export const BATCH_STATUSES = ["open", "dispatched", "delivered", "cancelled"] as const;

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "dispatched",
  "delivered",
  "failed",
  "cancelled",
] as const;

export const PAYMENT_STATUSES = ["unpaid", "paid", "refund_pending"] as const;

export const PAYMENT_RECORD_STATUSES = ["VALID", "FAILED", "CANCELLED"] as const;

// Options for the batches page sort dropdown.
export const BATCH_SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "harvest-soonest", label: "Harvest Date: Soonest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
] as const;

// The dashboard route for each role.
const DASHBOARD_BY_ROLE: Record<string, string> = {
  user: "/dashboard/user",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
};

// Safe lookup: an unknown or missing role falls back to the buyer dashboard.
export const dashboardFor = (role?: string | null) =>
  DASHBOARD_BY_ROLE[role ?? "user"] ?? DASHBOARD_BY_ROLE.user;
