
import React, { useState } from 'react';
import { ValidationResult } from '../types';
import ScoreCard from './ScoreCard';
import { LinkIcon, ClipboardIcon, CheckIcon } from './icons/Icons';

interface ValidationResultsProps {
  result: ValidationResult;
}

const ValidationResults: React.FC<ValidationResultsProps> = ({ result }) => {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = () => {
    if (!result.correctedText) return;
    navigator.clipboard.writeText(result.correctedText).then(() => {
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    }).catch(err => {
        console.error("Failed to copy text:", err);
    });
  };

  return (
    <div className="bg-slate-800 p-6 rounded-lg shadow-lg animate-fade-in h-full overflow-y-auto">
      <h2 className="text-2xl font-bold text-white mb-6">Validation Report</h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <ScoreCard title="Relevance" score={result.relevance} />
        <ScoreCard title="Content Quality" score={result.contentQuality} />
        <ScoreCard title="Grammar" score={result.grammar} />
        <ScoreCard title="Originality" score={result.originality} />
      </div>

      <div className="bg-slate-900/70 p-4 rounded-lg flex items-center justify-between mb-6">
        <span className="font-semibold text-slate-300 text-lg">Final Score:</span>
        <span className="text-3xl font-bold text-brand-secondary">{result.finalScore}/10</span>
      </div>

      <div className="mb-6">
        <h3 className="text-xl font-semibold text-white mb-3">Feedback</h3>
        <blockquote className="border-l-4 border-brand-primary bg-slate-900/70 p-4 rounded-r-lg text-slate-300 italic">
          {result.feedback}
        </blockquote>
      </div>

      {result.correctedText && (
        <div className="mb-6">
            <div className="flex justify-between items-center mb-3">
                <h3 className="text-xl font-semibold text-white">Corrected Version</h3>
                <button 
                    onClick={handleCopy} 
                    className="flex items-center gap-2 px-3 py-1 text-sm bg-slate-700/50 hover:bg-slate-700 rounded-md text-slate-300 hover:text-white transition-colors disabled:opacity-50"
                    disabled={isCopied}
                >
                    {isCopied ? (
                        <>
                            <CheckIcon className="w-4 h-4 text-green-400" />
                            <span>Copied!</span>
                        </>
                    ) : (
                        <>
                            <ClipboardIcon className="w-4 h-4" />
                            <span>Copy</span>
                        </>
                    )}
                </button>
            </div>
            <div className="bg-slate-900/70 p-4 rounded-lg text-slate-300 whitespace-pre-wrap font-mono text-sm max-h-60 overflow-y-auto">
                {result.correctedText}
            </div>
        </div>
      )}

      {result.plagiarismSources && result.plagiarismSources.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold text-white mb-3">Potential Plagiarism Detected</h3>
          <div className="space-y-4">
            {result.plagiarismSources.map((source, index) => (
              <div key={index} className="bg-slate-900/70 p-4 rounded-lg border border-slate-700">
                <blockquote className="border-l-4 border-red-500 pl-4 text-slate-300 italic mb-3 text-sm">
                  "{source.snippet}"
                </blockquote>
                <a
                  href={source.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-brand-primary/80 hover:text-brand-primary hover:underline truncate flex items-center gap-1"
                >
                  <LinkIcon className="w-3 h-3"/>
                  {source.source}
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ValidationResults;
