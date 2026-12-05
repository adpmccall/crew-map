"use client";

// The public "add a crew" form.
//
// WHY THIS EXISTS: the map's biggest gap is coverage — the curated data is
// R1-R6 and the Atlas added only a handful of Eastern/Southern/Alaska crews.
// The people who actually work on the missing crews are better placed to fill
// that in than any dataset we could go hunting for.
//
// NOTHING HERE GOES LIVE. A submission lands in `crew_submissions` as
// 'pending' and only reaches the map when a human approves it. See
// crew_submissions_schema.sql for the full security reasoning.

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabaseClient";
import { crewDisplayName, withProtocol } from "../lib/formatting";
import {
  SUBMIT_AGENCIES,
  SUBMIT_CREW_TYPES,
  US_STATES,
  titleCaseState,
} from "../lib/submissionOptions";
import { parseStateParam } from "../lib/mapStateParam";
import { findStateBySlug } from "../lib/stateSlug";

// A bot that fills every field it finds will fill this one; a person never sees
// it. Cheap, and it costs a real submitter nothing.
const HONEYPOT_FIELD = "company_website";

// Bots submit instantly. Nobody fills this form in under four seconds.
const MIN_SECONDS_ON_FORM = 4;

// Stops an impatient double-click from creating two identical rows. Trivially
// bypassed on purpose — the real limits are the database's (see the rate-limit
// trigger); this is just courtesy.
const RESUBMIT_COOLDOWN_MS = 30_000;

const EMPTY = {
  crew_name: "",
  agency: "",
  state: "",
  town: "",
  resource: [],
  // "" means "Not sure", which is also the default radio. It goes to the
  // database as NULL, the same "unknown" that blank housing means on the map.
  housing: "",
  // The crew's public hiring contact. These are NOT the submitter's own email
  // (submitter_email below), which stays private.
  contact_name: "",
  contact_role: "",
  contact_phone: "",
  contact_email: "",
  instagram_url: "",
  facebook_url: "",
  website: "",
  notes: "",
  submitter_email: "",
};

// People paste links as "instagram.com/crew" or "fs.usda.gov/crew" without the
// https:// part. Used for the website and both social links.
// Trim, add the protocol if it's missing, and keep blank as NULL.
function cleanUrl(value) {
  const v = value.trim();
  return v ? withProtocol(v) : null;
}

