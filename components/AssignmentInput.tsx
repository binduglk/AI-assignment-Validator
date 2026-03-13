import React, { useState, useRef, useCallback } from 'react';
import { SparklesIcon, UploadIcon, FileIcon, TrashIcon } from './icons/Icons';

interface AssignmentInputProps {
  selectedFile: File | null;
  onFileSelect: (file: File) => void;
  onFileClear: () => void;
  onSubmit: () => void;
  isLoading: boolean;
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

const AssignmentInput: React.FC<AssignmentInputProps> = ({ selectedFile, onFileSelect, onFileClear, onSubmit, isLoading }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  }
  
  const openFileDialog = () => {
    if (!isLoading) {
      fileInputRef.current?.click();
    }
  }

  return (
    <div className="bg-slate-800 p-6 rounded-lg shadow-lg flex flex-col h-full">
      <h2 className="text-2xl font-bold text-white mb-4">Your Assignment</h2>
      
      {selectedFile ? (
        <div className="flex-grow flex flex-col justify-center items-center w-full p-4 bg-slate-900/70 border border-slate-700 rounded-md transition-all duration-200">
            <FileIcon className="w-16 h-16 text-brand-primary mb-4" />
            <p className="text-slate-300 font-semibold text-center break-all">{selectedFile.name}</p>
            <p className="text-slate-500 text-sm mt-1">{formatFileSize(selectedFile.size)}</p>
            <button
              onClick={onFileClear}
              disabled={isLoading}
              className="mt-4 flex items-center gap-2 text-sm text-red-400 hover:text-red-300 disabled:text-slate-500"
            >
              <TrashIcon className="w-4 h-4"/>
              Remove File
            </button>
        </div>
      ) : (
        <div
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={openFileDialog}
          className={`flex-grow w-full p-4 flex flex-col justify-center items-center text-center bg-slate-900/70 border-2 border-dashed rounded-md transition-all duration-200 cursor-pointer hover:border-brand-primary/80 ${isDragging ? 'border-brand-primary scale-105 bg-slate-900' : 'border-slate-700'}`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept=".pdf,.txt,.doc,.docx"
            disabled={isLoading}
          />
          <UploadIcon className="w-12 h-12 text-slate-600 mb-4" />
          <p className="text-slate-400">
            <span className="font-semibold text-brand-primary">Click to upload</span> or drag and drop.
          </p>
          <p className="text-xs text-slate-500 mt-2">PDF, DOC, DOCX, or TXT supported</p>
        </div>
      )}
      
      <button
        onClick={onSubmit}
        disabled={isLoading || !selectedFile}
        className="mt-6 w-full flex items-center justify-center gap-2 px-6 py-3 bg-brand-primary text-white font-semibold rounded-md shadow-lg hover:bg-indigo-500 disabled:bg-slate-600 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 disabled:scale-100"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Validating...
          </>
        ) : (
          <>
            <SparklesIcon className="w-5 h-5" />
            Validate Assignment
          </>
        )}
      </button>
    </div>
  );
};

export default AssignmentInput;