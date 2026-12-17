"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  FileText,
  Inbox,
  Layers3,
  Paintbrush,
  Plus,
  RefreshCw,
  Smartphone,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type {
  EventsSection,
  SectionType,
  SiteContent,
  SiteSection,
  ThemeConfig,
} from "@/content/types";
import type { ContentOperation } from "@/lib/paths";
import type { FormSubmissionResult } from "@/lib/submission-store";

type UpdatePath = (path: string, value: unknown) => void;

const sectionLabels: Record<SectionType, string> = {
  hero: "Hero",
  services: "Services",
  story: "Story",
  events: "Events",
  sermons: "Sermons",
  visit: "Visit",
};

const colorThemes: { value: NonNullable<SiteSection["styles"]>["colorTheme"]; label: string }[] = [
  { value: "paper", label: "Paper" },
  { value: "cream", label: "Cream" },
  { value: "white", label: "White" },
  { value: "forest", label: "Forest" },
  { value: "accent", label: "Accent" },
];

const fontPairings = [
  {
    name: "Cormorant + Inter",
    pairing: "Cormorant Garamond + Inter",
    serif: "var(--font-cormorant), Georgia, 'Times New Roman', serif",
    sans: "var(--font-dm-sans), ui-sans-serif, system-ui, sans-serif",
  },
  {
    name: "Editorial Serif",
    pairing: "Georgia + System",
    serif: "Georgia, 'Times New Roman', serif",
    sans: "ui-sans-serif, system-ui, sans-serif",
  },
  {
    name: "Classic",
    pairing: "Times New Roman + Arial",
    serif: "'Times New Roman', Times, serif",
    sans: "Arial, Helvetica, sans-serif",
  },
];

const colorPresets: { name: string; colors: Partial<ThemeConfig["colors"]> }[] = [
  {
    name: "Church Classic",
    colors: {
      paper: "#f6f5f0",
      white: "#ffffff",
      ink: "#1d2a24",
      muted: "#66736c",
      line: "#d9ddd8",
      accent: "#c8864f",
      accentDark: "#a96735",
      forest: "#1b181c",
      forestSoft: "#2c282e",
      cream: "#efe9de",
      overlay: "rgba(10, 23, 17, 0.58)",
    },
  },
  {
    name: "Christmas",
    colors: {
      paper: "#fbf7f1",
      white: "#ffffff",
      ink: "#231b18",
      muted: "#75655f",
      line: "#e3d6ce",
      accent: "#b4232e",
      accentDark: "#8c1620",
      forest: "#27232f",
      forestSoft: "#3a3544",
      cream: "#f3e7d7",
      overlay: "rgba(24, 18, 15, 0.62)",
    },
  },
  {
    name: "Easter",
    colors: {
      paper: "#fbf8f1",
      white: "#ffffff",
      ink: "#282238",
      muted: "#6f6880",
      line: "#e4ddea",
      accent: "#c9a227",
      accentDark: "#9c7914",
      forest: "#3b2c55",
      forestSoft: "#57436f",
      cream: "#f3eef8",
      overlay: "rgba(42, 30, 61, 0.6)",
    },
  },
  {
    name: "Stone & Sage",
    colors: {
      paper: "#f5f4ef",
      white: "#ffffff",
      ink: "#2a302b",
      muted: "#6c756e",
      line: "#dfe2da",
      accent: "#847875",
      accentDark: "#665d59",
      forest: "#302b2f",
      forestSoft: "#463f45",
      cream: "#e9e9df",
      overlay: "rgba(24, 37, 28, 0.56)",
    },
  },
];

