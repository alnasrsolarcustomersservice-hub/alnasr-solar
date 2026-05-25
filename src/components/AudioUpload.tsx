import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileAudio, Loader2 } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { motion } from 'motion/react';

interface AudioUploadProps {
  onUpload: (file: File) => void;
  isProcessing: boolean;
}

export function AudioUpload({ onUpload, isProcessing }: AudioUploadProps) {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onUpload(acceptedFiles[0]);
    }
  }, [onUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'audio/*': ['.mp3', '.wav', '.m4a', '.aac', '.ogg']
    },
    multiple: false,
    disabled: isProcessing
  } as any);

  return (
    <div className="max-w-2xl mx-auto w-full">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "relative group border-2 border-dashed rounded-3xl p-12 transition-all duration-300 ease-in-out cursor-pointer",
          isDragActive ? "border-blue-500 bg-blue-50/50" : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/50",
          isProcessing && "opacity-50 cursor-not-allowed pointer-events-none"
        )}
        {...getRootProps()}
      >
        <input {...getInputProps()} />
        
        <div className="flex flex-col items-center text-center space-y-6">
          <div className={cn(
            "w-20 h-20 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110",
            isDragActive ? "bg-blue-500 text-white" : "bg-slate-100 text-slate-400"
          )}>
            {isProcessing ? (
              <Loader2 className="w-10 h-10 animate-spin" />
            ) : (
              <FileAudio className="w-10 h-10" />
            )}
          </div>

          <div className="space-y-2">
            <h3 className="text-2xl font-semibold text-slate-900">
              {isProcessing ? "Analyzing your call..." : "Upload Sales Call"}
            </h3>
            <p className="text-slate-500 max-w-sm mx-auto">
              {isProcessing 
                ? "Our AI is transcribing and analyzing the sentiment of your conversation."
                : "Drag and drop your audio file here, or click to browse. Supports MP3, WAV, M4A."
              }
            </p>
          </div>

          {!isProcessing && (
            <div className="flex items-center gap-2 text-sm font-medium text-blue-600 bg-blue-50 px-4 py-2 rounded-full">
              <Upload className="w-4 h-4" />
              <span>Select Audio File</span>
            </div>
          )}
        </div>

        {isProcessing && (
          <div className="absolute inset-x-0 bottom-0 h-1.5 bg-slate-100 rounded-b-3xl overflow-hidden">
            <motion.div
              className="h-full bg-blue-500"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 15, ease: "linear" }}
            />
          </div>
        )}
      </motion.div>
    </div>
  );
}
