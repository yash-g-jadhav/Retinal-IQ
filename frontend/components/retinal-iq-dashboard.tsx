'use client'

import { analyzeRetina } from "@/lib/api";
import { generateClinicalReport } from "@/lib/pdf";
import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  Check,
  ChevronRight,
  CircleAlert,
  ClipboardCheck,
  CloudUpload,
  Eye,
  ExternalLink,
  FileImage,
  HeartPulse,
  Menu,
  Plus,
  ScanLine,
  ShieldCheck,
  Stethoscope,
  Trash2,
  Download,
} from 'lucide-react'
import { Button } from '@/components/ui/button'

type PatientForm = {
  age: string
  duration: string
  hba1c: string
  hypertension: boolean
  kidneyDisease: boolean
  heartDisease: boolean
  highCholesterol: boolean
}

const initialPatient: PatientForm = {
  age: '', duration: '', hba1c: '', hypertension: false, kidneyDisease: false, heartDisease: false, highCholesterol: false,
}

const processingSteps = [
  'Uploading retinal image...',
  'Detecting retinal blood vessels...',
  'Identifying diabetic lesions...',
  'Estimating DR severity...',
  'Evaluating clinical risk factors...',
  'Generating AI clinical report...',
]

function BrandMark() {
  return <div className="flex items-center gap-3"><div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm"><Activity aria-hidden="true" className="size-5" /></div><div><p className="font-semibold tracking-tight text-foreground">Retinal-IQ</p><p className="text-xs text-muted-foreground">AI-powered retinal intelligence</p></div></div>
}

function SectionHeading({ eyebrow, title, icon: Icon }: { eyebrow?: string; title: string; icon: typeof Activity }) {
  return <div className="flex items-start gap-3"><div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon aria-hidden="true" className="size-4" /></div><div className="min-w-0">{eyebrow && <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">{eyebrow}</p>}<h2 className="text-base font-semibold tracking-tight text-foreground">{title}</h2></div></div>
}

function ToggleField({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-border/70 bg-background px-3 py-2.5 transition-colors hover:border-primary/35"><span className="text-sm text-foreground">{label}</span><button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${checked ? 'bg-primary' : 'bg-muted'}`}><span className={`size-4 rounded-full bg-card shadow-sm transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} /></button></label>
}

function UploadPanel({ file, previewUrl, analyzing, onFile, onClear }: { file: File | null; previewUrl: string | null; analyzing: boolean; onFile: (file: File) => void; onClear: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const acceptFile = (candidate: File | undefined) => { if (candidate && ['image/jpeg', 'image/png'].includes(candidate.type)) onFile(candidate) }

  return <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"><SectionHeading eyebrow="Step 01" title="Upload fundus image" icon={FileImage} /><div className="mt-5"><input ref={inputRef} type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" className="sr-only" onChange={(event) => acceptFile(event.target.files?.[0])} />{previewUrl ? <div className="group relative overflow-hidden rounded-xl border border-border bg-muted"><div className="relative"><img src={previewUrl} alt="Uploaded retinal fundus preview" className="aspect-[4/3] w-full object-cover" />{analyzing && <div className="pointer-events-none absolute inset-0 overflow-hidden bg-primary/5"><motion.div className="absolute inset-x-0 h-1 bg-primary shadow-[0_0_18px_4px] shadow-primary/70" initial={{ top: '-4%' }} animate={{ top: '104%' }} transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }} /><div className="absolute inset-0 flex items-center justify-center"><div className="flex items-center gap-2 rounded-full bg-card/90 px-3 py-1.5 text-xs font-medium text-primary shadow-sm"><ScanLine className="size-3.5" />Live retinal scan</div></div></div>}</div><div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-foreground/75 px-3 py-2 text-primary-foreground"><div className="flex min-w-0 items-center gap-2 text-xs"><Check className="size-4 shrink-0 text-emerald-300" /><span className="truncate">{file?.name}</span></div><Button type="button" variant="ghost" size="icon-sm" disabled={analyzing} className="text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground" onClick={onClear} aria-label="Remove uploaded image"><Trash2 data-icon="inline-start" /></Button></div></div> : <button type="button" onClick={() => inputRef.current?.click()} onDragOver={(event) => { event.preventDefault(); setDragging(true) }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); acceptFile(event.dataTransfer.files?.[0]) }} className={`flex min-h-64 w-full flex-col items-center justify-center rounded-xl border border-dashed px-6 text-center transition-all ${dragging ? 'border-primary bg-primary/10' : 'border-border bg-muted/45 hover:border-primary/50 hover:bg-primary/[0.03]'}`}><div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary"><CloudUpload aria-hidden="true" className="size-6" /></div><span className="text-sm font-medium text-foreground">Drag and drop your retinal image</span><span className="mt-1 text-xs text-muted-foreground">or click to browse from your device</span><span className="mt-4 rounded-md bg-card px-2.5 py-1 text-[11px] font-medium text-muted-foreground shadow-sm">JPG, JPEG, PNG · up to 10 MB</span></button>}</div></section>
}

function ConfidenceRing({ value }: { value: number }) {
  const radius = 30
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (value / 100) * circumference
  return <div className="relative flex size-24 items-center justify-center"><svg className="size-full -rotate-90" viewBox="0 0 72 72" role="img" aria-label={`${value}% confidence`}><circle cx="36" cy="36" r={radius} fill="none" stroke="currentColor" strokeWidth="5" className="text-muted" /><motion.circle initial={{ strokeDashoffset: circumference }} animate={{ strokeDashoffset: offset }} transition={{ duration: 1.2, ease: 'easeOut' }} cx="36" cy="36" r={radius} fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeDasharray={circumference} className="text-primary" /></svg><div className="absolute text-center"><p className="text-sm font-bold text-foreground">{value}%</p><p className="text-[9px] text-muted-foreground">confidence</p></div></div>
}

function ProgressionGauge({
  risk,
  color,
}: {
  risk: number
  color: string
}) {
  const colorMap: Record<string, string> = {
    green: "text-green-500",
    orange: "text-orange-500",
    red: "text-red-500",
  }
  const radius = 82
  const circumference = Math.PI * radius
  const offset = circumference - (risk / 100) * circumference
  return <div className="relative h-32 w-56"><svg viewBox="0 0 200 112" className="size-full" role="img" aria-label={`${risk}% progression risk`}><path d="M18 100 A82 82 0 0 1 182 100" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" className="text-muted" /><motion.path d="M18 100 A82 82 0 0 1 182 100" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" strokeDasharray={circumference} initial={{ strokeDashoffset: circumference }} animate={{ strokeDashoffset: offset }} transition={{ duration: 1.3, ease: 'easeOut' }} className={colorMap[color] || "text-orange-500"} /></svg><div className="absolute inset-x-0 bottom-0 text-center"><p className="text-3xl font-semibold tracking-tight text-foreground">{risk}%</p><p className="text-xs text-muted-foreground">progression risk</p></div></div>
}

function ResultCard({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  return <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay, ease: 'easeOut' }} className={`rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6 ${className}`}>{children}</motion.section>
}

