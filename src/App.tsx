/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';
import * as docx from 'docx';
import './cv7991.css';
import templateMarkup from './templateMarkup.html?raw';

// Guarantee that window.docx is immediately available before cv7991App initializes
if (typeof window !== 'undefined') {
  (window as any).docx = docx;
}

import './cv7991App.js';

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Ensure docx is attached before init executes
    (window as any).docx = docx;
    const initFn = (window as any).initCV7991App;
    if (typeof initFn === 'function') {
      initFn();
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className="h-full w-full"
      dangerouslySetInnerHTML={{ __html: templateMarkup }}
    />
  );
}
