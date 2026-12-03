const SETTINGS_KEY = "samaa_weather_settings";

const DEFAULT_SETTINGS = {
  darkMode: true,
  trackingProtection: false,
  isFahrenheit: false,
  lastCity: "Makkah",
  dir: "rtl",
};

window.NovaSettings = {
  data: { ...DEFAULT_SETTINGS },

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

  set(key, value) {
    this.data[key] = value;
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.data));
    this.apply();
  },

  apply() {
    document.body.classList.toggle("light-theme", !this.data.darkMode);
    document.documentElement.dir = this.data.dir;

    const card = document.getElementById("tracking-card");
    const status = document.getElementById("tracking-status");
    const icon = document.getElementById("tracking-icon");
    if (card && status && icon) {
      const active = this.data.trackingProtection;
      card.classList.toggle("active", active);
      status.textContent = active ? "مفعلة (تم حظر المتتبعات)" : "غير مفعلة";
      icon.classList.replace(active ? "fi-br-add" : "fi-br-check", active ? "fi-br-check" : "fi-br-add");
    }
  },

  reset() {
    localStorage.removeItem(SETTINGS_KEY);
    this.data = { ...DEFAULT_SETTINGS };
    this.apply();
  },

  downloadBackup() {
    const blob = new Blob([JSON.stringify(this.data, null, 2)], {
      type: "application/json",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "samaa-settings-backup.json";
    a.click();
  },

  importBackup(file, callback) {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        this.data = { ...DEFAULT_SETTINGS, ...parsed };
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.data));
        this.apply();
        if (callback) callback(true);
      } catch {
        if (callback) callback(false);
      }
    };
    reader.readAsText(file);
  }
};
