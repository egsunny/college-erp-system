import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  FileSpreadsheet,
  Download,
  Award,
  CheckCircle2,
  TrendingUp,
  Printer,
  Sparkles,
} from 'lucide-react';
import jsPDF from 'jspdf';

export const MarksView: React.FC = () => {
  const { student, semesterResults } = useAuth();
  const [selectedSemIndex, setSelectedSemIndex] = useState(3); // 4th Semester by default

  const currentSemResult = semesterResults[selectedSemIndex] || semesterResults[0];

  const downloadPDFMarksheet = () => {
    const doc = new jsPDF();

    // College Header
    doc.setFillColor(15, 98, 254); // IBM Blue
    doc.rect(0, 0, 210, 30, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('COLLEGE ERP SYSTEM', 105, 15, { align: 'center' });
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('OFFICIAL ACADEMIC MARKSHEET & TRANSCRIPT', 105, 22, { align: 'center' });

    // Student Info Box
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(`Student Name: ${student.name}`, 15, 42);
    doc.text(`Roll Number: ${student.rollNo}`, 120, 42);

    doc.setFont('helvetica', 'normal');
    doc.text(`Branch: ${student.branch}`, 15, 50);
    doc.text(`Semester: ${currentSemResult.semester}`, 120, 50);
    doc.text(`Academic Year: ${student.academicYear}`, 15, 58);
    doc.text(`Cumulative CGPA: ${student.cgpa} / 10.0`, 120, 58);

    doc.line(15, 64, 195, 64);

    // Table Headers
    let startY = 74;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setFillColor(240, 244, 250);
    doc.rect(15, startY - 6, 180, 8, 'F');

    doc.text('Code', 18, startY);
    doc.text('Subject Name', 40, startY);
    doc.text('Credits', 115, startY);
    doc.text('Marks', 145, startY);
    doc.text('Grade', 175, startY);

    doc.setFont('helvetica', 'normal');
    startY += 8;

    currentSemResult.subjects.forEach((subj) => {
      doc.text(subj.subjectCode, 18, startY);
      doc.text(subj.subjectName.substring(0, 35), 40, startY);
      doc.text(`${subj.credits}`, 120, startY);
      doc.text(`${subj.totalMarks} / 100`, 145, startY);
      doc.text(subj.grade, 178, startY);
      startY += 8;
    });

    // Summary Box
    startY += 10;
    doc.setFillColor(245, 247, 250);
    doc.rect(15, startY, 180, 22, 'F');
    doc.setFont('helvetica', 'bold');
    doc.text(`Semester SGPA: ${currentSemResult.sgpa}`, 25, startY + 9);
    doc.text(`Overall CGPA: ${currentSemResult.cgpa}`, 85, startY + 9);
    doc.text(`Result Status: ${currentSemResult.status}`, 145, startY + 9);

    // Footer Signature
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.text('This is a computer-generated transcript secured by IBM Cloud App ID Authentication.', 105, 275, { align: 'center' });
    doc.text('Controller of Examinations • College Academic Council', 105, 280, { align: 'center' });

    doc.save(`Marksheet_${student.rollNo}_${currentSemResult.semester.replace(/\s+/g, '_')}.pdf`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileSpreadsheet className="w-7 h-7 text-blue-600" />
            Marks & Academic Transcripts
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Semester-wise grade breakdown, internal marks, and official Marksheet PDF generator
          </p>
        </div>

        <button
          onClick={downloadPDFMarksheet}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/30 transition flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          <span>Download Official Marksheet PDF</span>
        </button>
      </div>

      {/* Semester Tab Selection */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {semesterResults.map((sem, idx) => (
          <button
            key={sem.semester}
            onClick={() => setSelectedSemIndex(idx)}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs whitespace-nowrap transition-all ${
              selectedSemIndex === idx
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {sem.semester}
          </button>
        ))}
      </div>

      {/* Semester Summary Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6 border border-blue-800/40">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-blue-600/30 border border-blue-400/40 flex flex-col items-center justify-center font-bold text-white">
            <span className="text-xl">{currentSemResult.sgpa}</span>
            <span className="text-[10px] text-blue-200">SGPA</span>
          </div>
          <div>
            <h2 className="text-lg font-bold">{currentSemResult.semester} Results</h2>
            <p className="text-xs text-blue-200 mt-0.5">
              Credits Earned: <span className="font-bold text-white">{currentSemResult.creditsEarned} / {currentSemResult.totalCredits}</span> • Status: <span className="font-bold text-emerald-400">{currentSemResult.status}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <div className="px-4 py-2 bg-white/10 rounded-xl border border-white/20 text-center">
            <div className="text-xs text-blue-200">Overall CGPA</div>
            <div className="text-lg font-extrabold text-white">{currentSemResult.cgpa}</div>
          </div>
        </div>
      </div>

      {/* Subject Marks Table */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Award className="w-5 h-5 text-blue-600" />
          Subject-wise Evaluation & Grade Matrix
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Subject Name</th>
                <th className="py-3 px-4 text-center">Credits</th>
                <th className="py-3 px-4 text-center">Internal (10)</th>
                <th className="py-3 px-4 text-center">Mid-Sem (30)</th>
                <th className="py-3 px-4 text-center">End-Sem (60)</th>
                <th className="py-3 px-4 text-center">Total (100)</th>
                <th className="py-3 px-4 text-center">Grade</th>
                <th className="py-3 px-4 text-center">Grade Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {currentSemResult.subjects.map((subject) => (
                <tr key={subject.subjectCode} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition">
                  <td className="py-3.5 px-4 font-mono font-bold text-blue-600 dark:text-blue-400">
                    {subject.subjectCode}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white">
                    {subject.subjectName}
                  </td>
                  <td className="py-3.5 px-4 text-center font-medium text-slate-600 dark:text-slate-300">
                    {subject.credits}
                  </td>
                  <td className="py-3.5 px-4 text-center text-slate-600 dark:text-slate-300">
                    {subject.internalMarks}
                  </td>
                  <td className="py-3.5 px-4 text-center text-slate-600 dark:text-slate-300">
                    {subject.midSemMarks}
                  </td>
                  <td className="py-3.5 px-4 text-center text-slate-600 dark:text-slate-300">
                    {subject.endSemMarks}
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold text-slate-900 dark:text-white">
                    {subject.totalMarks}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 rounded-md font-bold font-mono">
                      {subject.grade}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center font-bold text-slate-800 dark:text-slate-200">
                    {subject.gradePoint}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
