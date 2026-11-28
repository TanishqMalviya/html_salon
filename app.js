/* =========================================================
   AURA & GRACE — INTERACTIVE PAGE CONTROLLER
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  // Seed default users & bookings on first load
  getUsers();
  getBookings();

  renderNavbarActions();

  const page = document.body.dataset.page;
  if (page === "login") initLoginPage();
  if (page === "services") initServicesPage();
  if (page === "stylists") initStylistsPage();
  if (page === "booking") initBookingPage();
});

/* -----------------------------------------
   NAVBAR: MY BOOKINGS BADGE + AUTH CONTROLS
   ----------------------------------------- */
function renderNavbarActions() {
  const navActions = document.getElementById("navActions");
  if (!navActions) return;

  const user = getCurrentUser();
  const allBookings = getBookings();

  if (user) {
    const userCount = allBookings.filter(
      (b) => b.userEmail.toLowerCase() === user.email.toLowerCase()
    ).length;

    navActions.innerHTML = `
      <a href="booking.html#scheduleSection" class="bookings-pill">
        📅 My Bookings <span class="count-badge" id="navBookingBadge">${userCount}</span>
      </a>
      <span class="user-tag">👤 ${user.name.split(" ")[0]}</span>
      <button type="button" class="btn-logout" id="logoutBtn">Logout</button>
    `;
    document.getElementById("logoutBtn").addEventListener("click", logoutUser);
  } else {
    navActions.innerHTML = `
      <a href="login.html" class="bookings-pill">📅 My Bookings</a>
      <a href="login.html" class="btn btn-primary btn-sm">Sign In</a>
    `;
  }
}

/* -----------------------------------------
   0. LOGIN & REGISTER PAGE (login.html)
   ----------------------------------------- */
function initLoginPage() {
  const showLoginTab = document.getElementById("showLoginTab");
  const showRegisterTab = document.getElementById("showRegisterTab");
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");

  showLoginTab.addEventListener("click", () => {
    showLoginTab.classList.add("active");
    showRegisterTab.classList.remove("active");
    loginForm.style.display = "block";
    registerForm.style.display = "none";
  });

  showRegisterTab.addEventListener("click", () => {
    showRegisterTab.classList.add("active");
    showLoginTab.classList.remove("active");
    registerForm.style.display = "block";
    loginForm.style.display = "none";
  });

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    const users = getUsers();
    const matchedUser = users.find((u) => u.email.toLowerCase() === email && u.password === password);

    if (!matchedUser) {
      showToast("❌ Invalid email or password!");
      return;
    }

    setCurrentUser(matchedUser);
    redirectAfterLogin();
  });

  registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("regName").value.trim();
    const phone = document.getElementById("regPhone").value.trim();
    const email = document.getElementById("regEmail").value.trim().toLowerCase();
    const password = document.getElementById("regPassword").value;

    const users = getUsers();
    if (users.some((u) => u.email.toLowerCase() === email)) {
      showToast("⚠️ An account with this email already exists!");
      return;
    }

    const newUser = { name, phone, email, password };
    users.push(newUser);
    saveUsers(users);
    setCurrentUser(newUser);
    redirectAfterLogin();
  });

  function redirectAfterLogin() {
    const pendingRedirect = sessionStorage.getItem("redirect_after_login");
    if (pendingRedirect) {
      sessionStorage.removeItem("redirect_after_login");
      window.location.href = pendingRedirect;
    } else {
      window.location.href = "booking.html";
    }
  }
}

/* -----------------------------------------
   1. HOME & SERVICES PAGE (index.html)
   ----------------------------------------- */
function initServicesPage() {
  // Populate Live Salon Desk Card
  const liveDateEl = document.getElementById("liveTodayDate");
  const todayBookedEl = document.getElementById("todayBookedCount");

  const todayFormatted = new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
  if (liveDateEl) liveDateEl.textContent = todayFormatted;

  const todayISO = getTodayISO();
  const todayBookingsCount = getBookings().filter((b) => b.date === todayISO).length;
  if (todayBookedEl) todayBookedEl.textContent = `${todayBookingsCount} Slots Reserved`;

  // Render Services Menu
  const grid = document.getElementById("servicesGrid");
  const tabs = document.querySelectorAll(".tab-btn");

  function renderServices(category) {
    const filtered =
      category === "All"
        ? SALON_SERVICES
        : SALON_SERVICES.filter((s) => s.category === category);

    grid.innerHTML = filtered
      .map(
        (srv) => `
      <div class="card">
        <div>
          <span class="badge">${srv.category}</span>
          <h3>${srv.name}</h3>
          <div class="meta-row">
            <span class="price">₹${srv.price}</span>
            <span class="duration">⏱ ${srv.duration} mins</span>
          </div>
          <p class="products-box">
            <strong>Included Products:</strong> ${srv.products}
          </p>
        </div>
        <a href="booking.html?service=${srv.id}" class="btn btn-primary" style="width:100%;">
          Book This Service →
        </a>
      </div>
    `
      )
      .join("");
  }

  tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabs.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderServices(btn.dataset.category);
    });
  });

  renderServices("All");
}

