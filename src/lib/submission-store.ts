import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

export type FormType = "visit" | "prayer";

export interface FormSubmissionRecord {
  id: string;
  form_type: FormType;
  payload: Record<string, string>;
  status: string;
  created_at: string;
}

export interface FormSubmissionResult extends FormSubmissionRecord {
  source: "local";
}

const dataDirectory = path.join(process.cwd(), "data");
const submissionsPath = path.join(dataDirectory, "form-submissions.json");
let writeQueue: Promise<void> = Promise.resolve();

function isFormType(value: unknown): value is FormType {
  return value === "visit" || value === "prayer";
}

async function readLocalSubmissions(): Promise<FormSubmissionRecord[]> {
  try {
    const raw = await readFile(submissionsPath, "utf8");
    const parsed = JSON.parse(raw);

    return Array.isArray(parsed) ? (parsed as FormSubmissionRecord[]) : [];
  } catch {
    return [];
  }
}

async function writeLocalSubmissions(submissions: FormSubmissionRecord[]) {
  await mkdir(dataDirectory, { recursive: true });

  const tempPath = `${submissionsPath}.${process.pid}.tmp`;

  await writeFile(tempPath, `${JSON.stringify(submissions, null, 2)}\n`, "utf8");
  await rename(tempPath, submissionsPath);
}

export async function createFormSubmission(
  formType: FormType,
  payload: Record<string, string>,
): Promise<FormSubmissionResult> {
  if (!isFormType(formType)) throw new Error("Invalid form type");

  const record: FormSubmissionRecord = {
    id: randomUUID(),
    form_type: formType,
    payload,
    status: "new",
    created_at: new Date().toISOString(),
  };

  try {
    writeQueue = writeQueue.then(async () => {
      const submissions = await readLocalSubmissions();
      await writeLocalSubmissions([record, ...submissions].slice(0, 500));
    });
    await writeQueue;
  } catch {
    // Local file storage may be unavailable on serverless hosts.
  }

  return { ...record, source: "local" };
}

export async function readFormSubmissions(): Promise<FormSubmissionResult[]> {
  const local = await readLocalSubmissions();

  return local.slice(0, 50).map((item) => ({ ...item, source: "local" as const }));
}
