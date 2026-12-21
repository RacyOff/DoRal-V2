import fs from "node:fs";
import path from "node:path";

const contentRoot = path.resolve("src/content");
const referenceRoot = path.join(contentRoot, "references");

const titleMap = {
  "agricultural-machinery": "Poljoprivredna mehanizacija",
  "doors-doors": "Vrata Doors",
  "intergenerational-center-bled": "Međugeneracijski centar Bled",
  "joze-pucnik-airport": "Zračna luka Jože Pučnik",
  "lesko-windows": "Prozori Lesko",
  "organs-katowice-opus-400": "Orgulje Katowice – Opus 400",
  "salon-bonboniera-kras": "Salon Bonboniera Kraš",
  "terme-dobrna-spa": "Terme Dobrna",
  "transportation": "Transport",
  "ventilation-systems": "Ventilacijski sustavi",
};

const replacements = [
  ["Material used:", "Korišteni materijal:"],
  ["Materials used:", "Korišteni materijali:"],
  ["Material used", "Korišteni materijal"],
  ["Materials used", "Korišteni materijali"],
  ["Project:", "Projekt:"],
  ["Project", "Projekt"],
  ["Location:", "Lokacija:"],
  ["Location", "Lokacija"],
  ["Year of manufacture:", "Godina izrade:"],
  ["Year of manufacture", "Godina izrade"],
  ["Year of construction:", "Godina izgradnje:"],
  ["Year of construction", "Godina izgradnje"],
  ["Year:", "Godina:"],
  ["Year", "Godina"],
  ["Links to the website and articles in the media:", "Poveznice na mrežne stranice i medijske objave:"],
  ["Links to the website and media articles:", "Poveznice na mrežne stranice i medijske objave:"],
  ["Links to the website and articles in th", "Poveznice na mrežne stranice i medijske objave:"],
  ["Official website", "Službena stranica"],
  ["Useful website", "Koristan mrežni sadržaj"],
  ["Marine coatings", "Premazi za brodove"],
  ["Agricultural machinery", "Poljoprivredna mehanizacija"],
  ["base, finish, covering, and glaze", "baza, završni sloj, prekrivni sloj i lazura"],
  ["Intergenerational Center Bled", "Međugeneracijski centar Bled"],
  ["Jože Pučnik Airport", "Zračna luka Jože Pučnik"],
  ["Lesko Windows", "Prozori Lesko"],
  ["Transportation", "Transport"],
  ["Ventilation systems", "Ventilacijski sustavi"],
];

function replaceKnownEnglish(value) {
  let result = value;
  for (const [from, to] of replacements) {
    result = result.split(from).join(to);
  }
  return result;
}

function transformReference(fileName) {
  const filePath = path.join(referenceRoot, fileName);
  const data = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const translationKey = data.translationKey?.replace("reference:", "");

  if (titleMap[translationKey]) data.title = titleMap[translationKey];

  for (const field of ["title", "description"]) {
    if (typeof data[field] === "string") data[field] = replaceKnownEnglish(data[field]);
  }
  if (data.seo) {
    for (const field of ["title", "description"]) {
      if (typeof data.seo[field] === "string") {
        data.seo[field] = replaceKnownEnglish(data.seo[field]);
      }
    }
    if (typeof data.seo.description === "string" && data.seo.description.length > 180) {
      data.seo.description = `${data.seo.description.slice(0, 177).trimEnd()}...`;
    }
  }
  for (const fact of data.facts ?? []) {
    fact.label = replaceKnownEnglish(fact.label);
    if (typeof fact.value === "string") fact.value = replaceKnownEnglish(fact.value);
  }
  for (const link of data.links ?? []) {
    link.label = replaceKnownEnglish(link.label);
  }
  for (const image of data.images ?? []) {
    if (typeof image.alt === "string") image.alt = replaceKnownEnglish(image.alt);
  }

  fs.writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`);
}

for (const fileName of fs.readdirSync(referenceRoot).filter((name) => name.endsWith(".hr.json"))) {
  transformReference(fileName);
}

const suspiciousEnglish = [
  /\bProject\b/i,
  /\bMaterial(s)? used\b/i,
  /\bLocation\b/i,
  /\bYear of (manufacture|construction)\b/i,
  /\bOfficial website\b/i,
  /\bLinks to the website\b/i,
];

const issues = [];
for (const collection of ["categories", "products", "references", "pages", "publications"]) {
  const directory = path.join(contentRoot, collection);
  if (!fs.existsSync(directory)) continue;
  for (const fileName of fs.readdirSync(directory).filter((name) => name.endsWith(".hr.json"))) {
    const filePath = path.join(directory, fileName);
    const text = fs.readFileSync(filePath, "utf8");
    for (const pattern of suspiciousEnglish) {
      if (pattern.test(text)) issues.push(`${collection}/${fileName}: ${pattern}`);
    }
  }
}

if (issues.length > 0) {
  console.log("Remaining Croatian English-pattern issues:");
  for (const issue of issues) console.log(`- ${issue}`);
  process.exitCode = 2;
} else {
  console.log("Croatian English-pattern audit passed.");
}
