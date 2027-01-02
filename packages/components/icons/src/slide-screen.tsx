import React from 'react';

import { type IconComponentProps, IconBox } from './icon-box';

export function SlideScreen(props: IconComponentProps) {
  return (
    <IconBox
      {...props}
      viewBox="0 0.5 24 24"
      fill="none"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
    >
      <path d="M2 3H22M3.5 3V16.5H20.5V3M12 16.5V19L7 22M12 19L17 22" />
      <path d="M10 6.5V13L15.5 9.75Z" fill="currentColor" stroke="none" />
    </IconBox>
  );
}
