import { useState, useRef, useEffect } from "react";

const TRANSLATIONS = {
  fr: {
    tagline: "CUISINE AVEC CE QUE T'AS",
    free: "✨ GRATUIT",
    regime: "RÉGIME",
    photoPrompt: "Prends une photo de ton frigo",
    photoSub: "ou clique pour choisir une image",
    photoLoaded: "✓ Photo chargée — clique pour changer",
    analyze: { recipes: "🔍 Générer mes recettes", shopping: "🛒 Générer ma liste", planner: "🗓️ Générer mon planning" },
    loading: "⏳ Analyse en cours...",
    share: "📸 Partager avec la communauté",
    shared: "✅ Partagé avec la communauté !",
    noPhoto: { recipes: "Prends une photo de ton frigo pour commencer", shopping: "Prends une photo de ton frigo pour ta liste de courses", planner: "Prends une photo de ton frigo pour ton planning semaine" },
    remaining: "RESTANTS",
    uncheckAll: "Tout décocher",
    sharedPosts: "RECETTES PARTAGÉES",
    favorites: "⭐ FAVORIS",
    noFavorites: "Aucun favori pour l'instant",
    addFav: "⭐ Ajouter aux favoris",
    removeFav: "★ Retirer des favoris",
    tabs: ["👨‍🍳 Recettes", "🛒 Courses", "🗓️ Planning", "📸 Communauté", "⭐ Favoris"],
    diet: ["🍽️ Aucun", "🌱 Végan", "🥗 Végétarien", "🌾 Sans gluten", "🥛 Sans lactose", "🥩 Kéto"],
  },
  en: {
    tagline: "COOK WITH WHAT YOU HAVE",
    free: "✨ FREE",
    regime: "DIET",
    photoPrompt: "Take a photo of your fridge",
    photoSub: "or click to choose an image",
    photoLoaded: "✓ Photo loaded — click to change",
    analyze: { recipes: "🔍 Generate my recipes", shopping: "🛒 Generate my list", planner: "🗓️ Generate my plan" },
    loading: "⏳ Analysing...",
    share: "📸 Share with community",
    shared: "✅ Shared with community!",
    noPhoto: { recipes: "Take a photo of your fridge to start", shopping: "Take a photo of your fridge for your shopping list", planner: "Take a photo of your fridge for your weekly plan" },
    remaining: "REMAINING",
    uncheckAll: "Uncheck all",
    sharedPosts: "SHARED RECIPES",
    favorites: "⭐ FAVORITES",
    noFavorites: "No favorites yet",
    addFav: "⭐ Add to favorites",
    removeFav: "★ Remove from favorites",
    tabs: ["👨‍🍳 Recipes", "🛒 Shopping", "🗓️ Planner", "📸 Community", "⭐ Favorites"],
    diet: ["🍽️ None", "🌱 Vegan", "🥗 Vegetarian", "🌾 Gluten-free", "🥛 Lactose-free", "🥩 Keto"],
  },
  es: {
    tagline: "COCINA CON LO QUE TIENES",
    free: "✨ GRATIS",
    regime: "DIETA",
    photoPrompt: "Toma una foto de tu nevera",
    photoSub: "o haz clic para elegir una imagen",
    photoLoaded: "✓ Foto cargada — clic para cambiar",
    analyze: { recipes: "🔍 Generar mis recetas", shopping: "🛒 Generar mi lista", planner: "🗓️ Generar mi plan" },
    loading: "⏳ Analizando...",
    share: "📸 Compartir con la comunidad",
    shared: "✅ ¡Compartido con la comunidad!",
    noPhoto: { recipes: "Toma una foto de tu nevera para empezar", shopping: "Toma una foto de tu nevera para tu lista", planner: "Toma una foto de tu nevera para tu planificación" },
    remaining: "RESTANTES",
    uncheckAll: "Desmarcar todo",
    sharedPosts: "RECETAS COMPARTIDAS",
    favorites: "⭐ FAVORITOS",
    noFavorites: "Sin favoritos por ahora",
    addFav: "⭐ Añadir a favoritos",
    removeFav: "★ Quitar de favoritos",
    tabs: ["👨‍🍳 Recetas", "🛒 Compras", "🗓️ Planning", "📸 Comunidad", "⭐ Favoritos"],
    diet: ["🍽️ Ninguno", "🌱 Vegano", "🥗 Vegetariano", "🌾 Sin gluten", "🥛 Sin lactosa", "🥩 Keto"],
  },
};