/* -----------------------------------------
   2. STYLISTS PAGE (stylists.html)
   ----------------------------------------- */
function initStylistsPage() {
  const grid = document.getElementById("stylistsGrid");
  const modal = document.getElementById("portfolioModal");
  const closeModalBtn = document.getElementById("closeModalBtn");

  grid.innerHTML = SALON_STYLISTS.map(
    (sty) => `
    <div class="card">
      <div>
        <img src="${sty.avatar}" alt="${sty.name}" class="stylist-img" />
        <div class="rating">★ ${sty.rating} (${sty.reviewsCount} reviews)</div>
        <h3>${sty.name}</h3>
        <p style="color: var(--primary-dark); font-weight:600; font-size:0.9rem;">${sty.role}</p>
        <p style="color: var(--text-muted); font-size:0.86rem; margin-top:0.25rem;">${sty.experience}</p>
      </div>
      <div class="card-actions">
        <button class="btn btn-outline view-portfolio-btn" data-id="${sty.id}">View Portfolio</button>
        <a href="booking.html?stylist=${sty.id}" class="btn btn-primary">Select Stylist</a>
      </div>
    </div>
  `
  ).join("");

  grid.addEventListener("click", (e) => {
    const btn = e.target.closest(".view-portfolio-btn");
    if (!btn) return;

    const stylist = SALON_STYLISTS.find((s) => s.id === btn.dataset.id);
    if (!stylist) return;

    document.getElementById("modalStylistName").textContent = stylist.name;
    document.getElementById("modalStylistRole").textContent = `${stylist.role} • ${stylist.experience}`;
    document.getElementById("modalStylistRating").textContent = `★ ${stylist.rating} (${stylist.reviewsCount} verified reviews)`;
    document.getElementById("modalBookLink").href = `booking.html?stylist=${stylist.id}`;

    document.getElementById("modalGallery").innerHTML = stylist.portfolio
      .map((imgUrl) => `<img src="${imgUrl}" alt="Portfolio work" />`)
      .join("");

    document.getElementById("modalReviews").innerHTML = stylist.testimonials
      .map((rev) => `<div class="review-card">💬 ${rev}</div>`)
      .join("");

    modal.classList.add("open");
  });

  closeModalBtn.addEventListener("click", () => modal.classList.remove("open"));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.remove("open");
  });
}

/* -----------------------------------------
   3. BOOKING & SCHEDULE PAGE (booking.html)
   ----------------------------------------- */
