"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown, ChevronRight, Download, Mail, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { PanelShell } from "@/components/admin/admin-panels";
import type {
  LinkItem,
  ResourceItem,
  SafeguardingContact,
  SiteContent,
} from "@/content/types";

type UpdatePath = (path: string, value: unknown) => void;

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-muted">
        {label}
      </span>
      {children}
    </label>
  );
}

function inputClass() {
  return "w-full rounded-lg border border-line bg-paper px-3 py-2 text-xs text-ink outline-none focus:border-accent";
}

function TextField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field label={label}>
      <input value={value} onChange={(event) => onChange(event.target.value)} className={inputClass()} />
    </Field>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  rows = 5,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}) {
  return (
    <Field label={label}>
      <textarea
        value={value}
        rows={rows}
        onChange={(event) => onChange(event.target.value)}
        className={`${inputClass()} resize-y leading-5`}
      />
    </Field>
  );
}

function LinesField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
}) {
  return (
    <TextAreaField
      label={label}
      value={value.join("\n")}
      onChange={(text) => onChange(text.split("\n").filter((line) => line.trim().length > 0))}
      rows={6}
    />
  );
}

function Card({
  title,
  subtitle,
  children,
  onRemove,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  onRemove: () => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-xl border border-line bg-white">
      <div className="flex items-center gap-2 px-3 py-3">
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
          {open ? (
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted" />
          )}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-xs font-semibold text-ink">{title}</span>
            {subtitle ? <span className="block truncate text-[0.74rem] text-muted">{subtitle}</span> : null}
          </span>
        </button>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${title}`}
          title={`Remove ${title}`}
          className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-red-500 hover:bg-red-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
      {open ? <div className="space-y-3 border-t border-line px-3 py-4">{children}</div> : null}
    </div>
  );
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-accent/60 py-3 text-[0.74rem] font-semibold uppercase tracking-[0.12em] text-accent-dark transition-colors hover:bg-accent/5"
    >
      <Plus className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}

export function ResourcesPanel({
  content,
  onUpdatePath,
  onClose,
}: {
  content: SiteContent;
  onUpdatePath: UpdatePath;
  onClose: () => void;
}) {
  const data = content.pages.resources;

  const updateItem = (index: number, key: keyof ResourceItem, value: unknown) =>
    onUpdatePath(`pages.resources.items.${index}.${key}`, value);

  const addItem = () => {
    const item: ResourceItem = {
      id: `resource-${Math.random().toString(36).slice(2, 9)}`,
      title: "New resource",
      category: "Parish",
      description: "Describe this resource.",
      updatedLabel: "Current",
      fileName: "new-resource.txt",
      viewLabel: "View",
      downloadLabel: "Download",
      body: ["Add the resource content here, one paragraph per line."],
    };

    onUpdatePath("pages.resources.items", [...data.items, item]);
  };

  return (
    <PanelShell
      title="Resources"
      subtitle="Edit the /resources page and its downloadable files."
      icon={<Download className="h-4 w-4" />}
      onClose={onClose}
    >
      <div className="space-y-4">
        <TextField label="Eyebrow" value={data.eyebrow} onChange={(value) => onUpdatePath("pages.resources.eyebrow", value)} />
        <TextField label="Heading" value={data.title} onChange={(value) => onUpdatePath("pages.resources.title", value)} />
        <TextAreaField
          label="Introduction"
          value={data.description}
          onChange={(value) => onUpdatePath("pages.resources.description", value)}
        />
      </div>

      <p className="mt-8 mb-3 text-[0.74rem] font-semibold uppercase tracking-[0.16em] text-muted">
        Resources
      </p>
      <div className="space-y-3">
        {data.items.map((item, index) => (
          <Card
            key={item.id}
            title={item.title}
            subtitle={item.category}
            onRemove={() =>
              onUpdatePath(
                "pages.resources.items",
                data.items.filter((_, itemIndex) => itemIndex !== index),
              )
            }
          >
            <TextField label="Title" value={item.title} onChange={(value) => updateItem(index, "title", value)} />
            <TextField label="Category" value={item.category} onChange={(value) => updateItem(index, "category", value)} />
            <TextField
              label="Short description"
              value={item.description}
              onChange={(value) => updateItem(index, "description", value)}
            />
            <TextField
              label="Updated label"
              value={item.updatedLabel}
              onChange={(value) => updateItem(index, "updatedLabel", value)}
            />
            <TextField
              label="Download file name"
              value={item.fileName}
              onChange={(value) => updateItem(index, "fileName", value)}
            />
            <div className="grid grid-cols-2 gap-2">
              <TextField label="View label" value={item.viewLabel} onChange={(value) => updateItem(index, "viewLabel", value)} />
              <TextField
                label="Download label"
                value={item.downloadLabel}
                onChange={(value) => updateItem(index, "downloadLabel", value)}
              />
            </div>
            <LinesField label="File content (one paragraph per line)" value={item.body} onChange={(value) => updateItem(index, "body", value)} />
          </Card>
        ))}
      </div>
      <AddButton label="Add resource" onClick={addItem} />

      <div className="mt-8">
        <TextAreaField
          label="Footer note"
          value={data.note}
          onChange={(value) => onUpdatePath("pages.resources.note", value)}
        />
      </div>
    </PanelShell>
  );
}

export function SafeguardingPanel({
  content,
  onUpdatePath,
  onClose,
}: {
  content: SiteContent;
  onUpdatePath: UpdatePath;
  onClose: () => void;
}) {
  const data = content.pages.safeguarding;

  return (
    <PanelShell
      title="Safeguarding"
      subtitle="Edit the /safeguarding page, contacts and helplines."
      icon={<ShieldCheck className="h-4 w-4" />}
      onClose={onClose}
    >
      <div className="space-y-4">
        <TextField label="Eyebrow" value={data.eyebrow} onChange={(value) => onUpdatePath("pages.safeguarding.eyebrow", value)} />
        <TextField label="Heading" value={data.title} onChange={(value) => onUpdatePath("pages.safeguarding.title", value)} />
        <TextAreaField
          label="Introduction"
          value={data.intro}
          onChange={(value) => onUpdatePath("pages.safeguarding.intro", value)}
        />
        <TextField
          label="Commitment heading"
          value={data.commitmentTitle}
          onChange={(value) => onUpdatePath("pages.safeguarding.commitmentTitle", value)}
        />
        <LinesField
          label="Commitment paragraphs"
          value={data.commitment}
          onChange={(value) => onUpdatePath("pages.safeguarding.commitment", value)}
        />
        <TextField
          label="Reporting heading"
          value={data.reportTitle}
          onChange={(value) => onUpdatePath("pages.safeguarding.reportTitle", value)}
        />
        <LinesField
          label="Reporting steps"
          value={data.reportSteps}
          onChange={(value) => onUpdatePath("pages.safeguarding.reportSteps", value)}
        />
        <TextField
          label="Contacts heading"
          value={data.representativeTitle}
          onChange={(value) => onUpdatePath("pages.safeguarding.representativeTitle", value)}
        />
      </div>

      <p className="mt-8 mb-3 text-[0.74rem] font-semibold uppercase tracking-[0.16em] text-muted">
        Safeguarding contacts
      </p>
      <div className="space-y-3">
        {data.representatives.map((person, index) => (
          <Card
            key={person.id}
            title={person.name}
            subtitle={person.role}
            onRemove={() =>
              onUpdatePath(
                "pages.safeguarding.representatives",
                data.representatives.filter((_, itemIndex) => itemIndex !== index),
              )
            }
          >
            {(["name", "role", "email", "phone"] as const).map((key) => (
              <TextField
                key={key}
                label={key}
                value={person[key]}
                onChange={(value) =>
                  onUpdatePath(`pages.safeguarding.representatives.${index}.${key}`, value)
                }
              />
            ))}
          </Card>
        ))}
      </div>
      <AddButton
        label="Add contact"
        onClick={() => {
          const person: SafeguardingContact = {
            id: `contact-${Math.random().toString(36).slice(2, 9)}`,
            name: "New contact",
            role: "Safeguarding Representative",
            email: "safeguarding@example.org",
            phone: "0121 000 0000",
          };

          onUpdatePath("pages.safeguarding.representatives", [...data.representatives, person]);
        }}
      />

      <div className="mt-8 space-y-4">
        <TextField
          label="Helplines heading"
          value={data.helplineTitle}
          onChange={(value) => onUpdatePath("pages.safeguarding.helplineTitle", value)}
        />
      </div>
      <div className="mt-3 space-y-3">
        {data.helplines.map((item, index) => (
          <Card
            key={item.id}
            title={item.title}
            subtitle={item.href}
            onRemove={() =>
              onUpdatePath(
                "pages.safeguarding.helplines",
                data.helplines.filter((_, itemIndex) => itemIndex !== index),
              )
            }
          >
            <LinkFields
              item={item}
              base={`pages.safeguarding.helplines.${index}`}
              onUpdatePath={onUpdatePath}
            />
          </Card>
        ))}
      </div>
      <AddButton
        label="Add helpline"
        onClick={() => {
          const item: LinkItem = {
            id: `helpline-${Math.random().toString(36).slice(2, 9)}`,
            title: "New helpline",
            description: "Who this helpline supports.",
            href: "tel:0800000000",
            label: "Call 0800 000 0000",
          };

          onUpdatePath("pages.safeguarding.helplines", [...data.helplines, item]);
        }}
      />

      <div className="mt-8 space-y-4">
        <TextField
          label="Policies heading"
          value={data.policyTitle}
          onChange={(value) => onUpdatePath("pages.safeguarding.policyTitle", value)}
        />
        <TextAreaField
          label="Emergency note"
          value={data.emergencyNote}
          onChange={(value) => onUpdatePath("pages.safeguarding.emergencyNote", value)}
        />
      </div>
      <div className="mt-3 space-y-3">
        {data.policies.map((item, index) => (
          <Card
            key={item.id}
            title={item.title}
            subtitle={item.href}
            onRemove={() =>
              onUpdatePath(
                "pages.safeguarding.policies",
                data.policies.filter((_, itemIndex) => itemIndex !== index),
              )
            }
          >
            <LinkFields
              item={item}
              base={`pages.safeguarding.policies.${index}`}
              onUpdatePath={onUpdatePath}
            />
          </Card>
        ))}
      </div>
      <AddButton
        label="Add policy link"
        onClick={() => {
          const item: LinkItem = {
            id: `policy-${Math.random().toString(36).slice(2, 9)}`,
            title: "New policy",
            description: "What this guidance covers.",
            href: "https://",
            label: "Read guidance",
          };

          onUpdatePath("pages.safeguarding.policies", [...data.policies, item]);
        }}
      />
    </PanelShell>
  );
}

function LinkFields({
  item,
  base,
  onUpdatePath,
}: {
  item: LinkItem;
  base: string;
  onUpdatePath: UpdatePath;
}) {
  return (
    <>
      {(["title", "description", "href", "label"] as const).map((key) => (
        <TextField
          key={key}
          label={key === "href" ? "Link URL" : key}
          value={item[key]}
          onChange={(value) => onUpdatePath(`${base}.${key}`, value)}
        />
      ))}
    </>
  );
}

export function ContactPanel({
  content,
  onUpdatePath,
  onClose,
}: {
  content: SiteContent;
  onUpdatePath: UpdatePath;
  onClose: () => void;
}) {
  const data = content.pages.contact;

  return (
    <PanelShell
      title="Contact"
      subtitle="Edit the /contact page, map and message form."
      icon={<Mail className="h-4 w-4" />}
      onClose={onClose}
    >
      <div className="space-y-4">
        <TextField label="Eyebrow" value={data.eyebrow} onChange={(value) => onUpdatePath("pages.contact.eyebrow", value)} />
        <TextField label="Heading" value={data.title} onChange={(value) => onUpdatePath("pages.contact.title", value)} />
        <TextAreaField
          label="Introduction"
          value={data.description}
          onChange={(value) => onUpdatePath("pages.contact.description", value)}
        />
        <TextField label="Address heading" value={data.addressTitle} onChange={(value) => onUpdatePath("pages.contact.addressTitle", value)} />
        <LinesField
          label="Address lines"
          value={data.addressLines}
          onChange={(value) => onUpdatePath("pages.contact.addressLines", value)}
        />
        <TextField
          label="Map embed URL"
          value={data.mapEmbedSrc}
          onChange={(value) => onUpdatePath("pages.contact.mapEmbedSrc", value)}
        />
        <TextField label="Map link URL" value={data.mapUrl} onChange={(value) => onUpdatePath("pages.contact.mapUrl", value)} />
        <TextField label="Map link label" value={data.mapLabel} onChange={(value) => onUpdatePath("pages.contact.mapLabel", value)} />
        <TextField
          label="Director heading"
          value={data.directorTitle}
          onChange={(value) => onUpdatePath("pages.contact.directorTitle", value)}
        />
        {(["name", "role", "email", "phone", "mobile", "fax"] as const).map((key) => (
          <TextField
            key={key}
            label={`Director ${key}`}
            value={data.director[key]}
            onChange={(value) => onUpdatePath(`pages.contact.director.${key}`, value)}
          />
        ))}
        <TextAreaField
          label="Practical information"
          value={data.practicalInfo}
          onChange={(value) => onUpdatePath("pages.contact.practicalInfo", value)}
        />
        <TextField
          label="Form heading"
          value={data.formTitle}
          onChange={(value) => onUpdatePath("pages.contact.formTitle", value)}
        />
      </div>

      <p className="mt-8 mb-3 text-[0.74rem] font-semibold uppercase tracking-[0.16em] text-muted">
        Form tabs
      </p>
      <div className="space-y-4">
        {data.form.tabs.map((tab, index) => (
          <TextField
            key={tab.id}
            label={`${tab.id} tab label`}
            value={tab.label}
            onChange={(value) => onUpdatePath(`pages.contact.form.tabs.${index}.label`, value)}
          />
        ))}
      </div>

      <p className="mt-8 mb-3 text-[0.74rem] font-semibold uppercase tracking-[0.16em] text-muted">
        Form fields
      </p>
      <div className="space-y-4">
        {(
          [
            "nameLabel",
            "emailLabel",
            "phoneLabel",
            "subjectLabel",
            "dateLabel",
            "serviceLabel",
            "messageLabel",
            "prayerLabel",
            "submitLabel",
            "successTitle",
            "successMessage",
            "privacyNote",
            "sendAnotherLabel",
          ] as const
        ).map((key) => (
          <TextField
            key={key}
            label={key}
            value={data.form[key]}
            onChange={(value) => onUpdatePath(`pages.contact.form.${key}`, value)}
          />
        ))}
        <LinesField
          label="Service options"
          value={data.form.serviceOptions}
          onChange={(value) => onUpdatePath("pages.contact.form.serviceOptions", value)}
        />
      </div>
    </PanelShell>
  );
}
