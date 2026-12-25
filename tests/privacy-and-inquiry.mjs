import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const read = (path) => readFileSync(path, "utf8");
const layout = read("src/layouts/BaseLayout.astro");
const home = read("src/components/pages/HomePage.astro");
const form = read("src/components/InquiryForm.astro");
const privacyPreferences = read("src/scripts/privacy-preferences.ts");
const contact = read("src/components/ContactPage.astro");
const endpoint = read("public/api/inquiry.php");

assert.ok(home.includes("<InquiryForm"), "home includes the enquiry form");
assert.ok(
  form.includes('action="/api/inquiry.php"'),
  "form posts to local endpoint",
);
for (const field of ["name", "email", "message", "privacy", "website"]) {
  assert.ok(form.includes(`name="${field}"`), `form includes ${field}`);
}
assert.ok(endpoint.includes("FILTER_VALIDATE_EMAIL"));
assert.ok(endpoint.includes("mail('info@doral.si'"));
assert.ok(endpoint.includes("REQUEST_METHOD"));
assert.ok(form.includes("fetch(form.action"));
assert.ok(form.includes('new URL("mailto:info@doral.si")'));

assert.ok(layout.includes("<PrivacyControls"));
assert.ok(
  !layout.includes("fonts.googleapis.com"),
  "no unconditional Google Fonts request",
);
assert.ok(
  !layout.includes("fonts.gstatic.com"),
  "no unconditional Google Fonts request",
);
assert.ok(privacyPreferences.includes('"doral-privacy-v1"'));
assert.ok(contact.includes("readPrivacyPreferences"));
assert.ok(contact.includes("savePrivacyPreferences(true)"));

for (const locale of ["sl", "en", "hr"]) {
  const policy = JSON.parse(
    read(`src/content/pages/privacy-policy.${locale}.json`),
  );
  const policyText = policy.sections.map((section) => section.body).join(" ");
  assert.ok(
    policyText.includes("doral-privacy-v1"),
    `${locale} documents storage`,
  );
  assert.ok(
    !/no web contact form|nima spletnega kontaktnega obrazca|nema web-obrazac/i.test(
      policyText,
    ),
  );
}

if (existsSync("dist")) {
  for (const prefix of ["", "en/", "hr/"]) {
    const builtHome = read(`dist/${prefix}index.html`);
    assert.ok(builtHome.includes('action="/api/inquiry.php"'));
    assert.ok(builtHome.includes("data-privacy-dialog"));
  }
  assert.ok(
    existsSync("dist/api/inquiry.php"),
    "endpoint is copied into build",
  );
  const builtContact = read("dist/kontakt/index.html");
  assert.ok(builtContact.includes("data-map-src="));
  assert.ok(
    !builtContact.includes(
      '<iframe data-map-frame src="https://maps.google.com',
    ),
    "Google Maps has no eager iframe source",
  );
}

console.log("Privacy controls and enquiry form validation passed.");