function initBookingPage() {
  const currentUser = getCurrentUser();

  if (!currentUser) {
    sessionStorage.setItem("redirect_after_login", window.location.href);
    window.location.href = "login.html";
    return;
  }

  const serviceSelect = document.getElementById("serviceSelect");
  const stylistSelect = document.getElementById("stylistSelect");
  const dateInput = document.getElementById("dateInput");
  const slotsContainer = document.getElementById("slotsContainer");
  const bookingForm = document.getElementById("bookingForm");
  const appointmentsList = document.getElementById("appointmentsList");
  const customerNameInput = document.getElementById("customerName");
  const customerPhoneInput = document.getElementById("customerPhone");

  customerNameInput.value = currentUser.name;
  customerPhoneInput.value = currentUser.phone;
  document.getElementById("slipCustomer").textContent = currentUser.name;
  document.getElementById("myApptHeading").textContent = `${currentUser.name}'s Scheduled Appointments`;

  let selectedSlot = null;

  serviceSelect.innerHTML = SALON_SERVICES.map(
    (s) => `<option value="${s.id}">${s.name} — ₹${s.price} (${s.duration} mins)</option>`
  ).join("");

  stylistSelect.innerHTML = SALON_STYLISTS.map(
    (st) => `<option value="${st.id}">${st.name} (${st.role})</option>`
  ).join("");

  const params = new URLSearchParams(window.location.search);
  if (params.get("service")) serviceSelect.value = params.get("service");
  if (params.get("stylist")) stylistSelect.value = params.get("stylist");

  const todayStr = getTodayISO();
  dateInput.min = todayStr;
  dateInput.value = todayStr;

  function updateSummarySlip() {
    const srv = SALON_SERVICES.find((s) => s.id === serviceSelect.value);
    const sty = SALON_STYLISTS.find((st) => st.id === stylistSelect.value);

    document.getElementById("slipService").textContent = srv ? srv.name : "—";
    document.getElementById("slipStylist").textContent = sty ? sty.name : "—";
    document.getElementById("slipDate").textContent = dateInput.value || "—";
    document.getElementById("slipSlot").textContent = selectedSlot || "Not selected";
    document.getElementById("slipDuration").textContent = srv ? `${srv.duration} mins` : "—";
    document.getElementById("slipPrice").textContent = srv ? `₹${srv.price}` : "₹0";
  }

  function renderSlots() {
    selectedSlot = null;
    const allBookings = getBookings();
    const chosenStylist = stylistSelect.value;
    const chosenDate = dateInput.value;

    const bookedSlots = allBookings
      .filter((b) => b.stylistId === chosenStylist && b.date === chosenDate)
      .map((b) => b.slot);

    slotsContainer.innerHTML = Object.entries(TIME_SLOTS)
      .map(([period, slots]) => {
        const buttonsHtml = slots
          .map((slot) => {
            const isBooked = bookedSlots.includes(slot);
            return `
              <button
                type="button"
                class="slot-btn"
                data-slot="${slot}"
                ${isBooked ? "disabled title='Chair already reserved'" : ""}
              >
                ${slot}
              </button>
            `;
          })
          .join("");

        return `
          <div class="slot-group">
            <h4>${period}</h4>
            <div class="slot-grid">${buttonsHtml}</div>
          </div>
        `;
      })
      .join("");

    updateSummarySlip();
  }

  slotsContainer.addEventListener("click", (e) => {
    const btn = e.target.closest(".slot-btn");
    if (!btn || btn.disabled) return;

    document.querySelectorAll(".slot-btn").forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
    selectedSlot = btn.dataset.slot;
    updateSummarySlip();
  });

  function renderUserAppointments() {
    const allBookings = getBookings();
    const myBookings = allBookings.filter(
      (b) => b.userEmail.toLowerCase() === currentUser.email.toLowerCase()
    );

    const badge = document.getElementById("navBookingBadge");
    if (badge) badge.textContent = myBookings.length;

    if (myBookings.length === 0) {
      appointmentsList.innerHTML = `<p style="color:var(--text-muted);">You have no appointments scheduled yet. Select a slot above to reserve your chair!</p>`;
      return;
    }

    appointmentsList.innerHTML = myBookings
      .map((bk) => {
        const srv = SALON_SERVICES.find((s) => s.id === bk.serviceId);
        const sty = SALON_STYLISTS.find((st) => st.id === bk.stylistId);
        return `
          <div class="appt-item">
            <div>
              <span style="color:var(--primary-dark); font-weight:700;">${srv ? srv.name : "Service"}</span> • <small>ID: ${bk.id}</small>
              <div style="font-size:0.9rem; color:var(--text-muted); margin-top:0.2rem;">
                Specialist: <strong>${sty ? sty.name : "Stylist"}</strong> | Date: <strong>${bk.date}</strong> | Slot: <strong>${bk.slot}</strong>
              </div>
            </div>
            <button class="btn btn-danger cancel-appt-btn" data-id="${bk.id}">Cancel Appointment</button>
          </div>
        `;
      })
      .join("");
  }

  appointmentsList.addEventListener("click", (e) => {
    const btn = e.target.closest(".cancel-appt-btn");
    if (!btn) return;

    const updated = getBookings().filter((b) => b.id !== btn.dataset.id);
    saveBookings(updated);
    renderSlots();
    renderUserAppointments();
    showToast("Appointment cancelled. Chair slot is now open!");
  });

  bookingForm.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!selectedSlot) {
      showToast("⚠️ Please select an available time slot first!");
      return;
    }

    const bookings = getBookings();
    const newBooking = {
      id: "BK-" + Math.floor(100 + Math.random() * 900),
      userEmail: currentUser.email,
      customerName: currentUser.name,
      phone: currentUser.phone,
      serviceId: serviceSelect.value,
      stylistId: stylistSelect.value,
      date: dateInput.value,
      slot: selectedSlot
    };

    bookings.push(newBooking);
    saveBookings(bookings);

    renderSlots();
    renderUserAppointments();
    showToast(`✅ Chair reserved for ${newBooking.slot}!`);
  });

  serviceSelect.addEventListener("change", updateSummarySlip);
  stylistSelect.addEventListener("change", renderSlots);
  dateInput.addEventListener("change", renderSlots);

  renderSlots();
  renderUserAppointments();
}