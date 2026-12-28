export const fields = {
  profile: ["name", "title", "location", "bio", "highlight"],
  skills: ["area", "tools"],
  experience: ["company", "role", "dates", "work"],
  projects: ["name", "category", "summary", "details", "stack", "url", "image"],
  services: [
    "name",
    "description",
    "image",
    "caption",
    "details",
    "deliverables",
    "brief",
  ],
  testimonials: ["name", "role", "quote", "published"],
  seo: ["title", "description"],
  settings: ["email", "github", "telegram", "linkedin", "resume"],
};
export const sections = ["profile", "seo", "settings"];
export const statuses = ["New", "In progress", "Replied", "Closed"];
export const emailOK = (x) =>
  typeof x === "string" &&
  x.length < 200 &&
  /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(x);
export function clean(d) {
  const result = {};
  for (const [key, names] of Object.entries(fields)) {
    const single = sections.includes(key),
      rows = single ? [d[key]] : d[key];
    if (!Array.isArray(rows) || rows.length > 150) throw Error(key);
    const list = rows.map((row) => {
      const obj = {};
      for (const name of names) {
        if (name === "published") {
          obj[name] = row[name] === true;
          continue;
        }
        if (typeof row[name] !== "string" || row[name].length > 5000)
          throw Error(name);
        const val = row[name].trim();
        if (
          !val &&
          ((!single && names[0] === name) ||
            [
              "title",
              "bio",
              "description",
              "summary",
              "quote",
              "email",
              "resume",
            ].includes(name) ||
            (key === "profile" && name === "name"))
        )
          throw Error(name);
        if (name === "email" && !emailOK(val)) throw Error("email");
        if (
          val &&
          ["url", "image", "github", "telegram", "linkedin", "resume"].includes(
            name,
          )
        ) {
          if (
            /[\\\s]/.test(val) ||
            !(/^\/[\w.-]+$/.test(val) || new URL(val).protocol === "https:")
          )
            throw Error(name);
        }
        obj[name] = val;
      }
      return obj;
    });
    result[key] = single ? list[0] : list;
  }
  return result;
}
export function publicCopy(d) {
  return {
    ...d,
    testimonials: d.testimonials.filter((x) => x.published === true),
  };
}
export function inquiry(b) {
  if (
    !b ||
    b.trap ||
    !emailOK(b.email) ||
    !["name", "service", "message"].every(
      (k) =>
        typeof b[k] === "string" &&
        b[k].trim() &&
        b[k].length <= (k === "message" ? 3500 : 110),
    ) ||
    b.message.trim().length < 12 ||
    /[\r\n]/.test(b.name + b.service)
  )
    return null;
  return {
    name: b.name.trim(),
    email: b.email,
    service: b.service.trim(),
    message: b.message.trim(),
  };
}
