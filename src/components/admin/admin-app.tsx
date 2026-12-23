"use client";

import { useCallback, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  FileText,
  Inbox,
  Layers3,
  Mail,
  Monitor,
  Paintbrush,
  Pencil,
  RotateCcw,
  Save,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  AIPanel,
  EventsPanel,
  MobilePanel,
  PagesPanel,
  SectionPanel,
  StylesPanel,
  SubmissionsPanel,
} from "@/components/admin/admin-panels";
import { ContactPanel, ResourcesPanel, SafeguardingPanel } from "@/components/admin/page-panels";
import { BlockToolbar } from "@/components/admin/block-toolbar";
import { ContactPageContent } from "@/components/pages/contact-page-content";
import { ResourcesPageContent } from "@/components/pages/resources-page-content";
import { SafeguardingPageContent } from "@/components/pages/safeguarding-page-content";
import type { AdminPanel, SaveState } from "@/components/admin/types";
import {
  EditorProvider,
  type DeviceMode,
  type EditorContextValue,
  type EditorMode,
} from "@/components/editor/editor-context";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SiteProvider } from "@/content/site-context";
import type {
  EventsSection,
  SectionType,
  SiteContent,
  ThemeConfig,
} from "@/content/types";
import { applyOperations, removeByPath, setByPath, type ContentOperation } from "@/lib/paths";
import { createSection } from "@/lib/section-templates";
import { SectionRenderer } from "@/components/section-renderer";

