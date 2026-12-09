/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';
import * as docx from 'docx';
import './cv7991.css';
import templateMarkup from './templateMarkup.html?raw';

// Guarantee that window.docx is immediately available for exportToWord
if (typeof window !== 'undefined') {
  (window as any).docx = docx;
}

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let isMounted = true;

    // Ensure docx is attached before app logic executes
    (window as any).docx = docx;

    import('./cv7991App.js')
      .then(() => {
        if (!isMounted) return;
        const initFn = (window as any).initCV7991App;
        if (typeof initFn === 'function') {
          initFn();
        }
      })
      .catch((err) => {
        console.error('Failed to initialize CV 7991 app:', err);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="h-full w-full"
      dangerouslySetInnerHTML={{ __html: templateMarkup }}
    />
  );
}
