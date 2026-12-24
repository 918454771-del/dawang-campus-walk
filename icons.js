const drawings={
 football:'<circle cx="12" cy="12" r="9.8"/><path d="m12 7 5 4-2 5H9l-2-5 5-4Zm0 0V2.4M7 11l-4.4-1.5M17 11l4.4-1.5M9 16l-3 3.8m9-3.8 3 3.8"/>',
 racquet:'<ellipse cx="14" cy="9" rx="6" ry="7.8" transform="rotate(39 14 9)"/><path d="m9 15-6 7M6 19l-1-1M12 5l6 6m-8-3 5 6M18 5l-8 8"/>',
 campus:'<path d="M2 9 12 3l10 6H2ZM3 18h18M2 21h20M5 12v4m5-4v4m4-4v4m5-4v4"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5M18.5 18.5 20 20M20 4l-1.5 1.5M5.5 18.5 4 20"/>',
 moon:'<path d="M21 14a9 9 0 0 1-11-11 9.5 9.5 0 1 0 11 11Z"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6"/>',
 volume:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 settings:'<path d="m9.7 3 .6-1h3.4l1.1 2.7 2.1.9 2.7-1 2 3.1-1.8 2.4v3.8l1.8 2.4-2 3.1-2.7-1-2.1.9-1.1 2.7h-3.4l-1.1-2.7-2.1-.9-2.7 1-2-3.1 1.8-2.4v-3.8L2.4 7.7l2-3.1 2.7 1 2.1-.9Z"/><circle cx="12" cy="12" r="3.5"/>',
 map:'<path d="M2 5.5 9 3l6 2.5L22 3v15.5L15 21l-6-2.5L2 21ZM9 3v15.5M15 5.5V21"/>',
 book:'<rect x="5" y="3" width="16" height="18" rx="2"/><path d="M9 3v18M3 7h3m-3 5h3m-3 5h3m7-9h4m-4 4h3"/>',
 cam:'<path d="M3.7 6.8H7l2-3h6l2 3h3.3A1.7 1.7 0 0 1 22 8.5v10a1.7 1.7 0 0 1-1.7 1.7H3.7A1.7 1.7 0 0 1 2 18.5v-10a1.7 1.7 0 0 1 1.7-1.7Z"/><circle cx="12" cy="13" r="4.1"/>',
 mouse:'<rect x="5.1" y="2" width="13.8" height="20" rx="6.8"/><path d="M12 6v4"/>',
 run:'<circle cx="15.5" cy="4.2" r="2"/><path d="m3 13 4.8-4 4-1.3 4.5 4.6H21M12 8l-2 6 5 2.9 1.2 5M10 14l-2.3 4L3 20"/>',
 x:'<path d="m6 6 12 12M18 6 6 18"/>',
 check:'<path d="m4 13 5 5L20 6"/>',
 full:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
 gear:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/>',
 ball:'<circle cx="12" cy="12" r="9.8"/><path d="M5 5 19 19M5 19 19 5M2.5 10a11 11 0 0 0 12-7.5M10 21.5A11 11 0 0 1 21.5 10"/>',
 cup:'<path d="M5 8h14l-2 13H7L5 8ZM4 5h16m-8 0 2-3h4"/>',
 bed:'<path d="M2 5v15m0-4h20v4M2 11h17a3 3 0 0 1 3 3v2M5 11V8h5v3"/>',
 meal:'<path d="M2 11h20a10 10 0 0 1-20 0Zm3 7h14M8 8l8-6m-4 6 8-5"/>',
 bench:'<path d="M4 5h16v6H4zM2 14h20v3H2zM5 17v3m14-3v3M7 11v3m10-3v3"/>',
 bulb:'<path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9Zm1 4h4"/>',
 talk:'<path d="M4 3h16q2 0 2 2v11q0 2-2 2H9l-6 4V5Q3 3 4 3ZM7 8h11M7 13h7"/>'
}
export const icon=(k)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+drawings[k]+'</svg>'
export function renderIcons(){document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))}
