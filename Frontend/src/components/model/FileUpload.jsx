import { useState, useCallback, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Upload, X, FileImage, Check, AlertCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { extractMetadataFromFilename } from '@/services/predictionApi';

const FileUpload = ({ onFilesChange }) => {
  const { t, language } = useLanguage();
  const [files, setFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);

  // Notify parent of file changes via useEffect to avoid setState during render
  useEffect(() => {
    onFilesChange(files);
  }, [files, onFilesChange]);

  const validateFile = async (file) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg'];
    const validExtensions = ['.png', '.jpg', '.jpeg', '.fits'];
    const maxSize = 50 * 1024 * 1024;
    const extension = file.name.toLowerCase().slice(file.name.lastIndexOf('.'));
    const isValidType = validTypes.includes(file.type) || validExtensions.includes(extension);
    const isValidSize = file.size <= maxSize;
    return isValidType && isValidSize ? 'valid' : 'invalid';
  };

  const handleFiles = useCallback(async (fileList) => {
    const newFiles = [];
    for (const file of Array.from(fileList)) {
      const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      // Extract metadata from filename
      const metadata = extractMetadataFromFilename(file.name);
      
      const uploadedFile = { 
        id, 
        name: file.name, 
        size: file.size, 
        type: file.type, 
        status: 'validating',
        rawFile: file, // Store the raw File object for API calls
        metadata, // Store extracted metadata
      };
      
      if (file.type.startsWith('image/')) {
        uploadedFile.preview = URL.createObjectURL(file);
      }
      
      newFiles.push(uploadedFile);
    }
    
    setFiles((prev) => [...prev, ...newFiles]);
    
    // Validate files
    for (const uploadedFile of newFiles) {
      const file = Array.from(fileList).find((f) => f.name === uploadedFile.name);
      if (file) {
        const status = await validateFile(file);
        setFiles((prev) => prev.map((f) => f.id === uploadedFile.id ? { ...f, status } : f));
      }
    }
  }, []);

  const handleDrop = useCallback((e) => { 
    e.preventDefault(); 
    setIsDragging(false); 
    handleFiles(e.dataTransfer.files); 
  }, [handleFiles]);
  
  const handleDragOver = useCallback((e) => { 
    e.preventDefault(); 
    setIsDragging(true); 
  }, []);
  
  const handleDragLeave = useCallback((e) => { 
    e.preventDefault(); 
    setIsDragging(false); 
  }, []);
  
  const removeFile = useCallback((id) => { 
    setFiles((prev) => { 
      const file = prev.find((f) => f.id === id); 
      if (file?.preview) URL.revokeObjectURL(file.preview); 
      return prev.filter((f) => f.id !== id); 
    }); 
  }, []);
  
  const formatFileSize = (bytes) => { 
    if (bytes < 1024) return `${bytes} B`; 
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`; 
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`; 
  };

  return (
    <Card variant="glass">
      <CardHeader className="p-4 sm:p-6">
        <CardTitle className="text-base sm:text-lg flex items-center gap-2">
          <Upload className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
          {t('model.upload')}
        </CardTitle>
        <CardDescription className="text-xs sm:text-sm">{t('model.uploadDesc')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 p-4 sm:p-6 pt-0 sm:pt-0">
        <div 
          onDrop={handleDrop} 
          onDragOver={handleDragOver} 
          onDragLeave={handleDragLeave} 
          className={cn(
            "border-2 border-dashed rounded-xl p-4 sm:p-8 text-center transition-all duration-200 cursor-pointer", 
            isDragging ? "border-primary bg-primary/10" : "border-border hover:border-primary/50 hover:bg-secondary/50"
          )} 
          onClick={() => document.getElementById('file-input')?.click()}
        >
          <input 
            id="file-input" 
            type="file" 
            multiple 
            accept=".png,.jpg,.jpeg,.fits" 
            className="hidden" 
            onChange={(e) => e.target.files && handleFiles(e.target.files)} 
          />
          <Upload className="w-8 h-8 sm:w-10 sm:h-10 text-muted-foreground mx-auto mb-3 sm:mb-4" />
          <p className="text-foreground font-medium mb-1 sm:mb-2 text-sm sm:text-base">{t('model.dragDrop')}</p>
          <p className="text-xs sm:text-sm text-muted-foreground">{t('model.supportedFormats')}</p>
          <p className="text-xs sm:text-sm text-muted-foreground">{t('model.maxSize')}</p>
        </div>
        
        {files.length > 0 && (
          <div className="space-y-2">
            {files.map((file) => (
              <div key={file.id} className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 rounded-lg bg-secondary/50 border border-border">
                {file.preview ? (
                  <img src={file.preview} alt={file.name} className="w-10 h-10 sm:w-12 sm:h-12 rounded object-cover shrink-0" />
                ) : (
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded bg-muted flex items-center justify-center shrink-0">
                    <FileImage className="w-5 h-5 sm:w-6 sm:h-6 text-muted-foreground" />
                  </div>
                )}
                
                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-medium truncate">{file.name}</p>
                  <div className="flex items-center gap-1 sm:gap-2 text-[10px] sm:text-xs text-muted-foreground flex-wrap">
                    <span>{formatFileSize(file.size)}</span>
                    {file.metadata && (
                      <>
                        <span className="hidden sm:inline">•</span>
                        <span className="uppercase">{file.metadata.instrument}</span>
                        <span className="hidden sm:inline">•</span>
                        <span className="hidden sm:inline">{file.metadata.date}</span>
                      </>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {file.status === 'validating' && (
                    <Badge variant="secondary" className="gap-1">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      {t('model.validating')}
                    </Badge>
                  )}
                  {file.status === 'valid' && (
                    <Badge className="gap-1 bg-green-500/20 text-green-400 hover:bg-green-500/30">
                      <Check className="w-3 h-3" />
                      {t('model.valid')}
                    </Badge>
                  )}
                  {file.status === 'invalid' && (
                    <Badge variant="destructive" className="gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {t('model.invalid')}
                    </Badge>
                  )}
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => removeFile(file.id)}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default FileUpload;
