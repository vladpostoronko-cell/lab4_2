/* Минимальная клиентская логика для демонстрации макета и регистрации PWA. */
"use strict";

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(error => console.error("Service Worker:", error));
}
const params = new URLSearchParams(location.search);
const selectedRegion = localStorage.getItem("nk-region");
if (document.body.classList.contains("region-page") && selectedRegion) {
  location.replace("home.html");
}
document.querySelectorAll("[data-region]").forEach(link => link.addEventListener("click", () => {
  localStorage.setItem("nk-region", link.dataset.region);
}));
document.querySelectorAll("[data-selected-region]").forEach(node => {
  if (selectedRegion) node.textContent = selectedRegion;
});

const category = params.get("category");
if (category) {
  document.querySelectorAll("[data-category]").forEach(node => {
    node.textContent = category;
    node.hidden = false;
  });
  // Перенос категории между страницами создания заявки.
  if (location.pathname.endsWith("location.html")) {
    const link = [...document.querySelectorAll("a")].find(node => node.getAttribute("href") === "form.html");
    if (link) link.href = "form.html?category=" + encodeURIComponent(category);
  }
  const select = document.querySelector("select[name='Категория обращения']");
  if (select && [...select.options].some(option => option.value === category)) select.value = category;
}
const linked = params.get("linked");
if (linked && /^\d{8}$/.test(linked)) {
  document.querySelectorAll("[data-linked]").forEach(node => node.textContent = "№" + linked);
}
const city = params.get("city");
if (city) document.querySelectorAll("[data-city]").forEach(node => node.textContent = city);

// Поиск и сортировка существующих демонстрационных карточек.
const search = document.querySelector("[data-search-form]");
const list = document.querySelector("[data-filter-list]");
if (search && list) {
  function filter() {
    const query = search.querySelector("input").value.toLowerCase().trim();
    let visible = 0;
    list.querySelectorAll("[data-item]").forEach(item => {
      const haystack = ((item.dataset.name || "") + " " + (item.dataset.number || "") + " " + item.textContent).toLowerCase();
      item.hidden = !haystack.includes(query);
      if (!item.hidden) visible++;
    });
    const empty = document.querySelector("[data-empty]");
    if (empty) empty.hidden = visible > 0;
  }
  search.addEventListener("submit", event => {
    event.preventDefault();
    filter();
  });
  search.querySelector("input").addEventListener("input", filter);
}
if (list) {
  document.querySelectorAll("[data-sort]").forEach(button => button.addEventListener("click", () => {
    const key = button.dataset.sort;
    const items = [...list.querySelectorAll("[data-item]")];
    items.sort((a, b) => {
      if (key === "votes") return Number(b.dataset.votes || 0) - Number(a.dataset.votes || 0);
      return (a.dataset[key] || "").localeCompare(b.dataset[key] || "", "ru", { numeric: true });
    });
    items.forEach(item => list.append(item));
    document.querySelectorAll("[data-sort]").forEach(node => node.classList.toggle("sort__option--active", node === button));
  }));
}
// Форма остаётся локальным макетом и ничего не передаёт наружу.
document.querySelectorAll("[data-demo-form]").forEach(form => form.addEventListener("submit", event => {
  event.preventDefault();
  const status = form.querySelector(".form__status");
  status.textContent = form.dataset.demoForm;
  if (location.pathname.endsWith("login.html")) location.href = "home.html";
}));
document.querySelectorAll("[data-demo-code]").forEach(button => button.addEventListener("click", () => {
  if (button.classList.contains("form__verify-button")) {
    button.textContent = "123-456";
    button.title = "Учебный код";
  } else button.textContent = "Демонстрационный код: 123-456";
}));
