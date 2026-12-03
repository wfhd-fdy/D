(() => {
  const searchForm = document.getElementById("search-form");
  const searchInput = document.getElementById("search-input");
  const scene = document.getElementById("drive-scene");
  const car = document.querySelector(".scene-car");
  const carState = document.getElementById("car-state");
  const carSearch = document.getElementById("car-search");
  const submitButton = searchForm.querySelector(".search-submit");
  const toast = document.getElementById("toast");
  let toastTimer;

  carState.checked = false;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2400);
  }

  car.addEventListener("click", (event) => {
    if (event.target.closest("#car-search")) return;
    carState.checked = !carState.checked;
  });

  carSearch.addEventListener("click", () => {
    searchInput.focus({ preventScroll: true });
  });

  searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = searchInput.value.trim();

    if (!query) {
      searchInput.focus();
      showToast("اكتب كلمة للبحث أو عنوان موقع أولاً.");
      return;
    }

    let destination;
    try {
      const candidate = /^https?:\/\//i.test(query) ? query : `https://${query}`;
      const url = new URL(candidate);
      destination = ["http:", "https:"].includes(url.protocol) && url.hostname.includes(".")
        ? url.href
        : null;
    } catch {
      destination = null;
    }

    if (!destination) {
      destination = `https://search.brave.com/search?q=${encodeURIComponent(query)}`;
    }

    scene.classList.add("is-driving");
    searchForm.classList.add("is-searching");
    submitButton.disabled = true;
    window.setTimeout(() => window.location.assign(destination), 850);
  });
  (() => {
  // ... (اترك كل الكود الحالي لصفحة نوفا والسيارة والبحث كما هو) ...

  // ==========================================
  // أضف كود الإعدادات هنا قبل نهاية الملف مباشرة
  // ==========================================
  const NOVA_SETTINGS_KEY = "nova_settings_v1";
  const defaultSettings = {
    darkMode: true,
    searchEngine: "https://brave.com",
    items: [],
  };

  let appSettings = JSON.parse(localStorage.getItem(NOVA_SETTINGS_KEY)) || { ...defaultSettings };

  function saveSettings() {
    localStorage.setItem(NOVA_SETTINGS_KEY, JSON.stringify(appSettings));
  }

  // عناصر قائمة الثلاث خطوط
  const openMenuBtn = document.getElementById("openMenuBtn");
  const closeMenuBtn = document.getElementById("closeMenuBtn");
  const settingsDrawer = document.getElementById("settingsDrawer");
  const overlay = document.getElementById("overlay");

  function toggleMenu(open) {
    settingsDrawer?.classList.toggle("open", open);
    overlay?.classList.toggle("active", open);
  }

  openMenuBtn?.addEventListener("click", () => toggleMenu(true));
  closeMenuBtn?.addEventListener("click", () => toggleMenu(false));
  overlay?.addEventListener("click", () => toggleMenu(false));

  // التحكم في الوضع الليلي (fi-rr-sparkles)
  const darkModeToggle = document.getElementById("darkModeToggle");
  if (darkModeToggle) {
    darkModeToggle.checked = appSettings.darkMode;
    document.body.classList.toggle("dark", appSettings.darkMode);

    darkModeToggle.addEventListener("change", () => {
      appSettings.darkMode = darkModeToggle.checked;
      document.body.classList.toggle("dark", appSettings.darkMode);
      saveSettings();
      if (typeof showToast === "function") showToast("تم تحديث المظهر");
    });
  }

  // تنظيف البيانات بالكامل (fi-ts-database-cleaning)
  document.getElementById("cleanDbBtn")?.addEventListener("click", () => {
    if (!confirm("مسح جميع الإعدادات والبيانات المحفوظة؟")) return;
    localStorage.removeItem(NOVA_SETTINGS_KEY);
    appSettings = { ...defaultSettings };
    if (typeof showToast === "function") showToast("تم تنظيف البيانات بنجاح");
  });

})(); // <-- نهاية ملف script.js الحالي لديك

})();
