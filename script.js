(() => {
  const API_BASE = "https://api.open-meteo.com/v1/forecast";
  const GEOCODING_BASE = "https://geocoding-api.open-meteo.com/v1/search";
  const form = document.getElementById("search-form");
  const input = document.getElementById("city-input");
  const status = document.getElementById("status-message");
  const content = document.getElementById("weather-content");
  const unitButton = document.getElementById("unit-button");
  let isFahrenheit = false;
  let latestWeather = null;

  const weatherTypes = {
    0: ["سماء صافية", "☀️"], 1: ["غالبًا صافٍ", "🌤️"], 2: ["غائم جزئيًا", "⛅"], 3: ["غائم", "☁️"],
    45: ["ضباب", "🌫️"], 48: ["ضباب متجمد", "🌫️"], 51: ["رذاذ خفيف", "🌦️"], 53: ["رذاذ", "🌦️"], 55: ["رذاذ كثيف", "🌧️"],
    56: ["رذاذ متجمد خفيف", "🌧️"], 57: ["رذاذ متجمد كثيف", "🌧️"], 61: ["مطر خفيف", "🌦️"], 63: ["مطر", "🌧️"], 65: ["مطر غزير", "🌧️"],
    66: ["مطر متجمد خفيف", "🌧️"], 67: ["مطر متجمد غزير", "🌧️"], 71: ["ثلوج خفيفة", "🌨️"], 73: ["تساقط ثلوج", "🌨️"], 75: ["ثلوج كثيفة", "❄️"],
    77: ["حبيبات ثلجية", "🌨️"], 80: ["زخات مطر خفيفة", "🌦️"], 81: ["زخات مطر", "🌧️"], 82: ["زخات مطر غزيرة", "⛈️"], 85: ["زخات ثلجية", "🌨️"], 86: ["زخات ثلجية كثيفة", "❄️"],
    orm: ["عاصفة رعدية", "⛈️"], 95: ["عاصفة رعدية", "⛈️"], 96: ["عاصفة رعدية مع بَرَد", "⛈️"], 99: ["عاصفة رعدية مع بَرَد كثيف", "⛈️"]
  };

  function weatherFor(code) {
    return weatherTypes[code] || ["حالة جوية غير معروفة", "🌡️"];
  }

  function temperature(value) {
    if (!Number.isFinite(value)) return "—";
    const converted = isFahrenheit ? (value * 9) / 5 + 32 : value;
    return `${Math.round(converted)}°${isFahrenheit ? "F" : "C"}`;
  }

  function showStatus(message, isError = false) {
    status.textContent = message;
    status.classList.toggle("error", isError);
    status.hidden = false;
    content.hidden = true;
    content.setAttribute("aria-busy", "true");
  }

  function showDashboard() {
    status.hidden = true;
    content.hidden = false;
    content.setAttribute("aria-busy", "false");
  }

  async function getJson(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error("تعذر الاتصال بخدمة الطقس. حاول مرة أخرى.");
    return response.json();
  }

  async function searchCity(query) {
    const params = new URLSearchParams({ name: query, count: "1", language: "ar", format: "json" });
    const data = await getJson(`${GEOCODING_BASE}?${params}`);
    if (!data.results?.length) throw new Error("لم نعثر على هذه المدينة. تحقق من الاسم وحاول مجددًا.");
    return data.results[0];
  }

  async function loadWeather(place) {
    showStatus("جارٍ جلب بيانات الطقس...");
    try {
      const params = new URLSearchParams({
        latitude: place.latitude,
        longitude: place.longitude,
        current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
        hourly: "temperature_2m,precipitation_probability,weather_code",
        daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset",
        timezone: "auto",
        forecast_days: "5"
      });
      const data = await getJson(`${API_BASE}?${params}`);
      latestWeather = { place, data };
      renderWeather();
    } catch (error) {
      showStatus(error.message || "حدث خطأ أثناء تحميل بيانات الطقس.", true);
    }
  }

  function formatTime(value, options = { hour: "numeric", minute: "2-digit" }) {
    if (!value) return "—";
    return new Intl.DateTimeFormat("ar", { ...options, timeZone: latestWeather?.data?.timezone }).format(new Date(value));
  }

  function renderWeather() {
    if (!latestWeather) return;
    const { place, data } = latestWeather;
    const current = data.current;
    const [condition, icon] = weatherFor(current.weather_code);
    document.getElementById("city-name").textContent = place.name;
    document.getElementById("location-detail").textContent = [place.admin1, place.country].filter(Boolean).join("، ");
    document.getElementById("current-temperature").textContent = temperature(current.temperature_2m).replace(/[°CF]/g, "");
    document.getElementById("current-unit").textContent = isFahrenheit ? "°F" : "°C";
    document.getElementById("current-condition").textContent = condition;
    document.getElementById("current-icon").textContent = icon;
    document.getElementById("feels-like").textContent = temperature(current.apparent_temperature);
    document.getElementById("humidity").textContent = `${current.relative_humidity_2m}%`;
    document.getElementById("wind").textContent = `${Math.round(current.wind_speed_10m)} كم/س`;
    document.getElementById("precipitation").textContent = `${current.precipitation} مم`;
    document.getElementById("updated-time").textContent = `آخر تحديث ${formatTime(current.time)}`;
    document.getElementById("sunrise").textContent = formatTime(data.daily.sunrise[0]);
    document.getElementById("sunset").textContent = formatTime(data.daily.sunset[0]);
    renderHourly(data.hourly);
    renderDaily(data.daily);
    showDashboard();
  }

  function renderHourly(hourly) {
    const list = document.getElementById("hourly-forecast");
    const currentHour = new Date(latestWeather.data.current.time).getTime();
    const start = hourly.time.findIndex((time) => new Date(time).getTime() >= currentHour);
    const entries = hourly.time.slice(Math.max(start, 0), Math.max(start, 0) + 8);
    list.replaceChildren(...entries.map((time, index) => {
      const i = Math.max(start, 0) + index;
      const [description, icon] = weatherFor(hourly.weather_code[i]);
      const item = document.createElement("div");
      item.className = "hour-item";
      item.innerHTML = `<span class="hour-time"></span><span class="hour-icon" aria-hidden="true"></span><strong class="hour-temp"></strong><span class="hour-rain"></span>`;
      item.querySelector(".hour-time").textContent = index === 0 ? "الآن" : formatTime(time, { hour: "numeric" });
      item.querySelector(".hour-icon").textContent = icon;
      item.querySelector(".hour-icon").title = description;
      item.querySelector(".hour-temp").textContent = temperature(hourly.temperature_2m[i]);
      item.querySelector(".hour-rain").textContent = `💧 ${hourly.precipitation_probability[i] ?? 0}%`;
      return item;
    }));
  }

  function renderDaily(daily) {
    const list = document.getElementById("daily-forecast");
    list.replaceChildren(...daily.time.map((date, index) => {
      const [description, icon] = weatherFor(daily.weather_code[index]);
      const item = document.createElement("div");
      item.className = "day-row";
      item.innerHTML = `<span class="day-name"></span><span class="day-condition"><span class="day-icon" aria-hidden="true"></span><span class="day-description"></span></span><span class="day-temperatures"><strong></strong><span></span></span>`;
      item.querySelector(".day-name").textContent = index === 0 ? "اليوم" : formatTime(`${date}T12:00`, { weekday: "long" });
      item.querySelector(".day-icon").textContent = icon;
      item.querySelector(".day-description").textContent = description;
      item.querySelector(".day-temperatures strong").textContent = temperature(daily.temperature_2m_max[index]);
      item.querySelector(".day-temperatures span").textContent = temperature(daily.temperature_2m_min[index]);
      return item;
    }));
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const query = input.value.trim();
    if (!query) return;
    showStatus("جارٍ البحث عن المدينة...");
    try {
      const place = await searchCity(query);
      await loadWeather(place);
    } catch (error) {
      showStatus(error.message || "لم نتمكن من البحث عن المدينة.", true);
    }
  });

  unitButton.addEventListener("click", () => {
    isFahrenheit = !isFahrenheit;
    unitButton.setAttribute("aria-pressed", String(isFahrenheit));
    if (latestWeather) renderWeather();
  });

  document.getElementById("location-button").addEventListener("click", () => {
    if (!navigator.geolocation) {
      showStatus("الموقع الجغرافي غير مدعوم في هذا المتصفح.", true);
      return;
    }
    showStatus("جارٍ تحديد موقعك...");
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      await loadWeather({ name: "موقعك الحالي", latitude: coords.latitude, longitude: coords.longitude, country: "" });
    }, () => showStatus("تعذر الوصول إلى موقعك. تحقق من إذن الموقع أو ابحث عن مدينة.", true), { timeout: 10000, maximumAge: 300000 });
  });

  searchCity("Riyadh").then(loadWeather).catch(() => {
    showStatus("اكتب اسم مدينة لعرض حالة الطقس.");
  });
})();