export default function SubmitForm() {
  const [form, setForm] = useState(EMPTY);
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState("editing"); // editing | sending | sent | error
  const [errorMsg, setErrorMsg] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  // What the geocoder made of the town/state, shown back so a submitter can
  // catch a wrong match before sending.
  const [geo, setGeo] = useState({ state: "idle", lat: null, lng: null, label: "" });
  const openedAt = useRef(Date.now());
  const lastSentAt = useRef(0);

  // --- correction mode ------------------------------------------------------
  // Arriving as /submit?crew=417 (the link in that crew's map popup) switches
  // this page from "add a crew" to "report what's wrong with this one".
  // There is no way to pick a crew from here on purpose: identifying one out of
  // 829 needs the map, and the map already has the link. Anyone landing on
  // /submit directly gets the add-a-crew form, which is the right default.
  const [mode, setMode] = useState("new"); // "new" | "correction"
  const [targetCrew, setTargetCrew] = useState(null);
  const [crewLoad, setCrewLoad] = useState("idle"); // idle|loading|ready|missing
  const [problem, setProblem] = useState("");

  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get("crew");
    // Only a plain integer. Anything else is a malformed or hand-edited link,
    // and falling back to the add-a-crew form beats showing an error.
    if (!raw || !/^\d+$/.test(raw)) return;

    setMode("correction");
    setCrewLoad("loading");
    let cancelled = false;

    (async () => {
      // A public read with the same anon key the map uses — `crews` is
      // public-read by design, so this needs no special permission.
      const { data, error } = await supabase
        .from("crews")
        .select("id, crew_name, district, forest, town, state, agency, resource, website")
        .eq("id", Number(raw))
        .maybeSingle();
      if (cancelled) return;
      if (error || !data) {
        setCrewLoad("missing");
        return;
      }
      setTargetCrew(data);
      setCrewLoad("ready");
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // /submit?state=indiana (the "Add it" link on /crews/indiana) pre-selects
  // the State dropdown. Only a value that matches the known state list is
  // used; anything else is ignored and the dropdown stays on "Choose…". The
  // submitter can still change it. Correction links (?crew=) don't use it.
  useEffect(() => {
    const search = window.location.search;
    if (new URLSearchParams(search).get("crew")) return;
    const match = findStateBySlug(parseStateParam(search), US_STATES);
    if (match) setForm((f) => ({ ...f, state: match }));
  }, []);

  // The page's <title> is set statically in app/submit/page.js ("Add a crew"),
  // which is right for the default form and wrong once ?crew= has flipped this
  // page into correction mode. Metadata can't branch on a query string in a
  // client component, so correct it here — it's what shows in the tab, in
  // history, and in a bookmark.
  useEffect(() => {
    if (mode !== "correction") return;
    const previous = document.title;
    document.title = "Report a correction · US Fire Maps";
    return () => {
      document.title = previous;
    };
  }, [mode]);

  async function handleCorrectionSubmit(event) {
    event.preventDefault();
    setErrorMsg("");
    setFieldErrors({});

    // Same three quiet anti-spam checks as the main form, in the same order.
    if (honeypot) {
      setStatus("sent");
      return;
    }
    if ((Date.now() - openedAt.current) / 1000 < MIN_SECONDS_ON_FORM) {
      setErrorMsg("That was quick. Have another look and try again.");
      return;
    }
    if (Date.now() - lastSentAt.current < RESUBMIT_COOLDOWN_MS) {
      setErrorMsg("You just sent one, give it a second.");
      return;
    }

    const errs = {};
    // 10 characters matches the database CHECK, so the form rejects it here
    // with a readable message rather than letting Postgres do it with a code.
    if (problem.trim().length < 10)
      errs.problem = "Tell us a bit more about what's wrong.";
    if (problem.length > 1000) errs.problem = "Keep this under 1000 characters.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.submitter_email.trim()))
      errs.submitter_email = "We need an email that works.";
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setStatus("sending");

    // Only four columns. crew_name/agency/state/town stay NULL: this is a
    // report about an existing crew, not a proposal for a new one, and copying
    // the crew's current values in would put unasserted data in the row.
    const { error } = await supabase.from("crew_submissions").insert({
      submission_kind: "correction",
      crew_id: targetCrew.id,
      notes: problem.trim(),
      submitter_email: form.submitter_email.trim(),
    });

    if (error) {
      setStatus("error");
      console.error("Correction submit failed:", error.message);
      setErrorMsg(
        error.message?.includes("Too many") ||
          error.message?.includes("submitted several")
          ? error.message
          : "That didn't send. Try again in a minute."
      );
      return;
    }

    lastSentAt.current = Date.now();
    setStatus("sent");
  }

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
    setFieldErrors((e) => ({ ...e, [field]: undefined }));
  }

  function toggleType(t) {
    setForm((f) => ({
      ...f,
      resource: f.resource.includes(t)
        ? f.resource.filter((x) => x !== t)
        : [...f.resource, t],
    }));
  }

  // Geocode town + state once both are set. Same free Nominatim service the
  // project's own geocode.py uses, so a submitted crew lands at the same
  // town-centre precision as every other pin — no better, no worse.
  //
  // A failure is NOT fatal: the submission is still accepted with null
  // coordinates and flagged for the reviewer, because losing a real crew over a
  // geocoder hiccup would be the worse outcome.
  useEffect(() => {
    const town = form.town.trim();
    const state = form.state;
    if (town.length < 2 || !state) {
      setGeo({ state: "idle", lat: null, lng: null, label: "" });
      return;
    }
    let cancelled = false;
    setGeo((g) => ({ ...g, state: "looking" }));

    // Debounced so typing a town doesn't fire a request per keystroke —
    // Nominatim asks for at most ~1 request/second.
    const timer = setTimeout(async () => {
      try {
        const q = encodeURIComponent(`${town}, ${titleCaseState(state)}, USA`);
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${q}&format=json&limit=1&countrycodes=us`
        );
        const hits = await res.json();
        if (cancelled) return;
        if (hits && hits.length) {
          setGeo({
            state: "found",
            lat: Number(Number(hits[0].lat).toFixed(5)),
            lng: Number(Number(hits[0].lon).toFixed(5)),
            label: hits[0].display_name || "",
          });
        } else {
          setGeo({ state: "missing", lat: null, lng: null, label: "" });
        }
      } catch {
        if (!cancelled) setGeo({ state: "missing", lat: null, lng: null, label: "" });
      }
    }, 700);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [form.town, form.state]);

  function validate() {
    const e = {};
    if (form.crew_name.trim().length < 2) e.crew_name = "What's the crew called?";
    if (form.crew_name.trim().length > 120) e.crew_name = "That's too long — keep it under 120 characters.";
    if (!form.agency) e.agency = "Pick an agency.";
    if (!form.state) e.state = "Pick a state.";
    if (form.town.trim().length < 2) e.town = "Which town, or the nearest one?";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.submitter_email.trim()))
      e.submitter_email = "We need an email that works.";
    // The database caps these at 300 characters AFTER https:// is added, so
    // check the cleaned value. Otherwise a 300-character paste would pass
    // the input's maxLength and then fail the whole submission.
    if ((cleanUrl(form.website) || "").length > 300) e.website = "That URL is too long.";
    if ((cleanUrl(form.instagram_url) || "").length > 300) e.instagram_url = "That URL is too long.";
    if ((cleanUrl(form.facebook_url) || "").length > 300) e.facebook_url = "That URL is too long.";
    if (form.notes.length > 1000) e.notes = "Keep this under 1000 characters.";
    return e;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMsg("");

    // --- quiet anti-spam checks, in order of cheapness ---
    // A filled honeypot is almost certainly a bot. Show the normal success
    // screen rather than an error: telling a bot it was caught just teaches it.
    if (honeypot) {
      setStatus("sent");
      return;
    }
    if ((Date.now() - openedAt.current) / 1000 < MIN_SECONDS_ON_FORM) {
      setErrorMsg("That was quick. Have another look and try again.");
      return;
    }
    if (Date.now() - lastSentAt.current < RESUBMIT_COOLDOWN_MS) {
      setErrorMsg("You just sent one, give it a second.");
      return;
    }

    const errs = validate();
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setStatus("sending");

    // NOTE: no .select() after .insert(). The anon key has INSERT but
    // deliberately NOT SELECT on this table (it holds email addresses), so
    // asking for the row back would fail the read even though the write
    // succeeded.
    const { error } = await supabase.from("crew_submissions").insert({
      crew_name: form.crew_name.trim(),
      agency: form.agency,
      state: form.state,
      town: form.town.trim(),
      latitude: geo.lat,
      longitude: geo.lng,
      // Comma-joined to match how `crews.resource` already stores several types.
      resource: form.resource.length ? form.resource.join(", ") : null,
      website: cleanUrl(form.website),
      // Every field from here to notes is optional. A blank one goes in as
      // NULL so the database never holds an empty string meaning "unknown".
      housing: form.housing || null,
      contact_name: form.contact_name.trim() || null,
      contact_role: form.contact_role.trim() || null,
      contact_phone: form.contact_phone.trim() || null,
      contact_email: form.contact_email.trim() || null,
      instagram_url: cleanUrl(form.instagram_url),
      facebook_url: cleanUrl(form.facebook_url),
      notes: form.notes.trim() || null,
      submitter_email: form.submitter_email.trim(),
    });

    if (error) {
      setStatus("error");
      // The rate-limit trigger raises a human-readable message; surface it as
      // written rather than burying it under something generic.
      setErrorMsg(
        error.message?.includes("Too many") || error.message?.includes("submitted several")
          ? error.message
          : "That didn't send. Try again in a minute."
      );
      return;
    }

    lastSentAt.current = Date.now();
    setStatus("sent");
  }

  if (status === "sent") {
    const isCorrection = mode === "correction";
    return (
      <div className="submit-page">
        <div className="submit-done">
          <h1>Got it, thanks.</h1>
          <p>
            {isCorrection
              ? "Someone will check this against the crew and fix it by hand. " +
                "The map won't change straight away. If we need to ask you " +
                "anything we'll email you."
              : "It's in the queue. Someone looks at these by hand so it won't " +
                "show up on the map right away. If something needs checking " +
                "we'll email you."}
          </p>
          <p className="submit-actions">
            <Link href="/map">← Back to the map</Link>
            {/* No "report another" — the next report starts from the next pin,
                and there is no crew picker on this page by design. */}
            {!isCorrection && (
              <button
                type="button"
                className="submit-another"
                onClick={() => {
                  setForm(EMPTY);
                  setGeo({ state: "idle", lat: null, lng: null, label: "" });
                  setStatus("editing");
                  openedAt.current = Date.now();
                }}
              >
                Add another one
              </button>
            )}
          </p>
        </div>
      </div>
    );
  }

  // === CORRECTION MODE =====================================================
  // Kept as its own return rather than woven through the add-a-crew form with
  // conditionals: the two share almost no fields, and interleaving them would
  // make both harder to read for the sake of avoiding some duplicated markup.
  if (mode === "correction") {
    const crewTitle = targetCrew ? crewDisplayName(targetCrew) : null;
    const where = targetCrew
      ? [targetCrew.town, targetCrew.state].filter(Boolean).join(", ")
      : "";

    return (
      <div className="submit-page">
        <form className="submit-form" onSubmit={handleCorrectionSubmit} noValidate>
          <p className="submit-back">
            <Link href="/map">← Back to the map</Link>
          </p>

          <h1>Tell us about this crew</h1>

          <noscript>
            <p className="submit-noscript">
              This form needs JavaScript switched on to send.
            </p>
          </noscript>

          {crewLoad === "loading" && (
            <p className="submit-intro">Looking up that crew…</p>
          )}

          {/* A hand-edited or stale id. Say so plainly and point at the map
              rather than showing a form that can't be submitted. */}
          {crewLoad === "missing" && (
            <>
              <p className="submit-intro">
                We couldn&apos;t find that crew. It may have been removed, or
                the link may be out of date.
              </p>
              <p className="submit-actions">
                <Link className="submit-cta-link" href="/map">
                  Go back to the map
                </Link>
              </p>
            </>
          )}

          {crewLoad === "ready" && targetCrew && (
            <>
              <p className="submit-intro">
                Something wrong with this crew, or a question or suggestion
                about it? Either way, put it here — someone reads every one of
                these by hand.
              </p>

              {/* Shown read-only so the reporter can confirm they clicked the
                  pin they meant before typing anything. */}
              <div className="submit-target">
                <strong>{crewTitle.name}</strong>
                {!crewTitle.known && (
                  <span className="submit-target-note">
                    Crew name not on file — this is the base
                  </span>
                )}
                <dl>
                  {where && (
                    <>
                      <dt>Location</dt>
                      <dd>{where}</dd>
                    </>
                  )}
                  {targetCrew.forest && (
                    <>
                      <dt>Forest</dt>
                      <dd>{targetCrew.forest}</dd>
                    </>
                  )}
                  {targetCrew.resource && (
                    <>
                      <dt>Crew type</dt>
                      <dd>{targetCrew.resource}</dd>
                    </>
                  )}
                  {targetCrew.website && (
                    <>
                      <dt>Website</dt>
                      <dd className="submit-target-url">{targetCrew.website}</dd>
                    </>
                  )}
                </dl>
              </div>

              <label>
                <span className="label-line">
                  What&apos;s up? <span className="req">required</span>
                </span>
                <textarea
                  rows={5}
                  value={problem}
                  maxLength={1000}
                  onChange={(e) => {
                    setProblem(e.target.value);
                    setFieldErrors((x) => ({ ...x, problem: undefined }));
                  }}
                  placeholder="Wrong location, dead website, the crew doesn't exist any more, the type is off — whatever you know. Questions and suggestions are fine here too."
                />
                {fieldErrors.problem && (
                  <span className="err">{fieldErrors.problem}</span>
                )}
              </label>

              <label>
                <span className="label-line">
                  Your email <span className="req">required</span>
                </span>
                <input
                  type="email"
                  value={form.submitter_email}
                  maxLength={200}
                  onChange={(e) => set("submitter_email", e.target.value)}
                />
                <span className="submit-hint">
                  Only so we can ask you about this if we need to. It isn&apos;t
                  shown anywhere.
                </span>
                {fieldErrors.submitter_email && (
                  <span className="err">{fieldErrors.submitter_email}</span>
                )}
              </label>

              {/* Honeypot. Uses the SAME `.submit-hp` wrapper as the
                  add-a-crew form above — not a second class of its own.
                  This shipped once as className="submit-honeypot", a name with
                  no CSS rule behind it, so the input rendered as an ordinary
                  visible text box. Anything that filled it (browser autofill
                  matches on the name `company_website`) hit the bot branch in
                  handleCorrectionSubmit, which shows the success screen and
                  deliberately never inserts — so a real report vanished with a
                  thank-you. A honeypot that isn't hidden isn't a honeypot; it's
                  a trapdoor under your own users. */}
              <div className="submit-hp" aria-hidden="true">
                <label>
                  Company website
                  <input
                    type="text"
                    name={HONEYPOT_FIELD}
                    value={honeypot}
                    tabIndex={-1}
                    autoComplete="off"
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </label>
              </div>

              {errorMsg && <div className="submit-error">{errorMsg}</div>}

              <button type="submit" disabled={status === "sending"}>
                {status === "sending" ? "Sending…" : "Send this in"}
              </button>
            </>
          )}
        </form>
      </div>
    );
  }

  return (
    <div className="submit-page">
      <form className="submit-form" onSubmit={handleSubmit} noValidate>
        <p className="submit-back">
          <Link href="/map">← Back to the map</Link>
        </p>

        <h1>Add a crew</h1>
        <p className="submit-intro">
          There are gaps in this map — plenty of crews aren't on it yet. If
          you know one that's missing, put it here. Someone reads these before
          anything goes up.
        </p>

        {/* This form is submitted by React, not by the browser — there is no
            `action` for it to fall back on. With JavaScript off the fields all
            render and accept typing, so it LOOKS like it works, and then the
            submit button does nothing at all and says nothing about why.
            Silently swallowing someone's contribution is the worst outcome
            here, so tell them up front. <noscript> renders only when scripts
            are off, so nobody else ever sees this. */}
        <noscript>
          <p className="submit-noscript">
            This form needs JavaScript switched on to send. If you can&apos;t
            turn it on, the map itself still works — the crew just can&apos;t be
            submitted from here.
          </p>
        </noscript>

        <label>
          <span className="label-line">Crew name <span className="req">required</span></span>
          <input
            type="text"
            value={form.crew_name}
            maxLength={120}
            onChange={(e) => set("crew_name", e.target.value)}
            placeholder="e.g. Chena Hotshots"
          />
          {fieldErrors.crew_name && <span className="err">{fieldErrors.crew_name}</span>}
        </label>

        <label>
          <span className="label-line">Agency <span className="req">required</span></span>
          <select value={form.agency} onChange={(e) => set("agency", e.target.value)}>
            <option value="">Choose…</option>
            {SUBMIT_AGENCIES.map((a) => (
              <option key={a.value} value={a.value}>
                {a.label}
              </option>
            ))}
          </select>
          {fieldErrors.agency && <span className="err">{fieldErrors.agency}</span>}
        </label>

        <div className="submit-row">
          <label>
            <span className="label-line">Town <span className="req">required</span></span>
            <input
              type="text"
              value={form.town}
              maxLength={80}
              onChange={(e) => set("town", e.target.value)}
              placeholder="e.g. Fairbanks"
            />
            {fieldErrors.town && <span className="err">{fieldErrors.town}</span>}
          </label>

          <label>
            <span className="label-line">State <span className="req">required</span></span>
            <select value={form.state} onChange={(e) => set("state", e.target.value)}>
              <option value="">Choose…</option>
              {US_STATES.map((s) => (
                <option key={s} value={s}>
                  {titleCaseState(s)}
                </option>
              ))}
            </select>
            {fieldErrors.state && <span className="err">{fieldErrors.state}</span>}
          </label>
        </div>

        {/* Show what the geocoder matched. Pins sit at the town centre, not at a
            specific base — saying so here sets the same expectation the map
            itself makes about job postings. */}
        <div className={`submit-geo submit-geo--${geo.state}`}>
          {geo.state === "looking" && "Looking that up…"}
          {geo.state === "found" && (
            <>
              Found: <strong>{geo.label.split(",").slice(0, 3).join(", ")}</strong>
              <span className="submit-geo-note">
                The pin goes in the middle of town, not at the actual base.
              </span>
            </>
          )}
          {geo.state === "missing" && (
            <>
              Couldn't find that town automatically. Send it anyway, we'll
              sort the location out.
            </>
          )}
        </div>

        <fieldset className="submit-types">
          <legend>Crew type <span className="opt">optional, pick any that fit</span></legend>
          <div className="submit-type-grid">
            {SUBMIT_CREW_TYPES.map((t) => (
              <label key={t} className="submit-type">
                <input
                  type="checkbox"
                  checked={form.resource.includes(t)}
                  onChange={() => toggleType(t)}
                />
                <span>{t}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* Housing. Three radios rather than a checkbox so "we don't know"
            is a real answer, and it's the default: a guess here would show
            on the map as fact. */}
        <fieldset className="submit-types">
          <legend>
            Does the crew provide housing? <span className="opt">optional</span>
          </legend>
          <div className="submit-type-grid">
            {[
              { label: "Yes", value: "YES" },
              { label: "No", value: "NO" },
              { label: "Not sure", value: "" },
            ].map((o) => (
              <label key={o.label} className="submit-type">
                <input
                  type="radio"
                  name="housing"
                  value={o.value}
                  checked={form.housing === o.value}
                  onChange={() => set("housing", o.value)}
                />
                <span>{o.label}</span>
              </label>
            ))}
          </div>
          <span className="submit-hint">
            Bunkhouse, barracks, or a rental the unit provides. Fees are fine.
            Put details like cost in the box below.
          </span>
        </fieldset>

        {/* The crew's public hiring contact. Kept in its own box, away from
            "Your email" at the bottom, so nobody mixes the two up: this one
            can end up on the map, the submitter's never does. */}
        <fieldset className="submit-types submit-fields">
          <legend>
            Who to contact about hiring <span className="opt">optional</span>
          </legend>
          <span className="submit-hint">
            Only add contact details that are already public, like a crew web
            page or job posting. Please don&apos;t add personal cell numbers.
          </span>

          <div className="submit-row">
            <label>
              <span className="label-line">Name</span>
              <input
                type="text"
                value={form.contact_name}
                maxLength={100}
                onChange={(e) => set("contact_name", e.target.value)}
              />
            </label>
            <label>
              <span className="label-line">Title or role</span>
              <input
                type="text"
                value={form.contact_role}
                maxLength={100}
                onChange={(e) => set("contact_role", e.target.value)}
                placeholder="Superintendent, Captain, Recruiter"
              />
            </label>
          </div>

          <div className="submit-row">
            <label>
              <span className="label-line">Phone</span>
              <input
                type="tel"
                value={form.contact_phone}
                maxLength={40}
                onChange={(e) => set("contact_phone", e.target.value)}
              />
            </label>
            <label>
              <span className="label-line">Email</span>
              <input
                type="email"
                value={form.contact_email}
                maxLength={200}
                onChange={(e) => set("contact_email", e.target.value)}
              />
            </label>
          </div>
          <span className="submit-hint">
            This is the crew&apos;s hiring contact, not you. Your own email goes
            at the bottom of the form.
          </span>
        </fieldset>

        <div className="submit-row">
          <label>
            <span className="label-line">Instagram <span className="opt">optional</span></span>
            <input
              type="text"
              value={form.instagram_url}
              maxLength={300}
              onChange={(e) => set("instagram_url", e.target.value)}
              placeholder="instagram.com/yourcrew"
            />
            {fieldErrors.instagram_url && <span className="err">{fieldErrors.instagram_url}</span>}
          </label>
          <label>
            <span className="label-line">Facebook <span className="opt">optional</span></span>
            <input
              type="text"
              value={form.facebook_url}
              maxLength={300}
              onChange={(e) => set("facebook_url", e.target.value)}
              placeholder="facebook.com/yourcrew"
            />
            {fieldErrors.facebook_url && <span className="err">{fieldErrors.facebook_url}</span>}
          </label>
        </div>

        <label>
          <span className="label-line">Website <span className="opt">optional</span></span>
          <input
            type="url"
            value={form.website}
            maxLength={300}
            onChange={(e) => set("website", e.target.value)}
            placeholder="https://…"
          />
          {fieldErrors.website && <span className="err">{fieldErrors.website}</span>}
        </label>

        <label>
          <span className="label-line">Anything else worth knowing <span className="opt">optional</span></span>
          <textarea
            rows={3}
            value={form.notes}
            maxLength={1000}
            onChange={(e) => set("notes", e.target.value)}
            placeholder="What housing costs, how to apply, anything useful to someone thinking about this crew."
          />
          {fieldErrors.notes && <span className="err">{fieldErrors.notes}</span>}
        </label>

        <label>
          <span className="label-line">Your email <span className="req">required</span></span>
          <input
            type="email"
            value={form.submitter_email}
            maxLength={200}
            onChange={(e) => set("submitter_email", e.target.value)}
            placeholder="you@example.com"
          />
          <span className="submit-hint">
            So we can get hold of you if something about the crew needs
            checking. It's not shown on the map and doesn't go anywhere else.
          </span>
          {fieldErrors.submitter_email && (
            <span className="err">{fieldErrors.submitter_email}</span>
          )}
        </label>

        {/* Honeypot. Hidden from people (CSS, not `type=hidden`, which bots
            skip), and never focusable or announced to a screen reader. */}
        <div className="submit-hp" aria-hidden="true">
          <label>
            Company website
            <input
              type="text"
              name={HONEYPOT_FIELD}
              value={honeypot}
              tabIndex={-1}
              autoComplete="off"
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </label>
        </div>

        {errorMsg && <div className="submit-error">{errorMsg}</div>}

        <button type="submit" className="submit-button" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send this in"}
        </button>

        <p className="submit-fineprint">
          Everything gets looked at before it goes on the map. Please only add
          crews you actually know about.
        </p>
      </form>
    </div>
  );
}
