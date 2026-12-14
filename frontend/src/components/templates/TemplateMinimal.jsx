import React from 'react';
import { StandardA4ResumeSheet } from './resumeHelpers';

const TemplateMinimal = ({ data = {}, fontOverride = '' }) => {
  return (
    <StandardA4ResumeSheet
      data={data}
      fontFamily='"IBM Plex Sans", "Arial", sans-serif'
      headingFontFamily='"IBM Plex Sans", "Arial", sans-serif'
      fontOverride={fontOverride}
      accentTextClass="text-[#111111]"
      headingBorderClass="border-black"
    />
  );
};

export default TemplateMinimal;
