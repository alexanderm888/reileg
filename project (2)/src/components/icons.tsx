import type { SVGProps } from 'react';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 100 100" fill="currentColor" {...props}>
      <path d="M49.9999 15.2012C49.9999 15.2012 30.1973 15.2012 30.1973 35.0038C30.1973 54.8064 49.9999 54.8064 49.9999 35.0038L49.9999 87.2195" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M49.9999 15.2012C49.9999 15.2012 69.8025 15.2012 69.8025 35.0038C69.8025 54.8064 49.9999 54.8064 49.9999 35.0038" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M29.083 55.917C29.083 55.917 29.083 75.7196 48.8856 75.7196C68.6882 75.7196 68.6882 55.917 48.8856 55.917" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export function CelticCross(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      {...props}
    >
      <path d="M11 2v4.07c-3.95.49-7 3.85-7 7.93s3.05 7.44 7 7.93V22h2v-4.07c3.95-.49 7-3.85 7-7.93s-3.05-7.44-7-7.93V2h-2zm1 6c2.76 0 5 2.24 5 5s-2.24 5-5 5-5-2.24-5-5 2.24-5 5-5z" />
    </svg>
  );
}
