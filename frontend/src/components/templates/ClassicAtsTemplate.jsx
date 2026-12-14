import React from 'react';
import { StandardA4ResumeSheet } from './resumeHelpers';

const ClassicAtsTemplate = ({ data = {}, fontOverride = '' }) => {
  return (
    <StandardA4ResumeSheet
      data={data}
      fontFamily='"Inter", "Calibri", "Arial", sans-serif'
      fontOverride={fontOverride}
    />
  );
};

export default ClassicAtsTemplate;
