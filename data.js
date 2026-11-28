/* =========================================================
   SHARED SALON DATA, AUTH & LOCALSTORAGE HELPERS
   ========================================================= */

const SALON_SERVICES = [
  {
    id: "srv-1",
    category: "Hair Cuts & Styling",
    name: "Signature Layer Cut & Blow-Dry",
    price: 799,
    duration: 45,
    products: "L'Oréal Professionnel Mythic Oil, Schwarzkopf Heat Protectant"
  },
  {
    id: "srv-2",
    category: "Hair Cuts & Styling",
    name: "Keratin Smooth Hair Spa",
    price: 1899,
    duration: 75,
    products: "Wella Professionals Fusion Mask, Moroccan Argan Serum"
  },
  {
    id: "srv-3",
    category: "Facials & Skincare",
    name: "O3+ Bridal Radiance Clean-Up",
    price: 1499,
    duration: 60,
    products: "O3+ Whitening Peel-Off Mask, Vitamin C Radiance Serum"
  },
  {
    id: "srv-4",
    category: "Facials & Skincare",
    name: "Ayurvedic Kumkumadi Glow Facial",
    price: 1699,
    duration: 65,
    products: "Forest Essentials Kumkumadi Tailam, Pure Rosewater Mist"
  },
  {
    id: "srv-5",
    category: "Manicure/Pedicure",
    name: "Luxury Rose & Shea Spa Pedicure",
    price: 999,
    duration: 50,
    products: "Lotus Herbals Foot Scrub, Shea Butter Cream, CND Polish"
  },
  {
    id: "srv-6",
    category: "Manicure/Pedicure",
    name: "Gel Nail Extensions & Classic Manicure",
    price: 1299,
    duration: 60,
    products: "CND Shellac UV Gel, Cuticle Revitalizer Oil"
  },
  {
    id: "srv-7",
    category: "Bridal Packages",
    name: "Royal HD Bridal Makeover Package",
    price: 14999,
    duration: 210,
    products: "MAC Studio Fix HD, Huda Beauty Palette, Kryolan Fixer"
  },
  {
    id: "srv-8",
    category: "Bridal Packages",
    name: "Pre-Bridal Full Body & Glow Ritual",
    price: 6499,
    duration: 180,
    products: "Kama Ayurveda Ubtan, O3+ Detan Pack, Cold-Pressed Almond Oil"
  }
];

const SALON_STYLISTS = [
  {
    id: "sty-1",
    name: "Ananya Sharma",
    role: "Senior Bridal & Makeup Artist",
    experience: "7 Years Experience",
    rating: 4.9,
    reviewsCount: 142,
    avatar: "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=600&q=80",
    portfolio: [
      "https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=500&q=80",
      "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=500&q=80"
    ],
    testimonials: [
      "Priya K.: Ananya did my engagement makeup and it stayed flawless for 10 hours!",
      "Sneha R.: Super polite and understood the exact natural look I wanted."
    ]
  },
  {
    id: "sty-2",
    name: "Rohan Verma",
    role: "Creative Hair Director",
    experience: "6 Years Experience",
    rating: 4.8,
    reviewsCount: 118,
    avatar: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=600&q=80",
    portfolio: [
      "https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=500&q=80",
      "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=500&q=80"
    ],
    testimonials: [
      "Meera D.: Best layered haircut I have ever gotten in town.",
      "Ritika S.: Gave great advice on maintaining frizz-free hair."
    ]
  },
  {
    id: "sty-3",
    name: "Kavita Nair",
    role: "Lead Esthetician & Skincare Specialist",
    experience: "5 Years Experience",
    rating: 4.9,
    reviewsCount: 96,
    avatar: "https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?auto=format&fit=crop&w=600&q=80",
    portfolio: [
      "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=500&q=80",
      "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=500&q=80"
    ],
    testimonials: [
      "Aditi M.: My skin felt noticeably brighter right after the O3+ facial.",
      "Neha V.: Very hygienic and relaxing spa session."
    ]
  },
  {
    id: "sty-4",
    name: "Simran Kaur",
    role: "Nail Art & Spa Therapist",
    experience: "4 Years Experience",
    rating: 4.7,
    reviewsCount: 84,
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80",
    portfolio: [
      "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=500&q=80",
      "https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=500&q=80"
    ],
    testimonials: [
      "Tanya G.: Neat gel extensions and a super soothing pedicure!",
      "Pooja B.: Zero wait time since I booked online."
    ]
  }
];

const TIME_SLOTS = {
  Morning: ["10:00 AM", "11:00 AM", "12:00 PM"],
  Afternoon: ["01:30 PM", "03:00 PM", "04:15 PM"],
  Evening: ["05:30 PM", "06:45 PM", "08:00 PM"]
};

const BOOKINGS_KEY = "aura_grace_bookings_v3";
const USERS_KEY = "aura_grace_users_v3";
const SESSION_KEY = "aura_grace_current_user_v3";

function getTodayISO() {
  return new Date().toISOString().split("T")[0];
}

function getUsers() {
  const raw = localStorage.getItem(USERS_KEY);
  if (raw) return JSON.parse(raw);

  const defaultUsers = [
    { name: "Riya Malhotra", email: "riya@example.com", phone: "9876543210", password: "123456" },
    { name: "Divya Kapoor", email: "divya@example.com", phone: "9812345678", password: "123456" }
  ];
  localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));
  return defaultUsers;
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getCurrentUser() {
  const raw = localStorage.getItem(SESSION_KEY);
  return raw ? JSON.parse(raw) : null;
}

function setCurrentUser(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
  window.location.href = "login.html";
}

function getBookings() {
  const raw = localStorage.getItem(BOOKINGS_KEY);
  if (raw) return JSON.parse(raw);

  const todayStr = getTodayISO();
  const initialBookings = [
    {
      id: "BK-101",
      userEmail: "riya@example.com",
      customerName: "Riya Malhotra",
      phone: "9876543210",
      serviceId: "srv-1",
      stylistId: "sty-2",
      date: todayStr,
      slot: "11:00 AM"
    },
    {
      id: "BK-102",
      userEmail: "riya@example.com",
      customerName: "Riya Malhotra",
      phone: "9876543210",
      serviceId: "srv-5",
      stylistId: "sty-4",
      date: todayStr,
      slot: "03:00 PM"
    },
    {
      id: "BK-103",
      userEmail: "divya@example.com",
      customerName: "Divya Kapoor",
      phone: "9812345678",
      serviceId: "srv-3",
      stylistId: "sty-3",
      date: todayStr,
      slot: "05:30 PM"
    },
    {
      id: "BK-104",
      userEmail: "divya@example.com",
      customerName: "Divya Kapoor",
      phone: "9812345678",
      serviceId: "srv-7",
      stylistId: "sty-1",
      date: todayStr,
      slot: "01:30 PM"
    }
  ];
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(initialBookings));
  return initialBookings;
}

function saveBookings(bookings) {
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
}

function showToast(message) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 3000);
}