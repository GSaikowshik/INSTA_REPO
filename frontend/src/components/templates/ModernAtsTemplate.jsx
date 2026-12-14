import React from 'react';
import { StandardA4ResumeSheet } from './resumeHelpers';

const ModernAtsTemplate = ({ data = {}, fontOverride = '' }) => {
  return (
    <StandardA4ResumeSheet
      data={data}
      fontFamily='"IBM Plex Sans", "Arial", sans-serif'
      headingFontFamily='"IBM Plex Sans", "Arial", sans-serif'
      fontOverride={fontOverride}
      accentTextClass="text-[#1e3a8a]"
      headingBorderClass="border-[#1e3a8a]"
    />
  );
};

export default ModernAtsTemplate;
