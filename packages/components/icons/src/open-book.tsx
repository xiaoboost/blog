import React from 'react';

import { type IconComponentProps, IconBox } from './icon-box';

export function OpenBook(props: IconComponentProps) {
  return (
    <IconBox
      {...props}
      viewBox="0 0.25 24 24"
      fill="none"
      strokeWidth="1.8"
      strokeLinejoin="round"
      focusable="false"
    >
      <path d="M12 6Q7 3 2 4.5V19Q7 17.5 12 20.5Q17 17.5 22 19V4.5Q17 3 12 6V20.5" />
    </IconBox>
  );
}
