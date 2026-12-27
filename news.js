(() => {
  const source = document.querySelector("[data-news-source]");
  const groups = document.querySelector("[data-news-groups]");
  const featuredSection = document.querySelector("[data-news-featured]");
  const featuredList = document.querySelector("[data-news-featured-list]");
  const latestSection = document.querySelector("[data-news-latest]");
  const latestList = document.querySelector("[data-news-latest-list]");
  const archiveJump = document.querySelector("[data-news-archive-jump]");
  const upcomingSection = document.querySelector("[data-news-upcoming]");
  const upcomingList = document.querySelector("[data-news-upcoming-list]");
  const archiveSection = document.querySelector("[data-news-archive]");
  const yearList = document.querySelector("[data-news-years]");
  const categoryFilter = document.querySelector("[data-news-category]");
  const allCategories = document.querySelector("[data-news-all]");
  const yearFilter = document.querySelector("[data-news-year]");
  const count = document.querySelector("[data-news-count]");
  const emptyState = document.querySelector("[data-news-empty]");

  if (!source || !groups) {
    return;
  }

  const localDate = (date) => [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
  const today = new Date();
  const todayDate = localDate(today);
  const threeMonthsAgo = new Date(today.getFullYear(), today.getMonth() - 3, 1);
  const lastDayOfMonth = new Date(threeMonthsAgo.getFullYear(), threeMonthsAgo.getMonth() + 1, 0).getDate();
  threeMonthsAgo.setDate(Math.min(today.getDate(), lastDayOfMonth));
  const latestStartDate = localDate(threeMonthsAgo);
  const eventCategories = new Set(["organized-events", "presentations"]);

  const records = Array.from(source.querySelectorAll(".news-item[data-category]")).map((item) => {
    const date = item.querySelector("time").dateTime;
    const category = item.dataset.category;
    const endDate = item.dataset.eventEnd || date;
    return {
      item,
      date,
      endDate,
      year: date.slice(0, 4),
      category,
      ongoing: item.hasAttribute("data-ongoing"),
      featured: Number(item.dataset.featured) || 0,
      upcoming: eventCategories.has(category) && /^\d{4}-\d{2}-\d{2}$/.test(endDate) && endDate >= todayDate
    };
  });

  const upcoming = records
    .filter((record) => record.upcoming)
    .sort((a, b) => a.date.localeCompare(b.date));
  const archived = records
    .filter((record) => !record.upcoming)
    .sort((a, b) => b.date.localeCompare(a.date));
  const latest = archived.filter(({ date, endDate, ongoing }) => {
    if (ongoing && date <= todayDate) {
      return true;
    }
    // Month-only dates can be compared at month precision. Year-only dates
    // do not establish that an item falls within the latest three months.
    if (endDate.length === 7) {
      return endDate >= latestStartDate.slice(0, 7) && endDate <= todayDate.slice(0, 7);
    }
    return endDate.length === 10 && endDate >= latestStartDate && endDate <= todayDate;
  });
  const featured = records
    .filter((record) => record.featured > 0)
    .sort((a, b) => a.featured - b.featured);
  const years = [...new Set(archived.map((record) => record.year))].sort().reverse();
  const archiveYears = new Map();

  archived.forEach(({ item }) => {
    const status = item.querySelector(".status");
    if (status && status.textContent.trim() === "Forthcoming") {
      status.remove();
    }
  });

  const moveDateToMeta = (item) => {
    item.querySelector(".news-item-meta").append(item.querySelector(".news-date"));
  };

  featured.forEach(({ item }) => {
    const card = item.cloneNode(true);
    moveDateToMeta(card);
    if (item.dataset.featureImage) {
      const photo = document.createElement("img");
      photo.className = "news-feature-image";
      photo.src = item.dataset.featureImage;
      photo.alt = item.dataset.featureAlt || "";
      card.prepend(photo);
    }
    featuredList.append(card);
  });
  featuredSection.hidden = featured.length === 0;

  latest.forEach(({ item }) => {
    const card = item.cloneNode(true);
    moveDateToMeta(card);
    latestList.append(card);
  });
  latestSection.hidden = latest.length === 0;

  upcoming.forEach(({ item }) => {
    moveDateToMeta(item);
    const status = item.querySelector(".status");
    if (status && status.textContent.trim() === "Forthcoming") {
      status.remove();
    }
    upcomingList.append(item);
  });
  upcomingSection.hidden = upcoming.length === 0;
  archiveSection.hidden = archived.length === 0;
  archiveJump.hidden = archived.length === 0;

  years.forEach((year) => {
    const option = document.createElement("option");
    option.value = year;
    option.textContent = year;
    yearFilter.append(option);

    const yearRecords = archived.filter((record) => record.year === year);
    const details = document.createElement("details");
    details.className = "news-year";
    const summary = document.createElement("summary");
    summary.className = "news-year-summary";
    const yearLabel = document.createElement("span");
    yearLabel.textContent = year;
    const yearCount = document.createElement("span");
    yearCount.className = "news-year-count";
    summary.append(yearLabel, yearCount);

    const list = document.createElement("div");
    list.className = "news-list";
    yearRecords.forEach(({ item }) => {
      const timing = document.createElement("div");
      timing.className = "news-timing";
      timing.append(item.querySelector(".news-date"));
      const location = item.querySelector(".news-location");
      if (location) {
        timing.append(location);
      }
      item.prepend(timing);
      list.append(item);
    });

    details.append(summary, list);
    yearList.append(details);
    archiveYears.set(year, { details, yearCount, records: yearRecords });
  });

  const updateCount = (total) => `${total} ${total === 1 ? "update" : "updates"}`;

  const showNews = () => {
    const categories = new Set(Array.from(
      categoryFilter.querySelectorAll("input[value]:checked"), (input) => input.value
    ));
    allCategories.checked = categories.size === 0;
    const year = yearFilter.value;
    const isFiltered = categories.size > 0 || year !== "all";
    const filterRecords = (entries) => {
      let total = 0;
      entries.forEach((record) => {
        const matches = (categories.size === 0 || categories.has(record.category)) &&
          (year === "all" || year === record.year);
        record.item.hidden = !matches;
        if (matches) {
          total += 1;
        }
      });
      return total;
    };

    let archivedCount = 0;
    archiveYears.forEach(({ details, yearCount, records: yearRecords }) => {
      const visibleCount = filterRecords(yearRecords);
      details.hidden = visibleCount === 0;
      details.open = isFiltered && visibleCount > 0 && archivedCount === 0;
      yearCount.textContent = updateCount(visibleCount);
      archivedCount += visibleCount;
    });
    count.textContent = updateCount(archivedCount);
    emptyState.hidden = archivedCount !== 0;
  };

  allCategories.addEventListener("change", () => {
    categoryFilter.querySelectorAll("input[value]").forEach((input) => {
      input.checked = false;
    });
    showNews();
  });
  categoryFilter.addEventListener("change", showNews);
  yearFilter.addEventListener("change", showNews);
  source.hidden = true;
  groups.hidden = false;
  showNews();
})();