function GradeBadge({ grade }: { grade: string }) {

  const styles: Record<string, string> = {
    NODR: "bg-emerald-500/10 text-emerald-700",
    MILD: "bg-yellow-500/10 text-yellow-700",
    MODERATE: "bg-orange-500/10 text-orange-700",
  };

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold ${styles[grade] || "bg-red-500/10 text-red-700"}`}
    >
      <ShieldCheck className="size-4" />
      {grade}
    </span>
  );
}

function ResultPanel({
  data,
  patient,
}: {
  data: any;
  patient: any;
}) {
  if (!data?.analysis) return null;
  const { dr, progression } = data.analysis;
  return <div className="flex flex-col gap-4"><ResultCard><div className="flex flex-wrap items-start justify-between gap-4"><SectionHeading eyebrow="Analysis result" title="DR analysis" icon={ShieldCheck} /><GradeBadge grade={dr.grade} /></div><div className="mt-6 flex flex-col gap-5 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-4 sm:flex-row sm:items-center"><ConfidenceRing value={dr.confidence.value} /><div className="flex-1"><p className="text-xl font-semibold tracking-tight text-foreground">{dr.title}</p><p className="mt-2 text-sm leading-6 text-muted-foreground">{dr.description}</p></div></div></ResultCard>
    <ResultCard delay={0.1}><SectionHeading eyebrow="Risk assessment" title="Progression risk" icon={HeartPulse} /><div className="mt-5 flex flex-col items-center gap-5 rounded-xl bg-muted/45 p-4 sm:flex-row sm:justify-between"><ProgressionGauge risk={progression.progression_risk} color={progression.risk_color} /><div className="flex-1 text-center sm:text-left"><span className="inline-flex rounded-full bg-orange-500/10 px-2.5 py-1 text-xs font-semibold text-orange-700">{progression.risk_level.toUpperCase()}</span><div className="mt-3 flex items-baseline justify-center gap-2 sm:justify-start"><span className="text-sm text-muted-foreground">Risk score</span><span className="text-xl font-semibold text-foreground">{progression.risk_score.value} <span className="text-sm font-normal text-muted-foreground">/ {progression.risk_score.max}</span></span></div><p className="mt-2 text-xs leading-5 text-muted-foreground">Estimated likelihood over the next 12 months.</p></div></div></ResultCard>
    <ResultCard delay={0.2}><SectionHeading title="Clinical summary" icon={ClipboardCheck} /><p className="mt-5 text-base leading-7 text-foreground">{progression.clinical_summary}</p></ResultCard>
    <ResultCard delay={0.3}>
      <SectionHeading title="Key risk factors" icon={AlertCircle} />
      <div className="mt-5 flex flex-wrap gap-2">
        {progression.key_factors.map((item: any, index: number) => (
          <span
            key={`${item.factor}-${index}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/50 px-3 py-2 text-xs font-medium text-foreground"
          >
            <Plus className="size-3 text-primary" />
            {item.factor}
            <span className="ml-1 rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
              +{item.points}
            </span>
          </span>
        ))}
      </div>
    </ResultCard>
    <ResultCard delay={0.4} className="border-orange-500/35 bg-orange-500/[0.035]">

      <div className="flex items-start justify-between">

        <SectionHeading
          title="Recommendation"
          icon={ArrowUpRight}
        />

        <span className="rounded-full bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-700">
          {progression.recommendation.priority}
        </span>

      </div>

      <div className="mt-6 space-y-5">

        <div>

          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Follow-up
          </p>

          <p className="mt-1 text-base font-semibold text-foreground">
            {progression.recommendation.follow_up}
          </p>

        </div>

        <div>

          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            Recommended Action
          </p>

          <p className="mt-1 text-sm leading-6 text-foreground">
            {progression.recommendation.action}
          </p>

        </div>

      </div>

    </ResultCard>

    <ResultCard delay={0.5}>
      <SectionHeading
        title="Clinical Report"
        icon={Download}
      />

      <p className="mt-4 text-sm text-muted-foreground">
        Download a professionally formatted AI-generated clinical report containing
        patient information, retinal analysis, progression risk, and recommendations.
      </p>

      <Button
        className="mt-6 w-full"
        onClick={() => generateClinicalReport(data, patient)}
      >
        <Download className="mr-2 h-4 w-4" />
        Download Clinical Report
      </Button>
    </ResultCard>
  </div>

}

