const LIST_URL = "https://pokeapi.co/api/v2/pokemon?limit=151";
const imgUrl = (id) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

const $ = (id) => document.getElementById(id);
let pokemons = [];

async function loadData() {
  try {
    const res = await fetch(LIST_URL);
    if (!res.ok) throw new Error("Server menjawab status " + res.status);
    const data = await res.json();
    pokemons = data.results.map((p) => ({
      name: p.name,
      url: p.url,
      id: Number(p.url.split("/").filter(Boolean).pop()),
    }));
    $("status").classList.add("hidden");
    render();
  } catch (err) {
    $("status").textContent =
      "Gagal memuat data. Cek koneksi internet lalu refresh. (" + err.message + ")";
    $("status").classList.add("text-red-600");
  }
}

function render() {
  const q = $("search").value.trim().toLowerCase();
  const sort = $("sort").value;
  const list = pokemons.filter((p) => p.name.includes(q));
  list.sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : a.id - b.id));

  $("count").textContent = list.length + " Pokémon ditemukan";
  $("count").classList.remove("hidden");

  $("grid").innerHTML = list.length
    ? list
        .map(
          (p) => `
      <button data-id="${p.id}" class="card bg-white rounded-xl shadow hover:shadow-lg hover:-translate-y-1 transition p-4 text-center">
        <img src="${imgUrl(p.id)}" alt="${p.name}" class="w-28 h-28 mx-auto object-contain" loading="lazy" />
        <p class="text-xs text-slate-400 mt-2">#${String(p.id).padStart(3, "0")}</p>
        <h3 class="font-semibold capitalize">${p.name}</h3>
      </button>`
        )
        .join("")
    : '<p class="col-span-full text-center text-slate-500">Pokémon tidak ditemukan.</p>';
}

async function showDetail(id) {
  const p = pokemons.find((x) => x.id === id);
  $("m-name").textContent = p.name;
  $("m-img").src = imgUrl(id);
  $("m-body").textContent = "Memuat...";
  $("modal").classList.remove("hidden");
  $("modal").classList.add("flex");

  try {
    const res = await fetch(p.url);
    if (!res.ok) throw new Error("status " + res.status);
    const d = await res.json();
    const types = d.types.map((t) => t.type.name).join(", ");
    const abilities = d.abilities.map((a) => a.ability.name).join(", ");
    const stats = d.stats
      .map(
        (s) => `
        <div>
          <div class="flex justify-between text-xs"><span class="capitalize">${s.stat.name}</span><span>${s.base_stat}</span></div>
          <div class="h-2 bg-slate-200 rounded"><div class="h-2 bg-red-500 rounded" style="width:${Math.min(s.base_stat / 2, 100)}%"></div></div>
        </div>`
      )
      .join("");
    $("m-body").innerHTML = `
      <p><span class="text-slate-500">Tipe:</span> <b class="capitalize">${types}</b></p>
      <p><span class="text-slate-500">Tinggi:</span> <b>${d.height / 10} m</b> &nbsp; <span class="text-slate-500">Berat:</span> <b>${d.weight / 10} kg</b></p>
      <p><span class="text-slate-500">Kemampuan:</span> <b class="capitalize">${abilities}</b></p>
      <div class="space-y-1 pt-2">${stats}</div>`;
  } catch (err) {
    $("m-body").textContent = "Gagal memuat detail: " + err.message;
  }
}

function closeModal() {
  $("modal").classList.add("hidden");
  $("modal").classList.remove("flex");
}

$("search").addEventListener("input", render);
$("sort").addEventListener("change", render);
$("grid").addEventListener("click", (e) => {
  const card = e.target.closest(".card");
  if (card) showDetail(Number(card.dataset.id));
});
$("m-close").addEventListener("click", closeModal);
$("modal").addEventListener("click", (e) => { if (e.target === $("modal")) closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

loadData();