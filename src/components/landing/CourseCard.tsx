"use client";

import React from "react";
import { motion } from "framer-motion";

export interface CourseData {
  id: string;
  subject: string;
  title: string;
  colorClass: string;
  iconBg: string;
}

export default function CourseCard({ course }: { course: CourseData }) {
  return (
    <motion.div
      className="bg-white border border-brand-coral-500 rounded-[24px] pt-6 flex flex-col justify-between min-h-[320px] cursor-pointer overflow-hidden shadow-sm"
      whileHover={{ y: -6, boxShadow: "0 12px 30px rgba(0,0,0,0.08)" }}
      transition={{ duration: 0.3 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex flex-col gap-2 px-6">
        {/* Subject Badge */}
        <div className="flex items-center gap-1.5 text-brand-coral-500">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          <span className="text-[12px] font-semibold tracking-wide">
            {course.subject}
          </span>
        </div>
        
        {/* Title */}
        <h3 className="font-display font-bold text-[18px] text-text-dark mt-1 leading-snug">
          {course.title}
        </h3>
      </div>
      
      {/* Decorative Bottom Illustration Placeholder */}
      <div className={`w-full h-[160px] ${course.iconBg} mt-8 relative flex items-center justify-center`}>
         {/* Simple abstract shapes instead of actual images for now */}
         <div className={`absolute bottom-0 w-3/4 h-3/4 rounded-t-full opacity-20 ${course.colorClass}`}></div>
         <div className={`absolute bottom-[-10px] w-1/2 h-1/2 rounded-full opacity-40 ${course.colorClass}`}></div>
      </div>
    </motion.div>
  );
}
