"use client";
import { useEffect, useState, useRef } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  Briefcase,
  FolderOpen,
  Inbox,
  Quote,
  UserRound,
  ChartColumn,
  Search,
  Settings,
  Trash2,
  Plus,
  ChevronUp,
  ChevronDown,
  Upload,
  LogOut,
} from "lucide-react";
import { fields, sections, statuses } from "@/lib/model.mjs";
import { Button } from "@/components/ui/button";

const tabs = [
  ["Services", Briefcase],
  ["Projects", FolderOpen],
  ["Enquiries", Inbox],
  ["Testimonials", Quote],
  ["Profile", UserRound],
  ["Analytics", ChartColumn],
  ["SEO", Search],
  ["Settings", Settings],
];
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
let client;
const auth = () => (client ??= createClient(url, key));
const panel = "bg-white border border-neutral-200 rounded-xl p-5 md:p-6";
async function api(data, days) {
  const {
    data: { session },
  } = await auth().auth.getSession();
  if (!session) throw Error("Sign in again.");
  const headers = { Authorization: "Bearer " + session.access_token };
  let body;
  if (data instanceof FormData) body = data;
  else if (data) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(data);
  }
  const r = await fetch("/api/manage" + (days ? "?days=" + days : ""), {
    method: data ? "POST" : "GET",
    headers,
    body,
    cache: "no-store",
  });
  const result = await r.json();
  if (!r.ok) throw Error(result.error || "Request failed.");
  return result;
}
function Editor({ section, doc, set, run, busy }) {
  const single = sections.includes(section),
    rows = single ? [doc[section]] : doc[section];
  function replace(list) {
    set((old) => ({ ...old, [section]: single ? list[0] : list }));
  }
  function edit(i, k, v) {
    set((old) => {
      const items = single ? [old[section]] : [...old[section]];
      items[i] = { ...items[i], [k]: v };
      return { ...old, [section]: single ? items[0] : items };
    });
  }
  function move(i, j) {
    const copy = rows.slice();
    [copy[i], copy[j]] = [copy[j], copy[i]];
    replace(copy);
  }
  function upload(file, i) {
    if (!file) return;
    run(async () => {
      if (file.size > 4000000) throw Error("Choose an image under 4 MB.");
      const form = new FormData();
      form.set("image", file);
      const { url } = await api(form);
      edit(i, "image", url);
      return "Uploaded. Save changes to publish.";
    });
  }
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-xl capitalize">{section}</h2>
        {!single && (
          <Button
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={() =>
              replace([
                Object.fromEntries(
                  fields[section].map((k) => [
                    k,
                    k === "published" ? false : "",
                  ]),
                ),
                ...rows,
              ])
            }
          >
            <Plus />
            Add
          </Button>
        )}
      </div>
      {rows.length === 0 && <p>No entries yet.</p>}
      {rows.map((row, i) => (
        <div className={panel} key={i}>
          {!single && (
            <div className="flex items-center gap-1 mb-5">
              <b className="mr-auto break-all">
                {row.name || row.area || row.company || "New entry"}
              </b>
              <Button
                size="icon"
                variant="ghost"
                disabled={!i || busy}
                aria-label="Move up"
                onClick={() => move(i, i - 1)}
              >
                <ChevronUp />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                disabled={i === rows.length - 1 || busy}
                aria-label="Move down"
                onClick={() => move(i, i + 1)}
              >
                <ChevronDown />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                disabled={busy}
                aria-label="Delete entry"
                onClick={() => {
                  if (
                    confirm(
                      "Remove this entry? Save changes to publish the removal.",
                    )
                  )
                    replace(rows.filter((_, n) => n !== i));
                }}
              >
                <Trash2 className="text-red-700" />
              </Button>
            </div>
          )}
          <div className="grid md:grid-cols-2 gap-4">
            {fields[section].map((k) => {
              const multiline = [
                "bio",
                "description",
                "summary",
                "details",
                "deliverables",
                "brief",
                "tools",
                "work",
                "highlight",
                "quote",
              ].includes(k);
              const props = {
                value: row[k],
                onChange: (e) => edit(i, k, e.target.value),
              };
              if (k === "published")
                return (
                  <label key={k}>
                    <input
                      type="checkbox"
                      checked={row[k]}
                      onChange={(e) => edit(i, k, e.target.checked)}
                    />{" "}
                    Publish feedback with client permission
                  </label>
                );
              if (k === "image")
                return (
                  <div key={k} className="md:col-span-2">
                    <label>
                      Image path or HTTPS URL
                      <input {...props} />
                    </label>
                    <div className="mt-3 flex flex-wrap items-center gap-4">
                      {row.image && /^(https:\/\/|\/[^/])/.test(row.image) && (
                        <img
                          alt="Preview"
                          className="max-h-24 rounded-lg"
                          src={row.image}
                        />
                      )}
                      <label className="cursor-pointer inline-flex items-center gap-2">
                        <Upload size={17} />
                        Upload to Storage
                        <input
                          className="sr-only"
                          type="file"
                          disabled={busy}
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => upload(e.target.files[0], i)}
                        />
                      </label>
                    </div>
                  </div>
                );
              return (
                <label key={k} className={multiline ? "md:col-span-2" : ""}>
                  <span className="capitalize">{k}</span>
                  {multiline ? (
                    <textarea {...props} rows={k === "details" ? 5 : 3} />
                  ) : (
                    <input {...props} />
                  )}
                </label>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
function InboxView({ data, run, busy, update }) {
  const [status, filter] = useState("All"),
    [search, query] = useState(""),
    [drafts, change] = useState({});
  const requestIds = useRef({});
  const leads = data.leads.filter(
    (i) =>
      (i.status === status || status === "All") &&
      [i.name, i.email, i.service, i.message]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  function act(i, action, values = {}) {
    if (action === "delete" && !confirm("Delete this enquiry and its replies?"))
      return;
    if (
      action === "reply" &&
      !confirm("Send this reply through Gmail to " + i.email + "?")
    )
      return;
    run(async () => {
      const response = await api({ action, id: i.id, ...values });
      if (action === "reply") {
        change((d) => ({ ...d, [i.id]: "" }));
        delete requestIds.current[i.id];
      }
      const fresh = await api();
      update(fresh.leads);
      return (
        response.warning ||
        (action === "reply" ? "Gmail accepted the message." : "Inbox updated.")
      );
    });
  }
  return (
    <div className="space-y-5">
      {!data.mail && (
        <p>
          Gmail API is not connected. Open a draft in Gmail to review and send
          manually.
        </p>
      )}
      <div className="flex gap-4">
        <input
          type="search"
          placeholder="Search enquiries"
          aria-label="Search enquiries"
          onChange={(e) => query(e.target.value)}
        />
        <select
          aria-label="Filter by status"
          onChange={(e) => filter(e.target.value)}
        >
          {["All", ...statuses].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      {!leads.length && <p className={panel}>No matching enquiries.</p>}
      {leads.map((i) => {
        const text = drafts[i.id] || "";
        const params = new URLSearchParams({
          view: "cm",
          fs: "1",
          to: i.email,
          su: "Re: " + i.service,
          body: text,
        });
        return (
          <article key={i.id} className={panel + " break-words"}>
            <h2 className="text-xl font-bold">{i.service}</h2>
            <p className="text-neutral-600 text-sm">
              {i.name} · {i.email} · {new Date(i.created_at).toLocaleString()}
            </p>
            <p className="my-5 whitespace-pre-wrap">{i.message}</p>
            <div className="flex gap-4 items-center">
              <select
                disabled={busy}
                aria-label="Status"
                value={i.status}
                onChange={(e) => act(i, "status", { status: e.target.value })}
              >
                {statuses.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <Button
                disabled={busy}
                variant="outline"
                onClick={() => act(i, "delete")}
              >
                Delete
              </Button>
            </div>
            {i.portfolio_replies.map((r) => (
              <div
                className="border-l-2 border-orange-500 pl-4 my-5"
                key={r.id}
              >
                <small>
                  {r.state} · {new Date(r.created_at).toLocaleString()}
                </small>
                <p className="whitespace-pre-wrap">{r.body}</p>
              </div>
            ))}
            <textarea
              rows={5}
              aria-label="Reply"
              placeholder="Write your reply"
              value={text}
              maxLength={7000}
              onChange={(e) => {
                change({ ...drafts, [i.id]: e.target.value });
                delete requestIds.current[i.id];
              }}
            />
            <div className="flex flex-wrap gap-3 mt-4">
              <Button asChild variant="outline">
                <a
                  href={"https://mail.google.com/mail/?" + params}
                  rel="noreferrer"
                  target="_blank"
                >
                  Open Gmail draft
                </a>
              </Button>
              {data.mail && (
                <Button
                  disabled={!text.trim() || busy}
                  onClick={() =>
                    act(i, "reply", {
                      body: text,
                      requestId: (requestIds.current[i.id] ??=
                        crypto.randomUUID()),
                    })
                  }
                >
                  Send via Gmail
                </Button>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
function Stats() {
  const [days, choose] = useState(30),
    [report, set] = useState(null);
  useEffect(() => {
    let active = true;
    set(null);
    api(null, days)
      .then((r) => {
        if (active) set(r);
      })
      .catch((e) => {
        if (active) set({ error: e.message });
      });
    return () => {
      active = false;
    };
  }, [days]);
  return (
    <div className="space-y-5">
      <label>
        Google Analytics reporting period
        <select value={days} onChange={(e) => choose(+e.target.value)}>
          {[1, 7, 30, 90].map((n) => (
            <option value={n} key={n}>
              {n === 1 ? "Today" : "Last " + n + " days"}
            </option>
          ))}
        </select>
      </label>
      {!report ? (
        "Loading reports…"
      ) : report.error ? (
        <p>{report.error}</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4">
            {["Visitors", "Page views"].map((k, i) => (
              <div key={k} className={panel}>
                {k}
                <b className="block text-3xl">{report.total[i + 1]}</b>
              </div>
            ))}
          </div>
          {["countries", "sources"].map((k) => (
            <div className={panel} key={k}>
              <table className="w-full text-left">
                <thead>
                  <tr>
                    <th className="capitalize">{k}</th>
                    <th>Visitors</th>
                    <th>Views</th>
                  </tr>
                </thead>
                <tbody>
                  {report[k].map((r, i) => (
                    <tr key={i}>
                      {r.map((v, j) => (
                        <td className="border-t py-2" key={j}>
                          {v}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
export default function Dashboard() {
  const [data, load] = useState(null),
    [tab, select] = useState("Services"),
    [doc, write] = useState(null),
    [busy, pending] = useState(false),
    [message, notice] = useState(""),
    [dirty, mark] = useState(false);
  const configured = !!(url && key);
  async function run(fn) {
    pending(true);
    notice("");
    try {
      notice((await fn()) || "");
    } catch (e) {
      notice(e.message);
    } finally {
      pending(false);
    }
  }
  async function refresh() {
    const r = await api();
    load(r);
    write(r.document);
    mark(false);
  }
  useEffect(() => {
    if (configured)
      run(async () => {
        if ((await auth().auth.getSession()).data.session) await refresh();
      });
  }, []);
  useEffect(() => {
    if (!dirty) return;
    function warn(e) {
      e.preventDefault();
      e.returnValue = "";
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  function login(e) {
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget));
    run(async () => {
      const { error } = await auth().auth.signInWithPassword(values);
      if (error) throw error;
      await refresh();
    });
  }
  function save() {
    run(async () => {
      const r = await api({
        action: "save",
        document: doc,
        version: data.version,
      });
      load({ ...data, version: r.version });
      mark(false);
      return "Changes published.";
    });
  }
  const msg = (
    <output
      className="block text-sm font-medium text-orange-800"
      aria-live="polite"
    >
      {busy ? "Working…" : message}
    </output>
  );
  if (!data)
    return (
      <main className="max-w-md mx-auto px-6 py-24">
        <a href="/">Portfolio</a>
        <h1 className="text-3xl font-bold mt-6 mb-4">Owner sign-in</h1>
        {configured ? (
          <form className="space-y-5" onSubmit={login}>
            <label>
              Email
              <input
                name="email"
                type="email"
                autoComplete="username"
                required
              />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </label>
            <Button disabled={busy}>Sign in</Button>
          </form>
        ) : (
          <p>Supabase is not configured. The private dashboard is locked.</p>
        )}
        {msg}
      </main>
    );
  const edit = tab !== "Analytics" && tab !== "Enquiries";
  return (
    <main className="max-w-6xl mx-auto grid lg:grid-cols-[210px_1fr] gap-6 p-5">
      <aside>
        <div className="lg:sticky top-6">
          <a href="/" target="_blank" className="text-xl font-bold">
            Portfolio studio<span className="text-orange-600">.</span>
          </a>
          <nav className="flex lg:flex-col gap-1 mt-6 overflow-x-auto">
            {tabs.map(([name, Icon]) => (
              <Button
                className="justify-start"
                variant={tab === name ? "default" : "ghost"}
                key={name}
                onClick={() => {
                  select(name);
                  notice("");
                }}
              >
                <Icon />
                {name}
                {name === "Enquiries"
                  ? " · " + data.leads.filter((x) => x.status === "New").length
                  : ""}
              </Button>
            ))}
            <Button
              variant="ghost"
              onClick={async () => {
                if (dirty && !confirm("Discard edits?")) return;
                await auth().auth.signOut({ scope: "local" });
                location.reload();
              }}
            >
              <LogOut />
              Sign out
            </Button>
          </nav>
        </div>
      </aside>
      <div className="min-w-0">
        <div className="sticky top-0 bg-[#fcfcfa] z-10 pb-4 pt-3">
          <div className="flex justify-between items-center flex-wrap gap-2">
            <h1 className="text-3xl font-bold">{tab}</h1>
            {edit ? (
              <Button disabled={!dirty || busy} onClick={save}>
                Save changes
              </Button>
            ) : (
              tab === "Enquiries" && (
                <Button
                  variant="outline"
                  onClick={() =>
                    run(async () => {
                      const r = await api();
                      load({ ...data, leads: r.leads });
                    })
                  }
                >
                  Refresh
                </Button>
              )
            )}
          </div>
          {msg}
        </div>
        {tab === "Enquiries" ? (
          <InboxView
            {...{ data, busy, run }}
            update={(leads) => load({ ...data, leads })}
          />
        ) : tab === "Analytics" ? (
          <Stats />
        ) : (
          <fieldset disabled={busy} className="space-y-8 min-w-0">
            {(tab === "Profile"
              ? ["profile", "skills", "experience"]
              : [tab.toLowerCase()]
            ).map((section) => (
              <Editor
                key={section}
                {...{ section, doc, busy, run }}
                set={(fn) => {
                  mark(true);
                  write(fn);
                }}
              />
            ))}
          </fieldset>
        )}
      </div>
    </main>
  );
}
