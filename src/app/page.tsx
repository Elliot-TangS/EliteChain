import TopNav from "@/components/landing/TopNav";
import Hero from "@/components/landing/Hero";
import WaveDecoration from "@/components/landing/WaveDecoration";
import SubjectFilter from "@/components/landing/SubjectFilter";
import CourseCard from "@/components/landing/CourseCard";

const MOCK_COURSES = [
  { id: "1", subject: "Economics", title: "An Overview of Economic Systems", colorClass: "bg-blue-300", iconBg: "bg-blue-50" },
  { id: "2", subject: "History", title: "Early Human Evolution and Migration", colorClass: "bg-orange-300", iconBg: "bg-orange-50" },
  { id: "3", subject: "Sociology", title: "What is Sociology?", colorClass: "bg-teal-300", iconBg: "bg-teal-50" },
  { id: "4", subject: "Biology", title: "Disruptions in the Immune System", colorClass: "bg-indigo-300", iconBg: "bg-indigo-50" },
  { id: "5", subject: "ELA", title: `"Reading" to understand and respond`, colorClass: "bg-cyan-300", iconBg: "bg-cyan-50" },
  { id: "6", subject: "Chemistry", title: "Atoms and Molecules", colorClass: "bg-gray-400", iconBg: "bg-gray-100" },
  { id: "7", subject: "Chemistry", title: "Carbon", colorClass: "bg-red-300", iconBg: "bg-red-50" },
  { id: "8", subject: "Astronomy", title: "Earth and Sky", colorClass: "bg-yellow-200", iconBg: "bg-yellow-50" },
  { id: "9", subject: "Computer Science", title: "Intro to data structures and algorithms", colorClass: "bg-gray-300", iconBg: "bg-gray-100" },
  { id: "10", subject: "Philosophy", title: "Logical Statements", colorClass: "bg-amber-200", iconBg: "bg-amber-50" },
  { id: "11", subject: "Economics", title: "Microeconomics & Macroeconomics", colorClass: "bg-zinc-200", iconBg: "bg-zinc-50" },
  { id: "12", subject: "Health", title: "Overview of Anatomy & Physiology", colorClass: "bg-green-300", iconBg: "bg-green-50" },
  { id: "13", subject: "Astronomy", title: "The \"Long-Haired\" Comets", colorClass: "bg-slate-800", iconBg: "bg-slate-900" },
  { id: "14", subject: "History", title: "The Ancient Roman Economy", colorClass: "bg-rose-300", iconBg: "bg-rose-50" },
  { id: "15", subject: "Psychology", title: "Theories of Self-Development", colorClass: "bg-amber-100", iconBg: "bg-amber-50" },
  { id: "16", subject: "Psychology", title: "What is Learning?", colorClass: "bg-orange-100", iconBg: "bg-orange-50" },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white relative overflow-hidden flex flex-col font-sans pb-24">
      <WaveDecoration />
      <TopNav />
      <Hero />
      <SubjectFilter />

      <div className="w-full max-w-7xl mx-auto px-6 md:px-12 z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {MOCK_COURSES.map(course => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </div>
    </main>
  );
}
