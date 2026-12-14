import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useReactToPrint } from 'react-to-print';
import { toJpeg } from 'html-to-image';
import { saveAs } from 'file-saver';
import { generateLatex } from '../utils/latexGenerator';
import { exportToDocx } from '../utils/docxGenerator';
import LatexModal from './LatexModal';
import TemplateMinimal from './templates/TemplateMinimal';
import TemplateModern from './templates/TemplateModern';
import TemplateExecutive from './templates/TemplateExecutive';
import SignatureTemplate from './templates/SignatureTemplate';
import AtsTemplateLibrary from './templates/AtsTemplateLibrary';
import { RESUME_FONT_OPTIONS } from './templates/resumeHelpers';

import {
  Download,
  Printer,
  FileImage,
  FileText,
  FileCode,
  Loader2,
  ChevronDown,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from 'lucide-react';

export const templateOptions = [
  { id: 'template1', name: 'Classic Professional' },
  { id: 'template2', name: 'Modern Minimalist' },
  { id: 'template3', name: 'Tech Executive' },
  { id: 'template4', name: 'Creative Portfolio' },
  { id: 'template5', name: 'Startup Hustler' },
  { id: 'template6', name: 'Data Scientist' },
  { id: 'template7', name: 'Academic Scholar' },
  { id: 'template8', name: 'Entry Level / Grad' },
  { id: 'template9', name: 'Project Manager' },
  { id: 'template10', name: 'The Innovator' },
  { id: 'template11', name: 'The Signature' },
  { id: 'minimal', name: 'Minimalist Classic' },
  { id: 'modern-split', name: 'Modern Split-Column' },
  { id: 'executive', name: 'Executive Serif' },
];

const ResumeLivePreview = ({ resumeData = {}, selectedTemplate = 'template1', onSelectTemplate }) => {
  const containerRef = useRef(null);
  const resumeRef = useRef(null);
  const dropdownRef = useRef(null);
  const [scale, setScale] = useState(0.75);
  const [zoomOverride, setZoomOverride] = useState(null);
  const [contentHeight, setContentHeight] = useState(1122);
  const [exporting, setExporting] = useState(false);
  const [exportType, setExportType] = useState('');
  const [showLatexModal, setShowLatexModal] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedFontId, setSelectedFontId] = useState('template-default');

  const activeFontFamily =
    RESUME_FONT_OPTIONS.find((f) => f.id === selectedFontId)?.family || '';

  const currentScale = zoomOverride !== null ? zoomOverride : scale;

  // Click-outside listener for Export Dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    if (showDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [showDropdown]);

  const data = resumeData;
  const personal = data?.personal_info || data?.basics || {};
  const baseFileName = personal.full_name || 'Resume';

  // 1. Container auto-scaling observer (runs once and updates scale only on pane/window resize)
  useEffect(() => {
    const updateScale = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.clientWidth;
        const calculatedScale = Math.min(1, Math.max(0.28, (containerWidth - 20) / 794));
        setScale((prev) => (Math.abs(prev - calculatedScale) > 0.005 ? calculatedScale : prev));
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    if (containerRef.current) observer.observe(containerRef.current);
    window.addEventListener('resize', updateScale);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, []);

  // 2. Measure content height when template or content changes without rebuilding ResizeObserver
  useEffect(() => {
    const measureHeight = () => {
      if (resumeRef.current) {
        const h = resumeRef.current.scrollHeight || 1122;
        setContentHeight((prev) => (prev !== h ? h : prev));
      }
    };
    const rafId = requestAnimationFrame(measureHeight);
    return () => cancelAnimationFrame(rafId);
  }, [data, selectedTemplate]);

  // Native Vector PDF Export (Strict Single-Page A4)
  const handleDownloadPDF = useReactToPrint({
    contentRef: resumeRef,
    documentTitle: `${baseFileName}_Resume`,
    pageStyle: `
      @page {
        size: A4 portrait;
        margin: 0;
      }
      @media print {
        html, body {
          width: 210mm !important;
          height: 297mm !important;
          max-height: 297mm !important;
          margin: 0 !important;
          padding: 0 !important;
          background: #ffffff !important;
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
        .resume-a4-container {
          width: 210mm !important;
          height: 297mm !important;
          max-height: 297mm !important;
          margin: 0 !important;
          padding: 0 !important;
          box-shadow: none !important;
          border: none !important;
          overflow: hidden !important;
          page-break-after: avoid !important;
          break-inside: avoid !important;
        }
        .resume-page {
          width: 210mm !important;
          height: 297mm !important;
          max-height: 297mm !important;
          margin: 0 !important;
          padding: 10mm 12mm !important;
          box-shadow: none !important;
          border: none !important;
          page-break-after: avoid !important;
          break-inside: avoid !important;
        }
        ::-webkit-scrollbar, .no-print {
          display: none !important;
        }
      }
    `,
  });

  // High-Resolution JPEG Export
  const handleDownloadJPEG = async () => {
    setShowDropdown(false);
    setExporting(true);
    setExportType('JPEG');
    try {
      if (!resumeRef.current) throw new Error('Resume element not found.');

      const dataUrl = await toJpeg(resumeRef.current, { quality: 0.95, pixelRatio: 2, backgroundColor: '#ffffff' });
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      saveAs(blob, `${baseFileName}.jpg`);
    } catch (error) {
      console.error('JPEG Export Error:', error);
      alert('Failed to export JPEG: ' + error.message);
    } finally {
      setExporting(false);
      setExportType('');
    }
  };

  // Word (.docx) Export
  const handleDownloadDOCX = async () => {
    setShowDropdown(false);
    setExporting(true);
    setExportType('Word');
    try {
      await exportToDocx(data, selectedTemplate, selectedFontId);
    } catch (error) {
      console.error('DOCX Export Error:', error);
      alert('Failed to export Word document: ' + error.message);
    } finally {
      setExporting(false);
      setExportType('');
    }
  };

  const latexCode = useMemo(() => {
    try {
      return generateLatex(data, selectedTemplate, selectedFontId);
    } catch (error) {
      console.error('LaTeX Generation Error:', error);
      return '';
    }
  }, [data, selectedTemplate, selectedFontId]);

  // LaTeX Source Modal
  const handleOpenLatex = () => {
    setShowDropdown(false);
    setShowLatexModal(true);
  };

  // Render Template Router
  const renderTemplateComponent = () => {
    switch (selectedTemplate) {
      case 'template11':
        return <SignatureTemplate data={data} fontOverride={activeFontFamily} />;
      case 'minimal':
        return <TemplateMinimal data={data} fontOverride={activeFontFamily} />;
      case 'modern-split':
      case 'modern':
        return <TemplateModern data={data} fontOverride={activeFontFamily} />;
      case 'executive':
        return <TemplateExecutive data={data} fontOverride={activeFontFamily} />;
      default:
        return <AtsTemplateLibrary data={data} templateId={selectedTemplate || 'template1'} fontOverride={activeFontFamily} />;
    }
  };

  const activeTemplateObj = templateOptions.find(t => t.id === selectedTemplate) || templateOptions[0];

  return (
    <div className="flex flex-col h-full min-h-0 space-y-2.5">
      {/* EXPORT TOOLBAR (Clean single bar with active template badge and download options) */}
      <div className="no-print shrink-0 flex flex-wrap items-center justify-between gap-2 sm:gap-4 bg-[#131824] border border-[#e9edf3]/12 p-2 sm:p-2.5 rounded-xl z-20">
        <div className="flex flex-wrap items-center gap-2 min-w-0 w-full sm:w-auto">
          <span className="text-xs font-semibold text-slate-400">Active Style:</span>
          <span className="text-xs font-bold text-white bg-slate-800 px-2.5 py-1 rounded-md border border-slate-700 truncate max-w-[180px] sm:max-w-none">
            {activeTemplateObj.name}
          </span>
          {/* Font Selector */}
          <select
            value={selectedFontId}
            onChange={(e) => setSelectedFontId(e.target.value)}
            aria-label="Resume font family"
            title="Switch Resume Font"
            className="bg-slate-800 text-slate-200 text-[11px] font-medium rounded-md px-2 py-1 border border-slate-700 outline-none focus:border-[#5ab9fc] cursor-pointer max-w-full min-w-0"
          >
            {RESUME_FONT_OPTIONS.map((fontOpt) => (
              <option key={fontOpt.id} value={fontOpt.id}>
                Font: {fontOpt.label}
              </option>
            ))}
          </select>

          {/* Interactive Zoom Controls */}
          <div className="flex items-center gap-1 bg-slate-800/90 rounded-md p-0.5 border border-slate-700">
            <button
              type="button"
              onClick={() => setZoomOverride(Math.max(0.35, Number((currentScale - 0.1).toFixed(2))))}
              className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-700/80 transition-colors cursor-pointer"
              title="Zoom Out"
              aria-label="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoomOverride(null)}
              className="px-2 py-0.5 text-[11px] font-mono font-medium text-slate-300 hover:text-white transition-colors cursor-pointer flex items-center gap-1"
              title="Reset to Auto-fit"
            >
              <span>{Math.round(currentScale * 100)}%</span>
              {zoomOverride !== null && <RotateCcw className="w-2.5 h-2.5 text-indigo-400" />}
            </button>
            <button
              type="button"
              onClick={() => setZoomOverride(Math.min(1.4, Number((currentScale + 0.1).toFixed(2))))}
              className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-700/80 transition-colors cursor-pointer"
              title="Zoom In"
              aria-label="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Dropdown Export Action Button */}
        <div ref={dropdownRef} className="relative shrink-0 w-full sm:w-auto mt-2 sm:mt-0 flex justify-center sm:justify-end">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            disabled={exporting}
            className="taste-btn w-full sm:w-auto px-3.5 py-1.5 bg-[#1a4be0] dark:bg-[#5ab9fc] text-white dark:text-[#0a0d14] rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {exporting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Exporting {exportType}...</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                <span>Export / Download</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-80" />
              </>
            )}
          </button>

          {/* Export Menu Dropdown */}
          {showDropdown && (
            <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 w-full sm:w-56 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-1.5 space-y-1 z-50">
              <button
                onClick={() => {
                  setShowDropdown(false);
                  handleDownloadPDF();
                }}
                disabled={exporting}
                className="w-full text-left px-3 py-2 hover:bg-slate-800 rounded-lg text-xs font-medium text-slate-200 flex items-center gap-2.5 transition-all cursor-pointer disabled:opacity-50"
              >
                <Printer className="w-4 h-4 text-indigo-400 shrink-0" />
                <div>
                  <div className="font-semibold">Vector PDF (Print / ATS)</div>
                  <div className="text-[10px] text-slate-400">Native searchable PDF</div>
                </div>
              </button>

              <button
                onClick={handleDownloadJPEG}
                disabled={exporting}
                className="w-full text-left px-3 py-2 hover:bg-slate-800 rounded-lg text-xs font-medium text-slate-200 flex items-center gap-2.5 transition-all cursor-pointer disabled:opacity-50"
              >
                <FileImage className="w-4 h-4 text-purple-400 shrink-0" />
                <div>
                  <div className="font-semibold">Download JPEG</div>
                  <div className="text-[10px] text-slate-400">High-res image file (.jpg)</div>
                </div>
              </button>

              <button
                onClick={handleDownloadDOCX}
                disabled={exporting}
                className="w-full text-left px-3 py-2 hover:bg-slate-800 rounded-lg text-xs font-medium text-slate-200 flex items-center gap-2.5 transition-all cursor-pointer disabled:opacity-50"
              >
                <FileText className="w-4 h-4 text-blue-400 shrink-0" />
                <div>
                  <div className="font-semibold">Download Word (.docx)</div>
                  <div className="text-[10px] text-slate-400">Editable MS Word document</div>
                </div>
              </button>

              <button
                onClick={handleOpenLatex}
                disabled={exporting}
                className="w-full text-left px-3 py-2 hover:bg-slate-800 rounded-lg text-xs font-medium text-slate-200 flex items-center gap-2.5 transition-all cursor-pointer disabled:opacity-50"
              >
                <FileCode className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <div className="font-semibold">View / Copy LaTeX</div>
                  <div className="text-[10px] text-slate-400">Source code & .tex file</div>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* DYNAMIC TEMPLATE AUTO-SCALING RENDER PANE */}
      <div 
        ref={containerRef}
        className="w-full flex-1 min-h-[420px] sm:min-h-[350px] bg-slate-900/40 rounded-xl border border-slate-800 overflow-y-auto overflow-x-auto touch-pan-x p-2 sm:p-3 flex flex-col items-center justify-start custom-scrollbar"
      >
        <div 
          className="flex justify-center items-start shrink-0"
          style={{
            width: `${Math.max(794 * currentScale, 180)}px`,
            height: `${contentHeight * currentScale + 32}px`,
          }}
        >
          <div
            style={{
              transform: `scale(${currentScale})`,
              transformOrigin: 'top center',
            }}
            className="shrink-0"
          >
            <div 
              ref={resumeRef} 
              className="resume-a4-container w-[210mm] min-h-[297mm] max-h-[297mm] bg-white shadow-2xl border border-slate-200 shrink-0 break-words text-[#111111] overflow-hidden"
            >
              {renderTemplateComponent()}
            </div>
          </div>
        </div>
      </div>

      {/* LATEX CODE MODAL */}
      <LatexModal
        isOpen={showLatexModal}
        onClose={() => setShowLatexModal(false)}
        latexCode={latexCode}
        fileName={`${baseFileName.replace(/\s+/g, '_')}_Resume.tex`}
      />
    </div>
  );
};

export default ResumeLivePreview;