const DIET_IDS = ["none", "vegan", "vegetarian", "gluten_free", "lactose_free", "keto"];
const TABS = ["recipes", "shopping", "planner", "community", "favorites"];
const DAYS_FR = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
const DAYS_EN = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DAYS_ES = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
const MEALS_FR = ["Petit-déj", "Déjeuner", "Dîner"];
const MEALS_EN = ["Breakfast", "Lunch", "Dinner"];
const MEALS_ES = ["Desayuno", "Almuerzo", "Cena"];

const MOCK_COMMUNITY = [
  { id: 1, user: "Marie L.", recipe: "Ratatouille express", likes: 42, emoji: "🍆", time: "Il y a 2h" },
  { id: 2, user: "Thomas R.", recipe: "Omelette provençale", likes: 28, emoji: "🍳", time: "Il y a 4h" },
  { id: 3, user: "Sophie M.", recipe: "Soupe de légumes", likes: 61, emoji: "🥣", time: "Il y a 6h" },
];

async function callAPI(prompt, imageBase64 = null) {
  const response = await fetch("/api/hello", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, imageBase64 }),
  });
  const data = await response.json();
  return data.result || "";
}

function parseRecipes(text) {
  const blocks = text.split(/(?=RECETTE \d|RECIPE \d|RECETA \d)/i).filter(s => s.trim().length > 10);
  return blocks.slice(0, 3).map((block, i) => {
    const lines = block.split("\n");
    const title = lines[0].replace(/RECETTE \d[:-\s]*/i, "").replace(/RECIPE \d[:-\s]*/i, "").replace(/RECETA \d[:-\s]*/i, "").replace(/\*\*/g, "").trim();

    const getInfo = (keys) => {
      const found = lines.find(l => keys.some(k => l.toLowerCase().startsWith(k.toLowerCase())));
      return found ? found.split(":").slice(1).join(":").trim() : "—";
    };

    const descIndex = lines.findIndex(l => l.toLowerCase().startsWith("description"));
    let desc = "—";
    if (descIndex !== -1) {
        desc = lines.slice(descIndex + 1).join("\n").trim();
    }

    return {
      id: i,
      title: title || `Recette ${i + 1}`,
      desc: desc,
      calories: getInfo(["Calories"]),
      time: getInfo(["Temps", "Time", "Tiempo"]),
      cost: getInfo(["Coût", "Cost", "Coste"]),
    };
  });
}

function parseShoppingList(text) {
  return text.split("\n")
    .filter(l => l.trim().match(/^[-•*]/)) 
    .map(l => l.replace(/^[-•*]\s*/, "").replace(/\*\*/g, "").trim()) 
    .filter(Boolean);
}

function parsePlanner(text, days, meals) {
  const plan = {};
  days.forEach(d => { plan[d] = {}; });
  let currentDay = null;
  text.split("\n").forEach(line => {
    const day = days.find(d => line.includes(d));
    if (day) currentDay = day;
    if (currentDay && line.includes(":")) {
      meals.forEach(meal => {
        if (line.toLowerCase().includes(meal.toLowerCase().slice(0, 5))) {
          plan[currentDay][meal] = line.split(":").slice(1).join(":").replace(/\*\*/g, "").trim();
        }
      });
    }
  });
  return plan;
}