function LoadingPanel({ previewUrl, step }: { previewUrl: string | null; step: number }) {
  return <motion.section key="loading" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="flex min-h-[520px] flex-col items-center justify-center rounded-2xl border border-border bg-card p-8 text-center shadow-sm"><div className="relative w-full max-w-sm overflow-hidden rounded-xl border border-primary/20 bg-muted">{previewUrl ? <img src={previewUrl} alt="Retinal image being analyzed" className="aspect-[4/3] w-full object-cover opacity-80" /> : <div className="aspect-[4/3]" />}<motion.div className="absolute inset-x-0 h-1 bg-primary shadow-[0_0_18px_4px] shadow-primary/70" initial={{ top: '-4%' }} animate={{ top: '104%' }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }} /><div className="absolute inset-0 flex items-center justify-center"><span className="flex items-center gap-2 rounded-full bg-card/90 px-3 py-1.5 text-xs font-medium text-primary shadow-sm"><ScanLine className="size-3.5" />AI retinal scan</span></div></div><div className="mt-7 flex items-center gap-2 text-sm font-medium text-foreground"><motion.span animate={{ opacity: [0.35, 1, 0.35] }} transition={{ duration: 1.2, repeat: Infinity }} className="size-2 rounded-full bg-primary" />{processingSteps[step]}</div><p className="mt-2 text-xs text-muted-foreground">Clinical report generation in progress</p><div className="mt-5 flex gap-1.5">{processingSteps.map((item, index) => <span key={item} className={`h-1 rounded-full transition-all ${index <= step ? 'w-6 bg-primary' : 'w-2 bg-muted'}`} />)}</div></motion.section>
}

