// script.js : charge projects.json, affiche les cartes, gère les filtres.

const grid = document.getElementById("projects-grid");
const chips = document.querySelectorAll(".chip");
let projects = []; // la liste complète, remplie après le chargement du fichier JSON

// Petit outil : crée un élément HTML avec une classe et un texte.
// On utilise textContent (et non innerHTML) : c’est plus sûr et plus simple.
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

// Transforme un texte en nom de classe CSS : "À venir" -> "a-venir", "Terminé" -> "termine".
function toClassName(text) {
  return text
    .normalize("NFD")                 // sépare les lettres de leurs accents
    .replace(/[\u0300-\u036f]/g, "")  // supprime les accents
    .toLowerCase()
    .replace(/\s+/g, "-");            // remplace les espaces par des tirets
}

// Construit la carte d’un projet.
function createCard(project) {
  const card = el("article", `card cat-${project.category}`);
  card.append(el("span", "tag", project.category));
  card.append(el("h3", "", project.title));
  card.append(el("p", "", project.summary));

  const tech = el("ul", "tech");
  project.tech.forEach((name) => tech.append(el("li", "", name)));
  card.append(tech);

  card.append(el("span", `status status-${toClassName(project.status)}`, project.status));

  // Le lien n’apparaît que si le projet en a un dans le JSON.
  if (project.link) {
    const link = el("a", "", "Voir le projet");
    link.href = project.link;
    card.append(link);
  }
  return card;
}

// Affiche les projets de la catégorie choisie ("all" = tous).
function render(filter) {
  grid.replaceChildren(); // vide la grille
  const shown = projects.filter((p) => filter === "all" || p.category === filter);
  if (shown.length === 0) {
    grid.append(el("p", "", "Aucun projet dans cette catégorie pour l’instant."));
    return;
  }
  shown.forEach((project) => grid.append(createCard(project)));
}

// Clic sur un filtre : on met à jour le bouton actif, puis on réaffiche.
chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chips.forEach((c) => {
      c.classList.remove("is-active");
      c.setAttribute("aria-pressed", "false");
    });
    chip.classList.add("is-active");
    chip.setAttribute("aria-pressed", "true");
    render(chip.dataset.filter);
  });
});

// Chargement du fichier JSON au démarrage.
async function loadProjects() {
  try {
    const response = await fetch("projects.json");
    projects = await response.json();
    render("all");
  } catch (error) {
    grid.append(el("p", "", "Impossible de charger les projets. Ouvre le site avec un serveur local (Live Server ou python -m http.server)."));
  }
}

loadProjects();