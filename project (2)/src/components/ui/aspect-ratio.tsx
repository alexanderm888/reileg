"use client"

import * as React from "react"

const AspectRatioPrimitive = {
  Root: React.forwardRef<
    HTMLDivElement,
    { ratio?: number } & React.HTMLAttributes<HTMLDivElement>
  >(({ ratio = 1, style, children, ...props }, ref) => (
    <div ref={ref} style={{
      position: 'relative',
      width: '100%',
      paddingBottom: `${100 / ratio}%`,
      ...style
    }} {...props}>
      <div style={{
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0
      }}>
        {children}
      </div>
    </div>
  ))
}

const AspectRatio = AspectRatioPrimitive.Root

export { AspectRatio }
