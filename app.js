const key = "stride-store",
  shop = true,
  items = [
    ["Signal Red", "Біг", 3290],
    ["Desert Low", "Місто", 3690],
    ["Peach Air", "Біг", 4190],
    ["Night Court", "Місто", 2850],
    ["Cloud White", "Місто", 3990],
    ["Sorbet", "Біг", 3550],
  ];

const $ = (s) => document.querySelector(s),
  modal = $("dialog"),
  panel = $("#panel");
function show(title, body) {
  $("#title").textContent = title;
  panel.innerHTML = body;
  if (!modal.open) modal.showModal();
}
const money = (n) => n.toLocaleString("uk-UA") + " ₴";
let state = {};
try {
  state = JSON.parse(localStorage.getItem(key)) || {};
} catch {}
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    alert("Не вдалося зберегти дані у браузері");
  }
}

function catalog(filter = "Усі") {
  const tags = ["Усі", ...new Set(items.map((x) => x[1]))];
  $("#filters").innerHTML = tags
    .map(
      (t) =>
        '<button aria-pressed="' +
        (filter === t) +
        '" onclick="catalog(this.textContent)">' +
        t +
        "</button>",
    )
    .join("");
  $(".grid").innerHTML = items
    .map(([name, tag, price, info], i) =>
      filter !== "Усі" && filter !== tag
        ? ""
        : '<article><img src="' +
          i +
          '.jpg" alt="' +
          name +
          '"><h3>' +
          name +
          '</h3><div class="row"><p>' +
          (info || tag) +
          '</p><b style="white-space:nowrap">' +
          money(price) +
          '</b></div><div class="row">' +
          (shop
            ? "<label>Розмір　<select>" +
              [36, 37, 38, 39, 40, 41, 42, 43, 44, 45]
                .map((n) => "<option>" + n + "</option>")
                .join("") +
              "</select></label>"
            : "<span>Додати до замовлення</span>") +
          '<button class="plus" aria-label="Додати ' +
          name +
          '" onclick="add(' +
          i +
          ',this)">+</button></div></article>',
    )
    .join("");
}
function add(i, btn) {
  let id = shop
    ? i + "-" + btn.closest("article").querySelector("select").value
    : String(i);
  change(id, 1);
}
function count() {
  $("#count").textContent = Object.values(state).reduce((s, n) => s + n, 0);
}
function change(id, n) {
  state[id] = (state[id] || 0) + n;
  if (state[id] <= 0) delete state[id];
  persist();
  count();
  basket();
}
function basket() {
  let sum = 0,
    html = "";
  for (let [id, n] of Object.entries(state)) {
    if (!/^[0-5](-[34][0-9])?$/.test(id)) continue;
    let [i, size] = id.split("-"),
      [name, , price] = items[i];
    sum += price * n;
    html +=
      '<div class="row line" data-id="' +
      id +
      '"><img src="' +
      i +
      '.jpg" alt=""><span>' +
      name +
      (size ? " · EU " + size : "") +
      "<br>" +
      money(price * n) +
      '</span><button aria-label="Зменшити" onclick="change(this.parentNode.dataset.id,-1)">−</button>' +
      n +
      '<button aria-label="Збільшити" onclick="change(this.parentNode.dataset.id,1)">+</button></div>';
  }
  show(
    shop ? "Кошик" : "Ваше замовлення",
    sum
      ? html +
          '<div class="row"><b>Разом</b><b>' +
          money(sum) +
          '</b></div><p>Демо. Оплата не проводиться, замовлення нікуди не надсилається.</p><button class="cta" onclick="finish()">Підтвердити демозамовлення</button>'
      : "<p>Поки порожньо.</p>",
  );
}
function finish() {
  state = {};
  persist();
  count();
  show(
    "Демо завершено",
    "<p>Замовлення не надсилалося. Оплату не стягнуто.</p>",
  );
}
catalog();
count();