export function RetinalIQDashboard() {
  const [patient, setPatient] = useState<PatientForm>(initialPatient)
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [hasAnalyzed, setHasAnalyzed] = useState(false)
  const [analysis, setAnalysis] = useState<any>(null);
  const [processingStep, setProcessingStep] = useState(0)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const canAnalyze = useMemo(() => Boolean(file && patient.age && patient.duration && patient.hba1c), [file, patient])
  const updatePatient = (key: keyof PatientForm, value: string | boolean) => setPatient((current) => ({ ...current, [key]: value }))
  const handleFile = (nextFile: File) => { if (previewUrl) URL.revokeObjectURL(previewUrl); setFile(nextFile); setPreviewUrl(URL.createObjectURL(nextFile)); setHasAnalyzed(false) }
  const clearFile = () => { if (previewUrl) URL.revokeObjectURL(previewUrl); setFile(null); setPreviewUrl(null); setHasAnalyzed(false) }
  const analyze = async () => {

    if (!canAnalyze || !file) return;

    try {

      setAnalyzing(true);
      setHasAnalyzed(false);
      setProcessingStep(0);

      const result = await analyzeRetina(file, patient);

      console.log(result);   // <-- IMPORTANT

      setAnalysis(result);

      setHasAnalyzed(true);

    } catch (err) {

      console.error(err);
      alert("Prediction failed.");

    } finally {

      setAnalyzing(false);

    }

  };
  useEffect(() => { if (!analyzing) return; const timer = window.setInterval(() => setProcessingStep((current) => Math.min(current + 1, processingSteps.length - 1)), 1000); return () => window.clearInterval(timer) }, [analyzing])
  useEffect(() => () => { if (previewUrl) URL.revokeObjectURL(previewUrl) }, [previewUrl])

  return <main className="min-h-screen bg-background" style={{ backgroundImage: 'radial-gradient(ellipse at 16% 28%, transparent 0 18%, color-mix(in srgb, currentColor 3%, transparent) 18.4% 18.65%, transparent 19%), radial-gradient(ellipse at 82% 64%, transparent 0 21%, color-mix(in srgb, currentColor 3%, transparent) 21.35% 21.6%, transparent 22%)', backgroundSize: '720px 620px, 840px 700px', opacity: 1 }}><header className="border-b border-border/70 bg-card/85 backdrop-blur-xl"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8"><BrandMark /><nav className="hidden items-center gap-6 md:flex"><a href="#about" className="text-sm text-muted-foreground transition-colors hover:text-foreground">About</a><a href="#documentation" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Documentation</a><a href="https://github.com" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"><ExternalLink className="size-4" />GitHub</a></nav><Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Toggle navigation"><Menu data-icon="inline-start" /></Button></div>{mobileMenuOpen && <nav className="flex flex-col gap-3 border-t border-border/70 px-5 py-4 md:hidden"><a href="#about" className="text-sm text-muted-foreground">About</a><a href="#documentation" className="text-sm text-muted-foreground">Documentation</a><a href="https://github.com" className="inline-flex items-center gap-2 text-sm text-muted-foreground"><ExternalLink className="size-4" />GitHub</a></nav>}</header><div className="mx-auto max-w-7xl px-5 pb-10 pt-12 lg:px-8 lg:pb-16 lg:pt-16"><motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-10 max-w-3xl"><div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary"><Activity className="size-3.5" />Clinical decision support</div><h1 className="max-w-2xl text-balance text-4xl font-semibold tracking-[-0.04em] text-foreground sm:text-5xl lg:text-6xl">Early detection.<br /><span className="text-primary">Smarter decisions.</span></h1><p className="mt-5 max-w-2xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg">Upload a retinal fundus image together with patient clinical information to receive AI-powered diabetic retinopathy grading and progression risk estimation.</p></motion.section><div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]"><motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="flex flex-col gap-4"><UploadPanel file={file} previewUrl={previewUrl} analyzing={analyzing} onFile={handleFile} onClear={clearFile} /><section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"><SectionHeading eyebrow="Step 02" title="Patient information" icon={Stethoscope} /><div className="mt-5 grid gap-4 sm:grid-cols-3"><label className="flex flex-col gap-2"><span className="text-xs font-medium text-muted-foreground">Age</span><input type="number" min="1" max="120" value={patient.age} onChange={(event) => updatePatient('age', event.target.value)} placeholder="e.g. 58" className="h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/15" /></label><label className="flex flex-col gap-2"><span className="text-xs font-medium text-muted-foreground">Diabetes duration</span><div className="relative"><input type="number" min="0" value={patient.duration} onChange={(event) => updatePatient('duration', event.target.value)} placeholder="e.g. 12" className="h-10 w-full rounded-lg border border-input bg-background px-3 pr-12 text-sm outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/15" /><span className="absolute right-3 top-2.5 text-xs text-muted-foreground">years</span></div></label><label className="flex flex-col gap-2"><span className="text-xs font-medium text-muted-foreground">HbA1c</span><div className="relative"><input type="number" step="0.1" min="0" value={patient.hba1c} onChange={(event) => updatePatient('hba1c', event.target.value)} placeholder="e.g. 6.8" className="h-10 w-full rounded-lg border border-input bg-background px-3 pr-10 text-sm outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/15" /><span className="absolute right-3 top-2.5 text-xs text-muted-foreground">%</span></div></label></div><div className="mt-5 grid gap-2 sm:grid-cols-2"><ToggleField label="Hypertension" checked={patient.hypertension} onChange={(value) => updatePatient('hypertension', value)} /><ToggleField label="Kidney disease" checked={patient.kidneyDisease} onChange={(value) => updatePatient('kidneyDisease', value)} /><ToggleField label="Heart disease" checked={patient.heartDisease} onChange={(value) => updatePatient('heartDisease', value)} /><ToggleField label="High cholesterol" checked={patient.highCholesterol} onChange={(value) => updatePatient('highCholesterol', value)} /></div><Button className="mt-5 h-11 w-full" disabled={!canAnalyze || analyzing} onClick={analyze}>{analyzing ? 'Generating clinical report...' : 'Analyze retinal image'}<ChevronRight data-icon="inline-end" /></Button>{!canAnalyze && <p className="mt-3 text-center text-xs text-muted-foreground">Upload an image and complete the required patient fields to continue.</p>}</section></motion.div><div><AnimatePresence mode="wait">{analyzing ? <LoadingPanel key="loading" previewUrl={previewUrl} step={processingStep} /> : hasAnalyzed ? <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><ResultPanel data={analysis} patient={patient} /></motion.div> : <motion.section key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative flex min-h-[520px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-border bg-card/60 p-8 text-center"><div className="pointer-events-none absolute inset-0 opacity-[0.025]" style={{ backgroundImage: 'radial-gradient(ellipse at 20% 35%, transparent 0 12%, currentColor 12.5% 12.9%, transparent 13.4%), radial-gradient(ellipse at 76% 65%, transparent 0 15%, currentColor 15.5% 15.9%, transparent 16.4%)' }} /><div className="relative flex size-24 items-center justify-center rounded-full border border-primary/20 bg-primary/5 text-primary"><Eye className="size-12" strokeWidth={1.25} /><span className="absolute inset-3 rounded-full border border-primary/20" /></div><h2 className="relative mt-6 text-xl font-semibold tracking-tight text-foreground">AI Analysis Ready</h2><p className="relative mt-2 max-w-sm text-sm leading-6 text-muted-foreground">Upload a retinal fundus image and patient information to generate an AI-assisted diabetic retinopathy assessment.</p><div className="relative mt-6 inline-flex items-center gap-2 rounded-full bg-primary/5 px-3 py-1.5 text-xs font-medium text-primary"><CircleAlert className="size-3.5" />Clinical decision support</div></motion.section>}</AnimatePresence></div></div><footer className="mt-14 flex flex-col gap-5 border-t border-border/70 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-start sm:justify-between"><div><p className="font-medium text-foreground">{analysis?.generated_by ?? "Retinal-IQ v1.0"}</p><p className="mt-1">Generated: {analysis?.generated_at ? new Date(analysis.generated_at).toLocaleString() : "—"}<br />AI-assisted clinical decision support</p><div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px]"><span>Powered by</span><span>EfficientNet-B0</span><span>FastAPI</span><span>Clinical Risk Engine</span></div></div><p className="max-w-md leading-5 sm:text-right">{analysis?.disclaimer ?? "This assessment is AI-assisted and should not replace professional medical diagnosis."}</p></footer></div></main>
}