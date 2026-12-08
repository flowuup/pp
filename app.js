const MEALS = [
    "Завтрак",
    "Обед",
    "Перекус",
    "Ужин",
];
const $ = document.getElementById("app");
const store = {
    get(k) {
        try {
            return localStorage.getItem(k);
        } catch {
            return null;
        }
    },
    set(k, v) {
        try {
            v == null
                ? localStorage.removeItem(k)
                : localStorage.setItem(k, v);
            return true;
        } catch {
            return false;
        }
    },
};
const today = () => (new Date().getDay() + 6) % 7;
const weekKey = () => {
    const d = new Date();
    d.setDate(d.getDate() - today());
    return d.toLocaleDateString("sv");
};
const own = (d) => store.get("photo:" + d.name);
const EXT = [
    "jpg",
    "jpeg",
    "png",
    "webp",
    "jfif",
    "avif",
    "JPG",
    "PNG",
];
const photo = (d) =>
    own(d) ||
    (PHOTOS[d.name]
        ? `public/${PHOTOS[d.name]}.jpg`
        : "");
const pic = (d, cls = "") =>
    `<div class="pic ${cls}">${photo(d) ? `<img src="${photo(d)}" alt="${d.name}" data-dish="${d.name}">` : dishArt(d)}</div>`;
const unit = (k) => FOODS[k][5] || "г";
const macros = (items) =>
    Object.entries(items).reduce(
        (t, [k, q]) => {
            const f = FOODS[k],
                c =
                    unit(k) === "шт"
                        ? q
                        : q / 100;
            return t.map(
                (v, i) => v + f[i + 1] * c,
            );
        },
        [0, 0, 0, 0],
    );
const tiles = (t) =>
    `<div class="macros">${["ккал", "белки, г", "жиры, г", "углев., г"].map((n, i) => `<div><b>${Math.round(t[i])}</b>${n}</div>`).join("")}</div>`;
const checks = (prefix, list) =>
    `<ul class="list">${list
        .map(([id, text, right = ""]) => {
            const k = `check:${weekKey()}:${prefix}:${id}`;
            return `<li><label><input type="checkbox" data-k="${k}" ${store.get(k) ? "checked" : ""}><span>${text}</span><b>${right}</b></label></li>`;
        })
        .join("")}</ul>`;

// расширение файла заранее неизвестно: пробуем по очереди, в крайнем случае рисунок
document.addEventListener(
    "error",
    (e) => {
        const img = e.target,
            name = img.dataset?.dish,
            n = PHOTOS[name];
        if (!name) return;
        const i = +(img.dataset.i || 0) + 1;
        if (n && i < EXT.length) {
            img.dataset.i = i;
            img.src = `public/${n}.${EXT[i]}`;
        } else
            img.outerHTML = dishArt(
                WEEK.flatMap((d) => d[2]).find(
                    (d) => d.name === name,
                ),
            );
    },
    true,
);

function steps(d) {
    const I = d.items,
        grain = I.rice ? "рис" : "гречку",
        meat = I.beef ? "фарш" : "курицу";
    const cook = I.beef
        ? "Обжарьте фарш, разбивая комочки, пока не останется розового цвета."
        : "Нарежьте грудку и готовьте до белого цвета внутри, без розового сока.";
    return {
        grain: [
            `Отварите ${grain} по инструкции на упаковке.`,
            cook,
            "Нарежьте огурец и помидор, заправьте маслом.",
        ],
        pasta: [
            "Отварите макароны.",
            cook,
            `Добавьте к ${I.beef ? "фаршу" : "курице"} томатный соус, потушите 5–7 минут.`,
            "Смешайте с макаронами, овощи подайте рядом.",
        ],
        eggs: [
            "Пожарьте яичницу на антипригарной сковороде без масла.",
            "Подайте с хлебом, сыром и овощами.",
        ],
        porridge: [
            "Сварите овсянку на молоке (или залейте с вечера и уберите в холодильник).",
            "Добавьте йогурт и нарезанное яблоко.",
        ],
        syrniki: [
            "Смешайте творог, яйцо и сахар.",
            "Добавьте муку, сформируйте сырники.",
            "Обжарьте на антипригарной сковороде под крышкой на слабом огне с двух сторон.",
            `Подайте с йогуртом и ${I.berry ? "ягодами" : "яблоком"}.`,
        ],
        snack: [
            "Нарежьте фрукты и добавьте к йогурту.",
        ],
    }[d.kind];
}

