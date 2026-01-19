'use client';

import { useMemo, useState } from "react";

type Tone = "neutral" | "warm" | "bold" | "imaginative" | "analytical";
type Length = "compact" | "balanced" | "expansive";
type Perspective = "first-person" | "second-person" | "third-person";

type GenerationContext = {
  topic: string;
  tone: Tone;
  length: Length;
  audience: string;
  perspective: Perspective;
};

type TextOption = {
  id: string;
  name: string;
  tagline: string;
  summary: string;
  bestFor: string[];
  playbook: string[];
  highlight: string;
  defaultTone: Tone;
  generate: (context: GenerationContext, seed: number) => string;
};

const toneDetails: Record<Tone, string> = {
  neutral: "balanced and clear",
  warm: "approachable and encouraging",
  bold: "energetic and conviction-led",
  imaginative: "lush, sensory, and exploratory",
  analytical: "structured, evidence-led insight",
};

const lengthTargets: Record<Length, number> = {
  compact: 3,
  balanced: 5,
  expansive: 7,
};

const perspectiveVoice: Record<Perspective, string> = {
  "first-person": "I",
  "second-person": "You",
  "third-person": "They",
};

const perspectiveDescriptor: Record<Perspective, string> = {
  "first-person": "personal narrator",
  "second-person": "direct guide",
  "third-person": "observational lens",
};

const toneChoices: { id: Tone; label: string }[] = [
  { id: "neutral", label: "Neutral" },
  { id: "warm", label: "Warm" },
  { id: "bold", label: "Bold" },
  { id: "imaginative", label: "Imaginative" },
  { id: "analytical", label: "Analytical" },
];

const lengthChoices: { id: Length; label: string; helper: string }[] = [
  { id: "compact", label: "Compact", helper: "Highlights the essentials" },
  {
    id: "balanced",
    label: "Balanced",
    helper: "Adds context without feeling long",
  },
  { id: "expansive", label: "Expansive", helper: "For deep dives and detail" },
];

const perspectiveChoices: { id: Perspective; label: string }[] = [
  { id: "first-person", label: "First-person" },
  { id: "second-person", label: "Second-person" },
  { id: "third-person", label: "Third-person" },
];

