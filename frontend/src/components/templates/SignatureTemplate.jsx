import React from 'react';
import { StandardA4ResumeSheet } from './resumeHelpers';

const SignatureTemplate = ({ data = {}, fontOverride = '' }) => {
  return (
    <StandardA4ResumeSheet
      data={data}
      fontFamily='"Libre Baskerville", "Georgia", serif'
      headingFontFamily='"Libre Baskerville", "Georgia", serif'
      fontOverride={fontOverride}
    />
  );
};

export default SignatureTemplate;
