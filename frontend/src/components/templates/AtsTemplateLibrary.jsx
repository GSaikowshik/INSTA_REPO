import React from 'react';
import { StandardA4ResumeSheet } from './resumeHelpers';

const AtsTemplateLibrary = ({ data = {}, templateId = 'template1', fontOverride = '' }) => {
  const themeConfigs = {
    template1: {
      fontFamily: '"Inter", "Calibri", "Arial", sans-serif',
      headingFontFamily: '"Inter", "Calibri", "Arial", sans-serif',
      accentTextClass: 'text-[#111111]',
      headingBorderClass: 'border-black',
    },
    template2: {
      fontFamily: '"DM Sans", "Arial", sans-serif',
      headingFontFamily: '"DM Sans", "Arial", sans-serif',
      accentTextClass: 'text-[#1e3a8a]',
      headingBorderClass: 'border-[#1e3a8a]',
    },
    template3: {
      fontFamily: '"IBM Plex Sans", "Arial", sans-serif',
      headingFontFamily: '"IBM Plex Mono", "JetBrains Mono", monospace',
      accentTextClass: 'text-[#111111]',
      headingBorderClass: 'border-black',
    },
    template4: {
      fontFamily: '"Source Sans 3", "Arial", sans-serif',
      headingFontFamily: '"Source Sans 3", "Arial", sans-serif',
      accentTextClass: 'text-[#0f172a]',
      headingBorderClass: 'border-[#0f172a]',
    },
    template5: {
      fontFamily: '"IBM Plex Sans", "Arial", sans-serif',
      headingFontFamily: '"JetBrains Mono", "IBM Plex Mono", monospace',
      accentTextClass: 'text-[#065f46]',
      headingBorderClass: 'border-[#065f46]',
    },
    template6: {
      fontFamily: '"Source Sans 3", "Arial", sans-serif',
      headingFontFamily: '"Source Serif 4", "Georgia", serif',
      accentTextClass: 'text-[#1e293b]',
      headingBorderClass: 'border-[#1e293b]',
    },
    template7: {
      fontFamily: '"EB Garamond", "Georgia", serif',
      headingFontFamily: '"EB Garamond", "Georgia", serif',
      accentTextClass: 'text-[#111111]',
      headingBorderClass: 'border-black',
    },
    template8: {
      fontFamily: '"Calibri", "Arial", sans-serif',
      headingFontFamily: '"Calibri", "Arial", sans-serif',
      accentTextClass: 'text-[#7f1d1d]',
      headingBorderClass: 'border-[#7f1d1d]',
    },
    template9: {
      fontFamily: '"Merriweather", "Georgia", serif',
      headingFontFamily: '"Merriweather", "Georgia", serif',
      accentTextClass: 'text-[#111111]',
      headingBorderClass: 'border-black',
    },
    template10: {
      fontFamily: '"DM Sans", "Arial", sans-serif',
      headingFontFamily: '"IBM Plex Mono", monospace',
      accentTextClass: 'text-[#334155]',
      headingBorderClass: 'border-[#334155]',
    },
  };

  const theme = themeConfigs[templateId] || themeConfigs.template1;
  return (
    <StandardA4ResumeSheet
      data={data}
      fontFamily={theme.fontFamily}
      headingFontFamily={theme.headingFontFamily}
      fontOverride={fontOverride}
      accentTextClass={theme.accentTextClass}
      headingBorderClass={theme.headingBorderClass}
    />
  );
};

export default AtsTemplateLibrary;