const TEXT_OPTIONS: TextOption[] = [
  {
    id: "creative-story",
    name: "Narrative Spark",
    tagline: "Craft vivid storytelling arcs",
    summary:
      "Ideal when you need an imaginative hook, campaign intro, or vision statement that leans into sensory detail and momentum.",
    bestFor: [
      "Brand storytelling",
      "Campaign hero copy",
      "Vision and manifesto narratives",
    ],
    playbook: [
      "Open with an evocative scene that signals mood and stakes",
      "Progress through two sensory or emotional beats that evolve the idea",
      "Close with the transformation you want the reader to visualize",
    ],
    highlight:
      "Lead with imagery, build tension through contrast, and release it with a forward-looking resolution.",
    defaultTone: "imaginative",
    generate: (context, seed) => {
      const topic = normalizedTopic(context.topic);
      const audience = context.audience.trim() || "a broad audience";
      const subject = perspectiveVoice[context.perspective];
      const tone = toneDetails[context.tone];
      const steps = lengthTargets[context.length];

      const intro = fillTemplate(
        seededPick(
          [
            "{subject} arrive in the world of {topic}, carrying {tone} intention.",
            "{subject} stand at the edge of {topic}, where {tone} motion hums.",
            "{subject} tilt toward {topic}, letting {tone} momentum spark the first beat.",
          ],
          seed,
          1,
        ),
        { subject, topic, tone },
      );

      const midpoints: string[] = [];
      const sensoryPallet = [
        "color-rich fragments",
        "tactile, human-level detail",
        "a rhythm that swells and dips",
        "unexpected contrast that keeps the scene alive",
        "a metaphor that makes the idea feel inevitable",
      ];

      for (let index = 0; index < steps - 2; index += 1) {
        const beat = fillTemplate(
          seededPick(
            [
              "Each moment magnifies {element}, signaling the shift to what follows.",
              "The story pivots through {element}, translating strategy into feeling.",
              "Momentum builds as {element} pulls the audience deeper into the scene.",
            ],
            seed,
            index + 2,
          ),
          {
            element: seededPick(sensoryPallet, seed * (index + 2), index + 5),
          },
        );
        midpoints.push(beat);
      }

      const resolution = fillTemplate(
        seededPick(
          [
            "By the close, {subjectLower} invite {audience} to imagine the next bold move.",
            "The arc resolves as {subjectLower} offer {audience} a vivid next step they can feel.",
            "It lands on a promise that {audience} can rally behind, grounded in tangible change.",
          ],
          seed,
          11,
        ),
        {
          subjectLower: subject === "I" ? "I" : subject.toLowerCase(),
          audience,
        },
      );

      return [intro, ...midpoints, resolution].join("\n\n");
    },
  },
  {
    id: "analytical-summary",
    name: "Insight Snapshot",
    tagline: "Boil complex ideas down to sharp takeaways",
    summary:
      "Use when you need an executive summary, research synthesis, or quick debrief that respects the reader's limited time.",
    bestFor: [
      "Research summaries",
      "Post-readout recaps",
      "Internal strategy briefs",
    ],
    playbook: [
      "Lead with a positioning sentence that frames the question",
      "Surface the two or three outcomes that matter and why",
      "Translate insights into one actionable recommendation",
    ],
    highlight:
      "Signal confidence up top, triage insights with structured bullets, and end with a decisive direction.",
    defaultTone: "analytical",
    generate: (context, seed) => {
      const topic = normalizedTopic(context.topic);
      const audience = context.audience.trim() || "stakeholders";
      const insightCount = Math.min(lengthTargets[context.length], 5);

      const framing = fillTemplate(
        seededPick(
          [
            "{topicCap} in focus: {audience} need the distilled signal.",
            "We examined {topic} so {audience} can move with certainty.",
            "{audienceCap} asked what {topic} really means right now.",
          ],
          seed,
          1,
        ),
        {
          topicCap: capitalize(topic),
          audience,
          audienceCap: capitalize(audience),
          topic,
        },
      );

      const insightAngles = [
        "what shifted",
        "the signal hiding in the noise",
        "the friction slowing momentum",
        "the momentum worth amplifying",
        "the risk if we do nothing",
        "the upside if we lean in",
      ];

      const bullets: string[] = [];
      for (let i = 0; i < insightCount - 1; i += 1) {
        bullets.push(
          `- ${capitalize(
            seededPick(insightAngles, seed + i * 7, i + 3),
          )}: ${seededPick(
            [
              `Evidence points to ${topic} reshaping expectations`,
              `${topic} is shifting baselines faster than teams expect`,
              `We are watching ${topic} quietly set the new benchmark`,
              `${topic} exposes a clarity gap we need to close`,
            ],
            seed,
            i + 9,
          )}.`,
        );
      }

      bullets.push(
        `- Recommendation: Align next steps with a ${toneDetails[context.tone]} plan, keeping ${audience} focused on the measurable win.`,
      );

      return [framing, "", ...bullets].join("\n");
    },
  },
  {
    id: "persuasive-copy",
    name: "Conversion Pulse",
    tagline: "Write compelling, high-intent messaging",
    summary:
      "Perfect for landing pages, product launches, or paid campaigns where you need urgency without losing clarity.",
    bestFor: [
      "Landing page hero sections",
      "Paid social intros",
      "Product launch blurbs",
    ],
    playbook: [
      "Lead with the tension your audience feels today",
      "Introduce the payoff with crisp benefit-first language",
      "Close with a directive CTA that shows momentum",
    ],
    highlight:
      "Come in with tension, pivot to payoff, and finish with a momentum-driving CTA.",
    defaultTone: "bold",
    generate: (context, seed) => {
      const topic = normalizedTopic(context.topic);
      const audience = context.audience.trim() || "your audience";
      const tone = toneDetails[context.tone];

      const tension = fillTemplate(
        seededPick(
          [
            "{audienceCap} still wrestle with {topic} feeling harder than it should.",
            "Every week, {audience} watch {topic} steal more focus and bandwidth.",
            "{audienceCap} want {topic} momentum, yet legacy workflows slow the lift.",
          ],
          seed,
          2,
        ),
        { audienceCap: capitalize(audience), audience, topic },
      );

      const payoff = seededPick(
        [
          `Meet ${capitalize(topic)} done with precision—${tone} copy that makes value obvious.`,
          `${capitalize(topic)} becomes a fast lane when you anchor messaging in outcomes, not features.`,
          `${capitalize(topic)} finally gets the urgency it deserves with a story built to convert.`,
        ],
        seed,
        6,
      );

      const ctas = [
        "Launch the next experiment",
        "See the playbook in action",
        "Book a working session",
        "Unlock the rollout checklist",
      ];

      const callToAction = `${seededPick(ctas, seed + 5, 3)} →`;

      return [tension, payoff, callToAction].join("\n\n");
    },
  },
  {
    id: "structured-email",
    name: "Inbox Clarity",
    tagline: "Draft polished, purposeful emails",
    summary:
      "Use for stakeholder updates, outreach, or follow-ups that must be concise, considerate, and actionable.",
    bestFor: [
      "Stakeholder updates",
      "Prospect outreach",
      "Thank-you follow-ups",
    ],
    playbook: [
      "Open with a clear reason for landing in their inbox",
      "Acknowledge context or progress to show you're dialed-in",
      "Offer the next step with an easy yes or clear decision window",
    ],
    highlight:
      "Signal context early, serve the update, then make the ask effortless.",
    defaultTone: "warm",
    generate: (context, seed) => {
      const topic = normalizedTopic(context.topic);
      const audience = context.audience.trim() || "team";
      const toneDescriptor = toneDetails[context.tone];
      const subjectBe = conjugateBe(context.perspective);
      const subjectHave = conjugateHave(context.perspective);
      const signature = signatureLine(context.perspective);

      const greeting = seededPick(
        [
          `Hi ${capitalize(audience)},`,
          `Hello ${capitalize(audience)},`,
          `Hey ${capitalize(audience)},`,
        ],
        seed,
        2,
      );

      const opener = fillTemplate(
        seededPick(
          [
            "Quick note to keep you close to how {topic} is progressing.",
            "Reaching out so you have the headline on {topic} right away.",
            "Flagging the latest pulse on {topic} before the week gets away.",
          ],
          seed,
          5,
        ),
        { topic },
      );

      const body = fillTemplate(
        seededPick(
          [
            "{subjectBe} seeing strong traction with {topic}, especially as we keep the story {toneDescriptor}.",
            "{subjectHave} been tracking {topic} so {audience} stay ahead of what is moving.",
            "{subjectBe} confident the next sprint turns {topic} into tangible wins for {audience}.",
          ],
          seed,
          8,
        ),
        {
          subjectBe,
          subjectHave,
          topic,
          audience,
          toneDescriptor,
        },
      );

      const closer = seededPick(
        [
          "Could we lock a 15-minute sync to align on next moves?",
          "Happy to send a deeper breakdown if helpful—just say the word.",
          "Let me know if you'd like a walk-through; I can share the file this afternoon.",
        ],
        seed,
        11,
      );

      const signOff = seededPick(
        [
          "Appreciate you,",
          "Thanks for reading,",
          "Always in your corner,",
        ],
        seed,
        14,
      );

      return [
        `Subject: ${capitalize(topic)} update`,
        "",
        greeting,
        "",
        opener,
        body,
        "",
        closer,
        "",
        signOff,
        signature,
      ]
        .filter((value) => value !== undefined && value !== null)
        .join("\n");
    },
  },
];

