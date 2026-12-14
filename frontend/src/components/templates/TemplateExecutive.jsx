import React from 'react';
import { StandardA4ResumeSheet } from './resumeHelpers';

const TemplateExecutive = ({ data = {}, fontOverride = '' }) => {
  return (
    <StandardA4ResumeSheet
      data={data}
      fontFamily='"Source Serif 4", "Georgia", "Times New Roman", serif'
      headingFontFamily='"Source Serif 4", "Georgia", "Times New Roman", serif'
      fontOverride={fontOverride}
      accentTextClass="text-[#111111]"
      headingBorderClass="border-black"
    />
  );
};

export default TemplateExecutive;
