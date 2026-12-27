"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

const steps = ["Personal", "Academic", "Activities", "Awards", "Essay", "University", "Review"];

export function ApplicationForm({ userId }: { userId: string }) {
  const router = useRouter();
  const supabase = createClient() as any;
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [appId, setAppId] = useState<string | null>(null);
  const [form, setForm] = useState<any>({
    personal: { fullName: "", dob: "", nationality: "", email: "", country: "" },
    academic: { school: "", level: "", gpa: "", gradYear: "", sat: "", ielts: "", major: "", degree: "" },
    activities: [] as any[],
    awards: [] as any[],
    essay: { prompt: "", text: "" },
    university: { name: "", country: "", major: "", term: "" },
  });

  function update(section: string, patch: any) {
    setForm((f: any) => ({ ...f, [section]: { ...f[section], ...patch } }));
  }

  async function saveDraft() {
    setSaving(true);
    const payload = {
      user_id: userId,
      status: "draft",
      personal_info: form.personal,
      academic_info: form.academic,
      activities: form.activities,
      awards_projects: form.awards,
      essay_prompt: form.essay.prompt,
      essay_text: form.essay.text,
      university_selection: form.university,
    };
    let res;
    if (appId) {
      res = await supabase.from("demo_applications").update(payload).eq("id", appId).select().single();
    } else {
      res = await supabase.from("demo_applications").insert(payload).select().single();
    }
    if (res.data) setAppId(res.data.id);
    setSaving(false);
  }

  async function submit() {
    await saveDraft();
    if (!appId) return;
    await supabase.from("demo_applications").update({ status: "submitted", submitted_at: new Date().toISOString() }).eq("id", appId);
    router.push(`/application-lab?submitted=${appId}`);
  }

  const input = "w-full rounded-md border border-slate-300 px-3 py-2 text-sm";

  return (
    <div className="mt-6">
      <div className="mb-6 flex gap-2 text-xs">
        {steps.map((s, i) => (
          <span key={s} className={`rounded-full px-3 py-1 ${i === step ? "bg-[#122023] text-white" : "bg-slate-100 text-slate-600"}`}>{s}</span>
        ))}
      </div>

      {step === 0 && (
        <div className="space-y-3">
          <input className={input} placeholder="Full name" value={form.personal.fullName} onChange={(e) => update("personal", { fullName: e.target.value })} />
          <input className={input} type="date" value={form.personal.dob} onChange={(e) => update("personal", { dob: e.target.value })} />
          <input className={input} placeholder="Nationality" value={form.personal.nationality} onChange={(e) => update("personal", { nationality: e.target.value })} />
          <input className={input} type="email" placeholder="Email" value={form.personal.email} onChange={(e) => update("personal", { email: e.target.value })} />
          <input className={input} placeholder="Country of residence" value={form.personal.country} onChange={(e) => update("personal", { country: e.target.value })} />
        </div>
      )}

      {step === 1 && (
        <div className="space-y-3">
          <input className={input} placeholder="School name" value={form.academic.school} onChange={(e) => update("academic", { school: e.target.value })} />
          <input className={input} placeholder="Current education level" value={form.academic.level} onChange={(e) => update("academic", { level: e.target.value })} />
          <input className={input} placeholder="GPA / Percentage" value={form.academic.gpa} onChange={(e) => update("academic", { gpa: e.target.value })} />
          <input className={input} placeholder="Graduation year" value={form.academic.gradYear} onChange={(e) => update("academic", { gradYear: e.target.value })} />
          <input className={input} placeholder="SAT score (optional)" value={form.academic.sat} onChange={(e) => update("academic", { sat: e.target.value })} />
          <input className={input} placeholder="IELTS / TOEFL (optional)" value={form.academic.ielts} onChange={(e) => update("academic", { ielts: e.target.value })} />
          <input className={input} placeholder="Intended major" value={form.academic.major} onChange={(e) => update("academic", { major: e.target.value })} />
          <input className={input} placeholder="Intended degree" value={form.academic.degree} onChange={(e) => update("academic", { degree: e.target.value })} />
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3">
          <button type="button" className="rounded-md border px-3 py-1 text-sm" onClick={() => setForm((f: any) => ({ ...f, activities: [...f.activities, { name: "", position: "", org: "", desc: "", ach: "", duration: "" }] }))}>+ Add Activity</button>
          {form.activities.map((a: any, i: number) => (
            <div key={i} className="space-y-2 rounded-md border p-3">
              <input className={input} placeholder="Activity name" value={a.name} onChange={(e) => { const arr = [...form.activities]; arr[i].name = e.target.value; setForm((f: any) => ({ ...f, activities: arr })); }} />
              <input className={input} placeholder="Position" value={a.position} onChange={(e) => { const arr = [...form.activities]; arr[i].position = e.target.value; setForm((f: any) => ({ ...f, activities: arr })); }} />
              <input className={input} placeholder="Organization" value={a.org} onChange={(e) => { const arr = [...form.activities]; arr[i].org = e.target.value; setForm((f: any) => ({ ...f, activities: arr })); }} />
              <textarea className={input} placeholder="Description" value={a.desc} onChange={(e) => { const arr = [...form.activities]; arr[i].desc = e.target.value; setForm((f: any) => ({ ...f, activities: arr })); }} />
              <input className={input} placeholder="Achievements" value={a.ach} onChange={(e) => { const arr = [...form.activities]; arr[i].ach = e.target.value; setForm((f: any) => ({ ...f, activities: arr })); }} />
              <input className={input} placeholder="Duration" value={a.duration} onChange={(e) => { const arr = [...form.activities]; arr[i].duration = e.target.value; setForm((f: any) => ({ ...f, activities: arr })); }} />
            </div>
          ))}
        </div>
      )}

      {step === 3 && (
        <div className="space-y-3">
          <button type="button" className="rounded-md border px-3 py-1 text-sm" onClick={() => setForm((f: any) => ({ ...f, awards: [...f.awards, { award: "", level: "", project: "", desc: "", url: "" }] }))}>+ Add Award/Project</button>
          {form.awards.map((a: any, i: number) => (
            <div key={i} className="space-y-2 rounded-md border p-3">
              <input className={input} placeholder="Award name" value={a.award} onChange={(e) => { const arr = [...form.awards]; arr[i].award = e.target.value; setForm((f: any) => ({ ...f, awards: arr })); }} />
              <input className={input} placeholder="Recognition level" value={a.level} onChange={(e) => { const arr = [...form.awards]; arr[i].level = e.target.value; setForm((f: any) => ({ ...f, awards: arr })); }} />
              <input className={input} placeholder="Project name" value={a.project} onChange={(e) => { const arr = [...form.awards]; arr[i].project = e.target.value; setForm((f: any) => ({ ...f, awards: arr })); }} />
              <textarea className={input} placeholder="Project description" value={a.desc} onChange={(e) => { const arr = [...form.awards]; arr[i].desc = e.target.value; setForm((f: any) => ({ ...f, awards: arr })); }} />
              <input className={input} placeholder="Project URL (optional)" value={a.url} onChange={(e) => { const arr = [...form.awards]; arr[i].url = e.target.value; setForm((f: any) => ({ ...f, awards: arr })); }} />
            </div>
          ))}
        </div>
      )}

      {step === 4 && (
        <div className="space-y-3">
          <input className={input} placeholder="Essay prompt" value={form.essay.prompt} onChange={(e) => update("essay", { prompt: e.target.value })} />
          <textarea className={input} rows={12} placeholder="Essay text" value={form.essay.text} onChange={(e) => update("essay", { text: e.target.value })} />
          <p className="text-xs text-slate-500">Words: {form.essay.text.trim() ? form.essay.text.trim().split(/\s+/).length : 0}</p>
        </div>
      )}

      {step === 5 && (
        <div className="space-y-3">
          <input className={input} placeholder="University name" value={form.university.name} onChange={(e) => update("university", { name: e.target.value })} />
          <input className={input} placeholder="Country" value={form.university.country} onChange={(e) => update("university", { country: e.target.value })} />
          <input className={input} placeholder="Intended major" value={form.university.major} onChange={(e) => update("university", { major: e.target.value })} />
          <input className={input} placeholder="Application term" value={form.university.term} onChange={(e) => update("university", { term: e.target.value })} />
        </div>
      )}

      {step === 6 && (
        <div className="space-y-3 text-sm">
          <pre className="whitespace-pre-wrap rounded-md bg-slate-100 p-3">{JSON.stringify(form, null, 2)}</pre>
          <p className="text-xs text-slate-500">This is a practice application and will not be sent to any university.</p>
        </div>
      )}

      <div className="mt-6 flex gap-3">
        {step > 0 && <button type="button" className="rounded-md border px-4 py-2 text-sm" onClick={() => setStep(step - 1)}>Back</button>}
        {step < steps.length - 1 && <button type="button" className="rounded-md bg-[#122023] px-4 py-2 text-sm text-white" onClick={() => setStep(step + 1)}>Next</button>}
        <button type="button" className="rounded-md border px-4 py-2 text-sm" onClick={saveDraft} disabled={saving}>{saving ? "Saving..." : "Save Draft"}</button>
        {step === steps.length - 1 && <button type="button" className="rounded-md bg-green-600 px-4 py-2 text-sm text-white" onClick={submit}>Submit Demo Application</button>}
      </div>
    </div>
  );
}
