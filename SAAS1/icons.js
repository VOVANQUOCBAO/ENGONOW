/* EngoNow — line icon set. Exports to window. */
(function () {
  const Ic = (paths, vb = 24) => (props) => {
    const { size = 20, stroke = 2, ...rest } = props || {};
    return React.createElement('svg', {
      width: size, height: size, viewBox: `0 0 ${vb} ${vb}`, fill: 'none',
      stroke: 'currentColor', strokeWidth: stroke, strokeLinecap: 'round',
      strokeLinejoin: 'round', ...rest,
    }, paths.map((d, i) => React.createElement('path', { d, key: i })));
  };
  const IcRaw = (children) => (props) => {
    const { size = 20, ...rest } = props || {};
    return React.createElement('svg', {
      width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
      stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round',
      strokeLinejoin: 'round', ...rest,
    }, children);
  };

  const Icons = {
    Dashboard: Ic(['M3 13h8V3H3v10Z','M13 21h8V3h-8v18Z','M3 21h8v-6H3v6Z']),
    Students:  Ic(['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2','M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8','M22 21v-2a4 4 0 0 0-3-3.87','M16 3.13a4 4 0 0 1 0 7.75']),
    Invoice:   Ic(['M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z','M14 2v6h6','M8 13h8','M8 17h5']),
    Bell:      Ic(['M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9','M13.7 21a2 2 0 0 1-3.4 0']),
    Chart:     Ic(['M3 3v18h18','M7 15l3-4 3 2 4-6']),
    Classes:   Ic(['M22 10v6','M2 10l10-5 10 5-10 5z','M6 12v5c3 3 9 3 12 0v-5']),
    Search:    Ic(['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z','M21 21l-4.3-4.3']),
    Filter:    Ic(['M22 3H2l8 9.46V19l4 2v-8.54L22 3z']),
    Plus:      Ic(['M12 5v14','M5 12h14']),
    Check:     Ic(['M20 6 9 17l-5-5']),
    ChevR:     Ic(['m9 18 6-6-6-6']),
    ChevD:     Ic(['m6 9 6 6 6-6']),
    ChevL:     Ic(['m15 18-6-6 6-6']),
    Phone:     Ic(['M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z']),
    Send:      Ic(['M22 2 11 13','M22 2 15 22l-4-9-9-4 20-7z']),
    Money:     Ic(['M12 1v22','M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6']),
    Clock:     Ic(['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z','M12 6v6l4 2']),
    Calendar:  Ic(['M8 2v4','M16 2v4','M3 10h18','M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z']),
    QR:        Ic(['M3 3h7v7H3z','M14 3h7v7h-7z','M3 14h7v7H3z','M14 14h3v3','M20 14v3','M14 20h3','M20 20h1','M17 17h0']),
    Mail:      Ic(['M22 6 12 13 2 6','M2 4h20v16H2z']),
    Download:  Ic(['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4','M7 10l5 5 5-5','M12 15V3']),
    Sparkle:   Ic(['M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z']),
    Dots:      Ic(['M12 12h.01','M19 12h.01','M5 12h.01']),
    User:      Ic(['M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2','M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8']),
    Logout:    Ic(['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4','M16 17l5-5-5-5','M21 12H9']),
    Copy:      Ic(['M20 9H11a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2z','M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1']),
    Warn:      Ic(['M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z','M12 9v4','M12 17h.01']),
    Trend:     Ic(['M23 6l-9.5 9.5-5-5L1 18','M17 6h6v6']),
    Building:  Ic(['M3 21h18','M5 21V7l8-4v18','M19 21V11l-6-4','M9 9v.01','M9 12v.01','M9 15v.01','M9 18v.01']),
    Star:      Ic(['M12 2 15.09 8.26 22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z']),
    X:         Ic(['M18 6 6 18','M6 6l12 12']),
    Card:      Ic(['M2 7h20v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z','M2 11h20']),
    Wallet:    Ic(['M21 12V7H5a2 2 0 0 1 0-4h14v4','M3 5v14a2 2 0 0 0 2 2h16v-5','M18 12a2 2 0 0 0 0 4h4v-4z']),
    Settings:  Ic(['M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z','M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z']),
  };

  // Zalo glyph (rounded square + "Z")
  Icons.Zalo = (props) => {
    const { size = 20 } = props || {};
    return React.createElement('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none' },
      React.createElement('rect', { x: 2, y: 2, width: 20, height: 20, rx: 6, fill: 'currentColor' }),
      React.createElement('path', { d: 'M8 8.5h6.5L8 14.5h6.8', stroke: '#fff', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' })
    );
  };

  window.Icons = Icons;
})();
