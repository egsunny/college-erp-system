import React, { useState, useEffect } from 'react';
import {
  Github,
  Code2,
  Copy,
  Check,
  Download,
  FolderTree,
  FileCode,
  Terminal,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';

interface ExportFile {
  name: string;
  path: string;
  content: string;
}

export const GitHubExportView: React.FC = () => {
  const [files, setFiles] = useState<ExportFile[]>([]);
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/export-code')
      .then((res) => res.json())
      .then((data) => {
        if (data.files) {
          setFiles(data.files);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const currentFile = files[selectedFileIndex];

  const handleCopyCode = () => {
    if (!currentFile) return;
    navigator.clipboard.writeText(currentFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadFile = () => {
    if (!currentFile) return;
    const blob = new Blob([currentFile.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = currentFile.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Github className="w-7 h-7 text-slate-900 dark:text-slate-100" />
            GitHub Project Export & VS Code Files
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Raw HTML/CSS/JS + Express + IBM Cloud App ID source code ready for GitHub submission
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyCode}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/30 transition flex items-center gap-2"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied Code!' : 'Copy Selected File'}</span>
          </button>
          <button
            onClick={handleDownloadFile}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold transition flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Download File</span>
          </button>
        </div>
      </div>

      {/* Structure Information */}
      <div className="p-4 rounded-2xl bg-slate-900 text-slate-100 border border-slate-800 text-xs space-y-2">
        <div className="font-bold flex items-center gap-2 text-blue-400">
          <FolderTree className="w-4 h-4" />
          Project Repository Structure (`college-erp/`):
        </div>
        <p className="text-slate-400 leading-relaxed">
          You can copy these exact files to run locally with <code className="text-amber-300">node server.js</code> in VS Code or push directly to GitHub.
        </p>
      </div>

      {/* File Viewer */}
      {loading ? (
        <div className="p-12 text-center text-xs text-slate-400">Loading code structure...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* File Tree Sidebar */}
          <div className="lg:col-span-1 p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-2">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Files List
            </h3>
            <div className="space-y-1">
              {files.map((file, idx) => (
                <button
                  key={file.path}
                  onClick={() => setSelectedFileIndex(idx)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-mono font-medium flex items-center gap-2 transition ${
                    selectedFileIndex === idx
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <FileCode className="w-4 h-4" />
                  <span>{file.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Code View Canvas */}
          <div className="lg:col-span-3 rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden shadow-2xl flex flex-col">
            <div className="p-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="flex items-center gap-2 text-slate-200 font-bold">
                <Terminal className="w-4 h-4 text-blue-400" />
                {currentFile?.path}
              </span>
              <span>UTF-8 • {currentFile?.content.length} bytes</span>
            </div>

            <pre className="p-6 text-xs font-mono text-slate-300 overflow-x-auto leading-relaxed max-h-[500px]">
              <code>{currentFile?.content}</code>
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
