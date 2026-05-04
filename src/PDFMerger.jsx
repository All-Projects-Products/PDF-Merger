import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { PDFDocument } from 'pdf-lib';
import { 
  Trash2, 
  ArrowLeft, 
  ArrowRight, 
  FileText,
  Info,
  Plus,
  ArrowRightCircle,
  Layout
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './PDFMerger.css';

const PDFMerger = () => {
  const [files, setFiles] = useState([]);
  const [isMerging, setIsMerging] = useState(false);
  const [status, setStatus] = useState('');

  const onDrop = useCallback((acceptedFiles) => {
    const newFiles = acceptedFiles.filter(file => file.type === 'application/pdf').map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      name: file.name,
      size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
      sizeBytes: file.size
    }));
    setFiles(prev => [...prev, ...newFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] }
  });

  const removeFile = (id) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const moveFile = (index, direction) => {
    const newFiles = [...files];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= newFiles.length) return;
    [newFiles[index], newFiles[targetIndex]] = [newFiles[targetIndex], newFiles[index]];
    setFiles(newFiles);
  };

  const totalSizeMB = (files.reduce((acc, f) => acc + f.sizeBytes, 0) / 1024 / 1024).toFixed(2);

  const mergePDFs = async () => {
    if (files.length < 2) {
      setStatus('Add at least 2 PDFs.');
      return;
    }
    setIsMerging(true);
    try {
      const mergedPdf = await PDFDocument.create();
      for (const fileObj of files) {
        const arrayBuffer = await fileObj.file.arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }
      const mergedPdfBytes = await mergedPdf.save();
      const blob = new Blob([mergedPdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'merged_document.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
      setStatus('Error merging.');
    } finally {
      setIsMerging(false);
    }
  };

  return (
    <div className="workspace-layout">
      {/* Main Area */}
      <div className="workspace-main">
        <div className="workspace-banner">
          <p>Combine PDF files in the order you want with the easiest PDF merger available.</p>
        </div>

        <div className="grid-container">
          <AnimatePresence>
            {files.map((file, index) => (
              <motion.div 
                key={file.id}
                layout
                className="file-card"
              >
                <div className="file-card-preview">
                  <FileText size={64} strokeWidth={1.5} className="preview-icon" />
                  <div className="file-card-badge">{index + 1}</div>
                  
                  <div className="file-card-actions">
                    <button onClick={(e) => { e.stopPropagation(); moveFile(index, -1); }} disabled={index === 0} className="card-btn">
                      <ArrowLeft size={14} />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); moveFile(index, 1); }} disabled={index === files.length - 1} className="card-btn">
                      <ArrowRight size={14} />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); removeFile(file.id); }} className="card-btn delete">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="file-card-info">
                  <span className="file-card-name">{file.name}</span>
                  <span className="file-card-size">{file.size}</span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* This is now the ONLY way to add files, visible from the start */}
          <div {...getRootProps()} className={`add-file-box ${files.length === 0 ? 'empty-state' : ''}`}>
            <input {...getInputProps()} />
            <div className="add-file-content">
              <div className="plus-circle">
                <Plus size={files.length === 0 ? 48 : 36} strokeWidth={files.length === 0 ? 2 : 3} />
              </div>
              <span>{files.length === 0 ? 'Upload PDF files' : 'Add more files'}</span>
              {files.length === 0 && <p className="drop-hint">or drop PDFs here</p>}
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar Area */}
      <aside className="action-sidebar">
        <div className="sidebar-top">
          <h2 className="sidebar-title">Merge PDF</h2>
          
          <div className="sidebar-info-box">
            <div className="info-icon-wrapper">
              <Info size={16} />
            </div>
            <p>To change the order of your PDFs, use the arrow buttons on the files.</p>
          </div>

          <div className="sidebar-summary">
            <h3>Document Summary</h3>
            <div className="summary-item">
              <span className="label">Total Documents</span>
              <span className="value">{files.length}</span>
            </div>
            <div className="summary-item">
              <span className="label">Total File Size</span>
              <span className="value">{totalSizeMB} MB</span>
            </div>
            <div className="summary-item">
              <span className="label">Merge Strategy</span>
              <span className="value">Sequential</span>
            </div>
            {files.length > 0 && (
              <div className="ready-indicator">
                <Layout size={14} />
                <span>Ready to process</span>
              </div>
            )}
          </div>
        </div>

        <div className="sidebar-footer">
          <button 
            onClick={mergePDFs} 
            disabled={files.length < 2 || isMerging} 
            className="main-merge-btn-purple"
          >
            {isMerging ? 'Merging...' : 'Merge PDF'}
            {!isMerging && <ArrowRightCircle size={24} style={{ marginLeft: '10px' }} />}
          </button>
        </div>
      </aside>
    </div>
  );
};

export default PDFMerger;
