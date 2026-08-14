"use client";

import { FormEvent, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, ImagePlus, MonitorPlay, Sparkles, UsersRound } from "lucide-react";
import { createCourseAction } from "@/lib/actions";

const steps = [
  { label: "Essentials", icon: Sparkles },
  { label: "Learning", icon: UsersRound },
  { label: "Delivery", icon: MonitorPlay },
  { label: "Image", icon: ImagePlus },
];

export function CourseForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [preview, setPreview] = useState<string>("");
  const [step, setStep] = useState(0);
  const [furthestStep, setFurthestStep] = useState(0);

  function previewFile(file?: File) {
    if (!file) return setPreview("");
    if (file.size > 1_500_000) {
      alert("Please choose an image smaller than 1.5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPreview(String(reader.result));
    reader.readAsDataURL(file);
  }

  function firstInvalidControl(index: number) {
    const section = formRef.current?.querySelector<HTMLElement>(`[data-course-step="${index}"]`);
    const controls = Array.from(section?.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input, select, textarea") ?? []);
    return controls.find(control => !control.checkValidity());
  }

  function nextStep() {
    const invalid = firstInvalidControl(step);
    if (invalid) return invalid.reportValidity();
    const next = Math.min(step + 1, steps.length - 1);
    setStep(next);
    setFurthestStep(current => Math.max(current, next));
  }

  function validateBeforeSubmit(event: FormEvent<HTMLFormElement>) {
    const invalidStep = steps.findIndex((_, index) => firstInvalidControl(index));
    if (invalidStep !== -1) {
      event.preventDefault();
      setStep(invalidStep);
      window.setTimeout(() => firstInvalidControl(invalidStep)?.reportValidity());
    }
  }

  return <form ref={formRef} action={createCourseAction} onSubmit={validateBeforeSubmit} className="course-form" encType="multipart/form-data">
    <ol className="course-form-steps" aria-label="Course creation progress">
      {steps.map(({ label, icon: Icon }, index) => <li key={label}>
        <button type="button" className={index === step ? "active" : index < step || index <= furthestStep ? "complete" : ""} onClick={() => index <= furthestStep && setStep(index)} disabled={index > furthestStep} aria-current={index === step ? "step" : undefined}>
          <span>{index < step ? <Check size={17}/> : <Icon size={17}/>}</span><b>{label}</b><small>{index + 1} of {steps.length}</small>
        </button>
      </li>)}
    </ol>

    <section className="form-section course-form-step" data-course-step="0" hidden={step !== 0}><div className="form-section-head"><span><Sparkles/></span><div><h3>Course essentials</h3><p>Help a parent understand who this course is for and how long it runs.</p></div></div><div className="form-grid three">
      <label className="span-two">Course title<input name="title" placeholder="e.g. Scratch Story Makers" required/></label>
      <label>Level<select name="level"><option>Beginner</option><option>Intermediate</option></select></label>
      <label>Minimum age<input name="minAge" type="number" min="8" max="15" defaultValue="8" required/></label>
      <label>Maximum age<input name="maxAge" type="number" min="8" max="15" defaultValue="12" required/></label>
      <label>Duration<input name="durationMonths" type="number" min="1" max="12" defaultValue="3" required/><small>Number of months</small></label>
    </div></section>

    <section className="form-section course-form-step" data-course-step="1" hidden={step !== 1}><div className="form-section-head"><span><UsersRound/></span><div><h3>Learning experience</h3><p>Explain the course in familiar language and describe results learners can demonstrate.</p></div></div><div className="form-grid">
      <label className="full">Card summary<input name="shortDescription" maxLength={150} placeholder="One clear sentence parents can scan in the catalogue." required/></label>
      <label className="full">Full parent-friendly description<textarea name="description" rows={6} minLength={220} placeholder="Explain what the technology is, how lessons work, what projects learners create, and why the skills matter. Avoid unexplained technical terms." required/><small>Minimum 220 characters. Write for a parent who has never studied coding.</small></label>
      <label className="full">Learning outcomes<textarea name="learningOutcomes" rows={6} placeholder={"Create an interactive project\nExplain sequences, loops and events\nTest and improve a project using feedback"} required/><small>Enter at least three outcomes, one per line.</small></label>
    </div></section>

    <section className="form-section course-form-step" data-course-step="2" hidden={step !== 2}><div className="form-section-head"><span><MonitorPlay/></span><div><h3>Formats, pricing and timetable</h3><p>Set the monthly fees, class size and teaching schedule.</p></div></div><div className="form-grid three">
      <label>Online price<input name="onlinePrice" type="number" min="1" defaultValue="300" required/><small>GHS per month</small></label>
      <label>In-person price<input name="inPersonPrice" type="number" min="1" defaultValue="500" required/><small>GHS per month</small></label>
      <label>Class capacity<input name="capacity" type="number" min="1" defaultValue="15" required/></label>
      <label className="full">Schedule<input name="schedule" placeholder="Tuesday & Thursday, 4:00 PM" defaultValue="Tuesday & Thursday, 4:00 PM" required/></label>
    </div></section>

    <section className="form-section course-form-step" data-course-step="3" hidden={step !== 3}><div className="form-section-head"><span><ImagePlus/></span><div><h3>Course image</h3><p>Choose a clear photograph of learners, equipment or a project they will build.</p></div></div><label className="upload-zone"><input name="courseImage" type="file" accept="image/jpeg,image/png,image/webp" onChange={event => previewFile(event.target.files?.[0])}/>{preview ? <img src={preview} alt="Selected course preview"/> : <><ImagePlus size={28}/><b>Choose an image</b><span>JPG, PNG or WebP · maximum 1.5 MB</span></>}</label></section>

    <div className="form-submit course-form-actions">
      <button className="button secondary" type="button" onClick={() => setStep(current => Math.max(0, current - 1))} disabled={step === 0}><ChevronLeft size={18}/> Back</button>
      <span>Step {step + 1} of {steps.length}</span>
      {step < steps.length - 1 ? <button className="button" type="button" onClick={nextStep}>Continue <ChevronRight size={18}/></button> : <button className="button" type="submit"><Check size={18}/> Publish course</button>}
    </div>
  </form>;
}
