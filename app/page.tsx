"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";

// The file list from lib/data.ts – hardcoded fake filenames
import { defaultFiles } from "@/lib/data";

export default function Page() {
  const [files, setFiles] = useState<string[]>([...defaultFiles]);
  const [findPattern, setFindPattern] = useState<string>("");
  const [replacePattern, setReplacePattern] = useState<string>("");
  const [preview, setPreview] = useState<{ original: string; renamed: string }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  // Compute preview whenever patterns change
  useEffect(() => {
    if (!findPattern || !replacePattern) {
      setPreview(files.map((f) => ({ original: f, renamed: f })));
      setError(null);
      return;
    }
    try {
      const regex = new RegExp(findPattern, "g");
      const mapped = files.map((original) => {
        const renamed = original.replace(regex, replacePattern);
        return { original, renamed };
      });
      setPreview(mapped);
      setError(null);
    } catch (e: any) {
      setError(e.message || "Invalid regex");
      setPreview(files.map((f) => ({ original: f, renamed: f })));
    }
  }, [findPattern, replacePattern, files]);

  const handleApply = useCallback(() => {
    if (error) return;
    setFiles(preview.map((p) => p.renamed));
  }, [preview, error]);

  const handleReset = useCallback(() => {
    setFiles([...defaultFiles]);
    setFindPattern("");
    setReplacePattern("");
    setError(null);
  }, []);

  // Insert example patterns via keyboard shortcut Ctrl+1 / Ctrl+2
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.ctrlKey && e.key === "1") {
        e.preventDefault();
        setFindPattern("screenshot_");
        setReplacePattern("img_");
      }
      if (e.ctrlKey && e.key === "2") {
        e.preventDefault();
        setFindPattern("(\\d{4})-\\d{2}-\\d{2}");
        setReplacePattern("$1");
      }
    },
    []
  );

  // Copy all renamed names as newline-separated list
  const handleCopy = useCallback(() => {
    const text = preview.map((p) => p.renamed).join("\n");
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [preview]);

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 font-mono flex flex-col items-center px-4 pt-12 pb-24">
      {/* Tight header */}
      <header className="mb-8 text-center">
        <div className="inline-flex items-center gap-3 mb-2">
          <svg
            className="w-8 h-8 text-emerald-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 7V4h16v3M9 20h6M12 4v16"
            />
          </svg>
          <h1 className="text-2xl font-bold tracking-tight">Bulk Renamer</h1>
        </div>
        <p className="text-sm text-zinc-400 max-w-md mx-auto">
          Batch rename files using regex find-and-replace. Preview before committing.
        </p>
        <div className="mt-2 flex justify-center gap-4 text-xs text-zinc-600">
          <kbd className="px-1.5 py-0.5 bg-zinc-800 rounded">Ctrl+1</kbd>
          <span>example: screenshot_ → img_</span>
          <kbd className="px-1.5 py-0.5 bg-zinc-800 rounded">Ctrl+2</kbd>
          <span>strip date prefix</span>
        </div>
      </header>

      {/* Main working surface */}
      <section className="w-full max-w-2xl space-y-4">
        {/* Find pattern */}
        <div>
          <label className="text-xs uppercase tracking-wider text-zinc-500 mb-1 block">
            Find (regex)
          </label>
          <input
            type="text"
            value={findPattern}
            onChange={(e) => setFindPattern(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g. screenshot_ or (\\d{4})-\\d{2}"
            className="w-full bg-zinc-900 border border-zinc-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-emerald-500 placeholder-zinc-600"
          />
        </div>

        {/* Replace pattern */}
        <div>
          <label className="text-xs uppercase tracking-wider text-zinc-500 mb-1 block">
            Replace
          </label>
          <input
            type="text"
            value={replacePattern}
            onChange={(e) => setReplacePattern(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="e.g. img_ or $1_report"
            className="w-full bg-zinc-900 border border-zinc-700 rounded px-3 py-2 text-sm focus:outline-none focus:border-emerald-500 placeholder-zinc-600"
          />
        </div>

        {/* Action row */}
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={handleApply}
            disabled={!!error}
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed rounded font-semibold text-sm transition"
          >
            Apply Rename
          </button>
          <button
            onClick={handleReset}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded text-sm transition"
          >
            Reset
          </button>
          <button
            onClick={() => setShowOriginal(!showOriginal)}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded text-sm transition"
          >
            {showOriginal ? "Show After" : "Show Before"}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-900/40 border border-red-700 text-red-300 text-xs rounded px-3 py-2">
            {error}
          </div>
        )}

        {/* Preview table */}
        <div ref={previewRef} className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase tracking-wider text-zinc-500">
              Preview ({preview.length} files)
            </span>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200 transition"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
              {copied ? "Copied!" : "Copy names"}
            </button>
          </div>
          <div className="max-h-96 overflow-y-auto border border-zinc-800 rounded">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-zinc-900">
                <tr>
                  {showOriginal && (
                    <th className="text-left px-3 py-2 text-zinc-500 font-normal uppercase tracking-wider">
                      Original
                    </th>
                  )}
                  <th className="text-left px-3 py-2 text-zinc-500 font-normal uppercase tracking-wider">
                    {showOriginal ? "Renamed" : "Current Filename"}
                  </th>
                  <th className="w-20 text-right px-3 py-2 text-zinc-500 font-normal uppercase tracking-wider">
                    Changed
                  </th>
                </tr>
              </thead>
              <tbody>
                {preview.map((p, i) => {
                  const changed = p.original !== p.renamed;
                  const displayName = showOriginal ? p.renamed : p.original;
                  return (
                    <tr key={i} className="border-t border-zinc-800 hover:bg-zinc-900/60">
                      {showOriginal && (
                        <td className="px-3 py-1.5 text-zinc-400 truncate max-w-0">
                          <span title={p.original}>{p.original}</span>
                        </td>
                      )}
                      <td className={`px-3 py-1.5 truncate max-w-0 ${changed ? "text-emerald-300" : ""}`}>
                        <span title={displayName}>{displayName}</span>
                      </td>
                      <td className="px-3 py-1.5 text-right">
                        {changed ? (
                          <span className="text-emerald-500 font-semibold">✓</span>
                        ) : (
                          <span className="text-zinc-700">–</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}
// not sure why
