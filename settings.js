const SETTINGS_KEY = "nova_startpage_settings";

const DEFAULT_SETTINGS = {
  darkMode: true,
  searchEngine: "https://brave.com",
  showQuickLinks: true,
  items: [], // للمهام أو الروابط المفضلة
};

export const NovaSettings = {
  data: { ...DEFAULT_SETTINGS },

  // تحميل الإعدادات المحفوظة عند فتح صفحة البداية
  init() {
    try {
      const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY));
      if (saved) {
        this.data = { ...DEFAULT_SETTINGS, ...saved };
      }
    } catch {
      this.data = { ...DEFAULT_SETTINGS };
    }
    this.apply();
    return this.data;
  },

  // تحديث أي إعداد وحفظه فوراً
  set(key, value) {
    this.data[key] = value;
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.data));
    this.apply();
  },

  // تطبيق الإعدادات على الواجهة
  apply() {
    document.body.classList.toggle("dark", this.data.darkMode);

    const darkToggle = document.getElementById("darkModeToggle");
    if (darkToggle) darkToggle.checked = this.data.darkMode;
  },

  // تنظيف قاعدة البيانات وإعادة الضبط (fi-ts-database-cleaning)
  reset() {
    localStorage.removeItem(SETTINGS_KEY);
    this.data = { ...DEFAULT_SETTINGS, items: [] };
    this.apply();
  },

  // تنزيل نسخة احتياطية من إعدادات نوفا (fi-br-cloud-download-alt)
  downloadBackup() {
    const blob = new Blob([JSON.stringify(this.data, null, 2)], {
      type: "application/json",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "nova-settings-backup.json";
    a.click();
  },
};