export function TextStrategyApp() {
  const [selectedOptionId, setSelectedOptionId] = useState(TEXT_OPTIONS[0].id);
  const [topic, setTopic] = useState("Launching a new AI writing assistant");
  const [tone, setTone] = useState<Tone>(TEXT_OPTIONS[0].defaultTone);
  const [length, setLength] = useState<Length>("balanced");
  const [audience, setAudience] = useState("growth team");
  const [perspective, setPerspective] = useState<Perspective>("first-person");
  const [variantSeed, setVariantSeed] = useState(0);

  const selectedOption = useMemo(
    () => TEXT_OPTIONS.find((option) => option.id === selectedOptionId)!,
    [selectedOptionId],
  );

  const generatedText = useMemo(() => {
    const baseSeed = variantSeed + topic.length * 7 + audience.length * 5;
    return selectedOption.generate(
      { topic, tone, length, audience, perspective },
      baseSeed,
    );
  }, [selectedOption, topic, tone, length, audience, perspective, variantSeed]);

  return (
    <div className="relative min-h-screen bg-slate-950 py-16 text-slate-100">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-sky-500/40 via-transparent to-transparent blur-3xl" />
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 lg:px-8">
        <header className="flex flex-col gap-4">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-800 bg-slate-900/80 px-4 py-1 text-sm font-medium uppercase tracking-widest text-slate-300">
            Text Generation Lab
          </span>
          <h1 className="text-4xl font-semibold tracking-tight text-slate-50 sm:text-5xl">
            Choose the right writing mode and spin up tailored copy in seconds.
          </h1>
          <p className="max-w-3xl text-lg text-slate-300">
            Each mode distills a proven writing pattern—tweak the controls to reflect
            your context and preview how the copy evolves. Perfect for deciding how to
            frame your next artifact before handing it off to a larger model or writer.
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[20rem,1fr]">
          <aside className="flex flex-col gap-4">
            {TEXT_OPTIONS.map((option) => {
              const isActive = selectedOptionId === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    setSelectedOptionId(option.id);
                    setTone(option.defaultTone);
                    setVariantSeed((seed) => seed + 1);
                  }}
                  className={`rounded-2xl border px-5 py-4 text-left transition-all ${
                    isActive
                      ? "border-sky-400/80 bg-slate-900/80 shadow-[0_0_25px_rgba(56,189,248,0.4)]"
                      : "border-slate-800/70 bg-slate-900/40 hover:border-slate-700/70 hover:bg-slate-900/60"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-slate-100">
                      {option.name}
                    </h2>
                    <span className="text-xs uppercase tracking-widest text-slate-400">
                      {isActive ? "Active" : "Explore"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-300">{option.tagline}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {option.bestFor.slice(0, 3).map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center rounded-full border border-slate-700/80 bg-slate-950/70 px-2.5 py-1 text-xs text-slate-300"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </aside>

          <div className="flex flex-col gap-6">
            <section className="rounded-3xl border border-slate-800/70 bg-slate-900/60 p-6 shadow-[0_10px_40px_rgba(15,23,42,0.45)] sm:p-8">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex-1 space-y-4">
                  <h3 className="text-xl font-semibold text-slate-100">
                    Strategy snapshot
                  </h3>
                  <p className="text-sm text-slate-300">{selectedOption.summary}</p>
                  <p className="rounded-2xl border border-slate-700/70 bg-slate-950/70 px-4 py-3 text-sm text-slate-200">
                    {selectedOption.highlight}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setVariantSeed((seed) => seed + 1)}
                  className="h-fit rounded-full border border-sky-400/70 px-5 py-2 text-sm font-medium text-sky-200 transition hover:border-sky-300 hover:text-sky-100"
                >
                  Refresh variant
                </button>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {selectedOption.playbook.map((step, index) => (
                  <div
                    key={step}
                    className="rounded-2xl border border-slate-800/80 bg-slate-950/60 p-4"
                  >
                    <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                      Step {index + 1}
                    </p>
                    <p className="mt-2 text-sm text-slate-200">{step}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-3xl border border-slate-800/70 bg-slate-900/60 p-6 shadow-[0_10px_40px_rgba(15,23,42,0.45)] sm:p-8">
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="space-y-5">
                  <div>
                    <label className="text-sm font-medium text-slate-200">
                      What should the copy focus on?
                    </label>
                    <textarea
                      value={topic}
                      onChange={(event) => setTopic(event.target.value)}
                      rows={4}
                      className="mt-2 w-full resize-none rounded-2xl border border-slate-800/80 bg-slate-950/70 px-4 py-3 text-sm text-slate-100 outline-none focus:border-sky-400/70 focus:ring-2 focus:ring-sky-500/40"
                      placeholder="e.g. Onboarding flow for our new product or campaign"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-slate-200">
                      Who is the audience?
                    </label>
                    <input
                      value={audience}
                      onChange={(event) => setAudience(event.target.value)}
                      className="mt-2 w-full rounded-2xl border border-slate-800/80 bg-slate-950/70 px-4 py-3 text-sm text-slate-100 outline-none focus:border-sky-400/70 focus:ring-2 focus:ring-sky-500/40"
                      placeholder="e.g. enterprise buyers, internal leadership, creative team"
                    />
                  </div>
                </div>

                <div className="space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-sm font-medium text-slate-200">
                        Tone profile
                      </label>
                      <select
                        value={tone}
                        onChange={(event) =>
                          setTone(event.target.value as Tone)
                        }
                        className="mt-2 w-full rounded-2xl border border-slate-800/80 bg-slate-950/70 px-4 py-3 text-sm text-slate-100 outline-none focus:border-sky-400/70 focus:ring-2 focus:ring-sky-500/40"
                      >
                        {toneChoices.map((option) => (
                          <option key={option.id} value={option.id}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      <p className="mt-2 text-xs text-slate-400">
                        Currently: {capitalize(toneDetails[tone])}
                      </p>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-slate-200">
                        Narrative perspective
                      </label>
                      <select
                        value={perspective}
                        onChange={(event) =>
                          setPerspective(event.target.value as Perspective)
                        }
                        className="mt-2 w-full rounded-2xl border border-slate-800/80 bg-slate-950/70 px-4 py-3 text-sm text-slate-100 outline-none focus:border-sky-400/70 focus:ring-2 focus:ring-sky-500/40"
                      >
                        {perspectiveChoices.map((option) => (
                          <option key={option.id} value={option.id}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      <p className="mt-2 text-xs text-slate-400">
                        Framed as a {perspectiveDescriptor[perspective]} voice
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-slate-200">
                      Length expectation
                    </label>
                    <div className="mt-2 flex gap-2">
                      {lengthChoices.map(({ id, label, helper }) => {
                        const isActive = length === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setLength(id)}
                            className={`flex-1 rounded-2xl border px-3 py-3 text-left text-sm transition ${
                              isActive
                                ? "border-sky-400/80 bg-sky-500/20 text-sky-100"
                                : "border-slate-800/80 bg-slate-950/60 text-slate-300 hover:border-slate-700/80"
                            }`}
                          >
                            <span className="block text-sm font-semibold">
                              {label}
                            </span>
                            <span className="mt-1 block text-xs text-slate-300/80">
                              {helper}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-3xl border border-slate-800/70 bg-slate-900/60 p-6 shadow-[0_10px_40px_rgba(15,23,42,0.45)] sm:p-8">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-slate-100">
                    Generated copy
                  </h3>
                  <p className="text-sm text-slate-300">
                    Tailored from the selected mode, tone, and audience.
                  </p>
                </div>
                <span className="text-xs uppercase tracking-widest text-slate-400">
                  {capitalize(length)} • {capitalize(tone)} tone
                </span>
              </div>

              <div className="mt-6 rounded-2xl border border-slate-800/70 bg-slate-950/80 p-6 text-sm leading-relaxed text-slate-100 shadow-inner">
                <pre className="whitespace-pre-wrap font-sans text-slate-100">
                  {generatedText}
                </pre>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

function normalizedTopic(topic: string): string {
  const trimmed = topic.trim();
  if (!trimmed) {
    return "your idea";
  }
  return trimmed;
}

function capitalize(text: string): string {
  if (!text) return "";
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function conjugateBe(perspective: Perspective): string {
  switch (perspective) {
    case "first-person":
      return "I'm";
    case "second-person":
      return "You're";
    default:
      return "They're";
  }
}

function conjugateHave(perspective: Perspective): string {
  switch (perspective) {
    case "first-person":
      return "I've";
    case "second-person":
      return "You've";
    default:
      return "They've";
  }
}

function signatureLine(perspective: Perspective): string {
  switch (perspective) {
    case "first-person":
      return "— Add your name here";
    case "second-person":
      return "— You";
    default:
      return "— The team";
  }
}

function fillTemplate(template: string, replacements: Record<string, string>): string {
  return Object.entries(replacements).reduce((result, [key, value]) => {
    const regex = new RegExp(`{${key}}`, "gi");
    return result.replace(regex, value);
  }, template);
}

function seededPick<T>(items: T[], seed: number, step: number): T {
  if (items.length === 0) {
    throw new Error("seededPick called with empty array");
  }
  const random = pseudoRandom(seed + step);
  const index = Math.floor(random * items.length) % items.length;
  return items[index];
}

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}
