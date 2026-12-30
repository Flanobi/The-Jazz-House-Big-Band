/* Public event schedule shared by the homepage and Performances page.
   Add special events and date overrides here. All dates are Eastern Idaho dates. */
(() => {
  "use strict";
  const zone = "America/Boise";
  const monthFormatter = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "long", year: "numeric" });
  const dateFormatter = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "long", month: "long", day: "numeric", year: "numeric" });
  const shortFormatter = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric" });
  const weekdayFormatter = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "long" });
  const isoDate = (date) => date.toISOString().slice(0, 10);
  const parse = (date) => new Date(date + "T12:00:00Z");
  const monthDate = (year, month) => new Date(Date.UTC(year, month, 1, 12));
  const today = () => {
    const fields = new Intl.DateTimeFormat("en-US", {timeZone: zone, year:"numeric", month:"2-digit", day:"2-digit"}).formatToParts(new Date());
    const part = (type) => fields.find((field) => field.type === type).value;
    return part("year") + "-" + part("month") + "-" + part("day");
  };
  const specialEvents = [
    {
      title: "New Year's Eve Swing Dance",
      date: "2026-12-31",
      time: "8:00 PM – Midnight",
      venue: "Menan Town Hall",
      address: "659 N 3550 E, Menan, ID 83434",
      city: "Menan, Idaho",
      admission: "$10 Individual · $18 Couple · Immediate family of 5: $45 · Family of 6: $54 · Family of 7: $63",
      shortAdmission: "$10 Individual · $18 Couple · Family pricing available",
      description: "Ring in the new year with live music and dancing from East Idaho Community Big Band and Jazz House Big Band. Enjoy pizza, beverages and a chocolate fountain. Bring the family or a date!",
      page: "new-years-eve-swing-dance-2026.html",
      recurring: false
    }
  ];
  function monthlyDanceDate(year, month) {
    const first = monthDate(year, month);
    if (first.getUTCFullYear() === 2027 && first.getUTCMonth() === 0) return "2027-01-09";
    first.setUTCDate(1 + (6 - first.getUTCDay() + 7) % 7);
    return isoDate(first);
  }
  function monthlyEvent(year, month) {
    const date = monthlyDanceDate(year, month);
    return {
      title: "Monthly Swing Dance",
      date,
      time: "Dance 8:00 PM – 10:00 PM · Lesson 7:30 PM – 8:00 PM",
      venue: "American Legion",
      address: "485 Constitution Way, Idaho Falls, ID 83402",
      city: "Idaho Falls, Idaho",
      admission: "$8 Individual · $12 Couple · Lesson $2 Per Person",
      shortAdmission: "$8 Individual · $12 Couple · $2 beginner lesson",
      description: "Enjoy a night of live big band music, swing dancing and community. No partner or previous dance experience is necessary; listeners are welcome too.",
      page: date === "2027-01-09" ? "swing-dance-january-9-2027.html" : "performances.html#monthly-dance",
      note: date === "2027-01-09" ? "January dance rescheduled from January 2." : "",
      recurring: true
    };
  }
  const sort = (events) => events.sort((a, b) => a.date.localeCompare(b.date));
  function forMonth(year, month) {
    const first = monthDate(year, month);
    const prefix = isoDate(first).slice(0,7);
    return sort([monthlyEvent(first.getUTCFullYear(), first.getUTCMonth()), ...specialEvents.filter(e => e.date.startsWith(prefix))]);
  }
  function upcoming(limit = 6, from = today()) {
    const start = parse(from);
    const recurring = Array.from({length: Math.max(12, limit + 1)}, (_, i) => monthlyEvent(start.getUTCFullYear(), start.getUTCMonth() + i));
    return sort([...recurring, ...specialEvents].filter(e => e.date >= from)).slice(0,limit);
  }
  function share(url, button) {
    const fullURL = new URL(url, location.href).href;
    if (navigator.share) {
      navigator.share({ title: document.title, url: fullURL }).catch(error => {
        if (error.name !== "AbortError") copy(fullURL, button);
      });
    } else copy(fullURL, button);
  }
  async function copy(url, button) {
    try {
      await navigator.clipboard.writeText(url);
      const original = button.textContent;
      button.textContent = "Link copied!";
      setTimeout(() => { button.textContent = original; }, 2000);
    } catch {
      window.prompt("Copy this event link:", url);
    }
  }
  window.JazzHouseEvents = {
    today, parse, monthlyEvent, forMonth, upcoming,
    formatDate: date => dateFormatter.format(parse(date)),
    formatShort: date => shortFormatter.format(parse(date)),
    weekday: date => weekdayFormatter.format(parse(date)),
    monthTitle: (year, month) => monthFormatter.format(monthDate(year, month)),
    share
  };
})();