export function PanelShell({
  title,
  subtitle,
  icon,
  onClose,
  children,
}: {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  onClose?: () => void;
  children: ReactNode;
}) {
  return (
    <aside className="flex w-[360px] shrink-0 flex-col border-l border-line bg-white">
      <div className="flex items-start justify-between border-b border-line px-5 py-5">
        <div className="flex items-start gap-3">
          {icon ? <span className="mt-0.5 text-accent-dark">{icon}</span> : null}
          <div>
            <h2 className="font-serif text-2xl leading-none text-ink">{title}</h2>
          {subtitle ? <p className="mt-2 text-xs leading-5 text-muted">{subtitle}</p> : null}
          </div>
        </div>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="grid h-8 w-8 place-items-center rounded-full text-muted transition-colors hover:bg-paper hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{children}</div>
    </aside>
  );
}

export function PagesPanel({
  content,
  selectedSectionId,
  onSelectSection,
  onToggleSection,
  onMoveSection,
  onRemoveSection,
  onAddSection,
  onClose,
}: {
  content: SiteContent;
  selectedSectionId: string | null;
  onSelectSection: (id: string) => void;
  onToggleSection: (index: number) => void;
  onMoveSection: (index: number, direction: -1 | 1) => void;
  onRemoveSection: (index: number) => void;
  onAddSection: (type: SectionType, index: number) => void;
  onClose?: () => void;
}) {
  const [newType, setNewType] = useState<SectionType>("events");

  return (
    <PanelShell title="Pages" subtitle="Sections on this page appear in this order." onClose={onClose}>
      <div className="space-y-2">
        {content.sections.map((section, index) => (
          <div
            key={section.id}
            className={`rounded-xl border px-3 py-3 transition-colors ${
              selectedSectionId === section.id
                ? "border-accent bg-accent/5"
                : "border-line bg-white hover:border-accent/50"
            }`}
          >
            <button
              type="button"
              onClick={() => onSelectSection(section.id)}
              className="flex w-full items-center gap-3 text-left"
            >
              <Layers3 className="h-4 w-4 text-accent-dark" strokeWidth={1.6} />
              <span className="flex-1 text-sm font-medium text-ink">{sectionLabels[section.type]}</span>
              <span className="text-[0.74rem] uppercase tracking-[0.14em] text-muted">
                0{index + 1}
              </span>
              <ChevronRight className="h-3.5 w-3.5 text-muted" />
            </button>

            <div className="mt-3 flex items-center gap-1.5">
              <MiniButton label="Move up" onClick={() => onMoveSection(index, -1)}>
                <ArrowUp className="h-3.5 w-3.5" />
              </MiniButton>
              <MiniButton label="Move down" onClick={() => onMoveSection(index, 1)}>
                <ArrowDown className="h-3.5 w-3.5" />
              </MiniButton>
              <MiniButton label={section.enabled ? "Hide section" : "Show section"} onClick={() => onToggleSection(index)}>
                {section.enabled ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              </MiniButton>
              <MiniButton label="Delete section" danger onClick={() => onRemoveSection(index)}>
                <Trash2 className="h-3.5 w-3.5" />
              </MiniButton>
            </div>
          </div>
        ))}
      </div>

      <FieldLabel className="mt-7">Add a section</FieldLabel>
      <div className="mt-2 flex gap-2">
        <select
          value={newType}
          onChange={(event) => setNewType(event.target.value as SectionType)}
          className="min-w-0 flex-1 rounded-lg border border-line bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-accent"
        >
          {Object.entries(sectionLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => onAddSection(newType, content.sections.length - 1)}
          className="grid h-10 w-10 place-items-center rounded-lg bg-forest text-white transition-colors hover:bg-accent"
          aria-label="Add section"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </PanelShell>
  );
}

export function SectionPanel({
  section,
  index,
  onUpdatePath,
  onRemove,
  onClose,
}: {
  section?: SiteSection;
  index: number;
  onUpdatePath: UpdatePath;
  onRemove: () => void;
  onClose?: () => void;
}) {
  if (!section) {
    return (
      <PanelShell title="Section" subtitle="Select a section on the canvas." onClose={onClose}>
        <p className="text-sm leading-7 text-muted">Hover a section and choose Edit Section.</p>
      </PanelShell>
    );
  }

  const base = `sections.${index}`;

  return (
    <PanelShell title={`${sectionLabels[section.type]} section`} subtitle={`Section 0${index + 1}`} onClose={onClose}>
      <div className="space-y-6">
        <div>
          <FieldLabel>Visibility</FieldLabel>
          <ToggleRow
            label="Visible on public site"
            checked={section.enabled}
            onChange={(checked) => onUpdatePath(`${base}.enabled`, checked)}
          />
        </div>

        <div>
          <FieldLabel>Color theme</FieldLabel>
          <select
            value={section.styles.colorTheme}
            onChange={(event) => onUpdatePath(`${base}.styles.colorTheme`, event.target.value)}
            className="mt-2 w-full rounded-lg border border-line bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-accent"
          >
            {colorThemes.map((theme) => (
              <option key={theme.value} value={theme.value}>
                {theme.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <FieldLabel>Background image</FieldLabel>
          <TextInput
            value={section.styles.backgroundImageSrc}
            placeholder="/images/synced/20260628_123824.jpg"
            onChange={(value) => onUpdatePath(`${base}.styles.backgroundImageSrc`, value)}
          />
          <p className="mt-2 text-xs leading-5 text-muted">
            Paste an image URL or a local path. Leave blank to use the section default.
          </p>
        </div>

        <RangeField
          label="Overlay opacity"
          value={section.styles.overlayOpacity}
          min={0}
          max={0.95}
          step={0.05}
          onChange={(value) => onUpdatePath(`${base}.styles.overlayOpacity`, value)}
        />

        <button
          type="button"
          onClick={onRemove}
          className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-red-600 transition-colors hover:bg-red-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete section
        </button>
      </div>
    </PanelShell>
  );
}

export function StylesPanel({
  theme,
  onUpdatePath,
  onUpdateTheme,
  onClose,
}: {
  theme: ThemeConfig;
  onUpdatePath: UpdatePath;
  onUpdateTheme: (patch: Partial<ThemeConfig>) => void;
  onClose?: () => void;
}) {
  const pairing = fontPairings.find((item) => item.pairing === theme.fonts.pairing) ?? fontPairings[0];

  return (
    <PanelShell
      title="Site Styles"
      subtitle="Changes appear on the live canvas immediately."
      icon={<Paintbrush className="h-4 w-4" />}
      onClose={onClose}
    >
      <div className="space-y-8">
        <StyleGroup title="Fonts">
          <FieldLabel>Type pairing</FieldLabel>
          <select
            value={pairing.name}
            onChange={(event) => {
              const next = fontPairings.find((item) => item.name === event.target.value);

              if (next) {
                onUpdateTheme({ fonts: { pairing: next.pairing, serif: next.serif, sans: next.sans } });
              }
            }}
            className="mt-2 w-full rounded-lg border border-line bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-accent"
          >
            {fontPairings.map((item) => (
              <option key={item.name} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>

          <div className="mt-5">
            <RangeField
              label="Base font size"
              value={theme.typography.baseSize}
              min={14}
              max={20}
              step={1}
              suffix="px"
              onChange={(value) => onUpdatePath("theme.typography.baseSize", value)}
            />
          </div>

          <div className="mt-2">
            <RangeField
              label="Heading scale"
              value={theme.typography.headingScale}
              min={0.8}
              max={1.3}
              step={0.05}
              suffix="×"
              onChange={(value) => onUpdatePath("theme.typography.headingScale", value)}
            />
          </div>
        </StyleGroup>

        <StyleGroup title="Colors">
          <div className="grid gap-2">
            {colorPresets.map((preset) => {
              const active = Object.entries(preset.colors).every(
                ([key, value]) => theme.colors[key as keyof ThemeConfig["colors"]] === value,
              );

              return (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => onUpdateTheme({ colors: { ...theme.colors, ...preset.colors } })}
                  className={`flex items-center justify-between rounded-lg border px-3 py-3 text-left transition-colors ${
                    active ? "border-accent bg-accent/5" : "border-line hover:border-accent/50"
                  }`}
                >
                  <span className="text-sm font-medium text-ink">{preset.name}</span>
                  <span className="flex items-center gap-1">
                    {["accent", "forest", "cream"].map((key) => (
                      <span
                        key={key}
                        className="h-5 w-5 rounded-full border border-black/5"
                        style={{
                          background: preset.colors[key as keyof ThemeConfig["colors"]],
                        }}
                      />
                    ))}
                    {active ? <Check className="ml-2 h-3.5 w-3.5 text-accent-dark" /> : null}
                  </span>
                </button>
              );
            })}
          </div>
        </StyleGroup>

        <StyleGroup title="Buttons">
          <FieldLabel>Button style</FieldLabel>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {(["fill", "outline"] as const).map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => onUpdatePath("theme.buttons.style", style)}
                className={`rounded-lg border px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                  theme.buttons.style === style
                    ? "border-accent bg-accent/5 text-ink"
                    : "border-line text-muted hover:text-ink"
                }`}
              >
                {style}
              </button>
            ))}
          </div>

          <div className="mt-5">
            <RangeField
              label="Corner radius"
              value={Number.parseInt(theme.buttons.radius, 10) || 0}
              min={0}
              max={999}
              step={1}
              suffix="px"
              onChange={(value) => onUpdatePath("theme.buttons.radius", `${Math.round(value)}px`)}
            />
          </div>
        </StyleGroup>

        <StyleGroup title="Spacing">
          <RangeField
            label="Section padding"
            value={Number.parseInt(theme.spacing.sectionY, 10) || 0}
            min={48}
            max={180}
            step={4}
            suffix="px"
            onChange={(value) => onUpdatePath("theme.spacing.sectionY", `${Math.round(value)}px`)}
          />
        </StyleGroup>
      </div>
    </PanelShell>
  );
}

export function EventsPanel({
  content,
  onUpdatePath,
  onAddEvent,
  onRemoveEvent,
  onClose,
}: {
  content: SiteContent;
  onUpdatePath: UpdatePath;
  onAddEvent: () => void;
  onRemoveEvent: (index: number) => void;
  onClose?: () => void;
}) {
  const section = content.sections.find((item) => item.type === "events") as EventsSection | undefined;
  const events = section?.data.events ?? [];
  const index = content.sections.findIndex((item) => item.type === "events");

  return (
    <PanelShell title="Events" subtitle="Edit the event cards shown on the homepage." onClose={onClose}>
      {!section ? (
        <p className="text-sm leading-7 text-muted">Add an Events section to manage event cards.</p>
      ) : (
        <>
          <div className="space-y-4">
            {events.map((event, eventIndex) => (
              <EventCard
                key={event.id}
                event={event}
                base={`sections.${index}.data.events.${eventIndex}`}
                onUpdatePath={onUpdatePath}
                onRemove={() => onRemoveEvent(eventIndex)}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={onAddEvent}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-accent/60 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-accent-dark transition-colors hover:bg-accent/5"
          >
            <Plus className="h-3.5 w-3.5" />
            Add event card
          </button>
        </>
      )}
    </PanelShell>
  );
}

function EventCard({
  event,
  base,
  onUpdatePath,
  onRemove,
}: {
  event: EventsSection["data"]["events"][number];
  base: string;
  onUpdatePath: UpdatePath;
  onRemove: () => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-xl border border-line bg-white">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="flex w-full items-center gap-3 px-3 py-3 text-left"
      >
        <CalendarDays className="h-4 w-4 text-accent-dark" />
        <span className="flex-1 truncate text-sm font-medium text-ink">{event.title}</span>
        <span className="text-[0.74rem] uppercase tracking-[0.12em] text-muted">{event.date}</span>
        {open ? (
          <ChevronDown className="h-3.5 w-3.5 text-muted" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 text-muted" />
        )}
      </button>

      {open ? (
        <div className="space-y-3 border-t border-line px-3 py-4">
          <CompactField label="Title" value={event.title} onChange={(value) => onUpdatePath(`${base}.title`, value)} />
          <CompactField label="Category" value={event.category} onChange={(value) => onUpdatePath(`${base}.category`, value)} />
          <div className="grid grid-cols-2 gap-2">
            <CompactField label="Date" value={event.date} onChange={(value) => onUpdatePath(`${base}.date`, value)} />
            <CompactField label="Time" value={event.time} onChange={(value) => onUpdatePath(`${base}.time`, value)} />
          </div>
          <CompactField label="Description" value={event.description} onChange={(value) => onUpdatePath(`${base}.description`, value)} />
          <CompactField label="Image URL" value={event.image.src} onChange={(value) => onUpdatePath(`${base}.image.src`, value)} />
          <button
            type="button"
            onClick={onRemove}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-red-600 hover:text-red-700"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete event
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function SubmissionsPanel({ onClose }: { onClose?: () => void }) {
  const [submissions, setSubmissions] = useState<FormSubmissionResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/form-submissions", { cache: "no-store" });
      const result = (await response.json()) as {
        error?: string;
        submissions?: FormSubmissionResult[];
      };

      if (!response.ok) throw new Error(result.error ?? "Unable to load submissions");

      setSubmissions(result.submissions ?? []);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load submissions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void load();
    }, 0);

    return () => window.clearTimeout(timeout);
  }, []);

  return (
    <PanelShell
      title="Submissions"
      subtitle="Visit, contact and prayer messages land here."
      icon={<Inbox className="h-4 w-4" />}
      onClose={onClose}
    >
      <button
        type="button"
        onClick={() => void load()}
        className="mb-5 inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted transition-colors hover:border-accent hover:text-ink"
      >
        <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
        Refresh
      </button>

      {error ? <p className="text-sm leading-6 text-red-600">{error}</p> : null}

      {!loading && !error && submissions.length === 0 ? (
        <p className="text-sm leading-7 text-muted">No submissions yet.</p>
      ) : null}

      <div className="space-y-3">
        {submissions.map((submission) => {
          const submittedForm =
            typeof submission.payload?.form === "string"
              ? submission.payload.form
              : submission.form_type;
          const submittedLabel =
            submittedForm === "prayer"
              ? "Prayer Request"
              : submittedForm === "contact"
                ? "Contact Message"
                : "Plan a Visit";

          return (
            <article key={submission.id} className="rounded-xl border border-line bg-white p-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-accent-dark">
                  {submittedLabel}
                </span>
                <span className="text-[0.7rem] uppercase tracking-[0.12em] text-muted">
                  {submission.source}
                </span>
              </div>

              <p className="mt-2 text-[0.74rem] text-muted">
                {new Date(submission.created_at).toLocaleString()}
              </p>

              <dl className="mt-3 space-y-1.5">
                {Object.entries(submission.payload)
                  .filter(([key]) => key !== "form" && key !== "source")
                  .map(([key, value]) => (
                    <div key={key} className="grid grid-cols-[90px_minmax(0,1fr)] gap-2 text-xs">
                      <dt className="truncate capitalize text-muted">{key.replace(/([A-Z])/g, " $1")}</dt>
                      <dd className="break-words text-ink">{value || "—"}</dd>
                    </div>
                  ))}
              </dl>
            </article>
          );
        })}
      </div>
    </PanelShell>
  );
}

export function MobilePanel({
  theme,
  onUpdatePath,
  onSetDevice,
  onClose,
}: {
  theme: ThemeConfig;
  onUpdatePath: UpdatePath;
  onSetDevice: (device: "desktop" | "mobile") => void;
  onClose?: () => void;
}) {
  return (
    <PanelShell title="Mobile layout" subtitle="Adjust the phone preview independently." onClose={onClose}>
      <button
        type="button"
        onClick={() => onSetDevice("mobile")}
        className="mb-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-forest px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-accent"
      >
        <Smartphone className="h-4 w-4" />
        Open mobile preview
      </button>

      <div className="space-y-7">
        <RangeField
          label="Mobile heading scale"
          value={theme.mobile.headingScale}
          min={0.6}
          max={1.6}
          step={0.05}
          suffix="×"
          onChange={(value) => onUpdatePath("theme.mobile.headingScale", value)}
        />

        <div>
          <FieldLabel>Button alignment</FieldLabel>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {(["left", "center", "stretch"] as const).map((align) => (
              <button
                key={align}
                type="button"
                onClick={() => onUpdatePath("theme.mobile.buttonAlign", align)}
                className={`rounded-lg border px-2 py-2.5 text-[0.74rem] font-semibold uppercase tracking-[0.1em] transition-colors ${
                  theme.mobile.buttonAlign === align
                    ? "border-accent bg-accent/5 text-ink"
                    : "border-line text-muted hover:text-ink"
                }`}
              >
                {align}
              </button>
            ))}
          </div>
        </div>

        <RangeField
          label="Mobile section padding"
          value={theme.mobile.paddingScale}
          min={0.35}
          max={1.2}
          step={0.05}
          suffix="×"
          onChange={(value) => onUpdatePath("theme.mobile.paddingScale", value)}
        />
      </div>
    </PanelShell>
  );
}

export function AIPanel({
  content,
  onApplyOperations,
  onApplyAndSave,
  onClose,
}: {
  content: SiteContent;
  onApplyOperations: (operations: ContentOperation[]) => void;
  onApplyAndSave: (operations: ContentOperation[]) => void;
  onClose?: () => void;
}) {
  const [prompt, setPrompt] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<{ summary: string; operations: ContentOperation[] } | null>(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setApiKey(window.sessionStorage.getItem("gemini_api_key") ?? "");
    }, 0);

    return () => window.clearTimeout(timeout);
  }, []);

  const generate = async (text = prompt) => {
    if (!text.trim()) return;

    setBusy(true);
    setError("");
    setPreview(null);

    try {
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: text, apiKey: apiKey.trim() || undefined, content }),
      });
      const result = (await response.json()) as {
        error?: string;
        summary?: string;
        operations?: ContentOperation[];
      };

      if (!response.ok) throw new Error(result.error ?? "Unable to generate preview");

      window.sessionStorage.setItem("gemini_api_key", apiKey.trim());
      setPreview({
        summary: result.summary ?? "AI suggested changes are ready to preview.",
        operations: result.operations ?? [],
      });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to generate preview");
    } finally {
      setBusy(false);
    }
  };

  const quickPrompts = [
    "Rewrite the homepage headline to feel warm and welcoming",
    "Create a Christmas theme with deep green and crimson",
    "Increase mobile heading size and tighten mobile padding",
    "Rewrite the three event cards with fresh family-friendly titles",
  ];

  return (
    <PanelShell title="AI Assistant" subtitle="Describe the change. Preview it. Then save." onClose={onClose}>
      <div className="space-y-5">
        <div className="rounded-xl border border-accent/25 bg-accent/5 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-accent-dark">
            <Sparkles className="h-3.5 w-3.5" />
            Free Gemini tier
          </div>
          <p className="mt-2 text-xs leading-5 text-muted">
            Your key stays in this browser session and is sent only to your own /api/ai and save routes.
          </p>
          <button
            type="button"
            onClick={() => setShowSettings((current) => !current)}
            className="mt-3 text-xs font-semibold text-accent-dark underline underline-offset-4"
          >
            {showSettings ? "Hide settings" : "API key settings"}
          </button>
          {showSettings ? (
            <input
              type="password"
              value={apiKey}
              onChange={(event) => {
                const nextApiKey = event.target.value.trim();
                setApiKey(nextApiKey);
                window.sessionStorage.setItem("gemini_api_key", nextApiKey);
              }}
              placeholder="Paste Gemini API key"
              className="mt-3 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          ) : null}
        </div>

        <div>
          <FieldLabel>What would you like to change?</FieldLabel>
          <textarea
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            rows={5}
            placeholder="Rewrite the hero, switch to an Easter theme, add event ideas…"
            className="mt-2 w-full resize-none rounded-lg border border-line bg-paper px-3 py-3 text-sm leading-6 text-ink outline-none placeholder:text-muted/60 focus:border-accent"
          />
          <button
            type="button"
            onClick={() => generate()}
            disabled={busy || !prompt.trim()}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-forest px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {busy ? "Thinking…" : "Generate preview"}
          </button>
        </div>

        <div>
          <FieldLabel>Try a prompt</FieldLabel>
          <div className="mt-2 space-y-2">
            {quickPrompts.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setPrompt(item);
                  void generate(item);
                }}
                className="flex w-full items-start gap-2 rounded-lg border border-line px-3 py-2.5 text-left text-xs leading-5 text-muted transition-colors hover:border-accent/60 hover:text-ink"
              >
                <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-dark" />
                {item}
              </button>
            ))}
          </div>
        </div>

        {error ? <p className="text-sm leading-6 text-red-600">{error}</p> : null}

        {preview ? (
          <div className="rounded-xl border border-accent/40 bg-white p-4">
            <p className="text-sm font-medium text-ink">{preview.summary}</p>
            <p className="mt-1 text-xs text-muted">{preview.operations.length} change(s)</p>
            <div className="mt-3 max-h-48 space-y-2 overflow-y-auto">
              {preview.operations.map((operation, index) => (
                <div key={`${operation.path}-${index}`} className="rounded-lg bg-paper px-3 py-2">
                  <p className="truncate font-mono text-[0.74rem] text-accent-dark">{operation.path}</p>
                  <p className="mt-1 truncate text-xs text-muted">
                    {operation.op === "remove" ? "remove" : String(operation.value ?? "")}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onApplyOperations(preview.operations)}
                className="rounded-lg border border-line px-3 py-2.5 text-[0.74rem] font-semibold uppercase tracking-[0.12em] text-ink transition-colors hover:border-accent"
              >
                Preview
              </button>
              <button
                type="button"
                onClick={() => onApplyAndSave(preview.operations)}
                className="rounded-lg bg-forest px-3 py-2.5 text-[0.74rem] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-accent"
              >
                Save
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </PanelShell>
  );
}

function StyleGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-3 text-[0.74rem] font-semibold uppercase tracking-[0.2em] text-accent-dark">
        {title}
      </h3>
      {children}
    </section>
  );
}

function FieldLabel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`text-[0.74rem] font-semibold uppercase tracking-[0.16em] text-muted ${className}`}>
      {children}
    </p>
  );
}

function TextInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="mt-2 w-full rounded-lg border border-line bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-accent"
    />
  );
}

function CompactField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-muted">
        {label}
      </span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-line bg-paper px-3 py-2 text-xs text-ink outline-none focus:border-accent"
      />
    </label>
  );
}

function RangeField({
  label,
  value,
  min,
  max,
  step,
  suffix = "",
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix?: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="mb-2 flex items-center justify-between text-[0.74rem] font-semibold uppercase tracking-[0.14em] text-muted">
        {label}
        <span className="font-mono text-ink">
          {Math.round(value * 100) / 100}
          {suffix}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full accent-[var(--accent-dark)]"
      />
    </label>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="mt-2 flex w-full items-center justify-between rounded-lg border border-line px-3 py-2.5 text-sm text-ink"
    >
      {label}
      <span
        className={`relative h-5 w-9 rounded-full transition-colors ${checked ? "bg-forest" : "bg-line"}`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${checked ? "left-[1.15rem]" : "left-0.5"}`}
        />
      </span>
    </button>
  );
}

function MiniButton({
  label,
  onClick,
  danger = false,
  children,
}: {
  label: string;
  onClick: () => void;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className={`grid h-8 w-8 place-items-center rounded-lg border transition-colors ${
        danger
          ? "border-red-100 text-red-500 hover:bg-red-50"
          : "border-line text-muted hover:border-accent/50 hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}
