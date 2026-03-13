import React, { useState, useCallback } from 'react';
import { ValidationResult } from './types';
import { validateAssignment } from './services/geminiService';
import AssignmentInput from './components/AssignmentInput';
import ValidationResults from './components/ValidationResults';
import Loader from './components/Loader';
import { SparklesIcon, DocumentTextIcon } from './components/icons/Icons';

const App: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validationResult, setValidationResult] = useState<ValidationResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleValidation = useCallback(async () => {
    if (!selectedFile) {
      setError("Please select a file to validate.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setValidationResult(null);

    try {
      const result = await validateAssignment(selectedFile);
      setValidationResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred.");
    } finally {
      setIsLoading(false);
    }
  }, [selectedFile]);
  
  const handleFileSelect = (file: File) => {
    // Basic file type validation
    const allowedTypes = ['application/pdf', 'text/plain', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (allowedTypes.includes(file.type)) {
      setSelectedFile(file);
      setError(null);
    } else {
      setError("Invalid file type. Please upload a PDF, DOC, DOCX, or TXT file.");
    }
  };

  const ResultContent: React.FC = () => {
    if (isLoading) {
      return (
        <div className="flex flex-col items-center justify-center h-full">
          <Loader />
          <p className="mt-4 text-lg text-slate-400">AI is validating your assignment...</p>
        </div>
      );
    }
    if (error) {
      return (
        <div className="flex items-center justify-center h-full p-8 bg-red-900/20 rounded-lg border border-red-500/50">
          <p className="text-center text-red-400">{error}</p>
        </div>
      );
    }
    if (validationResult) {
      return <ValidationResults result={validationResult} />;
    }
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-slate-800/50 rounded-lg border-2 border-dashed border-slate-700">
        <DocumentTextIcon className="w-16 h-16 text-slate-600 mb-4" />
        <h3 className="text-xl font-semibold text-slate-300">Awaiting Assignment</h3>
        <p className="text-slate-500 mt-2">Your validation report will appear here once you submit an assignment.</p>
      </div>
    );
  };
  
  return (
    <div className="min-h-screen bg-slate-900 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <div className="flex items-center justify-center gap-3">
            <SparklesIcon className="w-10 h-10 text-brand-primary" />
            <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
              AI Assignment Validator
            </h1>
          </div>
          <p className="mt-4 text-lg text-slate-400 max-w-2xl mx-auto">
            Get instant, structured feedback on your assignments with the power of Gemini.
          </p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="flex flex-col">
             <AssignmentInput
                selectedFile={selectedFile}
                onFileSelect={handleFileSelect}
                onFileClear={() => setSelectedFile(null)}
                onSubmit={handleValidation}
                isLoading={isLoading}
             />
          </div>

          <div className="min-h-[500px] lg:min-h-full">
            <ResultContent />
          </div>
        </main>
        
        <footer className="text-center mt-12 text-slate-500 text-sm">
            <p>&copy; {new Date().getFullYear()} AI Powered Assignment Validator.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;