function prepFor(i) {
    // что сделать накануне дня i
    const ms = WEEK[i][2],
        all = ms.map((x) => x.items),
        sum = (k) =>
            all.reduce(
                (a, x) => a + (x[k] || 0),
                0,
            ),
        out = [];
    for (const k of ["beef", "chicken"])
        if (sum(k))
            out.push([
                k,
                `Переложить из морозилки в холодильник: ${FOODS[k][0].toLowerCase()}`,
                sum(k) + " г",
            ]);
    if (ms[0].kind === "porridge")
        out.push([
            "oats",
            "Можно залить овсянку молоком и убрать в холодильник",
        ]);
    if (ms[0].kind === "syrniki")
        out.push([
            "tv",
            "Проверить, что есть творог",
            ms[0].items.tvorog + " г",
        ]);
    if (sum("buck"))
        out.push([
            "buck",
            "Можно заранее отварить гречку (хранить в холодильнике)",
            sum("buck") + " г сухой",
        ]);
    out.push([
        "veg",
        "Помыть овощи и фрукты на день",
    ]);
    return out;
}

function dayView(i) {
    const [name, , ms] = WEEK[i],
        next = (i + 1) % 7;
    const total = ms.reduce(
        (t, d) =>
            macros(d.items).map(
                (v, j) => v + t[j],
            ),
        [0, 0, 0, 0],
    );
    $.innerHTML = `<h1>Вкусно</h1>
  <div class="days">${WEEK.map((d, j) => `<a href="#/day/${j}" class="${j === i ? "on" : ""} ${j === today() ? "today" : ""}">${d[1]}</a>`).join("")}</div>
  <p class="eyebrow">${i === today() ? "Сегодня · " : ""}${name}</p>${tiles(total)}
  <div style="height:8px"></div>
  ${ms
      .map((d, j) => {
          const t = macros(d.items).map(
              Math.round,
          );
          return `<a class="meal" href="#/dish/${i}/${j}">${pic(d)}<div><p class="eyebrow">${MEALS[j]}</p><h3>${d.name}</h3><p class="muted">${t[0]} ккал<br>Б ${t[1]} · Ж ${t[2]} · У ${t[3]}</p></div></a>`;
      })
      .join("")}
  <h2>Подготовить на завтра</h2><p class="muted" style="margin:-6px 0 10px">${WEEK[next][0]}</p>${checks("day" + next, prepFor(next))}`;
}

function dishView(i, j) {
    const d = WEEK[i][2][j];
    $.innerHTML = `<a class="back" href="#/day/${i}">← Назад</a>${pic(d, "hero")}
  <label class="btn">${photo(d) ? "Заменить фото" : "Добавить своё фото"}<input type="file" accept="image/*" id="file" hidden></label>
  ${own(d) ? '<button class="btn" id="del">Убрать фото</button>' : ""}
  <p class="eyebrow" style="margin-top:14px">${WEEK[i][0]} · ${MEALS[j]}</p><h1>${d.name}</h1>
  ${tiles(macros(d.items))}<p class="muted">Расчёт приблизительный. В вашем плане: ~${d.plan} ккал.</p>
  <h2>Ингредиенты</h2><ul class="list">${Object.entries(
      d.items,
  )
      .map(
          ([k, q]) =>
              `<li><span>${FOODS[k][0]}</span><b>${q} ${unit(k)}</b></li>`,
      )
      .join("")}</ul>
  <h2>Приготовление</h2><ol>${steps(d)
      .map((s) => `<li>${s}</li>`)
      .join("")}</ol>`;
    document.getElementById("file").onchange = (
        e,
    ) => {
        const f = e.target.files[0];
        if (!f) return;
        const img = new Image(),
            url = URL.createObjectURL(f);
        img.onload = () => {
            const k = Math.min(
                    1,
                    900 /
                        Math.max(
                            img.width,
                            img.height,
                        ),
                ),
                c =
                    document.createElement(
                        "canvas",
                    );
            c.width = img.width * k;
            c.height = img.height * k;
            c.getContext("2d").drawImage(
                img,
                0,
                0,
                c.width,
                c.height,
            );
            URL.revokeObjectURL(url);
            if (
                !store.set(
                    "photo:" + d.name,
                    c.toDataURL(
                        "image/jpeg",
                        0.8,
                    ),
                )
            )
                alert(
                    "Не хватило места для фото",
                );
            dishView(i, j);
        };
        img.onerror = () =>
            alert(
                "Не получилось открыть это фото",
            );
        img.src = url;
    };
    const del = document.getElementById("del");
    if (del)
        del.onclick = () => {
            store.set("photo:" + d.name, null);
            dishView(i, j);
        };
}