export function AdminApp({ initialContent }: { initialContent: SiteContent }) {
  const router = useRouter();
  const [content, setContent] = useState<SiteContent>(initialContent);
  const [savedContent, setSavedContent] = useState<SiteContent>(initialContent);
  const [mode, setMode] = useState<EditorMode>("edit");
  const [device, setDevice] = useState<DeviceMode>("desktop");
  const [panel, setPanel] = useState<AdminPanel | null>("pages");
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(initialContent.sections[0]?.id ?? null);
  const [saveState, setSaveState] = useState<SaveState>("idle");

  const isDirty = useMemo(
    () => JSON.stringify(content) !== JSON.stringify(savedContent),
    [content, savedContent],
  );

  const editorValue = useMemo<EditorContextValue>(
    () => ({
      mode,
      device,
      selectedPath,
      selectedSectionId,
      setSelectedPath,
      setSelectedSectionId,
    }),
    [mode, device, selectedPath, selectedSectionId],
  );

  const updatePath = useCallback((path: string, value: unknown) => {
    setContent((current) => setByPath(current, path, value));
  }, []);

  const updateTheme = useCallback((patch: Partial<ThemeConfig>) => {
    setContent((current) => ({
      ...current,
      theme: { ...current.theme, ...patch },
    }));
  }, []);

  const saveBackup = useCallback((nextContent: SiteContent) => {
    try {
      const key = "sbm_content_backups";
      const raw = window.localStorage.getItem(key);
      const list = raw ? (JSON.parse(raw) as Array<{ ts: string; content: SiteContent }>) : [];
      list.unshift({ ts: new Date().toISOString(), content: nextContent });
      window.localStorage.setItem(key, JSON.stringify(list.slice(0, 10)));
    } catch {
      // ignore backup errors
    }
  }, []);

  const downloadBackup = useCallback((nextContent: SiteContent = content) => {
    saveBackup(nextContent);
    const blob = new Blob([JSON.stringify(nextContent, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `site-content-backup-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [content, saveBackup]);

  const saveContent = useCallback(
    async (nextContent: SiteContent = content) => {
      setSaveState("saving");
      saveBackup(nextContent);

      try {
        const apiKey = window.sessionStorage.getItem("gemini_api_key") ?? undefined;
        const response = await fetch("/api/site-content", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...nextContent, apiKey }),
        });

        if (!response.ok) throw new Error("Save failed");

        const result = (await response.json()) as { content?: SiteContent };
        const syncedContent = result.content ?? nextContent;

        setContent(syncedContent);
        setSavedContent(syncedContent);
        saveBackup(syncedContent);
        setSaveState("saved");
        window.setTimeout(() => setSaveState("idle"), 2400);
      } catch {
        setSaveState("error");
      }
    },
    [content, saveBackup],
  );

  const applyOperationsToContent = useCallback((operations: ContentOperation[]) => {
    setContent((current) => applyOperations(current, operations));
  }, []);

  const applyOperationsAndSave = useCallback(
    (operations: ContentOperation[]) => {
      setContent((current) => {
        const next = applyOperations(current, operations);
        void saveContent(next);
        return next;
      });
    },
    [saveContent],
  );

  const moveSection = useCallback((index: number, direction: -1 | 1) => {
    setContent((current) => {
      const nextIndex = index + direction;

      if (nextIndex < 0 || nextIndex >= current.sections.length) return current;

      const sections = [...current.sections];
      [sections[index], sections[nextIndex]] = [sections[nextIndex], sections[index]];

      return { ...current, sections };
    });
  }, []);

  const addSection = useCallback((type: SectionType, afterIndex: number) => {
    const section = createSection(type);

    setContent((current) => {
      const sections = [...current.sections];
      const insertAt = Math.max(0, Math.min(sections.length, afterIndex + 1));
      sections.splice(insertAt, 0, section);
      return { ...current, sections };
    });

    setSelectedSectionId(section.id);
    setPanel("section");
  }, []);

  const removeSection = useCallback((index: number) => {
    setContent((current) => ({
      ...current,
      sections: current.sections.filter((_, sectionIndex) => sectionIndex !== index),
    }));
    setSelectedSectionId(null);
    setPanel("pages");
  }, []);

  const addEvent = useCallback(() => {
    const event: EventsSection["data"]["events"][number] = {
      id: `event-${Math.random().toString(36).slice(2, 9)}`,
      category: "Community",
      title: "New event",
      date: "TBD",
      time: "10:00 AM",
      description: "Add a short description for this event.",
      learnMoreLabel: "Learn more",
      image: { src: "/images/community.jpg", alt: "Community event" },
    };

    setContent((current) => {
      const index = current.sections.findIndex((section) => section.type === "events");

      if (index === -1) {
        const section = createSection("events") as EventsSection;
        section.data.events = [event];
        return { ...current, sections: [...current.sections, section] };
      }

      const section = current.sections[index];

      if (section.type !== "events") return current;

      return setByPath(current, `sections.${index}.data.events`, [...section.data.events, event]);
    });
  }, []);

  const removeEvent = useCallback((eventIndex: number) => {
    setContent((current) => {
      const index = current.sections.findIndex((section) => section.type === "events");

      if (index === -1) return current;

      return removeByPath(current, `sections.${index}.data.events.${eventIndex}`);
    });
  }, []);

  const exitEditor = useCallback(async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }, [router]);

  const selectedIndex = content.sections.findIndex((section) => section.id === selectedSectionId);
  const selectedSection = selectedIndex >= 0 ? content.sections[selectedIndex] : undefined;
  const pagePreview =
    panel === "resources" ? (
      <ResourcesPageContent />
    ) : panel === "safeguarding" ? (
      <SafeguardingPageContent />
    ) : panel === "contact" ? (
      <ContactPageContent />
    ) : null;

  return (
    <main className="fixed inset-0 z-[1000] flex flex-col bg-[#eef0ec] text-ink">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-line bg-white px-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-forest text-white">
              <Layers3 className="h-4 w-4" strokeWidth={1.7} />
            </span>
            <div>
              <p className="text-sm font-semibold leading-none">Site editor</p>
              <p className="mt-1 text-[0.72rem] uppercase tracking-[0.16em] text-muted">Fluid mode</p>
            </div>
          </div>

          <span className="hidden h-6 w-px bg-line md:block" />

          <button
            type="button"
            onClick={() => setContent(savedContent)}
            className="hidden items-center gap-2 text-xs font-medium text-muted transition-colors hover:text-ink md:inline-flex"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Revert
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode((current) => (current === "edit" ? "preview" : "edit"))}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
              mode === "edit"
                ? "border-accent bg-accent/10 text-accent-dark"
                : "border-line text-muted hover:text-ink"
            }`}
          >
            <Pencil className="h-3.5 w-3.5" />
            {mode === "edit" ? "Editing" : "Edit"}
          </button>

          <button
            type="button"
            onClick={() => downloadBackup()}
            className="hidden items-center gap-2 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-muted transition-colors hover:border-ink/30 hover:text-ink md:inline-flex"
            title="Download a backup JSON copy"
          >
            <Download className="h-3.5 w-3.5" />
            Backup
          </button>

          <button
            type="button"
            onClick={() => void saveContent()}
            disabled={saveState === "saving"}
            className="inline-flex items-center gap-2 rounded-lg bg-forest px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saveState === "saved" ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            {saveState === "saving" ? "Saving…" : saveState === "saved" ? "Saved" : "Save"}
          </button>

          <button
            type="button"
            onClick={() => void exitEditor()}
            className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-muted transition-colors hover:border-ink/30 hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
            Exit
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden text-[0.74rem] uppercase tracking-[0.14em] text-muted lg:block">
            {isDirty ? "Unsaved changes" : "All changes saved"}
          </span>
          {saveState === "error" ? <span className="text-xs text-red-600">Save failed</span> : null}
          <DeviceToggle device={device} onChange={setDevice} />
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <nav className="flex w-[196px] shrink-0 flex-col border-r border-line bg-white px-3 py-4">
          <p className="px-3 text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-muted">
            Build
          </p>
          <div className="mt-3 space-y-1">
            <SidebarButton
              icon={<FileText className="h-4 w-4" />}
              label="Pages"
              active={panel === "pages"}
              onClick={() => setPanel("pages")}
            />
            <SidebarButton
              icon={<Download className="h-4 w-4" />}
              label="Resources"
              active={panel === "resources"}
              onClick={() => setPanel("resources")}
            />
            <SidebarButton
              icon={<ShieldCheck className="h-4 w-4" />}
              label="Safeguarding"
              active={panel === "safeguarding"}
              onClick={() => setPanel("safeguarding")}
            />
            <SidebarButton
              icon={<Mail className="h-4 w-4" />}
              label="Contact"
              active={panel === "contact"}
              onClick={() => setPanel("contact")}
            />
            <SidebarButton
              icon={<Paintbrush className="h-4 w-4" />}
              label="Site Styles"
              active={panel === "styles"}
              onClick={() => setPanel("styles")}
            />
            <SidebarButton
              icon={<CalendarDays className="h-4 w-4" />}
              label="Events"
              active={panel === "events"}
              onClick={() => setPanel("events")}
            />
            <SidebarButton
              icon={<Inbox className="h-4 w-4" />}
              label="Submissions"
              active={panel === "submissions"}
              onClick={() => setPanel("submissions")}
            />
            <SidebarButton
              icon={<Sparkles className="h-4 w-4" />}
              label="AI Assistant"
              active={panel === "ai"}
              onClick={() => setPanel("ai")}
            />
          </div>

          <p className="mt-8 px-3 text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-muted">
            Preview
          </p>
          <div className="mt-3 space-y-1">
            <SidebarButton
              icon={<Monitor className="h-4 w-4" />}
              label="Desktop"
              active={device === "desktop"}
              onClick={() => setDevice("desktop")}
            />
            <SidebarButton
              icon={<Smartphone className="h-4 w-4" />}
              label="Mobile"
              active={device === "mobile"}
              onClick={() => {
                setDevice("mobile");
                setPanel("mobile");
              }}
            />
          </div>

          <div className="mt-auto rounded-xl bg-cream p-3">
            <p className="text-[0.74rem] leading-5 text-muted">
              Click any text, image, or button on the canvas to edit it.
            </p>
          </div>
        </nav>

        <section
          className={`admin-canvas relative min-w-0 flex-1 overflow-auto p-5 ${
            device === "mobile" ? "device-mobile" : "device-desktop"
          } ${mode === "edit" ? "mode-edit" : ""}`}
        >
          <SiteProvider content={content} onContentChange={setContent as Dispatch<SetStateAction<SiteContent>>} translate={false}>
            <EditorProvider value={editorValue}>
              <div
                className={
                  device === "mobile"
                    ? "mx-auto w-[390px] overflow-hidden rounded-[2.5rem] border-[10px] border-[#1c2721] bg-paper shadow-[0_30px_90px_rgba(18,36,27,0.35)]"
                    : "mx-auto w-full max-w-[1440px] overflow-hidden bg-paper shadow-[0_20px_70px_rgba(18,36,27,0.18)]"
                }
              >
                <SiteHeader />

                {pagePreview ?? (
                  <div>
                    {content.sections.map((section, index) =>
                      section.enabled ? (
                        <div
                          key={section.id}
                          className="editor-section group relative"
                          onMouseEnter={() => setSelectedSectionId(section.id)}
                        >
                          <SectionOverlay
                            label={section.type}
                            index={index}
                            active={selectedSectionId === section.id}
                            onMove={moveSection}
                            onAdd={addSection}
                            onEdit={() => {
                              setSelectedSectionId(section.id);
                              setPanel("section");
                            }}
                            onRemove={() => removeSection(index)}
                          />
                          <SectionRenderer section={section} sectionPath={`sections.${index}`} />
                        </div>
                      ) : null,
                    )}
                  </div>
                )}

                <SiteFooter />
              </div>

              <BlockToolbar />
            </EditorProvider>
          </SiteProvider>
        </section>

        {panel ? (
          <div className="hidden shrink-0 md:flex">
            {panel === "pages" ? (
              <PagesPanel
                content={content}
                selectedSectionId={selectedSectionId}
                onSelectSection={(id) => {
                  setSelectedSectionId(id);
                  setPanel("section");
                }}
                onToggleSection={(index) => updatePath(`sections.${index}.enabled`, !content.sections[index].enabled)}
                onMoveSection={moveSection}
                onRemoveSection={removeSection}
                onAddSection={addSection}
                onClose={() => setPanel(null)}
              />
            ) : null}

            {panel === "resources" ? (
              <ResourcesPanel content={content} onUpdatePath={updatePath} onClose={() => setPanel(null)} />
            ) : null}

            {panel === "safeguarding" ? (
              <SafeguardingPanel content={content} onUpdatePath={updatePath} onClose={() => setPanel(null)} />
            ) : null}

            {panel === "contact" ? (
              <ContactPanel content={content} onUpdatePath={updatePath} onClose={() => setPanel(null)} />
            ) : null}

            {panel === "styles" ? (
              <StylesPanel
                theme={content.theme}
                onUpdatePath={updatePath}
                onUpdateTheme={updateTheme}
                onClose={() => setPanel(null)}
              />
            ) : null}

            {panel === "events" ? (
              <EventsPanel
                content={content}
                onUpdatePath={updatePath}
                onAddEvent={addEvent}
                onRemoveEvent={removeEvent}
                onClose={() => setPanel(null)}
              />
            ) : null}

            {panel === "submissions" ? (
              <SubmissionsPanel onClose={() => setPanel(null)} />
            ) : null}

            {panel === "ai" ? (
              <AIPanel
                content={content}
                onApplyOperations={applyOperationsToContent}
                onApplyAndSave={applyOperationsAndSave}
                onClose={() => setPanel(null)}
              />
            ) : null}

            {panel === "mobile" ? (
              <MobilePanel
                theme={content.theme}
                onUpdatePath={updatePath}
                onSetDevice={setDevice}
                onClose={() => setPanel(null)}
              />
            ) : null}

            {panel === "section" ? (
              <SectionPanel
                section={selectedSection}
                index={Math.max(0, selectedIndex)}
                onUpdatePath={updatePath}
                onRemove={() => selectedIndex >= 0 && removeSection(selectedIndex)}
                onClose={() => setPanel(null)}
              />
            ) : null}
          </div>
        ) : null}
      </div>
    </main>
  );
}

function DeviceToggle({
  device,
  onChange,
}: {
  device: DeviceMode;
  onChange: (device: DeviceMode) => void;
}) {
  return (
    <div className="flex items-center rounded-lg border border-line bg-paper p-1">
      <button
        type="button"
        onClick={() => onChange("desktop")}
        aria-label="Desktop preview"
        title="Desktop preview"
        className={`grid h-7 w-8 place-items-center rounded-md transition-colors ${
          device === "desktop" ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
        }`}
      >
        <Monitor className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={() => onChange("mobile")}
        aria-label="Mobile preview"
        title="Mobile preview"
        className={`grid h-7 w-8 place-items-center rounded-md transition-colors ${
          device === "mobile" ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
        }`}
      >
        <Smartphone className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

function SidebarButton({
  icon,
  label,
  active,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
        active ? "bg-forest text-white" : "text-muted hover:bg-paper hover:text-ink"
      }`}
    >
      {icon}
      <span className="font-medium">{label}</span>
    </button>
  );
}

function SectionOverlay({
  label,
  index,
  active,
  onMove,
  onAdd,
  onEdit,
  onRemove,
}: {
  label: SectionType;
  index: number;
  active: boolean;
  onMove: (index: number, direction: -1 | 1) => void;
  onAdd: (type: SectionType, index: number) => void;
  onEdit: () => void;
  onRemove: () => void;
}) {
  return (
    <div
      className={`absolute left-3 top-3 z-40 flex items-center gap-1 rounded-xl border border-white/20 bg-[#14231b] p-1.5 text-white shadow-xl transition-opacity ${
        active ? "opacity-100" : "opacity-0 group-hover:opacity-100"
      }`}
      onMouseDown={(event) => event.stopPropagation()}
    >
      <span className="px-2 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-white/85">
        {index + 1} · {label}
      </span>

      <OverlayButton label="Move section up" onClick={() => onMove(index, -1)}>
        <ChevronUp className="h-3.5 w-3.5" />
      </OverlayButton>
      <OverlayButton label="Move section down" onClick={() => onMove(index, 1)}>
        <ChevronDown className="h-3.5 w-3.5" />
      </OverlayButton>

      <span className="mx-0.5 h-5 w-px bg-white/15" />

      <button
        type="button"
        onClick={() => onAdd(label, index - 1)}
        title="Add section above"
        className="rounded-md px-2 py-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-white/75 transition-colors hover:bg-white/10 hover:text-white"
      >
        + Above
      </button>
      <button
        type="button"
        onClick={() => onAdd(label, index)}
        title="Add section below"
        className="rounded-md px-2 py-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-white/75 transition-colors hover:bg-white/10 hover:text-white"
      >
        + Below
      </button>

      <span className="mx-0.5 h-5 w-px bg-white/15" />

      <button
        type="button"
        onClick={onEdit}
        className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.1em] transition-colors hover:bg-white hover:text-forest"
      >
        <Pencil className="h-3 w-3" />
        Edit section
      </button>
      <OverlayButton label="Delete section" danger onClick={onRemove}>
        <Trash2 className="h-3.5 w-3.5" />
      </OverlayButton>
    </div>
  );
}

function OverlayButton({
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
      className={`grid h-7 w-7 place-items-center rounded-md transition-colors ${
        danger ? "text-red-300 hover:bg-red-500/20" : "text-white/70 hover:bg-white/10 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}
