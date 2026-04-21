'use client';

import React from 'react';

const formatSeconds = (seconds: number): string => {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  return [hrs, mins, secs].map((n) => n.toString().padStart(2, '0')).join(':');
};

interface DurationProps {
  durationSeconds: number;
}


export const Duration: React.FC<DurationProps> = ({ durationSeconds }) => {
  return <span>{formatSeconds(durationSeconds)}</span>;
};
