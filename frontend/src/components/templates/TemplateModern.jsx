import React from 'react';
import { StandardA4ResumeSheet } from './resumeHelpers';

const TemplateModern = ({ data = {}, fontOverride = '' }) => {
  return (
    <StandardA4ResumeSheet
      data={data}
      fontFamily='"Source Sans 3", "Arial", sans-serif'
      headingFontFamily='"DM Sans", "Arial", sans-serif'
      fontOverride={fontOverride}
      accentTextClass="text-[#0f172a]"
      headingBorderClass="border-[#0f172a]"
    />
  );
};

export default TemplateModern;
