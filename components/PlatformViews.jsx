"use client";

import { SparkleIcon, ArrowRightIcon, ExamsIcon, ClassroomIcon, AssignmentsIcon, LibraryIcon, BookOpenIcon, TargetIcon } from "./icons";

export function HomeView({ onGoToExams }) {
  return (
    <div className="flex flex-1 flex-col overflow-y-auto p-4 sm:p-6 lg:p-8">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        {/* Welcome Header */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-[var(--shadow-card)] sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-brand-accent-soft px-3 py-1 text-xs font-semibold text-brand-accent">
              <SparkleIcon className="h-3.5 w-3.5" /> VedaAI B2B SaaS Platform
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-brand-black sm:text-3xl">
              Welcome back, Madhur Rastogi
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              Delhi Public School • Bokaro Steel City • Grade 10 Science Department
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToExams}
            className="flex items-center justify-center gap-2 rounded-pill bg-brand-black px-5 py-3 text-sm font-semibold text-white shadow-[var(--shadow-dark)] hover:bg-brand-hover cursor-pointer transition-all shrink-0"
          >
            <ExamsIcon className="h-4 w-4 text-brand-accent" />
            AI Assessment Extraction
            <ArrowRightIcon className="h-4 w-4" />
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-[var(--shadow-card)]">
            <p className="text-xs font-medium text-zinc-400">AI Time Saved</p>
            <p className="mt-2 text-2xl font-bold text-brand-black">14.5 hrs</p>
            <p className="mt-1 text-xs font-medium text-emerald-600">↑ 22% this week</p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-[var(--shadow-card)]">
            <p className="text-xs font-medium text-zinc-400">Classrooms Active</p>
            <p className="mt-2 text-2xl font-bold text-brand-black">3 Classes</p>
            <p className="mt-1 text-xs text-zinc-500">32 Enrolled Students</p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-[var(--shadow-card)]">
            <p className="text-xs font-medium text-zinc-400">Exams Evaluated</p>
            <p className="mt-2 text-2xl font-bold text-brand-black">42 Papers</p>
            <p className="mt-1 text-xs font-medium text-brand-accent">1 Pending Mapping</p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-[var(--shadow-card)]">
            <p className="text-xs font-medium text-zinc-400">Class Accuracy Rate</p>
            <p className="mt-2 text-2xl font-bold text-brand-black">94.2%</p>
            <p className="mt-1 text-xs font-medium text-emerald-600">Based on AI Rubric</p>
          </div>
        </div>

        {/* Featured Active Exam Banner */}
        <div className="rounded-2xl border-2 border-brand-accent/30 bg-gradient-to-br from-orange-50/60 to-white p-6 shadow-[var(--shadow-card)]">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <span className="rounded-badge bg-brand-accent-soft px-2.5 py-1 text-xs font-bold text-brand-accent">
                ACTIVE ASSIGNMENT MODULE
              </span>
              <h2 className="mt-2 text-xl font-bold text-brand-black">
                Class 10 General Science Unit Test
              </h2>
              <p className="mt-1 text-sm text-zinc-600 max-w-xl">
                Upload question paper &amp; student handwritten answer sheets to run multi-page OCR extraction, spatial bounding-box grounding, and zero-shot AI grading.
              </p>
            </div>
            <button
              type="button"
              onClick={onGoToExams}
              className="flex items-center justify-center gap-2 rounded-pill bg-brand-accent px-6 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-brand-accent/90 cursor-pointer transition-all shrink-0"
            >
              Launch Assessment Mapping
              <ArrowRightIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* AI Teacher Toolkit Highlights */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-[var(--shadow-card)]">
          <h3 className="text-base font-bold text-brand-black">Recent AI Teacher Toolkit Activity</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-zinc-100 bg-zinc-50 p-4">
              <span className="text-xs font-semibold text-brand-accent">Lesson Plan Generator</span>
              <p className="mt-1 font-semibold text-zinc-800 text-sm">Photosynthesis &amp; Plant Cell Structure</p>
              <p className="mt-0.5 text-xs text-zinc-500">Generated 2 hours ago • Grade 10</p>
            </div>
            <div className="rounded-xl border border-zinc-100 bg-zinc-50 p-4">
              <span className="text-xs font-semibold text-brand-accent">Question Paper Creator</span>
              <p className="mt-1 font-semibold text-zinc-800 text-sm">Chemistry Unit 2: Acids, Bases &amp; Salts</p>
              <p className="mt-0.5 text-xs text-zinc-500">Generated yesterday • 15 Questions</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ClassroomView({ onGoToExams }) {
  const students = [
    { name: "Akash Vishwakarma", roll: "1001", score: "92%", status: "Graded", statusColor: "bg-emerald-100 text-emerald-700" },
    { name: "Madhur Rastogi", roll: "1002", score: "88%", status: "Graded", statusColor: "bg-emerald-100 text-emerald-700" },
    { name: "Ananya Sharma", roll: "1003", score: "78%", status: "Graded", statusColor: "bg-emerald-100 text-emerald-700" },
    { name: "Rahul Verma", roll: "1004", score: "—", status: "Ready for Mapping", statusColor: "bg-amber-100 text-amber-700" },
  ];

  return (
    <div className="flex flex-1 flex-col overflow-y-auto p-4 sm:p-6 lg:p-8">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-[var(--shadow-card)] sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-700">
              <ClassroomIcon className="h-3.5 w-3.5" /> My Classroom Roster
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-brand-black">
              Grade 10 Science (Section A)
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              Delhi Public School • 32 Active Students Enrolled
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToExams}
            className="flex items-center justify-center gap-2 rounded-pill bg-brand-black px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-brand-hover cursor-pointer transition-all shrink-0"
          >
            Evaluate Answer Sheets
            <ArrowRightIcon className="h-4 w-4" />
          </button>
        </div>

        {/* Student Roster Table */}
        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-[var(--shadow-card)]">
          <div className="border-b border-zinc-100 px-6 py-4">
            <h2 className="text-sm font-bold text-brand-black">Student Performance Overview</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-100 bg-zinc-50/70 text-xs text-zinc-500">
                <tr>
                  <th className="px-6 py-3 font-semibold">Roll No</th>
                  <th className="px-6 py-3 font-semibold">Student Name</th>
                  <th className="px-6 py-3 font-semibold">Average Grade</th>
                  <th className="px-6 py-3 font-semibold">Assessment Status</th>
                  <th className="px-6 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-zinc-700">
                {students.map((s) => (
                  <tr key={s.roll} className="hover:bg-zinc-50/60">
                    <td className="px-6 py-3.5 font-mono text-xs font-semibold text-zinc-500">{s.roll}</td>
                    <td className="px-6 py-3.5 font-semibold text-brand-black">{s.name}</td>
                    <td className="px-6 py-3.5 font-semibold text-zinc-800">{s.score}</td>
                    <td className="px-6 py-3.5">
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.statusColor}`}>
                        {s.status}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={onGoToExams}
                        className="text-xs font-semibold text-brand-accent hover:underline cursor-pointer"
                      >
                        Map Exam →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AssignmentsView({ onGoToExams }) {
  return (
    <div className="flex flex-1 flex-col overflow-y-auto p-4 sm:p-6 lg:p-8">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-[var(--shadow-card)] sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-700">
              <AssignmentsIcon className="h-3.5 w-3.5" /> Course Assignments
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-brand-black">
              Assignments &amp; Homework Tracking
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              Grade 10 General Science • Term 1
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToExams}
            className="flex items-center justify-center gap-2 rounded-pill bg-brand-black px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-brand-hover cursor-pointer transition-all shrink-0"
          >
            Upload Answer Sheets
            <ArrowRightIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 shadow-[var(--shadow-card)]">
            <div>
              <span className="rounded-badge bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700">SUBMISSIONS READY</span>
              <h3 className="mt-2 font-bold text-brand-black text-base">Chapter 4 Homework: Photosynthesis</h3>
              <p className="mt-1 text-xs text-zinc-500">28 / 32 Student answer sheets received</p>
            </div>
            <button
              type="button"
              onClick={onGoToExams}
              className="mt-4 flex items-center justify-center gap-1.5 rounded-pill border border-zinc-300 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 cursor-pointer"
            >
              Run AI Answer Extraction →
            </button>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 shadow-[var(--shadow-card)]">
            <div>
              <span className="rounded-badge bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-700">UPCOMING</span>
              <h3 className="mt-2 font-bold text-brand-black text-base">Physics Practice Quiz: Light &amp; Reflection</h3>
              <p className="mt-1 text-xs text-zinc-500">Due tomorrow at 5:00 PM</p>
            </div>
            <button
              type="button"
              onClick={onGoToExams}
              className="mt-4 flex items-center justify-center gap-1.5 rounded-pill border border-zinc-300 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 cursor-pointer"
            >
              Prepare Answer Key in Exams →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function LibraryView({ onGoToExams }) {
  return (
    <div className="flex flex-1 flex-col overflow-y-auto p-4 sm:p-6 lg:p-8">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-[var(--shadow-card)] sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-700">
              <LibraryIcon className="h-3.5 w-3.5" /> VedaAI Resource Library
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-brand-black">
              Question Bank &amp; Exam Repositories
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              School Resource Vault • Delhi Public School
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToExams}
            className="flex items-center justify-center gap-2 rounded-pill bg-brand-black px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-brand-hover cursor-pointer transition-all shrink-0"
          >
            Extract Question Paper
            <ArrowRightIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-[var(--shadow-card)]">
            <BookOpenIcon className="h-6 w-6 text-brand-accent mb-2" />
            <h3 className="mt-1 font-bold text-brand-black text-sm">Question Papers</h3>
            <p className="mt-1 text-xs text-zinc-500">12 Archived Unit Tests &amp; Midterms</p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-[var(--shadow-card)]">
            <TargetIcon className="h-6 w-6 text-brand-accent mb-2" />
            <h3 className="mt-1 font-bold text-brand-black text-sm">Grading Rubrics</h3>
            <p className="mt-1 text-xs text-zinc-500">8 Subject Rubrics &amp; Answer Keys</p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-[var(--shadow-card)]">
            <SparkleIcon className="h-6 w-6 text-brand-accent mb-2" />
            <h3 className="mt-1 font-bold text-brand-black text-sm">AI Lesson Plans</h3>
            <p className="mt-1 text-xs text-zinc-500">15 Generated Curriculum Plans</p>
          </div>
        </div>
      </div>
    </div>
  );
}