function prepView() {
    const portions = (k) =>
        WEEK.flatMap(([day, , ms], i) =>
            ms
                .map((d, j) =>
                    d.items[k]
                        ? [
                              `${k}${i}${j}`,
                              `${day}, ${MEALS[j].toLowerCase()}`,
                              d.items[k] + " г",
                          ]
                        : null,
                )
                .filter(Boolean),
        );
    const total = (k) =>
        portions(k).reduce(
            (a, p) => a + parseInt(p[2]),
            0,
        );
    $.innerHTML = `<h1>Заготовки</h1><p class="muted">Один раз в начале недели: разложите сырое мясо по порциям, подпишите и заморозьте. Вечером перекладывайте порции на завтра в холодильник.</p>
  <h2>Говяжий фарш · ${total("beef")} г</h2>${checks("portion", portions("beef"))}
  <h2>Куриная грудка · ${total("chicken")} г</h2>${checks("portion", portions("chicken"))}`;
}

function shopView() {
    const sum = {};
    WEEK.forEach((d) =>
        d[2].forEach((m) =>
            Object.entries(m.items).forEach(
                ([k, q]) =>
                    (sum[k] = (sum[k] || 0) + q),
            ),
        ),
    );
    const groups = {
        "Мясо, яйца, молочное": [
            "beef",
            "chicken",
            "egg",
            "greek",
            "yog",
            "tvorog",
            "milk",
            "cheese",
        ],
        "Овощи и фрукты": [
            "cuc",
            "tom",
            "mand",
            "apple",
            "pear",
            "berry",
        ],
        "Крупы и остальное": [
            "rice",
            "buck",
            "pasta",
            "oats",
            "bread",
            "flour",
            "sauce",
            "oil",
            "sugar",
            "nuts",
        ],
    };
    $.innerHTML = `<h1>Покупки</h1><p class="muted">Всё на неделю по граммовкам меню (овощи и фрукты берите с небольшим запасом).</p>
  ${Object.entries(groups)
      .map(
          ([g, ks]) =>
              `<h2>${g}</h2>${checks(
                  "shop",
                  ks.map((k) => [
                      k,
                      FOODS[k][0],
                      `${sum[k]} ${unit(k)}`,
                  ]),
              )}`,
      )
      .join("")}`;
}

function render() {
    const [, view, a, b] =
        location.hash.split("/");
    if (view === "dish" && WEEK[a]?.[2][b])
        dishView(+a, +b);
    else if (view === "prep") prepView();
    else if (view === "shop") shopView();
    else
        dayView(
            view === "day" && WEEK[a]
                ? +a
                : today(),
        );
    const tab =
        view === "prep" || view === "shop"
            ? view
            : "day";
    document
        .querySelectorAll("#nav a")
        .forEach((x) =>
            x.classList.toggle(
                "on",
                x.dataset.tab === tab,
            ),
        );
    scrollTo(0, 0);
}
$.addEventListener("change", (e) => {
    if (e.target.dataset.k)
        store.set(
            e.target.dataset.k,
            e.target.checked ? "1" : null,
        );
});
addEventListener("hashchange", render);
// при возврате в приложение на следующий день показываем актуальный день
let shown = new Date().toDateString();
document.addEventListener(
    "visibilitychange",
    () => {
        if (
            !document.hidden &&
            shown !== new Date().toDateString()
        ) {
            shown = new Date().toDateString();
            location.hash = "#/";
            render();
        }
    },
);
render();
if ("serviceWorker" in navigator)
    navigator.serviceWorker.register("sw.js");