export default function FrigoChef() {
  const [lang, setLang] = useState("fr");
  const t = TRANSLATIONS[lang];
  const DAYS = lang === "fr" ? DAYS_FR : lang === "en" ? DAYS_EN : DAYS_ES;
  const MEALS = lang === "fr" ? MEALS_FR : lang === "en" ? MEALS_EN : MEALS_ES;

  const [tab, setTab] = useState("recipes");
  const [diet, setDiet] = useState(0);
  const [imageBase64, setImageBase64] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [recipes, setRecipes] = useState([]);
  const [shopping, setShopping] = useState([]);
  const [planner, setPlanner] = useState(null);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [community, setCommunity] = useState(MOCK_COMMUNITY);
  const [shared, setShared] = useState(false);
  const [checkedItems, setCheckedItems] = useState({});
  const [likedPosts, setLikedPosts] = useState({});
  const [favorites, setFavorites] = useState([]);
  const fileRef = useRef();

  useEffect(() => {
    const saved = localStorage.getItem("frigochef_favorites");
    if (saved) setFavorites(JSON.parse(saved));
  }, []);

  function saveFavorites(newFavs) {
    setFavorites(newFavs);
    localStorage.setItem("frigochef_favorites", JSON.stringify(newFavs));
  }

  function toggleFavorite(recipe) {
    const exists = favorites.find(f => f.title === recipe.title);
    if (exists) saveFavorites(favorites.filter(f => f.title !== recipe.title));
    else saveFavorites([...favorites, recipe]);
  }

  function isFavorite(recipe) {
    return favorites.some(f => f.title === recipe.title);
  }

  function handleImage(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        
        const MAX_WIDTH = 800;
        const scaleSize = MAX_WIDTH / img.width;
        canvas.width = MAX_WIDTH;
        canvas.height = img.height * scaleSize;
        
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
        
        setImagePreview(dataUrl);
        setImageBase64(dataUrl.split(",")[1]);
        setRecipes([]); setShopping([]); setPlanner(null); setSelectedRecipe(null); setShared(false);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  async function analyzeRecipes() {
    setLoading(true); setRecipes([]);
    const dietLabel = t.diet[diet];
    const dietNote = diet !== 0 ? `Diet/Régime: ${dietLabel}. Adapt all recipes.` : "";
    
    const prompt = `Tu es un chef cuisinier expert. Analyse cette image de frigo et propose 3 recettes. ${dietNote}

RÈGLES STRICTES :
1. Utilise UNIQUEMENT les ingrédients visibles sur la photo. N'invente AUCUN ingrédient. Tu peux seulement supposer la présence de sel, poivre, huile et eau.
2. Propose de vraies recettes cuisinées de A à Z. Ne propose pas de simplement réchauffer un plat préparé.

Réponds EXACTEMENT avec ce format (en ${lang === "fr" ? "Français" : lang === "en" ? "Anglais" : "Espagnol"}) :

RECETTE 1: [Nom de la recette]
Calories: [nombre] kcal
Temps: [durée] min
Coût: [montant]€
Description:
**Ingrédients :**
- [ingrédient 1]
- [ingrédient 2]

**Étapes :**
1. [étape 1]
2. [étape 2]

RECETTE 2: [Nom]
(Même format exact, Calories, Temps, Coût, puis Description en dernier avec ingrédients et étapes)

RECETTE 3: [Nom]
(Même format exact)`;

    try {
      const result = await callAPI(prompt, imageBase64);
      const parsed = parseRecipes(result);
      setRecipes(parsed.length > 0 ? parsed : [{ id: 0, title: "Analyse impossible", desc: "Réessaie avec une photo plus claire.", calories: "—", time: "—", cost: "—" }]);
    } catch { setRecipes([{ id: 0, title: "Erreur", desc: "Réessaie.", calories: "—", time: "—", cost: "—" }]); }
    setLoading(false);
  }

  async function analyzeShopping() {
    setLoading(true); setShopping([]);
    const dietLabel = t.diet[diet];
    const dietNote = diet !== 0 ? `Diet/Régime: ${dietLabel}. Adapt the list.` : "";
    
    const prompt = `Tu es un assistant personnel d'organisation de repas très précis. Analyse ce qu'il y a dans ce frigo. ${dietNote}

RÈGLES STRICTES :
1. Déduis ce qu'il manque pour créer des repas complets avec les ingrédients déjà présents.
2. NE PROPOSE PAS d'acheter ce qui est déjà visible dans le frigo.
3. Sois ultra-précis sur les quantités et les produits (ex: "500g de viande hachée", "2 courgettes", "1 pack de tortillas", au lieu de "De la viande" ou "Des légumes").
4. Liste environ 10 à 15 articles maximum.

Réponds EXACTEMENT avec ce format (en ${lang === "fr" ? "Français" : lang === "en" ? "Anglais" : "Espagnol"}), un article par ligne commençant par un tiret, sans aucun texte avant ni après :
- [Quantité] [Article]
- [Quantité] [Article]`;

    try {
      const result = await callAPI(prompt, imageBase64);
      setShopping(parseShoppingList(result));
    } catch { setShopping(["Erreur lors de la génération. Réessaie."]); }
    setLoading(false);
  }

  async function analyzePlanner() {
    setLoading(true); setPlanner(null);
    const dietLabel = t.diet[diet];
    const dietNote = diet !== 0 ? `Régime : ${dietLabel}.` : "";
    
    const prompt = `Tu es un coach en organisation de repas. Crée un planning de 7 jours basé sur ce frigo et sur la liste de courses idéale associée. ${dietNote}
    
    RÈGLES :
    1. Propose des plats variés et équilibrés.
    2. Utilise le format exact ci-dessous pour chaque jour.
    3. Pas de texte inutile avant ou après.

    Format pour chaque jour :
    ${DAYS[0]}:
    ${MEALS[0]}: [Plat]
    ${MEALS[1]}: [Plat]
    ${MEALS[2]}: [Plat]

    Fais cela pour les 7 jours : ${DAYS.join(", ")}.`;

    try {
      const result = await callAPI(prompt, imageBase64);
      setPlanner(parsePlanner(result, DAYS, MEALS));
    } catch { setPlanner({}); }
    setLoading(false);
  }

  function handleAnalyze() {
    if (tab === "recipes") analyzeRecipes();
    else if (tab === "shopping") analyzeShopping();
    else if (tab === "planner") analyzePlanner();
  }

  function handleShare() {
    if (!selectedRecipe) return;
    setCommunity([{ id: Date.now(), user: "Vous", recipe: selectedRecipe.title, likes: 0, emoji: "🍽️", time: "À l'instant" }, ...community]);
    setShared(true);
  }

  function toggleLike(postId) {
    const liked = likedPosts[postId];
    setLikedPosts(prev => ({ ...prev, [postId]: !liked }));
    setCommunity(prev => prev.map(p => p.id === postId ? { ...p, likes: p.likes + (liked ? -1 : 1) } : p));
  }

  const needsImage = ["recipes", "shopping", "planner"].includes(tab);

  const S = {
    page: { minHeight: "100vh", background: "linear-gradient(160deg, #0d0d0d 0%, #0d150d 60%, #0d1515 100%)", fontFamily: "'Georgia', serif", color: "#f0ead6" },
    header: { background: "linear-gradient(90deg, #0a1f0a, #1f1a00, #0a1f1f)", borderBottom: "1px solid #1a3a1a", padding: "16px 20px", display: "flex", alignItems: "center", gap: "14px" },
    inner: { maxWidth: "480px", margin: "0 auto", padding: "14px" },
    tabBar: { display: "flex", background: "#090909", borderRadius: "12px", padding: "3px", marginBottom: "14px", border: "1px solid #141e14", gap: "2px", overflowX: "auto" },
    card: (active) => ({ background: "#0d0d0d", border: `1px solid ${active ? "#3a7a1a" : "#141e14"}`, borderRadius: "12px", marginBottom: "10px" }),
    statBox: { flex: 1, background: "#111", borderRadius: "8px", padding: "6px 2px", textAlign: "center" },
    empty: { textAlign: "center", padding: "40px 16px", color: "#1a3a1a" },
  };

  return (
    <div style={S.page}>
      <div style={S.header}>
        <span style={{ fontSize: "34px" }}>🥬</span>
        <div>
          <h1 style={{ margin: 0, fontSize: "21px", color: "#a8d878", letterSpacing: "3px", fontWeight: "normal" }}>MON FRIGO <span style={{ color: "#f0c060" }}>AI</span></h1>
          <p style={{ margin: 0, fontSize: "9px", color: "#4a6a2a", letterSpacing: "3px" }}>{t.tagline}</p>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: "6px", alignItems: "center" }}>
          {["fr", "en", "es"].map(l => (
            <button key={l} onClick={() => setLang(l)} style={{ background: lang === l ? "#0d2a0d" : "transparent", border: `1px solid ${lang === l ? "#5abf1a" : "#141e14"}`, borderRadius: "6px", padding: "3px 7px", color: lang === l ? "#90c850" : "#3a5a2a", fontSize: "10px", cursor: "pointer", fontFamily: "Georgia, serif" }}>
              {l.toUpperCase()}
            </button>
          ))}
          <div style={{ background: "#0d1f0d", border: "1px solid #2a5a1a", borderRadius: "20px", padding: "3px 10px", fontSize: "10px", color: "#6abf2a" }}>{t.free}</div>
        </div>
      </div>

      <div style={S.inner}>
        {/* Tabs */}
        <div style={S.tabBar}>
          {TABS.map((tid, i) => (
            <button key={tid} onClick={() => setTab(tid)} style={{ flex: "0 0 auto", padding: "8px 10px", border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "10px", fontFamily: "Georgia, serif", background: tab === tid ? "linear-gradient(135deg, #152a0d, #2a5a14)" : "transparent", color: tab === tid ? "#b0e080" : "#3a5a2a", transition: "all 0.2s", whiteSpace: "nowrap" }}>
              {t.tabs[i]}
            </button>
          ))}
        </div>

        {/* Diet selector */}
        {needsImage && (
          <div style={{ marginBottom: "12px" }}>
            <p style={{ fontSize: "9px", color: "#3a5a2a", letterSpacing: "2px", margin: "0 0 7px" }}>{t.regime}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
              {t.diet.map((label, i) => (
                <button key={i} onClick={() => setDiet(i)} style={{ padding: "4px 9px", border: diet === i ? "1px solid #5abf1a" : "1px solid #141e14", borderRadius: "20px", background: diet === i ? "#0d2a0d" : "transparent", color: diet === i ? "#90c850" : "#3a5a2a", fontSize: "10px", cursor: "pointer", fontFamily: "Georgia, serif" }}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Upload zone */}
        {needsImage && (
          <div onClick={() => fileRef.current?.click()} style={{ border: `2px dashed ${imagePreview ? "#2a5a1a" : "#141e14"}`, borderRadius: "12px", padding: "18px", textAlign: "center", cursor: "pointer", marginBottom: "12px", background: imagePreview ? "#070d07" : "transparent", transition: "all 0.3s" }}>
            {imagePreview ? (
              <>
                <img src={imagePreview} alt="Frigo" style={{ width: "100%", maxHeight: "170px", objectFit: "cover", borderRadius: "8px" }} />
                <p style={{ margin: "7px 0 0", fontSize: "10px", color: "#5abf1a" }}>{t.photoLoaded}</p>
              </>
            ) : (
              <>
                <div style={{ fontSize: "40px", marginBottom: "6px" }}>📸</div>
                <p style={{ margin: 0, color: "#2a4a2a", fontSize: "12px" }}>{t.photoPrompt}</p>
                <p style={{ margin: "3px 0 0", color: "#141e14", fontSize: "10px" }}>{t.photoSub}</p>
              </>
            )}
            <input ref={fileRef} type="file" accept="image/*" capture="environment" style={{ display: "none" }} onChange={e => handleImage(e.target.files[0])} />
          </div>
        )}

        {/* CTA */}
        {needsImage && imageBase64 && (
          <button onClick={handleAnalyze} disabled={loading} style={{ width: "100%", padding: "12px", border: "none", borderRadius: "11px", background: loading ? "#0d150d" : "linear-gradient(135deg, #205a10, #4aaa20)", color: loading ? "#2a4a2a" : "#071007", fontSize: "13px", fontFamily: "Georgia, serif", fontWeight: "bold", cursor: loading ? "not-allowed" : "pointer", marginBottom: "16px", letterSpacing: "1px", transition: "all 0.3s" }}>
            {loading ? t.loading : t.analyze[tab]}
          </button>
        )}

        {/* RECIPES */}
        {tab === "recipes" && (
          <>
            {recipes.map(r => (
              <div key={r.id} style={S.card(selectedRecipe?.id === r.id)}>
                <div onClick={() => setSelectedRecipe(selectedRecipe?.id === r.id ? null : r)} style={{ padding: "14px", cursor: "pointer" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                    <h3 style={{ margin: 0, fontSize: "15px", color: "#b8e070" }}>{r.title}</h3>
                    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                      <button onClick={(e) => { e.stopPropagation(); toggleFavorite(r); }} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "16px" }}>
                        {isFavorite(r) ? "⭐" : "☆"}
                      </button>
                      <span style={{ color: "#2a5a1a", fontSize: "14px" }}>{selectedRecipe?.id === r.id ? "▲" : "▼"}</span>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: "7px" }}>
                    {[{ icon: "🔥", val: r.calories }, { icon: "⏱️", val: r.time }, { icon: "💰", val: r.cost }].map((s, i) => (
                      <div key={i} style={S.statBox}>
                        <div style={{ fontSize: "13px" }}>{s.icon}</div>
                        <div style={{ fontSize: "9px", color: "#4a6a2a", marginTop: "2px" }}>{s.val}</div>
                      </div>
                    ))}
                  </div>
                </div>
                {selectedRecipe?.id === r.id && (
                  <div style={{ padding: "0 14px 14px", borderTop: "1px solid #141e14" }}>
                    <p style={{ margin: "10px 0 0", fontSize: "12px", color: "#7a9a5a", lineHeight: "1.6", whiteSpace: "pre-wrap" }}>{r.desc}</p>
                  </div>
                )}
              </div>
            ))}
            {selectedRecipe && !shared && (
              <button onClick={handleShare} style={{ width: "100%", padding: "10px", border: "1px solid #4a3000", borderRadius: "11px", background: "#0d0900", color: "#e8b850", fontSize: "12px", fontFamily: "Georgia, serif", cursor: "pointer", marginTop: "4px" }}>
                {t.share}
              </button>
            )}
            {shared && <div style={{ padding: "11px", borderRadius: "11px", background: "#060d06", border: "1px solid #1a4a1a", textAlign: "center", color: "#5abf1a", fontSize: "12px" }}>{t.shared}</div>}
            {!imageBase64 && recipes.length === 0 && <div style={S.empty}><div style={{ fontSize: "52px", marginBottom: "10px" }}>🥕</div><p style={{ fontSize: "12px" }}>{t.noPhoto.recipes}</p></div>}
          </>
        )}

        {/* SHOPPING */}
        {tab === "shopping" && (
          <>
            {shopping.length > 0 && (
              <>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                  <p style={{ fontSize: "9px", color: "#3a5a2a", letterSpacing: "2px", margin: 0 }}>{shopping.filter(i => !checkedItems[i]).length}/{shopping.length} {t.remaining}</p>
                  <button onClick={() => setCheckedItems({})} style={{ background: "none", border: "none", color: "#2a4a2a", fontSize: "10px", cursor: "pointer", fontFamily: "Georgia, serif" }}>{t.uncheckAll}</button>
                </div>
                <div style={{ background: "#090909", borderRadius: "3px", height: "3px", marginBottom: "14px", overflow: "hidden" }}>
                  <div style={{ background: "linear-gradient(90deg, #2a6a10, #5abf20)", height: "100%", width: `${(Object.values(checkedItems).filter(Boolean).length / shopping.length) * 100}%`, transition: "width 0.3s", borderRadius: "3px" }} />
                </div>
                {shopping.length > 0 && (
  <button 
    onClick={() => alert("Connexion aux services de livraison (Uber Eats / Carrefour) en cours... \n\nCette fonctionnalité nécessite un compte partenaire.")}
    style={{ 
      width: "100%", 
      padding: "12px", 
      background: "linear-gradient(135deg, #00CCBB, #00a396)", 
      color: "white", 
      border: "none", 
      borderRadius: "11px", 
      fontWeight: "bold", 
      marginBottom: "16px", 
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "10px",
      fontSize: "13px"
    }}
  >
    <span>🛒</span> Commander les manquants (Livraison 15 min)
  </button>
)}
                {shopping.map((item, i) => (
                  <div key={i} onClick={() => setCheckedItems(prev => ({ ...prev, [item]: !prev[item] }))} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 13px", background: checkedItems[item] ? "#070d07" : "#0d0d0d", border: "1px solid #141e14", borderRadius: "9px", marginBottom: "6px", cursor: "pointer", opacity: checkedItems[item] ? 0.4 : 1, transition: "all 0.2s" }}>
                    <div style={{ width: "18px", height: "18px", borderRadius: "50%", border: `2px solid ${checkedItems[item] ? "#3a7a1a" : "#141e14"}`, background: checkedItems[item] ? "#142a0a" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", flexShrink: 0, color: "#5abf1a" }}>
                      {checkedItems[item] ? "✓" : ""}
                    </div>
                    <span style={{ fontSize: "12px", color: checkedItems[item] ? "#2a4a2a" : "#a0c080", textDecoration: checkedItems[item] ? "line-through" : "none" }}>{item}</span>
                  </div>
                ))}
              </>
            )}
            {!imageBase64 && shopping.length === 0 && <div style={S.empty}><div style={{ fontSize: "52px", marginBottom: "10px" }}>🛒</div><p style={{ fontSize: "12px" }}>{t.noPhoto.shopping}</p></div>}
          </>
        )}

        {/* PLANNER */}
        {tab === "planner" && (
          <>
            {planner && (
              <button 
                onClick={() => alert("Synchronisation avec votre calendrier (Google/Apple) en cours...")}
                style={{ 
                  width: "100%", padding: "12px", background: "rgba(160, 208, 112, 0.1)", 
                  color: "#a0d070", border: "1px dashed #a0d070", borderRadius: "11px", 
                  marginBottom: "16px", cursor: "pointer", fontSize: "11px"
                }}
              >
                🗓️ EXPORTER VERS MON CALENDRIER
              </button>
            )}

            {planner && DAYS.map(day => (
              <div key={day} style={{ background: "#0d0d0d", border: "1px solid #141e14", borderRadius: "14px", padding: "18px", marginBottom: "12px" }}>
                <div style={{ background: "linear-gradient(90deg, #0a1a0a, #1a1700)", padding: "9px 13px", borderRadius: "8px", marginBottom: "12px", borderLeft: "3px solid #a0d070" }}>
                  <h3 style={{ margin: 0, fontSize: "13px", color: "#a0d070", letterSpacing: "1px" }}>{day}</h3>
                </div>
                <div style={{ padding: "0 5px" }}>
                  {MEALS.map(meal => (
                    <div key={meal} style={{ display: "flex", gap: "10px", alignItems: "flex-start", marginBottom: "10px" }}>
                      <span style={{ fontSize: "9px", color: "#3a5a2a", letterSpacing: "1px", width: "55px", flexShrink: 0, paddingTop: "2px" }}>{meal.toUpperCase()}</span>
                      <span style={{ fontSize: "11px", color: "#7a9a5a", lineHeight: "1.4" }}>{planner[day]?.[meal] || "—"}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {!imageBase64 && !planner && <div style={S.empty}><div style={{ fontSize: "52px", marginBottom: "10px" }}>📅</div><p style={{ fontSize: "12px" }}>{t.noPhoto.planner}</p></div>}
          </>
        )}

        {/* COMMUNITY */}
        {tab === "community" && (
          <>
            <p style={{ fontSize: "9px", color: "#3a5a2a", letterSpacing: "2px", marginBottom: "12px" }}>{t.sharedPosts}</p>
            {community.map(post => (
              <div key={post.id} style={{ background: "#0d0d0d", border: "1px solid #141e14", borderRadius: "11px", padding: "13px", marginBottom: "9px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "7px", marginBottom: "5px" }}>
                      <div style={{ width: "24px", height: "24px", borderRadius: "50%", background: "#141e14", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px" }}>{post.emoji}</div>
                      <span style={{ fontSize: "11px", color: "#5abf1a", fontWeight: "bold" }}>{post.user}</span>
                      <span style={{ fontSize: "9px", color: "#1a3a1a" }}>{post.time}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: "13px", color: "#b0e070" }}>{post.recipe}</p>
                  </div>
                  <button onClick={() => toggleLike(post.id)} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: "2px" }}>
                    <span style={{ fontSize: "18px", filter: likedPosts[post.id] ? "none" : "grayscale(1)" }}>❤️</span>
                    <span style={{ fontSize: "10px", color: "#3a5a2a" }}>{post.likes}</span>
                  </button>
                </div>
              </div>
            ))}
          </>
        )}

        {/* FAVORITES */}
        {tab === "favorites" && (
          <>
            <p style={{ fontSize: "9px", color: "#3a5a2a", letterSpacing: "2px", marginBottom: "12px" }}>{t.favorites}</p>
            {favorites.length === 0 && <div style={S.empty}><div style={{ fontSize: "52px", marginBottom: "10px" }}>⭐</div><p style={{ fontSize: "12px" }}>{t.noFavorites}</p></div>}
            {favorites.map((r, i) => (
              <div key={i} style={S.card(false)}>
                <div style={{ padding: "14px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                    <h3 style={{ margin: 0, fontSize: "15px", color: "#b8e070" }}>{r.title}</h3>
                    <button onClick={() => toggleFavorite(r)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "16px" }}>⭐</button>
                  </div>
                  <div style={{ display: "flex", gap: "7px" }}>
                    {[{ icon: "🔥", val: r.calories }, { icon: "⏱️", val: r.time }, { icon: "💰", val: r.cost }].map((s, j) => (
                      <div key={j} style={S.statBox}>
                        <div style={{ fontSize: "13px" }}>{s.icon}</div>
                        <div style={{ fontSize: "9px", color: "#4a6a2a", marginTop: "2px" }}>{s.val}</div>
                      </div>
                    ))}
                  </div>
                  <p style={{ margin: "10px 0 0", fontSize: "12px", color: "#7a9a5a", lineHeight: "1.6" }}>{r.desc}</p>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}