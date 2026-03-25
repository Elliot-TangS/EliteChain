"use client";

import React, { useState } from "react";

const subjects = [
  "All",
  "Astronomy",
  "Biology",
  "Chemistry",
  "Computer Science",
  "ELA",
  "Economics",
  "Health",
  "History",
  "Philosophy",
  "Psychology",
  "Sociology",
];

export default function SubjectFilter() {
  const [active, setActive] = useState("All");

  return (
    <div className="w-full max-w-5xl mx-auto px-6 mt-20 mb-12 flex flex-wrap justify-center gap-2 md:gap-3 z-10 relative">
      {subjects.map((subject) => (
        <button
          key={subject}
          onClick={() => setActive(subject)}
          className={`px-4 py-1.5 text-sm font-medium rounded-full transition-all duration-200 ${
            active === subject
              ? "bg-white text-[#0A0A0B]"
              : "bg-white/[0.06] text-white/50 hover:text-white/80 hover:bg-white/[0.1] border border-white/[0.06]"
          }`}
        >
          {subject}
        </button>
      ))}
    </div>
  );
}
