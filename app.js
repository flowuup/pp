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
