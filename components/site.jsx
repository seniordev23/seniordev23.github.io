"use client";
import { useRef, useState } from "react";
import {
  FileText,
  Menu,
  X,
  Mail,
  Layers,
  FileSearch,
  Code2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Analytics from "./analytics";
import Mesh from "./mesh";
function Heading({ children }) {
  return (
    <h2>
      {children}
      <span className="text-orange-600">.</span>
    </h2>
  );
}
function Visual({ item }) {
  if (item.image === "/services.png")
    return (
      <div
        className="shot"
        style={{
          backgroundImage: "url(/services.png)",
          backgroundSize: "302% auto",
          backgroundPosition: item.name.includes("Face")
            ? "center 34%"
            : "right 41%",
        }}
      />
    );
  if (item.image)
    return (
      <img
        className="shot"
        loading="lazy"
        src={item.image}
        alt={item.name + (item.image === "/docs.jpg" ? " documentation" : "")}
      />
    );
  const Icon = item.name.includes("PDF") ? FileSearch : Layers;
  return (
    <div
      className="shot grid place-items-center text-white"
      style={{
        background:
          "repeating-radial-gradient(ellipse at 14% 150%,#ffffff26 0px,transparent 1px,transparent 6px)," +
          (Icon === Layers ? "#102934" : "#ba401f"),
      }}
    >
      <Icon size={82} strokeWidth={1.25} />
    </div>
  );
}
function Enquiry({ services, connected, settings, service, setService }) {
  const [busy, pending] = useState(false),
    [note, say] = useState("");
  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    if (!connected) {
      location.href =
        "mailto:" +
        settings.email +
        "?subject=" +
        encodeURIComponent(data.service) +
        "&body=" +
        encodeURIComponent(
          data.message + "\n\n" + data.name + " · " + data.email,
        );
      say(
        "Review and send the draft in your mail app, or email " +
          settings.email,
      );
      return;
    }
    pending(true);
    say("");
    try {
      const res = await fetch("/api/enquire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        say((await res.json()).error || "Please email me directly.");
        return;
      }
      form.reset();
      setService("Other");
      say("Thank you. Your enquiry is in my inbox.");
    } catch {
      say("Unable to submit. Please email " + settings.email);
    } finally {
      pending(false);
    }
  }
  return (
    <form className="mt-8 grid gap-5 md:grid-cols-3" onSubmit={submit}>
      <label>
        Service
        <select
          name="service"
          value={service}
          onChange={(e) => setService(e.target.value)}
        >
          {services.map((s, i) => (
            <option key={i}>{s.name}</option>
          ))}
          <option>Other</option>
        </select>
      </label>
      <label>
        Name
        <input name="name" required maxLength={90} autoComplete="name" />
      </label>
      <label>
        Email
        <input
          name="email"
          type="email"
          required
          maxLength={180}
          autoComplete="email"
        />
      </label>
      <label className="md:col-span-3">
        Project brief
        <textarea
          name="message"
          placeholder="Tell me about your goals, timeline and constraints."
          minLength={12}
          maxLength={3500}
          rows={4}
          required
        />
      </label>
      <input hidden name="trap" autoComplete="off" tabIndex={-1} />
      <small className="md:col-span-3 text-neutral-600">
        {connected
          ? "Your contact details and message are stored for follow-up."
          : "This opens your email app."}{" "}
        Please omit confidential data and credentials.
      </small>
      <Button disabled={busy}>
        {busy ? "Sending…" : connected ? "Send enquiry" : "Create email draft"}
      </Button>
      <output className="md:col-span-2" aria-live="polite">
        {note}
      </output>
    </form>
  );
}
export default function Site({ content, connected }) {
  const {
    profile: p,
    projects,
    skills,
    experience,
    services,
    settings: s,
    testimonials,
  } = content;
  const [filter, setFilter] = useState("All"),
    [item, open] = useState(null),
    [menu, toggle] = useState(false),
    [service, setService] = useState("Other"),
    [more, expand] = useState(false);
  const dialog = useRef();
  function ask(name) {
    dialog.current.close();
    setService(name);
    location.hash = "contact";
    document.querySelector("#contact").scrollIntoView();
  }
  return (
    <div id="top" className="site">
      <header className="border-b border-black/15">
        <div className="wrap flex items-center justify-between gap-2 h-20">
          <a
            href="#top"
            className="flex gap-2 items-center text-lg font-bold tracking-tight"
          >
            <img src="/icon.svg" alt="" width="34" />
            {p.name}
          </a>
          <nav className={menu ? "expanded" : ""} onClick={() => toggle(false)}>
            {["Projects", "Services", "Experience", "Skills", "Contact"].map(
              (x) => (
                <a key={x} href={"#" + x.toLowerCase()}>
                  {x}
                </a>
              ),
            )}
          </nav>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="ml-auto lg:ml-0"
          >
            <a href={s.resume} target="_blank" rel="noopener">
              <FileText />
              Résumé
            </a>
          </Button>
          <button
            className="lg:hidden"
            onClick={() => toggle(!menu)}
            aria-label="Toggle menu"
            aria-expanded={menu}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main className="wrap">
        <div className="hero">
          <div className="relative z-10">
            <div className="eyebrow">{p.title}</div>
            <h1>
              {p.name}
              <span>.</span>
            </h1>
            <p className="lead">{p.bio}</p>
            <div className="flex gap-3 flex-wrap mt-8">
              <Button asChild>
                <a href="#projects">View projects</a>
              </Button>
              <Button asChild variant="outline">
                <a href="#services">Hire me</a>
              </Button>
              {s.github && (
                <Button asChild variant="ghost">
                  <a href={s.github}>
                    <Code2 />
                    GitHub
                  </a>
                </Button>
              )}
            </div>
          </div>
          <Mesh />
        </div>
        <section id="projects">
          <div className="flex flex-wrap items-center gap-5 justify-between mb-9">
            <Heading>Selected projects</Heading>
            <div className="flex flex-wrap gap-1">
              {[
                "All",
                ...new Set(projects.map((x) => x.category).filter(Boolean)),
              ].map((x) => (
                <Button
                  key={x}
                  size="sm"
                  className="rounded-full px-4"
                  variant={filter === x ? "default" : "ghost"}
                  aria-pressed={filter === x}
                  onClick={() => setFilter(x)}
                >
                  {x}
                </Button>
              ))}
            </div>
          </div>
          <div className="tiles">
            {projects
              .filter((x) => filter === "All" || x.category === filter)
              .map((x, i) => (
                <button
                  className="text-left group flex flex-col"
                  key={i}
                  onClick={() => {
                    open(x);
                    dialog.current.showModal();
                    dialog.current.scrollTop = 0;
                  }}
                >
                  <Visual item={x} />
                  <small className="uppercase tracking-widest mt-5 text-neutral-600">
                    {x.category}
                    {x.image === "/docs.jpg" ? " · Documentation" : ""}
                  </small>
                  <h3 className="mt-1">{x.name}</h3>
                  <p>{x.summary}</p>
                  <b className="line-link mt-auto">View project</b>
                </button>
              ))}
          </div>
        </section>
        <section id="services">
          <Heading>Services</Heading>
          <p className="lead mt-5">
            Tell me what you need to build, test, or automate.
          </p>
          <div className="tiles mt-9">
            {services.slice(0, more ? services.length : 6).map((x, i) => (
              <div key={i} className="flex flex-col items-start">
                <button
                  className="group w-full text-left"
                  aria-label={"View details for " + x.name}
                  onClick={() => {
                    open(x);
                    dialog.current.showModal();
                    dialog.current.scrollTop = 0;
                  }}
                >
                  <Visual item={x} />
                </button>
                <h3 className={x.image ? "mt-5" : ""}>{x.name}</h3>
                <p>{x.description}</p>
                <div className="flex gap-5 mt-auto items-center flex-wrap">
                  <button
                    className="line-link"
                    onClick={() => {
                      open(x);
                      dialog.current.showModal();
                      dialog.current.scrollTop = 0;
                    }}
                  >
                    View details
                  </button>
                  <button
                    className="text-sm font-semibold text-neutral-600 hover:text-orange-700"
                    onClick={() => ask(x.name)}
                  >
                    Request a quote
                  </button>
                </div>
              </div>
            ))}
          </div>
          {services.length > 6 && (
            <Button
              variant="outline"
              className="mt-9"
              aria-expanded={more}
              onClick={() => expand(!more)}
            >
              {more
                ? "Show fewer services"
                : "View all " + services.length + " services"}
            </Button>
          )}
          {services.some((x) => x.name.includes("GitSensor")) && (
            <details className="mt-9 rounded-xl bg-neutral-100 p-6">
              <summary className="cursor-pointer text-lg font-semibold">
                GitSensor · Compare sample audits
              </summary>
              <p>
                Three synthetic YOLO datasets, 180 images, 12 seeded issues.
                Compare the results before and after manual fixes.
              </p>
              {["parts", "fruit", "parcel"].map((k) => (
                <div
                  className="flex gap-5 border-t border-black/10 py-3"
                  key={k}
                >
                  <b className="capitalize mr-auto">{k}</b>
                  {["before", "after"].map((t) => (
                    <a
                      key={t}
                      className="underline capitalize"
                      href={"/" + k + "-" + t + ".html"}
                    >
                      {t}
                    </a>
                  ))}
                </div>
              ))}
            </details>
          )}
        </section>
        <section id="experience">
          <Heading>Experience</Heading>
          <p className="lead mt-5">{p.highlight}</p>
          {experience.map((x, i) => (
            <article
              key={i}
              className="mt-6 pt-6 border-t border-black/10 grid gap-3 md:grid-cols-[1fr_1.3fr_2fr]"
            >
              <time className="font-mono text-sm">{x.dates}</time>
              <div>
                <h3>{x.company}</h3>
                {x.role}
              </div>
              <div className="text-neutral-600">{x.work}</div>
            </article>
          ))}
        </section>
        <section id="skills">
          <Heading>Skills</Heading>
          <div className="mt-9 grid md:grid-cols-2 gap-x-12 gap-y-4">
            {skills.map((x, i) => (
              <div key={i}>
                <h3>{x.area}</h3>
                <p>{x.tools}</p>
              </div>
            ))}
          </div>
        </section>
        {testimonials.length > 0 && (
          <section>
            <Heading>Client feedback</Heading>
            <div className="tiles mt-8">
              {testimonials.map((x, i) => (
                <blockquote key={i}>
                  <p>“{x.quote}”</p>
                  <b>{x.name}</b> · {x.role}
                </blockquote>
              ))}
            </div>
          </section>
        )}
        <section id="contact">
          <Heading>Get in touch</Heading>
          <p className="lead mt-4">
            Based in {p.location}. Contact me about engineering roles or project
            work.
          </p>
          <Enquiry
            {...{ services, settings: s, service, setService, connected }}
          />
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <a className="inline-flex gap-2" href={"mailto:" + s.email}>
              <Mail />
              {s.email}
            </a>
            {["github", "telegram", "linkedin"].map(
              (k) =>
                s[k] && (
                  <a className="line-link" key={k} href={s[k]}>
                    {
                      {
                        github: "GitHub",
                        telegram: "Telegram",
                        linkedin: "LinkedIn",
                      }[k]
                    }
                  </a>
                ),
            )}
          </div>
        </section>
        <footer className="border-t border-neutral-300 flex justify-between py-6">
          © {p.name}
          <a href="#top">Back to top</a>
        </footer>
        <Analytics />
      </main>
      <dialog
        ref={dialog}
        aria-labelledby="detail"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="p-6 md:p-9">
          <button
            className="float-right p-1"
            aria-label="Close"
            onClick={() => dialog.current.close()}
          >
            <X />
          </button>
          {item && (
            <>
              <h3 id="detail" className="mb-5">
                {item.name}
              </h3>
              <Visual item={item} />
              {item.description ? (
                <>
                  {item.caption && (
                    <small className="mt-2 block text-neutral-600">
                      {item.caption}
                    </small>
                  )}
                  <p className="whitespace-pre-line">
                    {item.details || item.description}
                  </p>
                  {item.deliverables && (
                    <>
                      <h4 className="font-bold">What you get</h4>
                      <p className="whitespace-pre-line">{item.deliverables}</p>
                    </>
                  )}
                  {item.brief && (
                    <>
                      <h4 className="font-bold">
                        What to include in your enquiry
                      </h4>
                      <p className="whitespace-pre-line">{item.brief}</p>
                    </>
                  )}
                </>
              ) : (
                <>
                  <p className="whitespace-pre-line">
                    {item.details || item.summary}
                  </p>
                  <small>{item.stack}</small>
                </>
              )}
              <div className="mt-6 flex gap-3 flex-wrap">
                {item.url && (
                  <Button asChild>
                    <a href={item.url} target="_blank" rel="noopener">
                      {item.url.includes("github.com/")
                        ? "View code"
                        : "Visit website"}
                    </a>
                  </Button>
                )}
                <Button
                  variant={item.description ? "default" : "outline"}
                  onClick={() =>
                    ask(
                      item.description
                        ? item.name
                        : services.find((x) => x.name.includes(item.name))
                            ?.name || "Other",
                    )
                  }
                >
                  {item.description ? "Request a quote" : "Discuss a project"}
                </Button>
              </div>
            </>
          )}
        </div>
      </dialog>
    </div>
  );
}
