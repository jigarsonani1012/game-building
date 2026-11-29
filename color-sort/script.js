/* ===== Cozy Pour — original SVG art ===== */
(function(){
var enc=function(vb,body){return 'data:image/svg+xml;base64,'+btoa('<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+vb+'" preserveAspectRatio="xMidYMid slice">'+body+'</svg>');};
var IMG={};

/* ---------- brand emblem: bottle + leaf ---------- */
IMG.brand=enc('0 0 64 64',"<defs><linearGradient id=\"bg3\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#FFFDF8\"/><stop offset=\"100%\" stop-color=\"#F6EBDC\"/></linearGradient><linearGradient id=\"mTeal\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#5CC596\"/><stop offset=\"100%\" stop-color=\"#2D7A58\"/></linearGradient><linearGradient id=\"mAmber\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#FCD269\"/><stop offset=\"100%\" stop-color=\"#D78627\"/></linearGradient><linearGradient id=\"mRose\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#F58DA6\"/><stop offset=\"100%\" stop-color=\"#B23B5A\"/></linearGradient><filter id=\"bsh3\" x=\"-20%\" y=\"-20%\" width=\"140%\" height=\"140%\"><feDropShadow dx=\"0\" dy=\"1.8\" stdDeviation=\"1.8\" flood-color=\"#553818\" flood-opacity=\"0.22\"/></filter></defs><circle cx=\"32\" cy=\"32\" r=\"30\" fill=\"url(#bg3)\" stroke=\"#D4A76A\" stroke-width=\"2.2\"/><circle cx=\"32\" cy=\"32\" r=\"26.5\" fill=\"none\" stroke=\"#E6D3BA\" stroke-width=\"1.2\" stroke-dasharray=\"2 1.8\"/><g filter=\"url(#bsh3)\"><rect x=\"27.5\" y=\"11\" width=\"9\" height=\"5\" rx=\"1.5\" fill=\"#BF844D\" stroke=\"#684018\" stroke-width=\"1.2\"/><ellipse cx=\"32\" cy=\"11\" rx=\"4.5\" ry=\"1.2\" fill=\"#DC9F68\"/><rect x=\"25.5\" y=\"15.5\" width=\"13\" height=\"3\" rx=\"1.5\" fill=\"#ECF7F2\" stroke=\"#33634E\" stroke-width=\"1.2\"/><rect x=\"23\" y=\"18\" width=\"18\" height=\"29\" rx=\"8\" fill=\"#E2F4EC\" stroke=\"#2B5743\" stroke-width=\"1.6\"/><clipPath id=\"flaskClip3\"><rect x=\"23.8\" y=\"18.8\" width=\"16.4\" height=\"27.4\" rx=\"7.2\"/></clipPath><g clip-path=\"url(#flaskClip3)\"><rect x=\"22\" y=\"37\" width=\"20\" height=\"12\" fill=\"url(#mAmber)\"/><rect x=\"22\" y=\"28\" width=\"20\" height=\"9.5\" fill=\"url(#mRose)\"/><rect x=\"22\" y=\"20\" width=\"20\" height=\"8.5\" fill=\"url(#mTeal)\"/><ellipse cx=\"32\" cy=\"37\" rx=\"8\" ry=\"1.5\" fill=\"#FAA7BB\" opacity=\"0.6\"/><ellipse cx=\"32\" cy=\"28\" rx=\"8\" ry=\"1.5\" fill=\"#7EE7B7\" opacity=\"0.6\"/><ellipse cx=\"32\" cy=\"20\" rx=\"7\" ry=\"1.4\" fill=\"#9BF0C9\"/></g><path d=\"M25.5 24v17\" stroke=\"#FFFFFF\" stroke-width=\"1.8\" stroke-linecap=\"round\" opacity=\"0.8\"/><circle cx=\"25.5\" cy=\"21\" r=\"1.1\" fill=\"#FFFFFF\" opacity=\"0.9\"/></g><path d=\"M45 17c0 2-1 3-3 3 2 0 3 1 3 3 0-2 1-3 3-3-2 0-3-1-3-3z\" fill=\"#F7CA45\" stroke=\"#BF8E18\" stroke-width=\"0.7\"/><circle cx=\"18\" cy=\"24\" r=\"1.2\" fill=\"#F7CA45\"/>");
IMG.drop=enc('0 0 32 32','<path d="M16 3c5 6 9 11 9 15a9 9 0 1 1-18 0c0-4 4-9 9-15z" fill="#8EC3A0"/><path d="M12 19a4.4 4.4 0 0 0 3.6 4.3" stroke="#FFF9EF" stroke-width="2.2" stroke-linecap="round" fill="none" opacity=".8"/>');

/* ---------- areas ---------- */
IMG.sunroom=enc('0 0 300 400','<defs><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6E3"/><stop offset="1" stop-color="#F3E3C8"/></linearGradient><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE0E6"/><stop offset="1" stop-color="#E4F1D6"/></linearGradient><linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D8B081"/><stop offset="1" stop-color="#B98B5B"/></linearGradient><linearGradient id="chair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E89472"/><stop offset="1" stop-color="#C96A4C"/></linearGradient></defs><rect width="300" height="400" fill="url(#w)"/><g opacity=".35" stroke="#E6D3B4" stroke-width="2"><path d="M0 60h300M0 130h300M0 200h300M0 270h300"/></g>'+
 '<rect x="146" y="34" width="136" height="172" rx="68" fill="#FFFDF7"/><rect x="156" y="44" width="116" height="152" rx="58" fill="url(#sky)"/><circle cx="222" cy="84" r="20" fill="#F8D98B"/><path d="M156 150c16-22 34-30 58-26 20 4 34 16 58 26v46h-116z" fill="#9CC49B"/><path d="M156 150c16-22 34-30 58-26 20 4 34 16 58 26v46h-116z" fill="#7FAF86" opacity=".55"/><path d="M214 150v46M156 178h116" stroke="#FFFDF7" stroke-width="7"/><rect x="146" y="196" width="136" height="12" rx="4" fill="#FFFDF7"/>'+
 '<path d="M0 300h300v100H0z" fill="url(#wood)"/><g stroke="#A97C4E" stroke-width="2" opacity=".5"><path d="M0 322h300M0 352h300M0 382h300"/></g>'+
 '<ellipse cx="150" cy="330" rx="128" ry="42" fill="#EFE1C8" stroke="#DCC7A6" stroke-width="3"/><ellipse cx="150" cy="330" rx="106" ry="32" fill="none" stroke="#DE7C57" stroke-width="2.5" stroke-dasharray="7 7" opacity=".6"/>'+
 '<path d="M52 196h96v18H52z" fill="#C4694B"/><path d="M62 214h76v72H62z" fill="url(#chair)"/><path d="M44 214h112v30c0 8-6 12-14 12H58c-8 0-14-4-14-12z" fill="#E89472"/><path d="M58 202h84v-28c0-16-10-26-24-26h-36c-14 0-24 10-24 26z" fill="#D9825F"/><path d="M66 206h68v-26c0-12-8-20-18-20H84c-10 0-18 8-18 20z" fill="#F3A582"/><g stroke="#B4533A" stroke-width="2" opacity=".4"><path d="M84 160v40M104 158v44M124 160v40M144 164v36"/></g>'+
 '<path d="M178 214h54v14h-54z" fill="#A97C4E"/><path d="M184 228h42v52h-42z" fill="#B98B5B"/><rect x="188" y="192" width="16" height="22" rx="4" fill="#8EC3A0" stroke="#4E8B6B" stroke-width="2"/><path d="M196 192v-8" stroke="#4E8B6B" stroke-width="3"/><ellipse cx="216" cy="207" rx="14" ry="7" fill="#FFFDF7" stroke="#D8C4A6" stroke-width="2"/><path d="M210 200h12v7h-12z" fill="#DE7C57" opacity=".7"/>'+
 '<path d="M24 78c-2 46 4 76 18 96" stroke="#6E9B62" stroke-width="4" fill="none"/><g fill="#7FAF86"><ellipse cx="30" cy="92" rx="14" ry="9" transform="rotate(-28 30 92)"/><ellipse cx="22" cy="114" rx="14" ry="9" transform="rotate(-8 22 114)"/><ellipse cx="26" cy="138" rx="13" ry="8" transform="rotate(18 26 138)"/><ellipse cx="40" cy="162" rx="12" ry="8" transform="rotate(36 40 162)"/></g><path d="M14 56h36l-6 22H20z" fill="#E2B98C" stroke="#C1925F" stroke-width="2"/>'+
 '<path d="M112 330c-8 0-18 8-18 18h48c0-10-10-18-18-18z" fill="#E8A15C"/><ellipse cx="118" cy="336" rx="14" ry="9" fill="#F3B87A"/><path d="M136 344c10 0 16 6 14 12-2 6-12 6-18 0" fill="#E8A15C"/><path d="M112 322l-4-12 10 8M126 322l6-12 2 12" fill="#E8A15C" stroke="#C67A3C" stroke-width="2"/><path d="M110 334l-16-6M110 338l-16 2" stroke="#C67A3C" stroke-width="1.6" opacity=".7"/>'+
 '<circle cx="240" cy="270" r="14" fill="#EFC35B" opacity=".5"/>');

IMG.workshop=enc('0 0 300 400','<defs><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8EFE2"/><stop offset="1" stop-color="#D5E2D2"/></linearGradient><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D4A874"/><stop offset="1" stop-color="#A9773F"/></linearGradient><linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8EC3A0"/><stop offset="1" stop-color="#4E8B6B"/></linearGradient></defs><rect width="300" height="400" fill="url(#w)"/><g opacity=".28" stroke="#9DB49C" stroke-width="2"><path d="M0 70h300M0 140h300M0 210h300"/></g>'+
 '<rect x="28" y="48" width="120" height="92" rx="10" fill="#F6EBD8" stroke="#C7B08D" stroke-width="3"/><circle cx="54" cy="72" r="3" fill="#C7B08D"/><circle cx="76" cy="72" r="3" fill="#C7B08D"/><circle cx="98" cy="72" r="3" fill="#C7B08D"/><circle cx="120" cy="72" r="3" fill="#C7B08D"/><circle cx="54" cy="116" r="3" fill="#C7B08D"/><circle cx="76" cy="116" r="3" fill="#C7B08D"/><circle cx="98" cy="116" r="3" fill="#C7B08D"/><circle cx="120" cy="116" r="3" fill="#C7B08D"/>'+
 '<g stroke="#7E8C79" stroke-width="5" stroke-linecap="round" fill="none"><path d="M42 60v14M50 54v26M112 58l12 20M100 60l16 26"/></g><path d="M40 96c4-6 8-8 12-6M96 96h20" stroke="#7E8C79" stroke-width="5" stroke-linecap="round"/>'+
 '<path d="M170 40h104v78H170z" fill="#F6EBD8" stroke="#C7B08D" stroke-width="3"/><g fill="#FFFDF7" stroke="#C7B08D" stroke-width="2"><rect x="180" y="52" width="38" height="54" rx="6"/><rect x="226" y="52" width="38" height="24" rx="6"/><rect x="226" y="82" width="38" height="24" rx="6"/></g><path d="M181 74h36" stroke="#D9C6A6" stroke-width="2"/>'+
 '<path d="M0 292h300v108H0z" fill="url(#b)"/><rect x="0" y="286" width="300" height="14" rx="5" fill="#E3BE8C"/><g stroke="#8E6430" stroke-width="2" opacity=".45"><path d="M0 312h300M0 340h300M0 368h300"/></g>'+
 '<path d="M96 40c10 0 12 10 12 18h-24c0-8 2-18 12-18z" fill="#8C9B88"/><path d="M108 34v18" stroke="#6F7D6B" stroke-width="3"/><circle cx="108" cy="76" r="26" fill="#F8D98B" opacity=".35"/><ellipse cx="108" cy="64" rx="13" ry="10" fill="#F8D98B"/>'+
 '<g><rect x="28" y="196" width="34" height="42" rx="5" fill="#E9E4DA" stroke="#B9B0A0" stroke-width="2"/><path d="M28 210h34" stroke="#B9B0A0" stroke-width="2"/><rect x="28" y="196" width="34" height="14" rx="5" fill="#DE7C57"/><path d="M34 196v-10h22v10" stroke="#B9B0A0" stroke-width="3" fill="none"/><rect x="70" y="204" width="30" height="34" rx="5" fill="#E9E4DA" stroke="#B9B0A0" stroke-width="2"/><rect x="70" y="204" width="30" height="12" rx="5" fill="#7FB5A8"/></g>'+
 '<g><rect x="190" y="240" width="16" height="50" rx="4" fill="#8EC3A0"/><rect x="188" y="230" width="20" height="12" rx="4" fill="#5E9377"/><path d="M198 230v-14" stroke="#5E9377" stroke-width="3"/><rect x="212" y="250" width="18" height="40" rx="4" fill="#EFC35B"/><rect x="210" y="240" width="22" height="12" rx="4" fill="#B98A2E"/><path d="M221 240v-10" stroke="#B98A2E" stroke-width="3"/><rect x="236" y="230" width="16" height="60" rx="4" fill="#DE7C57" opacity=".9"/><rect x="234" y="220" width="20" height="12" rx="4" fill="#A8502F"/><path d="M244 220v-12" stroke="#A8502F" stroke-width="3"/></g>'+
 '<g><rect x="42" y="244" width="52" height="44" rx="6" fill="#F6EBD8" stroke="#C7B08D" stroke-width="2"/><path d="M48 244v-18M78 244v-22M62 244v-26" stroke="#A9773F" stroke-width="5" stroke-linecap="round"/><path d="M48 226l-8-8M78 222l8-10M62 218l6-12" stroke="#7E8C79" stroke-width="4" stroke-linecap="round"/><circle cx="40" cy="218" r="5" fill="#DE7C57"/><circle cx="86" cy="212" r="5" fill="#7FB5A8"/></g>'+
 '<g transform="translate(118 238)"><path d="M0 0h58l-6 46c-1 6-5 8-10 8H16c-5 0-9-2-10-8z" fill="#EAF4F0" stroke="#9FB3AC" stroke-width="2"/><path d="M4 16h50l-4 30c-1 6-5 8-10 8H18c-5 0-9-2-10-8z" fill="#EFC35B"/><path d="M2 6h54" stroke="#FFFDF7" stroke-width="3" opacity=".7"/><rect x="12" y="-18" width="34" height="20" rx="4" fill="#8EC3A0" opacity=".7"/><path d="M22 -18v-14M34 -18v-20" stroke="#8EC3A0" stroke-width="3"/></g>'+
 '<circle cx="212" cy="300" r="22" fill="#FFF9EF" opacity=".5"/><path d="M202 300a10 10 0 0 1 20 0" stroke="#C7B08D" stroke-width="3" fill="none"/>');

IMG.orchard=enc('0 0 300 400','<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBE3C3"/><stop offset=".55" stop-color="#F7D3A6"/><stop offset="1" stop-color="#EFE2BE"/></linearGradient><linearGradient id="hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A7C88C"/><stop offset="1" stop-color="#7FAF7A"/></linearGradient><linearGradient id="hill2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FBA82"/><stop offset="1" stop-color="#669B69"/></linearGradient></defs><rect width="300" height="400" fill="url(#sky)"/><circle cx="236" cy="76" r="34" fill="#F8D98B" opacity=".9"/><circle cx="236" cy="76" r="48" fill="#F8D98B" opacity=".25"/><g fill="#FFFDF7" opacity=".65"><ellipse cx="64" cy="58" rx="30" ry="12"/><ellipse cx="86" cy="52" rx="20" ry="10"/><ellipse cx="182" cy="42" rx="24" ry="9"/></g><path d="M0 200c40-28 82-30 124-12 40 18 82 16 176-16v228H0z" fill="url(#hill)"/>'+
 '<path d="M0 268c52-24 100-22 150 0 46 20 98 16 150-8v140H0z" fill="url(#hill2)"/>'+
 '<path d="M118 226c0-44-16-70-38-84 22 2 44 18 50 44 4-26 18-46 40-56-14 24-16 48-10 76" fill="#8A5A3A" opacity=".9"/><path d="M62 150c22-30 62-40 92-24 30 16 32 48 14 68-20 22-62 24-88 6-20-14-28-32-18-50z" fill="#6E9B62"/><circle cx="86" cy="158" r="22" fill="#7FAF86"/><circle cx="128" cy="146" r="26" fill="#7FAF86"/><circle cx="158" cy="170" r="22" fill="#7FAF86"/><g fill="#DE7C57" stroke="#C05F3E" stroke-width="2"><circle cx="82" cy="166" r="9"/><circle cx="112" cy="150" r="9"/><circle cx="146" cy="162" r="9"/><circle cx="122" cy="188" r="8"/><circle cx="164" cy="188" r="8"/><circle cx="96" cy="196" r="7"/></g>'+
 '<path d="M258 250c0-28-10-44-24-54 14 0 28 12 32 30 4-18 14-30 28-36-10 16-12 32-8 48" fill="#8A5A3A" opacity=".8"/><path d="M222 214c16-22 44-28 64-16 20 12 22 34 8 46-14 14-44 14-62 4-14-8-18-22-10-34z" fill="#7FAF86"/><g fill="#F3A06A" stroke="#D8864E" stroke-width="2"><circle cx="242" cy="216" r="7"/><circle cx="266" cy="208" r="7"/><circle cx="254" cy="234" r="6"/><circle cx="276" cy="228" r="6"/></g>'+
 '<path d="M0 310c60-14 110-10 150 8 46 18 100 18 150 0v82H0z" fill="#7FAF6E"/><g stroke="#6A9B5C" stroke-width="3" opacity=".55"><path d="M0 336c50-8 100 2 150 12 44 10 100 8 150-4M0 362c50-8 100 2 150 12 44 10 100 8 150-4"/></g>'+
 '<path d="M44 326l212 0 34 74H0z" fill="#FFF6E6"/><g stroke="#DE7C57" stroke-width="5" opacity=".75"><path d="M78 326l-22 74M136 326l-8 74M194 326l14 74"/><path d="M30 348h250M18 374h270"/></g>'+
 '<g><ellipse cx="106" cy="360" rx="34" ry="10" fill="#B98A2E" opacity=".3"/><path d="M78 322c0-8 6-14 14-14h24c8 0 14 6 14 14v22H78z" fill="#C99A5C" stroke="#9E7038" stroke-width="2.5"/><path d="M80 330h48M88 322v22M100 322v22M112 322v22M124 322v22" stroke="#A9773F" stroke-width="2"/><path d="M80 318c12-10 36-10 48 0" stroke="#8A5A3A" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="96" cy="316" r="7" fill="#EFC35B"/><circle cx="112" cy="312" r="7" fill="#DE7C57"/><circle cx="124" cy="318" r="6" fill="#8EC3A0"/><path d="M104 308c8-12 18-16 28-14-4 10-14 16-28 14z" fill="#6E9B62"/></g>'+
 '<g><path d="M186 314h16v18h-16z" fill="#EFC35B" opacity=".85"/><rect x="184" y="304" width="20" height="12" rx="3" fill="#E9E4DA" stroke="#B9B0A0" stroke-width="2"/><path d="M194 304v-8" stroke="#B9B0A0" stroke-width="3"/><ellipse cx="194" cy="340" rx="20" ry="5" fill="#B98A2E" opacity=".25"/></g>'+
 '<g fill="#FFFDF7" stroke="#DE7C57" stroke-width="2"><ellipse cx="222" cy="330" rx="7" ry="4"/><ellipse cx="236" cy="342" rx="5" ry="3"/></g>'+
 '<path d="M52 100c6-6 12-6 16 0 4-6 10-6 14 0" stroke="#DE7C57" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>');

IMG.seaside=enc('0 0 300 400','<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFE8EB"/><stop offset="1" stop-color="#F3EFDC"/></linearGradient><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#79BFC6"/><stop offset="1" stop-color="#4E9DAF"/></linearGradient><linearGradient id="sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6E0B8"/><stop offset="1" stop-color="#E9CD9A"/></linearGradient></defs><rect width="300" height="400" fill="url(#sky)"/><circle cx="62" cy="64" r="28" fill="#F8D98B"/><circle cx="62" cy="64" r="42" fill="#F8D98B" opacity=".22"/><g fill="#FFFDF7" opacity=".7"><ellipse cx="206" cy="54" rx="30" ry="11"/><ellipse cx="228" cy="48" rx="18" ry="9"/><ellipse cx="150" cy="34" rx="20" ry="8"/></g><path d="M0 168h300v76H0z" fill="url(#sea)"/><path d="M0 188c30-6 60 6 90 0s60 6 90 0 60 6 90 0 60 6 90 0v10c-30 6-60-6-90 0s-60-6-90 0-60-6-90 0-60-6-90 0z" fill="#A8D8DC" opacity=".6"/><path d="M0 214c30-6 60 6 90 0s60 6 90 0 60 6 90 0 60 6 90 0v8c-30 6-60-6-90 0s-60-6-90 0-60-6-90 0-60-6-90 0z" fill="#FFFDF7" opacity=".55"/><path d="M0 244h300v156H0z" fill="url(#sand)"/><path d="M0 244c40 12 70 8 110 0 40-8 80 12 120 4 26-6 50-4 70 2v-10H0z" fill="#F9EACB"/><g fill="#E2C48F" opacity=".7"><circle cx="46" cy="300" r="3"/><circle cx="88" cy="356" r="2.5"/><circle cx="252" cy="318" r="3"/><circle cx="216" cy="374" r="2.5"/><circle cx="150" cy="336" r="2"/></g>'+
 '<path d="M186 236h74l10 56h-94z" fill="#FFF6E6"/><path d="M180 214h86l6 26h-98z" fill="#DE7C57"/><path d="M180 214h86l-2 8h-82z" fill="#C05F3E"/><path d="M204 236h20v56h-20z" fill="#7FB5A8"/><rect x="216" y="252" width="12" height="18" rx="3" fill="#FFFDF7"/><path d="M240 244h14v48h-14z" fill="#E2B98C"/><path d="M218 206v-16M228 206v-12" stroke="#A8502F" stroke-width="3"/><circle cx="244" cy="296" r="8" fill="#FFFDF7" opacity=".8"/>'+
 '<path d="M58 300l4-6h72l6 6z" fill="#B98A2E" opacity=".25"/><path d="M80 236v-58" stroke="#C99A5C" stroke-width="5" fill="none"/><path d="M80 214l-30-8" stroke="#DE7C57" stroke-width="3"/><path d="M24 198c0-14 12-24 28-24h24c16 0 28 10 28 24z" fill="#DE7C57"/><path d="M38 198c0-10 8-16 18-16h12c10 0 18 6 18 16z" fill="#FFF6E6"/><path d="M66 174v24" stroke="#FFF6E6" stroke-width="4"/><path d="M80 236v-18" stroke="#C99A5C" stroke-width="3"/>'+
 '<path d="M46 300l26-16h76l-26 16z" fill="#E2B98C"/><path d="M58 300h96l-18-16H72z" fill="#FFF6E6"/><path d="M64 288h86" stroke="#DE7C57" stroke-width="4" opacity=".7"/><path d="M58 300h96v10H58z" fill="#C99A5C"/><path d="M62 310l-6 22M148 310l6 22" stroke="#A9773F" stroke-width="4" stroke-linecap="round"/>'+
 '<path d="M154 322h20v58h-20z" fill="#EFC35B" opacity=".9"/><path d="M170 318h18v62h-18z" fill="#7FB5A8"/><path d="M186 326h16v54h-16z" fill="#DE7C57"/><g fill="#FFFDF7" opacity=".55"><rect x="154" y="336" width="20" height="4"/><rect x="170" y="334" width="18" height="4"/><rect x="186" y="340" width="16" height="4"/></g>'+
 '<g transform="translate(48 336)"><ellipse cx="24" cy="18" rx="26" ry="12" fill="#FFF9EF" stroke="#E2C48F" stroke-width="2"/><path d="M4 16c0-12 9-18 20-18s20 6 20 18" fill="#E8A15C"/><path d="M16 2l-2-10 8 6M30 2l4-10-10 6" fill="#E8A15C" stroke="#C67A3C" stroke-width="2"/><ellipse cx="36" cy="10" rx="5" ry="5" fill="#3F4A3A"/><ellipse cx="24" cy="8" rx="5" ry="5" fill="#3F4A3A"/><circle cx="25" cy="6" r="1.6" fill="#FFF9EF"/><circle cx="37" cy="8" r="1.6" fill="#FFF9EF"/><path d="M40 14h18c0 4-4 8-9 8s-9-4-9-8z" fill="#F3D7A8"/><path d="M28 28h12v10H28z" fill="#DE7C57"/><circle cx="34" cy="32" r="3" fill="#EFC35B"/></g>'+
 '<g transform="translate(212 332)"><path d="M0 10c6-8 16-8 20 0 4-6 12-6 16 2 6-2 12 4 10 10-2 6-44 6-48-2-2-4 0-8 2-10z" fill="#F3D7A8" stroke="#E2C48F" stroke-width="2"/><path d="M14 4l3 8M22 8l-2 8" stroke="#DE7C57" stroke-width="2"/></g>'+
 '<path d="M0 262c20-4 34 6 44 22" stroke="#FFFDF7" stroke-width="5" fill="none" opacity=".8"/>');

/* ---------- hero background ---------- */
IMG.hero=enc('0 0 1200 1600',"<defs><linearGradient id=\"pwall\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#FCF8F1\"/><stop offset=\"55%\" stop-color=\"#F7EEDF\"/><stop offset=\"100%\" stop-color=\"#EAE0CE\"/></linearGradient><linearGradient id=\"pwood\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#D9A76E\"/><stop offset=\"25%\" stop-color=\"#BF8B54\"/><stop offset=\"70%\" stop-color=\"#9C6B38\"/><stop offset=\"100%\" stop-color=\"#784E22\"/></linearGradient><linearGradient id=\"pshelf\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#E4BA85\"/><stop offset=\"40%\" stop-color=\"#CA975E\"/><stop offset=\"100%\" stop-color=\"#9B6C38\"/></linearGradient><linearGradient id=\"psky\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#A9D4E8\"/><stop offset=\"35%\" stop-color=\"#C5E3EE\"/><stop offset=\"70%\" stop-color=\"#E2F1E4\"/><stop offset=\"100%\" stop-color=\"#FFF5D6\"/></linearGradient><linearGradient id=\"pbeam\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#FFF9DE\" stop-opacity=\"0.45\"/><stop offset=\"60%\" stop-color=\"#FFF9DE\" stop-opacity=\"0.16\"/><stop offset=\"100%\" stop-color=\"#FFF9DE\" stop-opacity=\"0\"/></linearGradient><radialGradient id=\"psun\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#FFFCE8\" stop-opacity=\"1\"/><stop offset=\"40%\" stop-color=\"#FEEA9A\" stop-opacity=\"0.85\"/><stop offset=\"80%\" stop-color=\"#FEDD75\" stop-opacity=\"0.3\"/><stop offset=\"100%\" stop-color=\"#FEDD75\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"psheen\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop offset=\"0%\" stop-color=\"#FFFFFF\" stop-opacity=\"0.4\"/><stop offset=\"30%\" stop-color=\"#FFFFFF\" stop-opacity=\"0.1\"/><stop offset=\"100%\" stop-color=\"#FFFFFF\" stop-opacity=\"0.25\"/></linearGradient><linearGradient id=\"pliqG\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#5CC596\"/><stop offset=\"100%\" stop-color=\"#2D7A58\"/></linearGradient><linearGradient id=\"pliqA\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#F9CE5F\"/><stop offset=\"100%\" stop-color=\"#D78627\"/></linearGradient><linearGradient id=\"pliqR\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#F27D9A\"/><stop offset=\"100%\" stop-color=\"#B23B5A\"/></linearGradient><linearGradient id=\"pliqT\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#55D1D5\"/><stop offset=\"100%\" stop-color=\"#217983\"/></linearGradient><linearGradient id=\"pliqV\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#A78BE8\"/><stop offset=\"100%\" stop-color=\"#6448AC\"/></linearGradient><filter id=\"psh\" x=\"-10%\" y=\"-10%\" width=\"120%\" height=\"130%\"><feDropShadow dx=\"0\" dy=\"5\" stdDeviation=\"5\" flood-color=\"#5A4022\" flood-opacity=\"0.16\"/></filter><filter id=\"ppsh\" x=\"-15%\" y=\"-10%\" width=\"130%\" height=\"130%\"><feDropShadow dx=\"0\" dy=\"4\" stdDeviation=\"4\" flood-color=\"#403018\" flood-opacity=\"0.14\"/></filter></defs><rect width=\"1200\" height=\"1600\" fill=\"url(#pwall)\"/><g opacity=\"0.18\" stroke=\"#DCC7AB\" stroke-width=\"2\"><path d=\"M120 0v1200M200 0v1200M280 0v1200M920 0v1200M1000 0v1200M1080 0v1200\"/></g><path d=\"M230 1200V420C230 200 395 30 600 30s370 170 370 390v780z\" fill=\"#EFE3D0\" stroke=\"#CCA77A\" stroke-width=\"16\" filter=\"url(#psh)\"/><path d=\"M250 1200V424C250 216 406 50 600 50s350 166 350 374v776z\" fill=\"#FAF4EB\"/><g><clipPath id=\"pclip\"><path d=\"M262 1200V428C262 226 414 62 600 62s338 164 338 366v772z\"/></clipPath><g clip-path=\"url(#pclip)\"><rect x=\"240\" y=\"0\" width=\"720\" height=\"1200\" fill=\"url(#psky)\"/><circle cx=\"600\" cy=\"220\" r=\"160\" fill=\"url(#psun)\"/><circle cx=\"600\" cy=\"220\" r=\"60\" fill=\"#FFFDF2\"/><path d=\"M240 820c90-45 190-60 300-40 110 20 190 60 300 50 60-5 120-22 180-40v410H240z\" fill=\"#B2CCA8\" opacity=\"0.6\"/><path d=\"M240 890c100-40 210-35 320-8 105 28 190 35 300 12 60-14 110-30 160-28v334H240z\" fill=\"#88B87C\" opacity=\"0.85\"/><path d=\"M240 960c80-20 170-14 260 16 100 34 200 25 300-6 70-22 150-16 230 16v214H240z\" fill=\"#659B58\"/><g opacity=\"0.95\"><circle cx=\"310\" cy=\"980\" r=\"46\" fill=\"#588D4C\"/><circle cx=\"380\" cy=\"995\" r=\"38\" fill=\"#69A15C\"/><circle cx=\"460\" cy=\"986\" r=\"48\" fill=\"#528447\"/><circle cx=\"730\" cy=\"990\" r=\"44\" fill=\"#528447\"/><circle cx=\"810\" cy=\"975\" r=\"48\" fill=\"#5E9652\"/><circle cx=\"880\" cy=\"996\" r=\"40\" fill=\"#69A15C\"/></g><g opacity=\"0.9\"><circle cx=\"300\" cy=\"955\" r=\"6\" fill=\"#FFAEC9\"/><circle cx=\"330\" cy=\"985\" r=\"7\" fill=\"#FFF085\"/><circle cx=\"440\" cy=\"970\" r=\"6\" fill=\"#E2B4FF\"/><circle cx=\"750\" cy=\"980\" r=\"6\" fill=\"#FFF085\"/><circle cx=\"830\" cy=\"960\" r=\"7\" fill=\"#FFAEC9\"/><circle cx=\"860\" cy=\"985\" r=\"6\" fill=\"#E2B4FF\"/></g><path d=\"M290 62l440 1138h-80L250 220z\" fill=\"url(#psheen)\" opacity=\"0.35\"/><polygon points=\"600,180 180,1200 480,1200\" fill=\"url(#pbeam)\"/><polygon points=\"600,180 440,1200 800,1200\" fill=\"url(#pbeam)\" opacity=\"0.75\"/><polygon points=\"600,180 740,1200 1020,1200\" fill=\"url(#pbeam)\" opacity=\"0.65\"/><g stroke=\"#FAF4EB\" stroke-width=\"12\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.92\"><path d=\"M330 480V420c0-148 122-270 270-270s270 122 270 270v60\" fill=\"none\"/><line x1=\"262\" y1=\"480\" x2=\"330\" y2=\"480\"/><line x1=\"870\" y1=\"480\" x2=\"938\" y2=\"480\"/></g></g></g><path d=\"M262 1200V428C262 226 414 62 600 62s338 164 338 366v772\" fill=\"none\" stroke=\"#D3B892\" stroke-width=\"5\" opacity=\"0.55\"/><g transform=\"translate(70, 320)\" filter=\"url(#psh)\"><rect x=\"0\" y=\"0\" width=\"144\" height=\"16\" rx=\"5\" fill=\"url(#pshelf)\" stroke=\"#683F18\" stroke-width=\"1.8\"/><path d=\"M14 16c0 14 8 26 20 30v-30z\" fill=\"#C99846\" stroke=\"#876222\" stroke-width=\"1.5\"/><circle cx=\"40\" cy=\"74\" r=\"24\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#487865\" stroke-width=\"2.2\"/><path d=\"M20 74c0 12 9 20 20 20s20-8 20-20c-10 3-30 3-40 0z\" fill=\"url(#pliqG)\"/><rect x=\"35\" y=\"42\" width=\"10\" height=\"12\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#487865\" stroke-width=\"1.8\"/><path d=\"M33 34h14l-2 8H35z\" fill=\"#B77A42\" stroke=\"#754318\" stroke-width=\"1.5\"/><rect x=\"82\" y=\"24\" width=\"28\" height=\"66\" rx=\"8\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#684D35\" stroke-width=\"2.2\"/><path d=\"M84 50h24v34a6 6 0 0 1-6 6H90a6 6 0 0 1-6-6z\" fill=\"url(#pliqA)\"/><rect x=\"89\" y=\"14\" width=\"14\" height=\"12\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#684D35\" stroke-width=\"1.8\"/><path d=\"M88 6h16l-2 9H90z\" fill=\"#B77A42\" stroke=\"#754318\" stroke-width=\"1.5\"/></g><g transform=\"translate(70, 600)\" filter=\"url(#psh)\"><rect x=\"0\" y=\"0\" width=\"144\" height=\"16\" rx=\"5\" fill=\"url(#pshelf)\" stroke=\"#683F18\" stroke-width=\"1.8\"/><path d=\"M14 16c0 14 8 26 20 30v-30z\" fill=\"#C99846\" stroke=\"#876222\" stroke-width=\"1.5\"/><rect x=\"18\" y=\"18\" width=\"18\" height=\"84\" rx=\"4\" fill=\"#2E4A62\" stroke=\"#182E40\" stroke-width=\"2\"/><line x1=\"18\" y1=\"30\" x2=\"36\" y2=\"30\" stroke=\"#E5BD6D\" stroke-width=\"2\"/><line x1=\"18\" y1=\"92\" x2=\"36\" y2=\"92\" stroke=\"#E5BD6D\" stroke-width=\"2\"/><rect x=\"40\" y=\"10\" width=\"20\" height=\"92\" rx=\"4\" fill=\"#8E2D38\" stroke=\"#56141C\" stroke-width=\"2\"/><line x1=\"40\" y1=\"24\" x2=\"60\" y2=\"24\" stroke=\"#F5D285\" stroke-width=\"2\"/><line x1=\"40\" y1=\"94\" x2=\"60\" y2=\"94\" stroke=\"#F5D285\" stroke-width=\"2\"/><rect x=\"64\" y=\"24\" width=\"18\" height=\"78\" rx=\"4\" fill=\"#3D684D\" stroke=\"#1D3E29\" stroke-width=\"2\"/></g><g transform=\"translate(70, 880)\" filter=\"url(#psh)\"><rect x=\"0\" y=\"0\" width=\"144\" height=\"16\" rx=\"5\" fill=\"url(#pshelf)\" stroke=\"#683F18\" stroke-width=\"1.8\"/><path d=\"M14 16c0 14 8 26 20 30v-30z\" fill=\"#C99846\" stroke=\"#876222\" stroke-width=\"1.5\"/><path d=\"M26 40h52l-7 40H33z\" fill=\"#DE7452\" stroke=\"#943F25\" stroke-width=\"2\"/><ellipse cx=\"52\" cy=\"40\" rx=\"26\" ry=\"6\" fill=\"#F18C6C\"/><g fill=\"#5E9665\"><circle cx=\"38\" cy=\"32\" r=\"14\"/><circle cx=\"66\" cy=\"32\" r=\"14\"/><circle cx=\"52\" cy=\"22\" r=\"16\"/><path d=\"M34 46c-10 18-6 40-14 60 8-16 12-36 18-54z\"/></g></g><g transform=\"translate(986, 320)\" filter=\"url(#psh)\"><rect x=\"0\" y=\"0\" width=\"144\" height=\"16\" rx=\"5\" fill=\"url(#pshelf)\" stroke=\"#683F18\" stroke-width=\"1.8\"/><path d=\"M130 16c0 14-8 26-20 30v-30z\" fill=\"#C99846\" stroke=\"#876222\" stroke-width=\"1.5\"/><circle cx=\"44\" cy=\"8\" r=\"7\" fill=\"none\" stroke=\"#CCA255\" stroke-width=\"2.5\"/><path d=\"M26 18h36l-5-7H31z\" fill=\"#A8772C\" stroke=\"#684510\" stroke-width=\"1.5\"/><rect x=\"26\" y=\"22\" width=\"36\" height=\"66\" rx=\"4\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#A8772C\" stroke-width=\"2.2\"/><rect x=\"22\" y=\"88\" width=\"44\" height=\"12\" rx=\"3\" fill=\"#A8772C\" stroke=\"#684510\" stroke-width=\"1.8\"/><rect x=\"37\" y=\"58\" width=\"14\" height=\"30\" rx=\"2\" fill=\"#FFFBF0\"/><circle cx=\"44\" cy=\"48\" r=\"12\" fill=\"#FED868\" opacity=\"0.5\"/><path d=\"M44 40c-3 4-4 8-1 10 3 2 4 2 6 0 3-2 2-6-1-10z\" fill=\"#FFF3AC\"/></g><g transform=\"translate(986, 600)\" filter=\"url(#psh)\"><rect x=\"0\" y=\"0\" width=\"144\" height=\"16\" rx=\"5\" fill=\"url(#pshelf)\" stroke=\"#683F18\" stroke-width=\"1.8\"/><path d=\"M130 16c0 14-8 26-20 30v-30z\" fill=\"#C99846\" stroke=\"#876222\" stroke-width=\"1.5\"/><path d=\"M22 28L10 42l6 38h22l6-38-12-14z\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#5D3A4B\" stroke-width=\"2.2\"/><path d=\"M14 56l3 24h22l3-24c-7 2-20 2-28 0z\" fill=\"url(#pliqR)\"/><circle cx=\"28\" cy=\"18\" r=\"7\" fill=\"#FFF2F7\" stroke=\"#5D3A4B\" stroke-width=\"1.8\"/><g transform=\"translate(52, 4)\"><rect x=\"0\" y=\"20\" width=\"24\" height=\"64\" rx=\"7\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#5E4E80\" stroke-width=\"2\"/><path d=\"M2 46h20v32a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5z\" fill=\"url(#pliqV)\"/><rect x=\"6\" y=\"10\" width=\"12\" height=\"12\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#5E4E80\" stroke-width=\"1.5\"/><path d=\"M5 4h14l-2 7H7z\" fill=\"#B77A42\" stroke=\"#754318\" stroke-width=\"1.5\"/></g></g><g transform=\"translate(986, 880)\" filter=\"url(#psh)\"><rect x=\"0\" y=\"0\" width=\"144\" height=\"16\" rx=\"5\" fill=\"url(#pshelf)\" stroke=\"#683F18\" stroke-width=\"1.8\"/><path d=\"M130 16c0 14-8 26-20 30v-30z\" fill=\"#C99846\" stroke=\"#876222\" stroke-width=\"1.5\"/><path d=\"M28 44h52l-7 40H35z\" fill=\"#D9835D\" stroke=\"#8C4626\" stroke-width=\"2\"/><ellipse cx=\"54\" cy=\"44\" rx=\"26\" ry=\"6\" fill=\"#EA9875\"/><g fill=\"#72B598\"><circle cx=\"44\" cy=\"36\" r=\"14\"/><circle cx=\"64\" cy=\"36\" r=\"14\"/><circle cx=\"54\" cy=\"24\" r=\"14\"/></g></g><g fill=\"#4F8557\" opacity=\"0.9\" filter=\"url(#ppsh)\"><path d=\"M0 0c140 10 250 50 330 130-40 25-100 15-160-15C100 80 40 40 0 0z\" fill=\"#3E6E45\"/><path d=\"M120 40c40 50 50 110 30 170-12-50-6-100-30-170z\" fill=\"#325937\"/><g fill=\"#619B68\"><ellipse cx=\"80\" cy=\"50\" rx=\"36\" ry=\"18\" transform=\"rotate(35 80 50)\"/><ellipse cx=\"150\" cy=\"70\" rx=\"32\" ry=\"17\" transform=\"rotate(15 150 70)\"/><ellipse cx=\"220\" cy=\"90\" rx=\"30\" ry=\"16\" transform=\"rotate(-10 220 90)\"/><ellipse cx=\"280\" cy=\"120\" rx=\"28\" ry=\"15\" transform=\"rotate(30 280 120)\"/><ellipse cx=\"140\" cy=\"140\" rx=\"22\" ry=\"13\" transform=\"rotate(-30 140 140)\"/></g></g><g fill=\"#4F8557\" opacity=\"0.9\" filter=\"url(#ppsh)\"><path d=\"M1200 0c-140 10-250 50-330 130 40 25 100 15 160-15 70-35 130-75 170-115z\" fill=\"#3E6E45\"/><path d=\"M1080 40c-40 50-50 110-30 170 12-50 6-100 30-170z\" fill=\"#325937\"/><g fill=\"#619B68\"><ellipse cx=\"1120\" cy=\"50\" rx=\"36\" ry=\"18\" transform=\"rotate(-35 1120 50)\"/><ellipse cx=\"1050\" cy=\"70\" rx=\"32\" ry=\"17\" transform=\"rotate(-15 1050 70)\"/><ellipse cx=\"980\" cy=\"90\" rx=\"30\" ry=\"16\" transform=\"rotate(10 980 90)\"/><ellipse cx=\"920\" cy=\"120\" rx=\"28\" ry=\"15\" transform=\"rotate(-30 920 120)\"/><ellipse cx=\"1060\" cy=\"140\" rx=\"22\" ry=\"13\" transform=\"rotate(30 1060 140)\"/></g></g><g fill=\"#568D5D\" opacity=\"0.85\"><path d=\"M460 30c50 20 90 28 140 28s90-8 140-28c-30 16-70 24-140 24s-110-8-140-24z\"/><ellipse cx=\"520\" cy=\"46\" rx=\"16\" ry=\"8\" transform=\"rotate(-15 520 46)\"/><ellipse cx=\"570\" cy=\"54\" rx=\"18\" ry=\"9\" transform=\"rotate(10 570 54)\"/><ellipse cx=\"600\" cy=\"58\" rx=\"20\" ry=\"10\"/><ellipse cx=\"630\" cy=\"54\" rx=\"18\" ry=\"9\" transform=\"rotate(-10 630 54)\"/><ellipse cx=\"680\" cy=\"46\" rx=\"16\" ry=\"8\" transform=\"rotate(15 680 46)\"/></g><rect x=\"0\" y=\"1190\" width=\"1200\" height=\"410\" fill=\"url(#pwood)\"/><rect x=\"0\" y=\"1184\" width=\"1200\" height=\"18\" rx=\"4\" fill=\"#E8BC88\" stroke=\"#784719\" stroke-width=\"1.5\" filter=\"url(#psh)\"/><line x1=\"0\" y1=\"1186\" x2=\"1200\" y2=\"1186\" stroke=\"#FFF2DE\" stroke-width=\"2\" opacity=\"0.8\"/><g stroke=\"#6A3F16\" stroke-width=\"2.5\" opacity=\"0.4\"><line x1=\"0\" y1=\"1270\" x2=\"1200\" y2=\"1270\"/><line x1=\"0\" y1=\"1360\" x2=\"1200\" y2=\"1360\"/><line x1=\"0\" y1=\"1450\" x2=\"1200\" y2=\"1450\"/></g>");
IMG.heroWide=enc('0 0 1920 1080',"<defs><linearGradient id=\"wwall\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#FCF8F1\"/><stop offset=\"55%\" stop-color=\"#F7EEDF\"/><stop offset=\"100%\" stop-color=\"#EAE0CE\"/></linearGradient><linearGradient id=\"wwood\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#D9A76E\"/><stop offset=\"25%\" stop-color=\"#BF8B54\"/><stop offset=\"70%\" stop-color=\"#9C6B38\"/><stop offset=\"100%\" stop-color=\"#784E22\"/></linearGradient><linearGradient id=\"wshelf\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#E4BA85\"/><stop offset=\"40%\" stop-color=\"#CA975E\"/><stop offset=\"100%\" stop-color=\"#9B6C38\"/></linearGradient><linearGradient id=\"wsky\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#A9D4E8\"/><stop offset=\"35%\" stop-color=\"#C5E3EE\"/><stop offset=\"70%\" stop-color=\"#E2F1E4\"/><stop offset=\"100%\" stop-color=\"#FFF5D6\"/></linearGradient><linearGradient id=\"wbeam\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#FFF9DE\" stop-opacity=\"0.45\"/><stop offset=\"60%\" stop-color=\"#FFF9DE\" stop-opacity=\"0.16\"/><stop offset=\"100%\" stop-color=\"#FFF9DE\" stop-opacity=\"0\"/></linearGradient><radialGradient id=\"wsun\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0%\" stop-color=\"#FFFCE8\" stop-opacity=\"1\"/><stop offset=\"40%\" stop-color=\"#FEEA9A\" stop-opacity=\"0.85\"/><stop offset=\"80%\" stop-color=\"#FEDD75\" stop-opacity=\"0.3\"/><stop offset=\"100%\" stop-color=\"#FEDD75\" stop-opacity=\"0\"/></radialGradient><linearGradient id=\"wsheen\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop offset=\"0%\" stop-color=\"#FFFFFF\" stop-opacity=\"0.45\"/><stop offset=\"30%\" stop-color=\"#FFFFFF\" stop-opacity=\"0.12\"/><stop offset=\"70%\" stop-color=\"#FFFFFF\" stop-opacity=\"0.05\"/><stop offset=\"100%\" stop-color=\"#FFFFFF\" stop-opacity=\"0.3\"/></linearGradient><linearGradient id=\"wliqG\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#5CC596\"/><stop offset=\"100%\" stop-color=\"#2D7A58\"/></linearGradient><linearGradient id=\"wliqA\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#F9CE5F\"/><stop offset=\"100%\" stop-color=\"#D78627\"/></linearGradient><linearGradient id=\"wliqR\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#F27D9A\"/><stop offset=\"100%\" stop-color=\"#B23B5A\"/></linearGradient><linearGradient id=\"wliqT\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#55D1D5\"/><stop offset=\"100%\" stop-color=\"#217983\"/></linearGradient><linearGradient id=\"wliqV\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#A78BE8\"/><stop offset=\"100%\" stop-color=\"#6448AC\"/></linearGradient><filter id=\"wsh\" x=\"-10%\" y=\"-10%\" width=\"120%\" height=\"130%\"><feDropShadow dx=\"0\" dy=\"5\" stdDeviation=\"5\" flood-color=\"#5A4022\" flood-opacity=\"0.16\"/></filter><filter id=\"wpsh\" x=\"-15%\" y=\"-10%\" width=\"130%\" height=\"130%\"><feDropShadow dx=\"0\" dy=\"4\" stdDeviation=\"4\" flood-color=\"#403018\" flood-opacity=\"0.14\"/></filter><filter id=\"wlglow\" x=\"-50%\" y=\"-50%\" width=\"200%\" height=\"200%\"><feGaussianBlur stdDeviation=\"12\" result=\"b\"/><feComposite in=\"SourceGraphic\" in2=\"b\" operator=\"over\"/></filter></defs><rect width=\"1920\" height=\"1080\" fill=\"url(#wwall)\"/><g opacity=\"0.18\" stroke=\"#DCC7AB\" stroke-width=\"1.8\"><path d=\"M60 0v820M120 0v820M180 0v820M240 0v820M300 0v820M360 0v820M420 0v820M480 0v820M540 0v820M600 0v820M1320 0v820M1380 0v820M1440 0v820M1500 0v820M1560 0v820M1620 0v820M1680 0v820M1740 0v820M1800 0v820M1860 0v820\"/></g><radialGradient id=\"wvL\" cx=\"0\" cy=\"0\" r=\"1\"><stop offset=\"0%\" stop-color=\"#DFC8AB\" stop-opacity=\"0.45\"/><stop offset=\"100%\" stop-color=\"#DFC8AB\" stop-opacity=\"0\"/></radialGradient><rect x=\"0\" y=\"0\" width=\"600\" height=\"400\" fill=\"url(#wvL)\"/><radialGradient id=\"wvR\" cx=\"1\" cy=\"0\" r=\"1\"><stop offset=\"0%\" stop-color=\"#DFC8AB\" stop-opacity=\"0.45\"/><stop offset=\"100%\" stop-color=\"#DFC8AB\" stop-opacity=\"0\"/></radialGradient><rect x=\"1320\" y=\"0\" width=\"600\" height=\"400\" fill=\"url(#wvR)\"/><path d=\"M640 820V310C640 134 784 10 960 10s320 124 320 300v510z\" fill=\"#EFE3D0\" stroke=\"#CCA77A\" stroke-width=\"14\" filter=\"url(#wsh)\"/><path d=\"M658 820V314C658 148 794 28 960 28s302 120 302 286v506z\" fill=\"#FAF4EB\"/><g><clipPath id=\"wclip\"><path d=\"M668 820V316C668 156 800 38 960 38s292 118 292 278v504z\"/></clipPath><g clip-path=\"url(#wclip)\"><rect x=\"650\" y=\"0\" width=\"620\" height=\"820\" fill=\"url(#wsky)\"/><circle cx=\"960\" cy=\"180\" r=\"150\" fill=\"url(#wsun)\"/><circle cx=\"960\" cy=\"180\" r=\"56\" fill=\"#FFFDF2\"/><path d=\"M650 580c80-35 170-45 260-30 90 15 170 45 260 40 50-3 100-18 150-30v290H650z\" fill=\"#B2CCA8\" opacity=\"0.6\"/><path d=\"M650 630c85-30 180-25 270-5 85 20 165 25 255 8 50-10 95-22 130-20v230H650z\" fill=\"#88B87C\" opacity=\"0.85\"/><path d=\"M650 680c70-15 150-10 220 12 80 25 170 18 250-4 60-16 130-12 200 12v150H650z\" fill=\"#659B58\"/><g opacity=\"0.95\"><circle cx=\"710\" cy=\"690\" r=\"38\" fill=\"#588D4C\"/><circle cx=\"760\" cy=\"705\" r=\"32\" fill=\"#69A15C\"/><circle cx=\"830\" cy=\"698\" r=\"42\" fill=\"#528447\"/><circle cx=\"1080\" cy=\"702\" r=\"36\" fill=\"#528447\"/><circle cx=\"1140\" cy=\"688\" r=\"40\" fill=\"#5E9652\"/><circle cx=\"1200\" cy=\"705\" r=\"34\" fill=\"#69A15C\"/></g><g opacity=\"0.9\"><circle cx=\"700\" cy=\"675\" r=\"5\" fill=\"#FFAEC9\"/><circle cx=\"725\" cy=\"695\" r=\"6\" fill=\"#FFF085\"/><circle cx=\"815\" cy=\"685\" r=\"5\" fill=\"#E2B4FF\"/><circle cx=\"845\" cy=\"705\" r=\"6\" fill=\"#FFAEC9\"/><circle cx=\"1095\" cy=\"695\" r=\"5\" fill=\"#FFF085\"/><circle cx=\"1160\" cy=\"680\" r=\"6\" fill=\"#FFAEC9\"/><circle cx=\"1185\" cy=\"698\" r=\"5\" fill=\"#E2B4FF\"/></g><path d=\"M700 38l380 782h-70L670 160z\" fill=\"url(#wsheen)\" opacity=\"0.35\"/><polygon points=\"960,150 600,820 840,820\" fill=\"url(#wbeam)\"/><polygon points=\"960,150 820,820 1140,820\" fill=\"url(#wbeam)\" opacity=\"0.75\"/><polygon points=\"960,150 1100,820 1360,820\" fill=\"url(#wbeam)\" opacity=\"0.65\"/><g stroke=\"#FAF4EB\" stroke-width=\"12\" stroke-linecap=\"round\" stroke-linejoin=\"round\" opacity=\"0.92\"><path d=\"M730 380V310c0-125 102-226 230-226s230 101 230 226v70\" fill=\"none\"/><line x1=\"668\" y1=\"380\" x2=\"730\" y2=\"380\"/><line x1=\"1190\" y1=\"380\" x2=\"1252\" y2=\"380\"/></g></g></g><path d=\"M668 820V316C668 156 800 38 960 38s292 118 292 278v504\" fill=\"none\" stroke=\"#D3B892\" stroke-width=\"4\" opacity=\"0.55\"/><g id=\"leftWing\"><rect x=\"90\" y=\"80\" width=\"480\" height=\"740\" rx=\"18\" fill=\"#F4E9D8\" opacity=\"0.85\" stroke=\"#E2CCA8\" stroke-width=\"3\"/><rect x=\"96\" y=\"86\" width=\"468\" height=\"728\" rx=\"14\" fill=\"#EDE0CB\" opacity=\"0.4\"/><rect x=\"80\" y=\"60\" width=\"28\" height=\"760\" rx=\"6\" fill=\"url(#wwood)\" stroke=\"#6B4119\" stroke-width=\"2\"/><rect x=\"85\" y=\"70\" width=\"6\" height=\"740\" rx=\"3\" fill=\"#E5BB88\" opacity=\"0.6\"/><rect x=\"552\" y=\"60\" width=\"28\" height=\"760\" rx=\"6\" fill=\"url(#wwood)\" stroke=\"#6B4119\" stroke-width=\"2\"/><rect x=\"557\" y=\"70\" width=\"6\" height=\"740\" rx=\"3\" fill=\"#E5BB88\" opacity=\"0.6\"/><path d=\"M70 60h520l-16 26H86z\" fill=\"url(#wwood)\" stroke=\"#683F18\" stroke-width=\"2\" filter=\"url(#wsh)\"/><rect x=\"74\" y=\"62\" width=\"512\" height=\"5\" rx=\"2\" fill=\"#E7BF8F\" opacity=\"0.7\"/><rect x=\"94\" y=\"230\" width=\"472\" height=\"18\" rx=\"5\" fill=\"url(#wshelf)\" stroke=\"#683F18\" stroke-width=\"1.8\" filter=\"url(#wsh)\"/><rect x=\"98\" y=\"232\" width=\"464\" height=\"4\" rx=\"2\" fill=\"#F0CE9E\" opacity=\"0.8\"/><path d=\"M120 248c0 18 10 32 26 36v-36z\" fill=\"#C99846\" stroke=\"#876222\" stroke-width=\"1.5\"/><path d=\"M540 248c0 18-10 32-26 36v-36z\" fill=\"#C99846\" stroke=\"#876222\" stroke-width=\"1.5\"/><g transform=\"translate(140, 100)\" filter=\"url(#wpsh)\"><line x1=\"30\" y1=\"0\" x2=\"14\" y2=\"46\" stroke=\"#CCA255\" stroke-width=\"2\"/><line x1=\"30\" y1=\"0\" x2=\"46\" y2=\"46\" stroke=\"#CCA255\" stroke-width=\"2\"/><circle cx=\"30\" cy=\"0\" r=\"4\" fill=\"#E5BD6D\"/><path d=\"M10 46h40l-6 24c-2 6-8 10-14 10s-12-4-14-10z\" fill=\"#DE7A58\" stroke=\"#9E4628\" stroke-width=\"2\"/><ellipse cx=\"30\" cy=\"46\" rx=\"20\" ry=\"6\" fill=\"#C25E3D\"/><g fill=\"#5E9665\" stroke=\"#3D6843\" stroke-width=\"1.5\"><path d=\"M16 52c-8 20-4 44-14 64 6-18 12-38 18-56z\"/><path d=\"M26 54c-2 28 8 50 4 78 4-26-2-48 2-74z\"/><path d=\"M38 52c10 24 6 52 16 74-8-20-4-46-12-70z\"/></g><g fill=\"#7EBB85\"><circle cx=\"8\" cy=\"80\" r=\"7\"/><circle cx=\"4\" cy=\"104\" r=\"6\"/><circle cx=\"2\" cy=\"118\" r=\"5\"/><circle cx=\"24\" cy=\"74\" r=\"7\"/><circle cx=\"28\" cy=\"100\" r=\"6.5\"/><circle cx=\"30\" cy=\"126\" r=\"5\"/><circle cx=\"46\" cy=\"82\" r=\"7\"/><circle cx=\"52\" cy=\"106\" r=\"6\"/><circle cx=\"54\" cy=\"124\" r=\"5\"/><ellipse cx=\"20\" cy=\"42\" rx=\"10\" ry=\"6\" transform=\"rotate(-20 20 42)\"/><ellipse cx=\"40\" cy=\"42\" rx=\"10\" ry=\"6\" transform=\"rotate(20 40 42)\"/><ellipse cx=\"30\" cy=\"38\" rx=\"12\" ry=\"7\"/></g></g><g transform=\"translate(240, 192)\"><rect x=\"0\" y=\"24\" width=\"76\" height=\"14\" rx=\"5\" fill=\"#F8E7C8\" stroke=\"#CCA77A\" stroke-width=\"1.8\"/><ellipse cx=\"76\" cy=\"31\" rx=\"4\" ry=\"7\" fill=\"#EAD1A8\" stroke=\"#CCA77A\" stroke-width=\"1.5\"/><rect x=\"34\" y=\"23\" width=\"8\" height=\"16\" fill=\"#C84B4B\" rx=\"1\"/><rect x=\"6\" y=\"8\" width=\"66\" height=\"14\" rx=\"5\" fill=\"#FFF2DC\" stroke=\"#CCA77A\" stroke-width=\"1.8\"/><ellipse cx=\"72\" cy=\"15\" rx=\"4\" ry=\"7\" fill=\"#F3DCB8\" stroke=\"#CCA77A\" stroke-width=\"1.5\"/><rect x=\"36\" y=\"7\" width=\"8\" height=\"16\" fill=\"#3D7B5D\" rx=\"1\"/></g><g transform=\"translate(360, 142)\" filter=\"url(#wsh)\"><rect x=\"0\" y=\"0\" width=\"44\" height=\"6\" rx=\"2\" fill=\"#884C1C\" stroke=\"#5A2E0D\" stroke-width=\"1.5\"/><rect x=\"0\" y=\"82\" width=\"44\" height=\"6\" rx=\"2\" fill=\"#884C1C\" stroke=\"#5A2E0D\" stroke-width=\"1.5\"/><line x1=\"4\" y1=\"6\" x2=\"4\" y2=\"82\" stroke=\"#D19C45\" stroke-width=\"2\"/><line x1=\"40\" y1=\"6\" x2=\"40\" y2=\"82\" stroke=\"#D19C45\" stroke-width=\"2\"/><path d=\"M8 8c0 22 12 36 14 36s14-14 14-36z\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#90BAC7\" stroke-width=\"1.5\"/><path d=\"M8 80c0-22 12-36 14-36s14 14 14 36z\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#90BAC7\" stroke-width=\"1.5\"/><path d=\"M12 18c0 14 8 24 10 24s10-10 10-24z\" fill=\"#F6CB5C\"/><path d=\"M12 80c2-12 8-16 10-16s8 4 10 16z\" fill=\"#F6CB5C\"/><line x1=\"22\" y1=\"42\" x2=\"22\" y2=\"64\" stroke=\"#F6CB5C\" stroke-width=\"1.5\" stroke-dasharray=\"2,2\"/><path d=\"M10 12c0 10 4 18 4 18\" stroke=\"#FFFFFF\" stroke-width=\"2\" stroke-linecap=\"round\" fill=\"none\" opacity=\"0.8\"/></g><g transform=\"translate(450, 156)\"><path d=\"M14 38c-8 6-10 24-8 36h28c2-12 0-30-8-36v-12h-12z\" fill=\"#F4EDE2\" stroke=\"#CCA77A\" stroke-width=\"2\"/><path d=\"M20 26C16 14 14 2 12-10\" stroke=\"#588554\" stroke-width=\"1.8\" fill=\"none\"/><path d=\"M22 26C24 12 28 0 32-12\" stroke=\"#588554\" stroke-width=\"1.8\" fill=\"none\"/><g fill=\"#8E75C4\"><ellipse cx=\"12\" cy=\"-10\" rx=\"3.5\" ry=\"5\"/><ellipse cx=\"11\" cy=\"-2\" rx=\"4\" ry=\"5.5\"/><ellipse cx=\"13\" cy=\"6\" rx=\"4\" ry=\"5.5\"/><ellipse cx=\"32\" cy=\"-12\" rx=\"3.5\" ry=\"5\"/><ellipse cx=\"31\" cy=\"-4\" rx=\"4\" ry=\"5.5\"/><ellipse cx=\"29\" cy=\"4\" rx=\"4\" ry=\"5.5\"/></g></g><rect x=\"94\" y=\"420\" width=\"472\" height=\"18\" rx=\"5\" fill=\"url(#wshelf)\" stroke=\"#683F18\" stroke-width=\"1.8\" filter=\"url(#wsh)\"/><rect x=\"98\" y=\"422\" width=\"464\" height=\"4\" rx=\"2\" fill=\"#F0CE9E\" opacity=\"0.8\"/><path d=\"M120 438c0 18 10 32 26 36v-36z\" fill=\"#C99846\" stroke=\"#876222\" stroke-width=\"1.5\"/><path d=\"M540 438c0 18-10 32-26 36v-36z\" fill=\"#C99846\" stroke=\"#876222\" stroke-width=\"1.5\"/><g transform=\"translate(130, 324)\" filter=\"url(#wsh)\"><circle cx=\"28\" cy=\"68\" r=\"28\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#487865\" stroke-width=\"2.5\"/><path d=\"M4 68c0 14 10 26 24 26s24-12 24-26c-12 4-36 4-48 0z\" fill=\"url(#wliqG)\"/><rect x=\"22\" y=\"30\" width=\"12\" height=\"14\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#487865\" stroke-width=\"2\"/><path d=\"M20 22h16l-2 8H22z\" fill=\"#B77A42\" stroke=\"#754318\" stroke-width=\"1.5\"/><path d=\"M12 56a22 22 0 0 1 20-14\" fill=\"none\" stroke=\"#FFFFFF\" stroke-width=\"3\" stroke-linecap=\"round\" opacity=\"0.85\"/><circle cx=\"10\" cy=\"68\" r=\"2\" fill=\"#FFFFFF\" opacity=\"0.8\"/></g><g transform=\"translate(202, 308)\" filter=\"url(#wsh)\"><rect x=\"4\" y=\"32\" width=\"34\" height=\"80\" rx=\"10\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#684D35\" stroke-width=\"2.5\"/><path d=\"M6 64h30v40a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8z\" fill=\"url(#wliqA)\"/><rect x=\"13\" y=\"18\" width=\"16\" height=\"16\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#684D35\" stroke-width=\"2\"/><path d=\"M12 10h18l-2 9H14z\" fill=\"#B77A42\" stroke=\"#754318\" stroke-width=\"1.5\"/><rect x=\"10\" y=\"68\" width=\"22\" height=\"28\" rx=\"3\" fill=\"#FFF8EB\" stroke=\"#CCA77A\" stroke-width=\"1.2\"/><line x1=\"14\" y1=\"76\" x2=\"28\" y2=\"76\" stroke=\"#9E7B54\" stroke-width=\"1.5\"/><line x1=\"14\" y1=\"82\" x2=\"26\" y2=\"82\" stroke=\"#9E7B54\" stroke-width=\"1.5\"/><line x1=\"14\" y1=\"88\" x2=\"24\" y2=\"88\" stroke=\"#9E7B54\" stroke-width=\"1.5\"/><path d=\"M9 38v44\" stroke=\"#FFFFFF\" stroke-width=\"2.5\" stroke-linecap=\"round\" opacity=\"0.8\"/></g><g transform=\"translate(262, 318)\" filter=\"url(#wsh)\"><path d=\"M18 36L4 54l8 48h26l8-48-14-18z\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#5D3A4B\" stroke-width=\"2.5\"/><path d=\"M8 72l4 30h26l4-30c-9 3-25 3-34 0z\" fill=\"url(#wliqR)\"/><circle cx=\"25\" cy=\"22\" r=\"9\" fill=\"#FFF2F7\" stroke=\"#5D3A4B\" stroke-width=\"2\"/><rect x=\"20\" y=\"28\" width=\"10\" height=\"9\" fill=\"#FFF2F7\" stroke=\"#5D3A4B\" stroke-width=\"1.5\"/><path d=\"M12 56l6 42\" stroke=\"#FFFFFF\" stroke-width=\"2\" stroke-linecap=\"round\" opacity=\"0.85\"/></g><g transform=\"translate(340, 322)\" filter=\"url(#wpsh)\"><path d=\"M12 48h56l-8 50H20z\" fill=\"#DE7452\" stroke=\"#943F25\" stroke-width=\"2.2\"/><ellipse cx=\"40\" cy=\"48\" rx=\"28\" ry=\"7\" fill=\"#F18C6C\" stroke=\"#943F25\" stroke-width=\"2\"/><path d=\"M16 48c4 3 20 5 48 0\" stroke=\"#FFAF94\" stroke-width=\"2\" fill=\"none\"/><g fill=\"#4F8557\" stroke=\"#2D5A34\" stroke-width=\"1.5\"><path d=\"M40 40c-18-20-4-38 6-44 10 16 2 34-6 44z\" fill=\"#6EA576\"/><path d=\"M30 42c-20-10-34 4-36 18 16 4 30-4 36-18z\" fill=\"#589060\"/><path d=\"M50 42c20-10 34 4 36 18-16 4-30-4-36-18z\" fill=\"#6EA576\"/><circle cx=\"40\" cy=\"28\" r=\"16\" fill=\"#589060\"/><path d=\"M22 56c-14 26-10 56-20 84 10-24 16-52 24-78z\" fill=\"#46784E\"/><path d=\"M56 56c12 28 8 58 18 86-8-26-12-54-20-80z\" fill=\"#46784E\"/></g><g fill=\"#76AD7F\"><ellipse cx=\"10\" cy=\"80\" rx=\"8\" ry=\"12\" transform=\"rotate(-30 10 80)\"/><ellipse cx=\"4\" cy=\"110\" rx=\"7\" ry=\"11\" transform=\"rotate(-15 4 110)\"/><ellipse cx=\"2\" cy=\"135\" rx=\"6\" ry=\"9\" transform=\"rotate(10 2 135)\"/><ellipse cx=\"68\" cy=\"82\" rx=\"8\" ry=\"12\" transform=\"rotate(30 68 82)\"/><ellipse cx=\"74\" cy=\"112\" rx=\"7\" ry=\"11\" transform=\"rotate(15 74 112)\"/><ellipse cx=\"76\" cy=\"138\" rx=\"6\" ry=\"9\" transform=\"rotate(-10 76 138)\"/></g></g><g transform=\"translate(456, 350)\" filter=\"url(#wsh)\"><ellipse cx=\"30\" cy=\"66\" rx=\"14\" ry=\"4\" fill=\"#996F24\" stroke=\"#664410\" stroke-width=\"1.5\"/><path d=\"M20 66 Q30 63 40 66 L38 58 Q30 56 22 58 Z\" fill=\"#BA8D38\" stroke=\"#664410\" stroke-width=\"1.2\"/><g transform=\"rotate(28 32 30)\"><path d=\"M28 2 C28 -12 36 -12 36 2 L34 32 C34 36 30 36 30 32 Z\" fill=\"#D9A84E\" stroke=\"#7A5314\" stroke-width=\"1.8\"/><ellipse cx=\"32\" cy=\"-6\" rx=\"4\" ry=\"6\" fill=\"#F0C76E\"/><path d=\"M30 -8 L30 20\" stroke=\"#FFF3B8\" stroke-width=\"1.5\" stroke-linecap=\"round\" opacity=\"0.75\"/></g><path d=\"M8 26 C8 48 16 60 30 60 C44 60 52 48 52 26 Z\" fill=\"#C99738\" stroke=\"#7A5314\" stroke-width=\"2\"/><ellipse cx=\"30\" cy=\"24\" rx=\"23\" ry=\"7\" fill=\"#E5B652\" stroke=\"#7A5314\" stroke-width=\"2\"/><ellipse cx=\"30\" cy=\"24\" rx=\"18\" ry=\"5\" fill=\"#5E4318\"/><ellipse cx=\"30\" cy=\"25\" rx=\"15\" ry=\"3.5\" fill=\"#436E48\"/><g stroke=\"#1D4C2B\" stroke-width=\"1.2\"><path d=\"M14 22 C8 16 6 8 12 6 C18 10 18 18 14 22 Z\" fill=\"#69B87C\"/><path d=\"M12 20 C18 14 26 12 24 6 C18 8 14 16 12 20 Z\" fill=\"#529E65\"/><path d=\"M10 12 Q14 14 14 20\" stroke=\"#BAF2CA\" stroke-width=\"1\" fill=\"none\" opacity=\"0.8\"/></g><path d=\"M14 32 C12 42 16 52 24 56\" stroke=\"#FFF0B0\" stroke-width=\"2.5\" stroke-linecap=\"round\" fill=\"none\" opacity=\"0.85\"/><ellipse cx=\"44\" cy=\"38\" rx=\"3\" ry=\"6\" fill=\"#A87722\" opacity=\"0.5\"/></g><rect x=\"94\" y=\"610\" width=\"472\" height=\"18\" rx=\"5\" fill=\"url(#wshelf)\" stroke=\"#683F18\" stroke-width=\"1.8\" filter=\"url(#wsh)\"/><rect x=\"98\" y=\"612\" width=\"464\" height=\"4\" rx=\"2\" fill=\"#F0CE9E\" opacity=\"0.8\"/><path d=\"M120 628c0 18 10 32 26 36v-36z\" fill=\"#C99846\" stroke=\"#876222\" stroke-width=\"1.5\"/><path d=\"M540 628c0 18-10 32-26 36v-36z\" fill=\"#C99846\" stroke=\"#876222\" stroke-width=\"1.5\"/><g transform=\"translate(130, 480)\" filter=\"url(#wsh)\"><rect x=\"0\" y=\"24\" width=\"22\" height=\"106\" rx=\"4\" fill=\"#2E4A62\" stroke=\"#182E40\" stroke-width=\"2\"/><line x1=\"0\" y1=\"38\" x2=\"22\" y2=\"38\" stroke=\"#E5BD6D\" stroke-width=\"2\"/><line x1=\"0\" y1=\"116\" x2=\"22\" y2=\"116\" stroke=\"#E5BD6D\" stroke-width=\"2\"/><rect x=\"6\" y=\"52\" width=\"10\" height=\"24\" rx=\"2\" fill=\"#E5BD6D\"/><rect x=\"24\" y=\"14\" width=\"24\" height=\"116\" rx=\"4\" fill=\"#8E2D38\" stroke=\"#56141C\" stroke-width=\"2\"/><line x1=\"24\" y1=\"30\" x2=\"48\" y2=\"30\" stroke=\"#F5D285\" stroke-width=\"2.5\"/><line x1=\"24\" y1=\"118\" x2=\"48\" y2=\"118\" stroke=\"#F5D285\" stroke-width=\"2.5\"/><circle cx=\"36\" cy=\"65\" r=\"5\" fill=\"#F5D285\"/><rect x=\"50\" y=\"32\" width=\"20\" height=\"98\" rx=\"4\" fill=\"#3D684D\" stroke=\"#1D3E29\" stroke-width=\"2\"/><line x1=\"50\" y1=\"46\" x2=\"70\" y2=\"46\" stroke=\"#C9DFBE\" stroke-width=\"2\"/><line x1=\"50\" y1=\"118\" x2=\"70\" y2=\"118\" stroke=\"#C9DFBE\" stroke-width=\"2\"/><g transform=\"translate(72, 32) rotate(16)\"><rect x=\"0\" y=\"0\" width=\"20\" height=\"100\" rx=\"4\" fill=\"#B87834\" stroke=\"#724416\" stroke-width=\"2\"/><line x1=\"0\" y1=\"16\" x2=\"20\" y2=\"16\" stroke=\"#F9E2A8\" stroke-width=\"2\"/><line x1=\"0\" y1=\"88\" x2=\"20\" y2=\"88\" stroke=\"#F9E2A8\" stroke-width=\"2\"/></g><g><rect x=\"62\" y=\"124\" width=\"56\" height=\"6\" rx=\"2\" fill=\"#E8B85C\" stroke=\"#8C6214\" stroke-width=\"1.5\"/><path d=\"M64 124 L91 38 C96 38 108 46 110 56 L112 124 Z\" fill=\"#8C5325\" stroke=\"#542E10\" stroke-width=\"2\"/><path d=\"M68 120 L90 44 C94 45 104 50 106 58 L108 120 Z\" fill=\"#A86A34\"/><circle cx=\"106\" cy=\"46\" r=\"6\" fill=\"#FAD97A\" stroke=\"#8C6214\" stroke-width=\"1.5\"/><circle cx=\"104\" cy=\"44\" r=\"1.8\" fill=\"#FFF\"/><path d=\"M72 124 L78 102\" stroke=\"#E8B85C\" stroke-width=\"2.5\" stroke-linecap=\"round\"/></g></g><g transform=\"translate(290, 552)\" filter=\"url(#wsh)\"><rect x=\"0\" y=\"32\" width=\"104\" height=\"26\" rx=\"4\" fill=\"#4B6955\" stroke=\"#2A4232\" stroke-width=\"2\"/><rect x=\"10\" y=\"34\" width=\"84\" height=\"2\" fill=\"#88A992\" opacity=\"0.6\"/><rect x=\"8\" y=\"10\" width=\"88\" height=\"24\" rx=\"4\" fill=\"#A8623D\" stroke=\"#683419\" stroke-width=\"2\"/><rect x=\"16\" y=\"12\" width=\"70\" height=\"2\" fill=\"#E8A682\" opacity=\"0.7\"/><path d=\"M78 34c8 8 12 18 10 32l-4-4-4 4c2-12-2-22-6-32z\" fill=\"#E2B755\"/><path d=\"M22 6C36 4 60 2 76 0\" stroke=\"#7A684C\" stroke-width=\"2\" fill=\"none\"/><circle cx=\"34\" cy=\"5\" r=\"4\" fill=\"#D49A6A\"/><circle cx=\"48\" cy=\"3\" r=\"4\" fill=\"#D49A6A\"/><circle cx=\"62\" cy=\"1\" r=\"4\" fill=\"#D49A6A\"/></g><g transform=\"translate(424, 520)\" filter=\"url(#wsh)\"><rect x=\"6\" y=\"26\" width=\"60\" height=\"64\" rx=\"14\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#688E80\" stroke-width=\"2.5\"/><rect x=\"16\" y=\"14\" width=\"40\" height=\"14\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#688E80\" stroke-width=\"2\"/><path d=\"M18 4h36l-3 12H21z\" fill=\"#B77A42\" stroke=\"#754318\" stroke-width=\"1.8\"/><g><circle cx=\"24\" cy=\"74\" r=\"10\" fill=\"#35A79C\"/><circle cx=\"40\" cy=\"76\" r=\"11\" fill=\"#EFC35B\"/><circle cx=\"54\" cy=\"72\" r=\"9\" fill=\"#DE7C57\"/><circle cx=\"30\" cy=\"58\" r=\"9.5\" fill=\"#B85772\"/><circle cx=\"46\" cy=\"58\" r=\"10\" fill=\"#7562A2\"/><circle cx=\"22\" cy=\"71\" r=\"2.5\" fill=\"#FFFFFF\" opacity=\"0.8\"/><circle cx=\"38\" cy=\"73\" r=\"3\" fill=\"#FFFFFF\" opacity=\"0.8\"/><circle cx=\"28\" cy=\"55\" r=\"2.5\" fill=\"#FFFFFF\" opacity=\"0.8\"/><circle cx=\"44\" cy=\"55\" r=\"3\" fill=\"#FFFFFF\" opacity=\"0.8\"/></g><path d=\"M12 34v44\" stroke=\"#FFFFFF\" stroke-width=\"3\" stroke-linecap=\"round\" opacity=\"0.8\"/><path d=\"M60 40v32\" stroke=\"#FFFFFF\" stroke-width=\"1.8\" stroke-linecap=\"round\" opacity=\"0.5\"/></g></g><g id=\"rightWing\"><rect x=\"1350\" y=\"80\" width=\"480\" height=\"740\" rx=\"18\" fill=\"#F4E9D8\" opacity=\"0.85\" stroke=\"#E2CCA8\" stroke-width=\"3\"/><rect x=\"1356\" y=\"86\" width=\"468\" height=\"728\" rx=\"14\" fill=\"#EDE0CB\" opacity=\"0.4\"/><rect x=\"1340\" y=\"60\" width=\"28\" height=\"760\" rx=\"6\" fill=\"url(#wwood)\" stroke=\"#6B4119\" stroke-width=\"2\"/><rect x=\"1345\" y=\"70\" width=\"6\" height=\"740\" rx=\"3\" fill=\"#E5BB88\" opacity=\"0.6\"/><rect x=\"1812\" y=\"60\" width=\"28\" height=\"760\" rx=\"6\" fill=\"url(#wwood)\" stroke=\"#6B4119\" stroke-width=\"2\"/><rect x=\"1817\" y=\"70\" width=\"6\" height=\"740\" rx=\"3\" fill=\"#E5BB88\" opacity=\"0.6\"/><path d=\"M1330 60h520l-16 26h-488z\" fill=\"url(#wwood)\" stroke=\"#683F18\" stroke-width=\"2\" filter=\"url(#wsh)\"/><rect x=\"1334\" y=\"62\" width=\"512\" height=\"5\" rx=\"2\" fill=\"#E7BF8F\" opacity=\"0.7\"/><rect x=\"1354\" y=\"230\" width=\"472\" height=\"18\" rx=\"5\" fill=\"url(#wshelf)\" stroke=\"#683F18\" stroke-width=\"1.8\" filter=\"url(#wsh)\"/><rect x=\"1358\" y=\"232\" width=\"464\" height=\"4\" rx=\"2\" fill=\"#F0CE9E\" opacity=\"0.8\"/><path d=\"M1380 248c0 18 10 32 26 36v-36z\" fill=\"#C99846\" stroke=\"#876222\" stroke-width=\"1.5\"/><path d=\"M1800 248c0 18-10 32-26 36v-36z\" fill=\"#C99846\" stroke=\"#876222\" stroke-width=\"1.5\"/><g transform=\"translate(1390, 116)\" filter=\"url(#wsh)\"><circle cx=\"28\" cy=\"8\" r=\"8\" fill=\"none\" stroke=\"#CCA255\" stroke-width=\"3\"/><path d=\"M10 20h36l-6-8H16z\" fill=\"#A8772C\" stroke=\"#684510\" stroke-width=\"1.8\"/><rect x=\"14\" y=\"20\" width=\"28\" height=\"6\" rx=\"2\" fill=\"#CCA255\"/><rect x=\"10\" y=\"26\" width=\"36\" height=\"74\" rx=\"4\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#A8772C\" stroke-width=\"2.5\"/><rect x=\"6\" y=\"100\" width=\"44\" height=\"14\" rx=\"3\" fill=\"#A8772C\" stroke=\"#684510\" stroke-width=\"2\"/><rect x=\"22\" y=\"66\" width=\"12\" height=\"34\" rx=\"2\" fill=\"#FFFBF0\" stroke=\"#CCA77A\" stroke-width=\"1.2\"/><line x1=\"28\" y1=\"62\" x2=\"28\" y2=\"66\" stroke=\"#4A3420\" stroke-width=\"1.8\"/><g filter=\"url(#wlglow)\"><circle cx=\"28\" cy=\"56\" r=\"16\" fill=\"#FED868\" opacity=\"0.45\"/><path d=\"M28 46c-4 5-5 9-1 12 3 2 5 2 7 0 4-3 3-7-1-12z\" fill=\"#FFF3AC\"/><circle cx=\"28\" cy=\"55\" r=\"3\" fill=\"#FFFFFF\"/></g><line x1=\"14\" y1=\"30\" x2=\"14\" y2=\"95\" stroke=\"#FFFFFF\" stroke-width=\"2\" opacity=\"0.75\"/></g><g transform=\"translate(1480, 132)\" filter=\"url(#wsh)\"><rect x=\"0\" y=\"86\" width=\"60\" height=\"12\" rx=\"4\" fill=\"#8C5828\" stroke=\"#543010\" stroke-width=\"1.8\"/><ellipse cx=\"30\" cy=\"86\" rx=\"26\" ry=\"5\" fill=\"#AC723A\"/><path d=\"M6 86V38C6 16 18 4 30 4s24 12 24 34v48z\" fill=\"#FFFFFF\" fill-opacity=\"0.28\" stroke=\"#8CAFB8\" stroke-width=\"2\"/><circle cx=\"30\" cy=\"4\" r=\"4\" fill=\"#FFFFFF\" fill-opacity=\"0.5\" stroke=\"#8CAFB8\" stroke-width=\"1.5\"/><path d=\"M30 84C30 68 28 50 24 34\" stroke=\"#48784E\" stroke-width=\"2\" fill=\"none\"/><g fill=\"#68A570\"><ellipse cx=\"23\" cy=\"40\" rx=\"8\" ry=\"4\" transform=\"rotate(-30 23 40)\"/><ellipse cx=\"31\" cy=\"46\" rx=\"8\" ry=\"4\" transform=\"rotate(25 31 46)\"/><ellipse cx=\"24\" cy=\"56\" rx=\"9\" ry=\"4.5\" transform=\"rotate(-25 24 56)\"/><ellipse cx=\"33\" cy=\"62\" rx=\"9\" ry=\"4.5\" transform=\"rotate(20 33 62)\"/><ellipse cx=\"26\" cy=\"72\" rx=\"10\" ry=\"5\" transform=\"rotate(-20 26 72)\"/></g><path d=\"M12 80V40C12 22 20 12 28 10\" fill=\"none\" stroke=\"#FFFFFF\" stroke-width=\"2.5\" stroke-linecap=\"round\" opacity=\"0.8\"/></g><g transform=\"translate(1590, 164)\" filter=\"url(#wsh)\"><path d=\"M10 66l8-18h16l8 18\" stroke=\"#CCA255\" stroke-width=\"2.5\" fill=\"none\"/><ellipse cx=\"26\" cy=\"48\" rx=\"12\" ry=\"4\" fill=\"#E5BD6D\" stroke=\"#9E7828\" stroke-width=\"1.5\"/><circle cx=\"26\" cy=\"30\" r=\"22\" fill=\"url(#wliqT)\" opacity=\"0.85\" stroke=\"#35858E\" stroke-width=\"2\"/><ellipse cx=\"20\" cy=\"22\" rx=\"8\" ry=\"5\" transform=\"rotate(-30 20 22)\" fill=\"#FFFFFF\" opacity=\"0.85\"/><circle cx=\"32\" cy=\"38\" r=\"3\" fill=\"#FFFFFF\" opacity=\"0.6\"/></g><g transform=\"translate(1690, 162)\"><path d=\"M8 44h36c-4 16-12 24-18 24s-14-8-18-24z\" fill=\"#E8DEC8\" stroke=\"#B29C74\" stroke-width=\"2\"/><ellipse cx=\"26\" cy=\"44\" rx=\"18\" ry=\"5\" fill=\"#F8F2E4\" stroke=\"#B29C74\" stroke-width=\"1.5\"/><path d=\"M26 40c-6-12 4-22-2-34 4 10-2 18 2 26z\" fill=\"#E8DEC8\" opacity=\"0.6\"/></g><rect x=\"1354\" y=\"420\" width=\"472\" height=\"18\" rx=\"5\" fill=\"url(#wshelf)\" stroke=\"#683F18\" stroke-width=\"1.8\" filter=\"url(#wsh)\"/><rect x=\"1358\" y=\"422\" width=\"464\" height=\"4\" rx=\"2\" fill=\"#F0CE9E\" opacity=\"0.8\"/><path d=\"M1380 438c0 18 10 32 26 36v-36z\" fill=\"#C99846\" stroke=\"#876222\" stroke-width=\"1.5\"/><path d=\"M1800 438c0 18-10 32-26 36v-36z\" fill=\"#C99846\" stroke=\"#876222\" stroke-width=\"1.5\"/><g transform=\"translate(1380, 270)\" filter=\"url(#wpsh)\"><path d=\"M28 88h64l-8 56H36z\" fill=\"#FCFAF2\" stroke=\"#D1BEA4\" stroke-width=\"2.5\"/><ellipse cx=\"60\" cy=\"88\" rx=\"32\" ry=\"8\" fill=\"#FFFDF8\" stroke=\"#D1BEA4\" stroke-width=\"2\"/><ellipse cx=\"60\" cy=\"88\" rx=\"28\" ry=\"6\" fill=\"#584232\"/><rect x=\"42\" y=\"144\" width=\"36\" height=\"6\" rx=\"2.5\" fill=\"#C99846\"/><path d=\"M60 86 C40 60 22 42 12 28 C26 34 44 48 56 86 Z\" fill=\"#3D7048\" stroke=\"#264D30\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M60 86 C80 60 98 42 108 28 C94 34 76 48 64 86 Z\" fill=\"#3D7048\" stroke=\"#264D30\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M60 86 C54 48 56 24 60 4 C64 24 66 48 60 86 Z\" fill=\"#488255\" stroke=\"#2B5936\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M60 86 C45 66 32 50 24 38 C38 46 50 62 58 86 Z\" fill=\"#549864\" stroke=\"#2F663C\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M60 86 C75 66 88 50 96 38 C82 46 70 62 62 86 Z\" fill=\"#549864\" stroke=\"#2F663C\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M60 86 C52 64 48 40 44 24 C54 42 60 62 60 86 Z\" fill=\"#69B87C\" stroke=\"#3A7E4A\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M60 86 C68 64 72 40 76 24 C66 42 60 62 60 86 Z\" fill=\"#5EAA71\" stroke=\"#3A7E4A\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M60 86 C58 72 58 54 60 42 C62 54 62 72 60 86 Z\" fill=\"#84D498\" stroke=\"#489459\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M60 84 C56 50 58 26 60 8\" stroke=\"#BAF2CA\" stroke-width=\"2\" stroke-linecap=\"round\" fill=\"none\" opacity=\"0.8\"/><path d=\"M58 84 C46 64 36 50 28 40\" stroke=\"#BAF2CA\" stroke-width=\"1.5\" stroke-linecap=\"round\" fill=\"none\" opacity=\"0.7\"/><path d=\"M62 84 C74 64 84 50 92 40\" stroke=\"#BAF2CA\" stroke-width=\"1.5\" stroke-linecap=\"round\" fill=\"none\" opacity=\"0.7\"/><path d=\"M56 84 C38 60 26 44 18 32\" stroke=\"#96DEAA\" stroke-width=\"1.4\" stroke-linecap=\"round\" fill=\"none\" opacity=\"0.5\"/><path d=\"M64 84 C82 60 94 44 102 32\" stroke=\"#96DEAA\" stroke-width=\"1.4\" stroke-linecap=\"round\" fill=\"none\" opacity=\"0.5\"/></g><g transform=\"translate(1540, 310)\" filter=\"url(#wsh)\"><rect x=\"0\" y=\"36\" width=\"30\" height=\"74\" rx=\"8\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#5E4E80\" stroke-width=\"2.2\"/><path d=\"M2 68h26v34a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6z\" fill=\"url(#wliqV)\"/><rect x=\"8\" y=\"24\" width=\"14\" height=\"14\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#5E4E80\" stroke-width=\"1.8\"/><path d=\"M7 16h16l-2 9H9z\" fill=\"#B77A42\" stroke=\"#754318\" stroke-width=\"1.5\"/><line x1=\"4\" y1=\"42\" x2=\"4\" y2=\"84\" stroke=\"#FFFFFF\" stroke-width=\"2\" stroke-linecap=\"round\" opacity=\"0.8\"/><g transform=\"translate(38, 30)\"><circle cx=\"24\" cy=\"56\" r=\"24\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#8C6E2D\" stroke-width=\"2.2\"/><path d=\"M4 56c0 12 9 20 20 20s20-8 20-20c-10 3-30 3-40 0z\" fill=\"url(#wliqA)\"/><rect x=\"18\" y=\"20\" width=\"12\" height=\"14\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#8C6E2D\" stroke-width=\"1.8\"/><path d=\"M16 12h16l-2 9H18z\" fill=\"#B77A42\" stroke=\"#754318\" stroke-width=\"1.5\"/><path d=\"M10 46a18 18 0 0 1 18-12\" stroke=\"#FFFFFF\" stroke-width=\"2.5\" stroke-linecap=\"round\" fill=\"none\" opacity=\"0.85\"/></g><g transform=\"translate(94, 6)\"><rect x=\"0\" y=\"24\" width=\"28\" height=\"80\" rx=\"8\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#2D6A74\" stroke-width=\"2.2\"/><path d=\"M2 50h24v46a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6z\" fill=\"url(#wliqT)\"/><rect x=\"7\" y=\"12\" width=\"14\" height=\"14\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#2D6A74\" stroke-width=\"1.8\"/><path d=\"M6 4h16l-2 9H8z\" fill=\"#B77A42\" stroke=\"#754318\" stroke-width=\"1.5\"/><line x1=\"20\" y1=\"56\" x2=\"26\" y2=\"56\" stroke=\"#FFFFFF\" stroke-width=\"1.5\"/><line x1=\"18\" y1=\"64\" x2=\"26\" y2=\"64\" stroke=\"#FFFFFF\" stroke-width=\"1.5\"/><line x1=\"20\" y1=\"72\" x2=\"26\" y2=\"72\" stroke=\"#FFFFFF\" stroke-width=\"1.5\"/><line x1=\"16\" y1=\"80\" x2=\"26\" y2=\"80\" stroke=\"#FFFFFF\" stroke-width=\"1.5\"/><line x1=\"4\" y1=\"30\" x2=\"4\" y2=\"74\" stroke=\"#FFFFFF\" stroke-width=\"2\" stroke-linecap=\"round\" opacity=\"0.8\"/></g></g><g transform=\"translate(1690, 368)\"><rect x=\"0\" y=\"18\" width=\"56\" height=\"34\" rx=\"4\" fill=\"#F8ECD4\" stroke=\"#CCA77A\" stroke-width=\"2\"/><ellipse cx=\"56\" cy=\"35\" rx=\"6\" ry=\"17\" fill=\"#EBD5B0\" stroke=\"#CCA77A\" stroke-width=\"1.8\"/><line x1=\"26\" y1=\"18\" x2=\"26\" y2=\"52\" stroke=\"#8C5828\" stroke-width=\"2.5\"/></g><rect x=\"1354\" y=\"610\" width=\"472\" height=\"18\" rx=\"5\" fill=\"url(#wshelf)\" stroke=\"#683F18\" stroke-width=\"1.8\" filter=\"url(#wsh)\"/><rect x=\"1358\" y=\"612\" width=\"464\" height=\"4\" rx=\"2\" fill=\"#F0CE9E\" opacity=\"0.8\"/><path d=\"M1380 628c0 18 10 32 26 36v-36z\" fill=\"#C99846\" stroke=\"#876222\" stroke-width=\"1.5\"/><path d=\"M1800 628c0 18-10 32-26 36v-36z\" fill=\"#C99846\" stroke=\"#876222\" stroke-width=\"1.5\"/><g transform=\"translate(1390, 512)\" filter=\"url(#wpsh)\"><path d=\"M10 50h48l-8 48H18z\" fill=\"#D9835D\" stroke=\"#8C4626\" stroke-width=\"2.2\"/><ellipse cx=\"34\" cy=\"50\" rx=\"24\" ry=\"6\" fill=\"#EA9875\"/><g fill=\"#72B598\" stroke=\"#38745A\" stroke-width=\"1.5\"><path d=\"M34 40c-14-16 0-30 8-32 8 2 14 16 0 32z\" fill=\"#88CCA9\"/><path d=\"M26 44c-18-6-24-20-16-26 10 2 20 14 16 26z\" fill=\"#72B598\"/><path d=\"M42 44c18-6 24-20 16-26-10 2-20 14-16 26z\" fill=\"#72B598\"/><circle cx=\"34\" cy=\"36\" r=\"10\" fill=\"#9EE2BD\"/></g><circle cx=\"42\" cy=\"10\" r=\"3\" fill=\"#F49FB2\"/><circle cx=\"10\" cy=\"20\" r=\"3\" fill=\"#F49FB2\"/><circle cx=\"58\" cy=\"20\" r=\"3\" fill=\"#F49FB2\"/></g><g transform=\"translate(1480, 488)\" filter=\"url(#wsh)\"><rect x=\"24\" y=\"112\" width=\"48\" height=\"10\" rx=\"3\" fill=\"#C99846\" stroke=\"#7A5314\" stroke-width=\"1.8\"/><rect x=\"44\" y=\"18\" width=\"8\" height=\"96\" fill=\"#C99846\" stroke=\"#7A5314\" stroke-width=\"1.8\"/><circle cx=\"48\" cy=\"18\" r=\"7\" fill=\"#E8B85C\" stroke=\"#7A5314\" stroke-width=\"1.5\"/><line x1=\"10\" y1=\"26\" x2=\"86\" y2=\"26\" stroke=\"#C99846\" stroke-width=\"3\" stroke-linecap=\"round\"/><line x1=\"14\" y1=\"26\" x2=\"6\" y2=\"60\" stroke=\"#CCA255\" stroke-width=\"1.2\"/><line x1=\"14\" y1=\"26\" x2=\"22\" y2=\"60\" stroke=\"#CCA255\" stroke-width=\"1.2\"/><path d=\"M2 60h24c-2 8-6 12-12 12s-10-4-12-12z\" fill=\"#E8B85C\" stroke=\"#7A5314\" stroke-width=\"1.5\"/><circle cx=\"14\" cy=\"58\" r=\"4\" fill=\"#35A79C\"/><line x1=\"82\" y1=\"26\" x2=\"74\" y2=\"60\" stroke=\"#CCA255\" stroke-width=\"1.2\"/><line x1=\"82\" y1=\"26\" x2=\"90\" y2=\"60\" stroke=\"#CCA255\" stroke-width=\"1.2\"/><path d=\"M70 60h24c-2 8-6 12-12 12s-10-4-12-12z\" fill=\"#E8B85C\" stroke=\"#7A5314\" stroke-width=\"1.5\"/><rect x=\"79\" y=\"52\" width=\"6\" height=\"8\" rx=\"1\" fill=\"#C99846\"/></g><g transform=\"translate(1600, 520)\" filter=\"url(#wsh)\"><rect x=\"0\" y=\"24\" width=\"30\" height=\"66\" rx=\"8\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#CCA77A\" stroke-width=\"2\"/><path d=\"M2 50h26v34a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6z\" fill=\"#F2CF66\"/><rect x=\"7\" y=\"14\" width=\"16\" height=\"12\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#CCA77A\" stroke-width=\"1.5\"/><path d=\"M6 6h18l-2 9H8z\" fill=\"#B77A42\" stroke=\"#754318\" stroke-width=\"1.5\"/><g transform=\"translate(38, 4)\"><rect x=\"0\" y=\"20\" width=\"32\" height=\"66\" rx=\"8\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#CCA77A\" stroke-width=\"2\"/><path d=\"M2 42h28v38a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6z\" fill=\"#7AA884\"/><rect x=\"8\" y=\"10\" width=\"16\" height=\"12\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#CCA77A\" stroke-width=\"1.5\"/><path d=\"M7 2h18l-2 9H9z\" fill=\"#B77A42\" stroke=\"#754318\" stroke-width=\"1.5\"/></g><g transform=\"translate(78, -2)\"><rect x=\"0\" y=\"26\" width=\"30\" height=\"66\" rx=\"8\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#CCA77A\" stroke-width=\"2\"/><path d=\"M2 48h26v38a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6z\" fill=\"#CE5268\"/><rect x=\"7\" y=\"16\" width=\"16\" height=\"12\" fill=\"#FFFFFF\" fill-opacity=\"0.3\" stroke=\"#CCA77A\" stroke-width=\"1.5\"/><path d=\"M6 8h18l-2 9H8z\" fill=\"#B77A42\" stroke=\"#754318\" stroke-width=\"1.5\"/></g></g></g><g fill=\"#4F8557\" opacity=\"0.9\" filter=\"url(#wpsh)\"><path d=\"M0 0c140 10 260 50 340 130-40 25-100 15-160-15C100 80 40 40 0 0z\" fill=\"#3E6E45\"/><path d=\"M120 40c40 50 50 110 30 170-12-50-6-100-30-170z\" fill=\"#325937\"/><path d=\"M240 60c30 40 50 90 40 140-10-40-16-90-40-140z\" fill=\"#325937\"/><g fill=\"#619B68\"><ellipse cx=\"80\" cy=\"50\" rx=\"36\" ry=\"18\" transform=\"rotate(35 80 50)\"/><ellipse cx=\"150\" cy=\"70\" rx=\"32\" ry=\"17\" transform=\"rotate(15 150 70)\"/><ellipse cx=\"220\" cy=\"90\" rx=\"30\" ry=\"16\" transform=\"rotate(-10 220 90)\"/><ellipse cx=\"280\" cy=\"120\" rx=\"28\" ry=\"15\" transform=\"rotate(30 280 120)\"/><ellipse cx=\"330\" cy=\"150\" rx=\"24\" ry=\"14\" transform=\"rotate(45 330 150)\"/><ellipse cx=\"140\" cy=\"140\" rx=\"22\" ry=\"13\" transform=\"rotate(-30 140 140)\"/><ellipse cx=\"148\" cy=\"190\" rx=\"18\" ry=\"11\" transform=\"rotate(20 148 190)\"/><ellipse cx=\"270\" cy=\"170\" rx=\"20\" ry=\"12\" transform=\"rotate(-20 270 170)\"/></g><g fill=\"#82BA89\"><circle cx=\"152\" cy=\"72\" r=\"5\"/><circle cx=\"222\" cy=\"92\" r=\"4.5\"/><circle cx=\"282\" cy=\"122\" r=\"4\"/></g></g><g fill=\"#4F8557\" opacity=\"0.9\" filter=\"url(#wpsh)\"><path d=\"M1920 0c-140 10-260 50-340 130 40 25 100 15 160-15 80-35 140-75 180-115z\" fill=\"#3E6E45\"/><path d=\"M1800 40c-40 50-50 110-30 170 12-50 6-100 30-170z\" fill=\"#325937\"/><path d=\"M1680 60c-30 40-50 90-40 140 10-40 16-90 40-140z\" fill=\"#325937\"/><g fill=\"#619B68\"><ellipse cx=\"1840\" cy=\"50\" rx=\"36\" ry=\"18\" transform=\"rotate(-35 1840 50)\"/><ellipse cx=\"1770\" cy=\"70\" rx=\"32\" ry=\"17\" transform=\"rotate(-15 1770 70)\"/><ellipse cx=\"1700\" cy=\"90\" rx=\"30\" ry=\"16\" transform=\"rotate(10 1700 90)\"/><ellipse cx=\"1640\" cy=\"120\" rx=\"28\" ry=\"15\" transform=\"rotate(-30 1640 120)\"/><ellipse cx=\"1590\" cy=\"150\" rx=\"24\" ry=\"14\" transform=\"rotate(-45 1590 150)\"/><ellipse cx=\"1780\" cy=\"140\" rx=\"22\" ry=\"13\" transform=\"rotate(30 1780 140)\"/><ellipse cx=\"1772\" cy=\"190\" rx=\"18\" ry=\"11\" transform=\"rotate(-20 1772 190)\"/><ellipse cx=\"1650\" cy=\"170\" rx=\"20\" ry=\"12\" transform=\"rotate(20 1650 170)\"/></g><g fill=\"#82BA89\"><circle cx=\"1768\" cy=\"72\" r=\"5\"/><circle cx=\"1698\" cy=\"92\" r=\"4.5\"/><circle cx=\"1638\" cy=\"122\" r=\"4\"/></g></g><g fill=\"#568D5D\" opacity=\"0.85\"><path d=\"M780 20c60 25 120 35 180 35s120-10 180-35c-40 20-90 30-180 30s-140-10-180-30z\"/><ellipse cx=\"850\" cy=\"38\" rx=\"18\" ry=\"9\" transform=\"rotate(-15 850 38)\"/><ellipse cx=\"910\" cy=\"48\" rx=\"20\" ry=\"10\" transform=\"rotate(10 910 48)\"/><ellipse cx=\"960\" cy=\"52\" rx=\"22\" ry=\"11\"/><ellipse cx=\"1010\" cy=\"48\" rx=\"20\" ry=\"10\" transform=\"rotate(-10 1010 48)\"/><ellipse cx=\"1070\" cy=\"38\" rx=\"18\" ry=\"9\" transform=\"rotate(15 1070 38)\"/></g><rect x=\"0\" y=\"810\" width=\"1920\" height=\"270\" fill=\"url(#wwood)\"/><rect x=\"0\" y=\"806\" width=\"1920\" height=\"16\" rx=\"4\" fill=\"#E8BC88\" stroke=\"#784719\" stroke-width=\"1.5\" filter=\"url(#wsh)\"/><line x1=\"0\" y1=\"808\" x2=\"1920\" y2=\"808\" stroke=\"#FFF2DE\" stroke-width=\"2\" opacity=\"0.8\"/><g stroke=\"#6A3F16\" stroke-width=\"2.5\" opacity=\"0.4\"><line x1=\"0\" y1=\"875\" x2=\"1920\" y2=\"875\"/><line x1=\"0\" y1=\"945\" x2=\"1920\" y2=\"945\"/><line x1=\"0\" y1=\"1015\" x2=\"1920\" y2=\"1015\"/></g>");

window.IMG=IMG;
})();

(function(){
'use strict';
var $=function(id){return document.getElementById(id);};
var cv=$('cv'),ctx=cv.getContext('2d');
var DPR=1,VW=0,VH=0,K=1,T=0;

/* ================= ICONS ================= */
var ICON={
 gear:'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96a7.03 7.03 0 0 0-1.62-.94l-.36-2.54A.48.48 0 0 0 13.92 2h-3.84a.48.48 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.56-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.72 8.47a.48.48 0 0 0 .12.61l2.03 1.58c-.04.31-.07.63-.07.94s.03.63.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.25.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.48.48 0 0 0-.12-.61l-2.03-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z"/></svg>',
 undo:'<svg viewBox="0 0 24 24"><path fill="#fff" d="M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z"/></svg>',
 shuffle:'<svg viewBox="0 0 24 24"><path fill="#fff" d="M10.59 9.17 5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z"/></svg>',
 bottle:'<svg viewBox="0 0 24 24"><path fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round" d="M7.5 2.5h5M8.3 2.5v3.2C6.3 6.6 5 8.4 5 10.5V19a2.5 2.5 0 0 0 2.5 2.5h5A2.5 2.5 0 0 0 15 19v-8.5c0-2.1-1.3-3.9-3.3-4.8V2.5"/><path fill="#8fe8ff" d="M6 13.5h8V19a1.5 1.5 0 0 1-1.5 1.5h-5A1.5 1.5 0 0 1 6 19z"/><circle cx="18.6" cy="6" r="4.4" fill="#4caf1f" stroke="#fff" stroke-width="1.4"/><path stroke="#fff" stroke-width="1.8" stroke-linecap="round" d="M18.6 3.8v4.4M16.4 6h4.4"/></svg>',
 home:'<svg viewBox="0 0 24 24"><path fill="#fff" d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>',
 back:'<svg viewBox="0 0 24 24"><path fill="#fff" d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/></svg>',
 x:'<svg viewBox="0 0 24 24"><path stroke="#fff" stroke-width="4" stroke-linecap="round" d="M5 5l14 14M19 5L5 19"/></svg>',
 map:'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 11l12-5 16 5 12-5v31l-12 5-16-5-12 5z"/><path d="M16 6v31M32 11v31" opacity=".55"/><circle cx="33" cy="14" r="3.4" fill="currentColor" stroke="none"/><path d="M8 32c6-1 9 4 13 0s7-7 12-7" stroke-dasharray="3 4" opacity=".8"/></svg>',
 grid:'<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="2" fill="currentColor"/><rect x="14" y="3" width="7" height="7" rx="2" fill="currentColor"/><rect x="3" y="14" width="7" height="7" rx="2" fill="currentColor"/><rect x="14" y="14" width="7" height="7" rx="2" fill="currentColor"/></svg>',
 help:'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="24" r="17"/><path d="M18.5 18.5a5.5 5.5 0 1 1 8.4 4.8c-2 1.2-2.9 2.4-2.9 4.7"/><circle cx="24" cy="33.5" r="1.9" fill="currentColor" stroke="none"/></svg>',
 gift:'<svg viewBox="0 0 24 24"><path fill="#DE7C57" d="M20 7h-2.2c.6-1.7-.6-3.5-2.4-3.5-1.7 0-2.6 1.2-3.4 2.5C11.2 4.7 10.3 3.5 8.6 3.5 6.8 3.5 5.6 5.3 6.2 7H4a1 1 0 0 0-1 1v2.5a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1zM8.6 5.5c.9 0 1.4.9 1.8 1.8.2.5.3 1 .4 1.5H8.3c-1.1 0-1.6-.8-1.3-1.7.2-.8.9-1.6 1.6-1.6zm6.8 0c.7 0 1.4.8 1.6 1.6.3.9-.2 1.7-1.3 1.7h-2.5c.1-.5.2-1 .4-1.5.4-.9.9-1.8 1.8-1.8z"/><path fill="#A8502F" d="M5 13v7a1.5 1.5 0 0 0 1.5 1.5H11V13zm8 0v8.5h4.5A1.5 1.5 0 0 0 19 20v-7z"/></svg>',
 lock:'<svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="12" rx="3" fill="#ffc531" stroke="#8a5a00" stroke-width="1.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#d9dde3" stroke-width="2.6"/><circle cx="12" cy="15.5" r="1.8" fill="#8a5a00"/></svg>',
 heart:'<svg viewBox="0 0 24 24" class="pic"><path fill="#ff4b55" stroke="#b5162a" stroke-width="1" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>'
};
function bottlePic(kind){
 var isTall=kind==='tall', isHidden=kind==='hidden';
 var vbW=80, vbH=114, cx=40;
 var bW=30, bH=isTall?84:74, bRadius=10, bBottom=102, bTop=bBottom-bH;
 var neckW=12, neckH=isTall?8:9, lipH=4.5, lipW=16, shoulderH=10;
 var yLip=bTop, yNeck=yLip+lipH+neckH, yBody=yNeck+shoulderH;
 var H='#37473F';
 var cols=isHidden?[H,H,'#F08A3C','#DE4F3C']:isTall?['#4A84C9','#35A79C','#EBCB4E','#F08A3C','#DE4F3C']:['#9668B8','#35A79C','#EBCB4E','#DE4F3C'];
 var inMargin=2.4, inW=bW-inMargin*2, inLeft=cx-inW/2, inBottom=bBottom-inMargin, inTop=yBody-1;
 var totalLiqH=inBottom-inTop, layerH=totalLiqH/cols.length;
 var uid='bp_'+kind+'_'+Math.floor(Math.random()*10000);

 var s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+vbW+' '+vbH+'" class="pic bottle-pic">';
 s+='<defs>';
 s+='<linearGradient id="glassG_'+uid+'" x1="0" y1="0" x2="1" y2="0">';
 s+='<stop offset="0%" stop-color="rgba(165,208,192,0.35)"/>';
 s+='<stop offset="25%" stop-color="rgba(220,245,236,0.15)"/>';
 s+='<stop offset="75%" stop-color="rgba(220,245,236,0.12)"/>';
 s+='<stop offset="100%" stop-color="rgba(165,208,192,0.3)"/>';
 s+='</linearGradient>';
 s+='<linearGradient id="rimG_'+uid+'" x1="0" y1="0" x2="1" y2="0">';
 s+='<stop offset="0%" stop-color="#8BBBA8"/>';
 s+='<stop offset="35%" stop-color="#E2F5EE"/>';
 s+='<stop offset="70%" stop-color="#B2DCD0"/>';
 s+='<stop offset="100%" stop-color="#7CAFA0"/>';
 s+='</linearGradient>';
 s+='<clipPath id="lclip_'+uid+'">';
 s+='<path d="M'+inLeft+' '+inTop+' H'+(inLeft+inW)+' V'+(inBottom-bRadius+2)+' Q'+(inLeft+inW)+' '+inBottom+' '+cx+' '+inBottom+' Q'+inLeft+' '+inBottom+' '+inLeft+' '+(inBottom-bRadius+2)+' Z"/>';
 s+='</clipPath>';
 s+='</defs>';

 s+='<ellipse cx="'+cx+'" cy="'+(bBottom+3)+'" rx="'+(bW*0.52).toFixed(1)+'" ry="3" fill="rgba(96,73,44,0.14)"/>';

 var outerPath='M'+(cx-neckW/2)+' '+(yLip+lipH)+' '+
  'V'+yNeck+' '+
  'C'+(cx-neckW/2)+' '+(yNeck+shoulderH*0.55)+' '+(cx-bW/2)+' '+(yBody-shoulderH*0.3)+' '+(cx-bW/2)+' '+yBody+' '+
  'V'+(bBottom-bRadius)+' '+
  'Q'+(cx-bW/2)+' '+bBottom+' '+cx+' '+bBottom+' '+
  'Q'+(cx+bW/2)+' '+bBottom+' '+(cx+bW/2)+' '+(bBottom-bRadius)+' '+
  'V'+yBody+' '+
  'C'+(cx+bW/2)+' '+(yBody-shoulderH*0.3)+' '+(cx+neckW/2)+' '+(yNeck+shoulderH*0.55)+' '+(cx+neckW/2)+' '+yNeck+' '+
  'V'+(yLip+lipH)+' Z';

 s+='<path d="'+outerPath+'" fill="url(#glassG_'+uid+')"/>';

 s+='<g clip-path="url(#lclip_'+uid+')">';
 for(var i=0;i<cols.length;i++){
  var col=cols[i];
  var yL=inBottom-(i+1)*layerH;
  s+='<rect x="'+(inLeft-1)+'" y="'+yL.toFixed(1)+'" width="'+(inW+2)+'" height="'+(layerH+0.6).toFixed(1)+'" fill="'+col+'"/>';
  s+='<ellipse cx="'+cx+'" cy="'+yL.toFixed(1)+'" rx="'+(inW/2)+'" ry="1.5" fill="rgba(255,255,255,0.22)"/>';
  if(col===H){
   s+='<circle cx="'+cx+'" cy="'+(yL+layerH*0.5).toFixed(1)+'" r="'+(layerH*0.32).toFixed(1)+'" fill="rgba(0,0,0,0.26)"/>';
   s+='<text x="'+cx+'" y="'+(yL+layerH*0.68).toFixed(1)+'" font-size="'+(layerH*0.6).toFixed(1)+'" text-anchor="middle" fill="#FFF9EF" font-family="Fredoka, Quicksand, sans-serif" font-weight="700">?</text>';
  }
 }
 s+='</g>';

 s+='<ellipse cx="'+cx+'" cy="'+inTop+'" rx="'+(inW*0.48).toFixed(1)+'" ry="1.8" fill="rgba(255,255,255,0.3)"/>';
 s+='<path d="'+outerPath+'" fill="none" stroke="#487563" stroke-width="2.2" stroke-linejoin="round"/>';
 s+='<ellipse cx="'+cx+'" cy="'+(yLip+lipH*0.48).toFixed(1)+'" rx="'+(lipW*0.32).toFixed(1)+'" ry="'+(lipH*0.25).toFixed(1)+'" fill="#27483C"/>';
 s+='<rect x="'+(cx-lipW/2)+'" y="'+yLip+'" width="'+lipW+'" height="'+lipH+'" rx="'+(lipH/2)+'" fill="url(#rimG_'+uid+')" stroke="#487563" stroke-width="1.8"/>';
 s+='<path d="M'+(cx-lipW*0.32)+' '+(yLip+lipH*0.3)+' H'+(cx-lipW*0.05)+'" stroke="rgba(255,255,255,0.75)" stroke-width="1" stroke-linecap="round"/>';
 s+='<path d="M'+(cx-bW/2+2.8)+' '+(yBody+2)+' V'+(bBottom-bRadius-1)+' Q'+(cx-bW/2+2.8)+' '+(bBottom-3)+' '+(cx-bW/2+7)+' '+(bBottom-2.5)+'" stroke="rgba(255,255,255,0.72)" stroke-width="2" stroke-linecap="round" fill="none"/>';
 s+='<path d="M'+(cx-neckW/2+1.8)+' '+(yLip+lipH+1.5)+' V'+yNeck+'" stroke="rgba(255,255,255,0.55)" stroke-width="1.4" stroke-linecap="round" fill="none"/>';
 s+='<path d="M'+(cx+bW/2-2.8)+' '+(yBody+3)+' V'+(bBottom-bRadius-2)+'" stroke="rgba(255,255,255,0.25)" stroke-width="1.2" stroke-linecap="round" fill="none"/>';
 s+='</svg>';

 return '<div class="bottle-frame">'+s+'</div>';
}

/* ================= SAVE ================= */
var SKEY='color_sort_data';
var S={lvl:1,maxLvl:1,coins:300,boost:{undo:3,shuffle:1,bottle:1},snd:1,mus:1,vib:1,seen:{},giftDay:''};
try{var ld=JSON.parse(localStorage.getItem(SKEY)||localStorage.getItem('color-sort-data')||localStorage.getItem('cozypour_save_v1')||'null');if(ld){for(var k in ld)S[k]=ld[k];if(!S.maxLvl||S.maxLvl<S.lvl)S.maxLvl=S.lvl;if(!S.boost||typeof S.boost!=='object')S.boost={undo:3,shuffle:1,bottle:1};['undo','shuffle','bottle'].forEach(function(b){if(typeof S.boost[b]!=='number')S.boost[b]=0;});if(!S.seen)S.seen={};if(typeof S.giftDay!=='string')S.giftDay='';}
if(!S.comp_v1){
 S.comp_v1=1;
 S.coins=Math.max(S.coins||0,40)+200;
 if(!S.boost||typeof S.boost!=='object')S.boost={undo:2,shuffle:1,bottle:1};
 S.boost.bottle=Math.max(S.boost.bottle||0,1);
 S.boost.undo=Math.max(S.boost.undo||0,2);
 S.boost.shuffle=Math.max(S.boost.shuffle||0,1);
 save();
}
}catch(e){}
function save(){try{localStorage.setItem(SKEY,JSON.stringify(S));}catch(e){}}
function todayKey(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
function giftReady(){return S.giftDay!==todayKey();}
var GIFT_COINS=75;
var PRICE={undo:60,shuffle:120,bottle:200};

/* ================= DATA ================= */
var PAL=['#DE4F3C','#F08A3C','#EBCB4E','#A6C84E','#4F8A5E','#35A79C','#63C5D9','#4A84C9','#5B63B0','#9668B8','#D77E9A','#9A6A4A'];
var HIDDEN_COL='#4B5A50';
var CHEERS=['Beautifully done!','Lovely work!','So tidy!','That was satisfying!','Perfect sort!','Wonderful!'];
function areaOf(L){
 var m = Math.floor((L - 1) / 10) + 1;
 return { idx: m - 1, name: 'Milestone ' + m, from: (m - 1) * 10 + 1, to: m * 10 };
}

/* shade cache */
var SH={};
function shade(hex,amt){var key=hex+amt;if(SH[key])return SH[key];var n=parseInt(hex.slice(1),16),r=n>>16,g=(n>>8)&255,b=n&255;if(amt>0){r+=(255-r)*amt;g+=(255-g)*amt;b+=(255-b)*amt;}else{r*=1+amt;g*=1+amt;b*=1+amt;}return SH[key]='rgb('+(r|0)+','+(g|0)+','+(b|0)+')';}

/* ================= RNG / SOLVER / LEVELS ================= */
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function shuf(arr,rng){for(var i=arr.length-1;i>0;i--){var j=Math.floor(rng()*(i+1));var t=arr[i];arr[i]=arr[j];arr[j]=t;}return arr;}
function solve(bot,caps,small,limit){
 var n=bot.length,st=bot.map(function(a){return a.slice();}),seen=new Set(),nodes=0;
 function key(){var a=[];for(var i=0;i<n;i++)a.push(caps[i]+(small[i]?'s':'')+':'+st[i].join(','));a.sort();return a.join('|');}
 function solved(){for(var i=0;i<n;i++){var a=st[i];if(!a.length)continue;if(small[i]||a.length!==caps[i])return false;for(var j=1;j<a.length;j++)if(a[j]!==a[0])return false;}return true;}
 function dfs(){
  if(solved())return true;if(++nodes>limit)return false;var k=key();if(seen.has(k))return false;seen.add(k);
  var moves=[];
  for(var i=0;i<n;i++){var a=st[i];if(!a.length)continue;var c=a[a.length-1],run=1;while(run<a.length&&a[a.length-1-run]===c)run++;var mono=run===a.length;if(mono&&a.length===caps[i]&&!small[i])continue;
   for(var j=0;j<n;j++){if(i===j)continue;var b=st[j];if(b.length>=caps[j])continue;if(b.length&&b[b.length-1]!==c)continue;if(!b.length&&mono)continue;
    var amt=Math.min(run,caps[j]-b.length);var pr=b.length?(b.length+amt===caps[j]?3:2):(small[j]?-1:0);if(amt<run&&!b.length)pr-=1;moves.push([pr,i,j,amt]);}}
  moves.sort(function(x,y){return y[0]-x[0];});
  for(var m=0;m<moves.length;m++){var mv=moves[m],q;for(q=0;q<mv[3];q++)st[mv[2]].push(st[mv[1]].pop());if(dfs())return true;for(q=0;q<mv[3];q++)st[mv[1]].push(st[mv[2]].pop());if(nodes>limit)return false;}
  return false;}
 return dfs();
}
function levelParams(L){
 var hard=L>=9&&L%10===9, tall=L>=16&&L%5===1, cap=4,n,e=2;
 if(tall){cap=6+(Math.floor(L/5)%3);n=Math.min(7,4+Math.floor((L-16)/12));}
 else{n=Math.min(12,3+Math.floor((L-2)/3));if(hard)n=Math.min(13,n+1);}
 var hidden=L===11||(L>11&&L<24&&L%4===3)||(L>=24&&L%3!==0);
 if(L===1){n=2;e=1;}
 return {cap:cap,n:n,e:e,hard:hard,tall:tall,hidden:hidden};
}
function genLevel(L){
 var p=levelParams(L),rng=mulberry(L*9973+7),out=null;
 if(L===1){out=[[0,0,4,4],[4,4,0,0],[]];}
 else{
  for(var att=0;att<40&&!out;att++){
   var cols=shuf(PAL.map(function(_,i){return i;}),rng).slice(0,p.n),pool=[];
   cols.forEach(function(c){for(var i=0;i<p.cap;i++)pool.push(c);});shuf(pool,rng);
   var bs=[],bad=false;for(var i=0;i<p.n;i++){var a=pool.slice(i*p.cap,(i+1)*p.cap);if(a.every(function(x){return x===a[0];}))bad=true;bs.push(a);}
   if(bad)continue;
   var adj=0;bs.forEach(function(a){for(var j=1;j<a.length;j++)if(a[j]===a[j-1])adj++;});if(adj>p.n*p.cap*0.28)continue;
   var all=bs.concat([[],[]].slice(0,p.e));
   if(solve(all,all.map(function(){return p.cap;}),all.map(function(){return false;}),14000))out=all;
  }
  if(!out){var cols2=shuf(PAL.map(function(_,i){return i;}),rng).slice(0,p.n),pool2=[];cols2.forEach(function(c){for(var i=0;i<p.cap;i++)pool2.push(c);});shuf(pool2,rng);out=[];for(var i2=0;i2<p.n;i2++)out.push(pool2.slice(i2*p.cap,(i2+1)*p.cap));out.push([],[],[]);}
 }
 return {p:p,bottles:out.map(function(a){return {cap:p.cap,units:a.map(function(c,i){return {c:c,h:p.hidden&&i<a.length-1};})};})};
}

/* ================= AUDIO ================= */
var AU={c:null};
function initAudio(){
 if(AU.c){if(AU.c.state==='suspended')AU.c.resume();return;}
 var A=window.AudioContext||window.webkitAudioContext;if(!A)return;
 try{AU.c=new A();}catch(e){return;}
 var c=AU.c;AU.master=c.createGain();AU.master.gain.value=.85;AU.master.connect(c.destination);
 AU.sfx=c.createGain();AU.sfx.gain.value=S.snd?1:0;AU.sfx.connect(AU.master);
 AU.mus=c.createGain();AU.mus.gain.value=S.mus?.13:0;AU.mus.connect(AU.master);
 var len=c.sampleRate*2,buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);for(var i=0;i<len;i++)d[i]=Math.random()*2-1;AU.noise=buf;
 var conv=c.createConvolver(),rl=c.sampleRate*1.6,rb=c.createBuffer(2,rl,c.sampleRate);for(var ch=0;ch<2;ch++){var rd=rb.getChannelData(ch);for(var j=0;j<rl;j++)rd[j]=(Math.random()*2-1)*Math.pow(1-j/rl,3);}conv.buffer=rb;AU.rev=c.createGain();AU.rev.gain.value=.25;AU.rev.connect(conv);conv.connect(AU.master);
 MUS.next=c.currentTime+.2;
}
function aok(){return AU.c&&AU.c.state==='running';}
function tone(f,dur,type,vol,when,slide,dest,att){if(!aok())return;var c=AU.c,t=c.currentTime+(when||0),o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+(att||.005));g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(dest||AU.sfx);if(dest!==AU.mus&&AU.rev&&vol>.05){var sg=AU.c.createGain();sg.gain.value=.5;g.connect(sg);sg.connect(AU.rev);}o.start(t);o.stop(t+dur+.05);}
function sSelect(){tone(1650,.09,'sine',.16,0,1100);tone(2600,.05,'triangle',.05);}
function sDrop(){tone(900,.08,'sine',.12,0,600);}
function sError(){tone(220,.12,'square',.05);tone(180,.16,'square',.05,.09);}
function sClick(){tone(700,.07,'triangle',.12,0,1000);}
function sCoin(){tone(1800,.12,'triangle',.08);tone(2700,.2,'triangle',.07,.05);}
function sReveal(){tone(900,.25,'sine',.09,0,1800);}
function sComplete(){[1046,1318,1568,2093].forEach(function(f,i){tone(f,.5,'triangle',.11,i*.07);tone(f*2,.3,'sine',.03,i*.07+.02);});}
function sWin(){[523,659,784,1046,784,1046,1318].forEach(function(f,i){tone(f,.55,'triangle',.12,i*.11);tone(f/2,.6,'sine',.06,i*.11);});}
function sLose(){[392,330,262,196].forEach(function(f,i){tone(f,.4,'triangle',.11,i*.16);});}
function sWhoosh(){if(!aok())return;var c=AU.c,t=c.currentTime,s=c.createBufferSource();s.buffer=AU.noise;var f=c.createBiquadFilter();f.type='bandpass';f.Q.value=2;f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(3000,t+.5);var g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.25,t+.2);g.gain.linearRampToValueAtTime(0,t+.55);s.connect(f);f.connect(g);g.connect(AU.sfx);s.start(t);s.stop(t+.6);}
function sPour(dur,fill0,fill1){
 if(!aok())return;var c=AU.c,t=c.currentTime,s=c.createBufferSource();s.buffer=AU.noise;s.loop=true;
 var bp=c.createBiquadFilter();bp.type='bandpass';bp.Q.value=4;bp.frequency.setValueAtTime(420+fill0*900,t);bp.frequency.linearRampToValueAtTime(420+fill1*900,t+dur);
 var lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;
 var g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.32,t+.06);g.gain.setValueAtTime(.32,Math.max(t+.07,t+dur-.1));g.gain.linearRampToValueAtTime(0,t+dur);
 s.connect(bp);bp.connect(lp);lp.connect(g);g.connect(AU.sfx);s.start(t);s.stop(t+dur+.05);
 var steps=Math.max(3,Math.floor(dur/.085));for(var i=0;i<steps;i++){var k=i/steps,f=(260+(fill0+(fill1-fill0)*k)*520)*(0.9+Math.random()*.2);tone(f,.06,'sine',.07,i*.085+Math.random()*.02,f*1.7);}
}
var MUS={next:0,step:0};
var CH=[[261.6,329.6,392],[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7]];
var MEL=[0,2,4,2,5,4,2,0,4,5,7,5,4,2,4,-1];
var SCALE=[523.3,587.3,659.3,784,880,1046.5,1174.7,1318.5];
function musicTick(){
 if(!AU.c||AU.c.state!=='running')return;var c=AU.c;
 if(MUS.next<c.currentTime)MUS.next=c.currentTime+.05;
 while(MUS.next<c.currentTime+.4){
  var st=MUS.step,when=MUS.next-c.currentTime,ch=CH[Math.floor(st/8)%4];
  if(st%8===0){tone(ch[0]/2,2.6,'sine',.22,when,null,AU.mus,.08);tone(ch[1],2.4,'triangle',.05,when,null,AU.mus,.3);}
  if(st%2===0)tone(ch[(st/2)%3]*2,.5,'triangle',.07,when,null,AU.mus);
  var m=MEL[(st+Math.floor(st/32)*3)%16];if(st%2===1&&m>=0&&(st*7)%5!==0)tone(SCALE[m%8],.9,'sine',.09,when,null,AU.mus);
  MUS.step++;MUS.next+=.34;
 }
}
setInterval(musicTick,120);
function setAudioPrefs(){if(!AU.c)return;var t=AU.c.currentTime;AU.sfx.gain.setTargetAtTime(S.snd?1:0,t,.05);AU.mus.gain.setTargetAtTime(S.mus?.13:0,t,.2);}
function vib(ms){if(S.vib&&navigator.vibrate)try{navigator.vibrate(ms);}catch(e){}}
document.addEventListener('visibilitychange',function(){if(!AU.c)return;if(document.hidden)AU.c.suspend();else AU.c.resume();});

/* ================= GEOMETRY ================= */
function bez(a,b,c,d,t){var u=1-t;return u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d;}
function unitHR(cap,small){return small?.6:cap<=4?.6:cap<=6?.47:.4;}
var GC={};
function buildGeom(W,cap,small){
 var key=W.toFixed(2)+'|'+cap+'|'+(small?1:0);if(GC[key])return GC[key];
 var t=W*.08,iw=W-2*t,nw=W*.34,r=iw*.42,uh=W*unitHR(cap,small);
 var bodyTop=-(t+cap*uh+W*.02),shH=W*.24,nkH=W*.2,yNeck=bodyTop-shH,yTop=yNeck-nkH;
 function shape(w,n,bot,rr){
  var pts=[],hw=w/2,hn=n/2,i,k,ang,cyb=bot-rr;
  pts.push([-hn,yTop]);pts.push([-hn,yNeck]);
  for(i=1;i<=8;i++){k=i/8;pts.push([bez(-hn,-hn,-hw,-hw,k),bez(yNeck,yNeck+shH*.55,bodyTop-shH*.45,bodyTop,k)]);}
  for(i=0;i<=8;i++){ang=Math.PI-i/8*Math.PI/2;pts.push([-hw+rr+rr*Math.cos(ang),cyb+rr*Math.sin(ang)]);}
  for(i=0;i<=8;i++){ang=Math.PI/2-i/8*Math.PI/2;pts.push([hw-rr+rr*Math.cos(ang),cyb+rr*Math.sin(ang)]);}
  for(i=0;i<=7;i++){k=i/8;pts.push([bez(hw,hw,hn,hn,k),bez(bodyTop,bodyTop-shH*.45,yNeck+shH*.55,yNeck,k)]);}
  pts.push([hn,yNeck]);pts.push([hn,yTop]);
  return pts;
 }
 var ringW=nw+2*t+W*.16,ringH=W*.23,ringTop=yTop-W*.18;
 var g={W:W,t:t,iw:iw,nw:nw,r:r,uh:uh,cap:cap,small:small,bodyTop:bodyTop,yNeck:yNeck,yTop:yTop,shH:shH,ringW:ringW,ringH:ringH,ringTop:ringTop,totalH:-ringTop,unitArea:iw*uh,inner:shape(iw,nw,-t,r),outer:shape(W,nw+2*t,0,r+t)};
 GC[key]=g;return g;
}
function areaBelow(poly,L){
 var n=poly.length,s=0,px=0,py=0,fx=0,fy=0,first=true,i,a,b,ina,inb,x,y,k;
 function add(x,y){if(first){fx=x;fy=y;first=false;}else s+=px*y-x*py;px=x;py=y;}
 for(i=0;i<n;i++){a=poly[i];b=poly[(i+1)%n];ina=a[1]>=L;inb=b[1]>=L;if(ina)add(a[0],a[1]);if(ina!==inb){k=(L-a[1])/(b[1]-a[1]);add(a[0]+(b[0]-a[0])*k,L);}}
 if(first)return 0;s+=px*fy-fx*py;return Math.abs(s)/2;
}
function levelFor(poly,A,minY,maxY){var lo=minY,hi=maxY;for(var i=0;i<24;i++){var m=(lo+hi)/2;if(areaBelow(poly,m)>A)lo=m;else hi=m;}return (lo+hi)/2;}
function xRange(poly,L){var xl=1e9,xr=-1e9,n=poly.length;for(var i=0;i<n;i++){var a=poly[i],b=poly[(i+1)%n];if((a[1]-L)*(b[1]-L)<=0&&a[1]!==b[1]){var x=a[0]+(b[0]-a[0])*(L-a[1])/(b[1]-a[1]);if(x<xl)xl=x;if(x>xr)xr=x;}}if(xl>xr){xl=xr=0;}return [xl,xr];}
function rotPoly(pts,x,y,a,sc){var c=Math.cos(a)*sc,s=Math.sin(a)*sc,out=new Array(pts.length);for(var i=0;i<pts.length;i++){var p=pts[i];out[i]=[x+p[0]*c-p[1]*s,y+p[0]*s+p[1]*c];}return out;}
function lipAngle(g,V,dir){
 var A=Math.max(0,V)*g.unitArea,lx=dir*g.nw/2,ly=g.yTop,lo=0,hi=2.2;
 for(var i=0;i<22;i++){var m=(lo+hi)/2,a=dir*m,c=Math.cos(a),s=Math.sin(a);var poly=rotPoly(g.inner,0,0,a,1);var lipY=lx*s+ly*c;if(areaBelow(poly,lipY)>A)lo=m;else hi=m;}
 return dir*(lo+hi)/2;
}

/* ================= GAME STATE ================= */
var G={screen:'loading',bottles:[],sel:null,pours:[],undo:[],moves:0,parts:[],won:false,over:false,modal:false,p:null,extra:0,tut:-1,lay:null,endT:-1,winT:-1,busyUI:false};
var TUT=[[0,2],[1,0],[1,2]];
function newBottle(cap,units,small){var b={cap:cap,units:units.map(function(u){return {c:u.c,h:u.h};}),small:!!small,rest:{x:0,y:0},pose:{x:0,y:0,a:0},lift:0,lv:0,locked:0,vis:[],complete:false,scale:1,sv:0,shake:0,wob:0,fx:0,corkY:0,surf:null,geom:null,pouring:null,row:0};syncVis(b);return b;}
function syncVis(b){var old=b.vis;b.vis=b.units.map(function(u){return {c:u.c,v:1,h:u.h};});return old;}
function topRun(b){var u=b.units;if(!u.length)return 0;var c=u[u.length-1].c,r=1;while(r<u.length&&u[u.length-1-r].c===c&&!u[u.length-1-r].h)r++;return r;}
function isMono(b){var u=b.units;if(!u.length)return false;for(var i=0;i<u.length;i++)if(u[i].h||u[i].c!==u[0].c)return false;return true;}
function canPour(s,t){if(s===t||!s.units.length||s.complete||t.complete)return false;if(t.units.length>=t.cap)return false;if(!t.units.length)return true;return t.units[t.units.length-1].c===s.units[s.units.length-1].c;}
function hasUseful(){var B=G.bottles;for(var i=0;i<B.length;i++)for(var j=0;j<B.length;j++){if(i===j)continue;var s=B[i],t=B[j];if(!canPour(s,t))continue;if(!t.units.length&&isMono(s))continue;return true;}return false;}
function isComplete(t){if(t.small||t.units.length!==t.cap)return false;var c=t.units[0].c;for(var i=1;i<t.units.length;i++)if(t.units[i].c!==c)return false;return true;}
function checkComplete(t){if(!isComplete(t))return false;t.complete=true;t.units.forEach(function(u){u.h=false;});return true;}
function allDone(){return G.bottles.every(function(b){return !b.units.length||b.complete;});}
function snapshot(){return G.bottles.map(function(b){return b.units.map(function(u){return {c:u.c,h:u.h};});});}
function liftH(b){return b.geom.W*.42;}

/* ================= LAYOUT ================= */
function computeLayout(snap){
 if(!G.bottles.length)return;
 var hr=$('hudwrap').getBoundingClientRect(),br=$('boosters').getBoundingClientRect();
 var isShort=VH<=480;
 var isUltraWide=VW>VH*1.4;
 var bMargin=isShort?8:16;
 var rawAh=Math.max(90,br.top-bMargin-(hr.bottom+(isShort?3:6)));
 var B=G.bottles,N=B.length,best=null;
 var ratio=B.map(function(b){return buildGeom(1,b.cap,b.small).totalH;});
 var maxRatio=0;for(var i=0;i<ratio.length;i++)if(ratio[i]>maxRatio)maxRatio=ratio[i];
 var estMaxW=Math.max(26,Math.min(62,maxRatio>0?Math.min(240,rawAh*0.46)/maxRatio:58));
 var pourHeadroom=Math.round(estMaxW*0.68+(isShort?3:6));
 var top=hr.bottom+pourHeadroom,bottom=br.top-bMargin,ax=10,aw=VW-20,ah=Math.max(90,bottom-top);
 var maxBottleH=Math.min(240,ah*(isShort?0.48:0.42));
 var maxW=Math.max(26,Math.min(62,maxRatio>0?maxBottleH/maxRatio:62));
 var maxBoardW=isUltraWide?Math.min(aw,Math.max(520,Math.min(940,VW*0.86))):Math.min(aw,Math.max(420,Math.min(840,VH*1.35))),effectiveAw=Math.min(aw,maxBoardW);
 var minR=(isUltraWide&&N<=8)?1:(N>=6?2:1),maxPerRow=(isUltraWide?Math.min(10,Math.max(6,Math.ceil(N/minR))):(VH<=420?8:7));
 for(var r=minR;r<=Math.min(4,N);r++){
  var per=Math.ceil(N/r);if(per>maxPerRow&&r<Math.min(4,N))continue;
  var Ww=effectiveAw/(per*1.42+.3);
  var counts=[],base=Math.floor(N/r),ex=N%r;for(var i=0;i<r;i++)counts.push(base+(i<ex?1:0));
  var idx=0,hsum=0,rowsH=[];counts.forEach(function(cn){var m=0;for(var q=0;q<cn;q++)m=Math.max(m,ratio[idx+q]);idx+=cn;rowsH.push(m);hsum+=m+.42+.3;});
  var Wh=ah/hsum,W=Math.min(Ww,Wh,maxW);
  if(!best||W>best.W*1.05)best={W:W,counts:counts,rowsH:rowsH};
 }
 if(!best){
  for(var r=1;r<=Math.min(4,N);r++){
   var per=Math.ceil(N/r),Ww=effectiveAw/(per*1.42+.3);
   var counts=[],base=Math.floor(N/r),ex=N%r;for(var i=0;i<r;i++)counts.push(base+(i<ex?1:0));
   var idx=0,hsum=0,rowsH=[];counts.forEach(function(cn){var m=0;for(var q=0;q<cn;q++)m=Math.max(m,ratio[idx+q]);idx+=cn;rowsH.push(m);hsum+=m+.42+.3;});
   var Wh=ah/hsum,W=Math.min(Ww,Wh,maxW);
   if(!best||W>best.W*1.05)best={W:W,counts:counts,rowsH:rowsH};
  }
 }
 var W=best.W,gap=W*.42,lift=W*.42,rowGap=W*.35,blockH=0;best.rowsH.forEach(function(h){blockH+=h*W+lift+rowGap;});blockH-=rowGap;
 var y0=top+(ah-blockH)/2,idx=0;
 best.counts.forEach(function(cn,ri){
  var rh=best.rowsH[ri]*W,rowW=cn*W+(cn-1)*gap,x0=VW/2-rowW/2+W/2,baseY=y0+lift+rh;
  for(var q=0;q<cn;q++){var b=B[idx++];b.geom=buildGeom(W,b.cap,b.small);b.rest.x=x0+q*(W+gap);b.rest.y=baseY;b.row=ri;if(snap||b.isNew){b.pose.x=b.rest.x;b.pose.y=b.rest.y;b.pose.a=0;}b.isNew=false;}
  y0+=rh+lift+rowGap;
 });
 G.lay={W:W,gap:gap};
}

/* ================= LEVEL FLOW ================= */
function show(id){['loading','home','areas','game'].forEach(function(s){$(s).classList.toggle('hidden',s!==id);});G.screen=id;if(id!=='game'){$('hand').classList.add('hidden');$('tutText').classList.add('hidden');}}
function fadeTo(fn){var f=$('fade');f.classList.add('on');setTimeout(function(){fn();requestAnimationFrame(function(){f.classList.remove('on');});},260);}
function startLevel(targetLvl){
 var L=(typeof targetLvl==='number'&&targetLvl>=1)?targetLvl:(G.curLvl||S.lvl||1);
 G.curLvl=L;
 var d=genLevel(L);
 G.p=d.p;G.bottles=d.bottles.map(function(b){return newBottle(b.cap,b.units,false);});
 G.sel=null;G.pours=[];G.undo=[];G.moves=0;G.won=false;G.over=false;G.extra=0;G.parts=[];G.endT=-1;G.winT=-1;
 G.tut=L===1?0:-1;
 show('game');updateHUD();
 $('gChapter').textContent='Sort all colors';
 $('lvlCard').classList.toggle('hard',G.p.hard);
 computeLayout(true);
 G.bottles.forEach(function(b,i){b.scale=0;b.sv=0;b.popDelay=i*.035;});
 if(G.p.hidden&&!S.seen.hidden){S.seen.hidden=1;save();setTimeout(function(){popup({title:'Hidden Layers',html:bottlePic('hidden')+'Some layers are face-down.<div class="sub">A hidden color turns over automatically when it reaches the top of its bottle.</div>',buttons:[{t:'Got it',fn:function(){}}]});},500);}
 else if(G.p.tall&&!S.seen.tall){S.seen.tall=1;save();setTimeout(function(){popup({title:'Tall Bottles',html:bottlePic('tall')+'These bottles hold more layers.<div class="sub">Fill each bottle to the top with one color to complete it.</div>',buttons:[{t:'Got it',fn:function(){}}]});},500);}
 else if(G.p.hard){var bn=$('banner');bn.innerHTML='<div>Tricky Sort</div>';bn.classList.remove('hidden');setTimeout(function(){bn.classList.add('hidden');},2000);tone(520,.18,'sine',.1,0,780);}
}
function updateHUD(){$('gLevel').textContent=G.curLvl||S.lvl;$('gCoins').textContent=S.coins;updBoosters();}
function updBoosters(){['undo','shuffle','bottle'].forEach(function(k){var el=$('b'+k[0].toUpperCase()+k.slice(1)),bd=el.querySelector('.badge'),n=S.boost[k]||0;bd.textContent=n>0?n:'+';bd.classList.toggle('plus',n<=0);});
 $('bUndo').classList.toggle('dis',!G.undo.length);$('bBottle').classList.toggle('dis',G.extra>=2);}
function toast(msg){var t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(function(){t.classList.remove('show');},1600);}

/* ================= INPUT ================= */
function hitBottle(x,y){
 var best=null,bd=1e9;
 G.bottles.forEach(function(b){if(!b.geom)return;var g=b.geom,hw=g.W/2+G.lay.gap/2,top=b.rest.y-g.totalH-liftH(b)-8,bot=b.rest.y+12;
  if(Math.abs(x-b.rest.x)<=hw&&y>=top&&y<=bot){var d=Math.abs(x-b.rest.x);if(d<bd){bd=d;best=b;}}});
 return best;
}
cv.addEventListener('pointerdown',function(e){
 initAudio();
 if(G.screen!=='game'||G.modal||G.won||G.over)return;
 var b=hitBottle(e.clientX,e.clientY);
 if(!b){if(G.sel){G.sel=null;sDrop();}return;}
 tapBottle(b);
});
function tapBottle(b){
 if(G.tut>=0&&G.tut<6){var step=TUT[Math.floor(G.tut/2)],want=G.bottles[step[G.tut%2]];if(b!==want&&!(G.sel===b)){b.shake=.35;sError();return;}}
 if(!G.sel){
  if(b.locked)return;
  if(!b.units.length||b.complete){b.shake=.3;sError();return;}
  G.sel=b;sSelect();vib(8);if(G.tut>=0)G.tut=G.tut%2===0?G.tut+1:G.tut;return;
 }
 if(b===G.sel){G.sel=null;sDrop();if(G.tut>=0&&G.tut%2===1)G.tut--;return;}
 if(b.locked){return;}
 if(canPour(G.sel,b)){startPour(G.sel,b);}
 else{var s=G.sel;G.sel=null;s.shake=.4;sError();vib([10,40,10]);}
}

/* ================= POURING ================= */
function startPour(s,t){
 var run=topRun(s),amt=Math.min(run,t.cap-t.units.length),col=s.units[s.units.length-1].c;
 G.undo.push(snapshot());if(G.undo.length>60)G.undo.shift();
 var srcBefore=s.vis.map(function(o){return {c:o.c,v:o.v,h:o.h};}),srcVol=srcBefore.reduce(function(a,u){return a+u.v;},0);
 var t0vol=t.units.length;
 for(var i=0;i<amt;i++)t.units.push(s.units.pop());
 var revealed=false;if(s.units.length&&s.units[s.units.length-1].h){s.units[s.units.length-1].h=false;revealed=true;}
 var comp=isComplete(t);
 G.moves++;
 var dir=s.rest.x<=t.rest.x?1:-1;
 var lh=liftH(s);
 var p={s:s,t:t,col:col,amt:amt,dir:dir,tm:0,m:.32,pd:.42+amt*.18,r:.32,a0:lipAngle(s.geom,srcVol,dir),a1:lipAngle(s.geom,srcVol-amt,dir),start:{x:s.pose.x,y:s.pose.y-s.lift*lh,a:s.pose.a},srcBefore:srcBefore,comp:comp,revealed:revealed,f0:t0vol/t.cap,f1:(t0vol+amt)/t.cap,snd:false,end:null,dropT:0};
 s.pose.y=p.start.y;s.lift=0;s.lv=0;s.locked++;t.locked++;s.pouring=p;
 t.vis.push({c:col,v:0,h:false});
 G.pours.push(p);G.sel=null;
 if(G.tut>=0){G.tut++;if(G.tut>=6)G.tut=-1;}
 updBoosters();
}
function ease(k){return k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;}
function smooth(k){return k*k*(3-2*k);}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function pourPoint(p){var tg=p.t,g=tg.geom;return {x:tg.pose.x-p.dir*g.W*.03,y:tg.pose.y-g.totalH-g.W*.34};}
function baseFromLip(s,P,a,dir){var g=s.geom,lx=dir*g.nw/2,ly=g.yTop,c=Math.cos(a),sn=Math.sin(a);return {x:P.x-(lx*c-ly*sn),y:P.y-(lx*sn+ly*c)};}
function setSrcVis(p,q){var v=p.srcBefore.map(function(o){return {c:o.c,v:o.v,h:o.h};}),rem=q;for(var i=v.length-1;i>=0&&rem>0;i--){var d=Math.min(v[i].v,rem);v[i].v-=d;rem-=d;}p.s.vis=v.filter(function(o){return o.v>.0005;});}
function updPour(p,dt){
 p.tm+=dt;var s=p.s,tg=p.t,tm=p.tm,P=pourPoint(p),e;
 var kt=clamp((tm-p.m-.02)/p.pd,0,1);
 if(tm<p.m){var k=ease(tm/p.m);e=baseFromLip(s,P,p.a0,p.dir);s.pose.x=p.start.x+(e.x-p.start.x)*k;s.pose.y=p.start.y+(e.y-p.start.y)*k-Math.sin(k*Math.PI)*s.geom.W*.12;s.pose.a=p.start.a+(p.a0-p.start.a)*k;}
 else if(tm<p.m+p.pd){
  if(!p.snd){p.snd=true;sPour(p.pd+.05,p.f0,p.f1);}
  var k2=(tm-p.m)/p.pd,ke=smooth(k2),a=p.a0+(p.a1-p.a0)*ke;e=baseFromLip(s,P,a,p.dir);s.pose.x=e.x;s.pose.y=e.y;s.pose.a=a;setSrcVis(p,p.amt*ke);p.end={x:e.x,y:e.y,a:a};
  tg.wob=Math.min(1,tg.wob+dt*3.5);
  p.dropT-=dt;if(p.dropT<=0&&tg.surf!=null){p.dropT=.045;spawnDrop(P.x,tg.surf,PAL[p.col],tg.geom.W);}
 }
 else if(tm<p.m+p.pd+p.r){
  setSrcVis(p,p.amt);if(!p.end)p.end={x:s.pose.x,y:s.pose.y,a:s.pose.a};
  var k3=ease((tm-p.m-p.pd)/p.r);s.pose.x=p.end.x+(s.rest.x-p.end.x)*k3;s.pose.y=p.end.y+(s.rest.y-p.end.y)*k3-Math.sin(k3*Math.PI)*s.geom.W*.10;s.pose.a=p.end.a*(1-k3);
 }
 else{finishPour(p);return true;}
 var fillK=Math.sin(kt*Math.PI*0.5);
 var last=tg.vis[tg.vis.length-1];if(last)last.v=p.amt*fillK;
 return false;
}
function finishPour(p){
 var s=p.s,t=p.t;s.pouring=null;s.pose.a=0;s.locked--;t.locked--;
 syncVis(s);syncVis(t);
 if(p.revealed){sReveal();var g=s.geom;for(var i=0;i<10;i++)G.parts.push({type:'spark',x:s.rest.x+(Math.random()-.5)*g.iw,y:s.surf!=null?s.surf:s.rest.y-g.W,vx:(Math.random()-.5)*60,vy:-Math.random()*80-20,life:.7,max:.7,size:g.W*.12,col:'#fff'});}
 if(p.comp){t.complete=true;t.units.forEach(function(u){u.h=false;});t.corkY=-36;completeFX(t);}
}
function completeFX(b){
 b.fx=0.9;b.sv=1.35;sComplete();vib(25);
 var g=b.geom,topY=b.rest.y-g.totalH,bCol=(b.units&&b.units[0])?PAL[b.units[0].c]:'#FFB800';
 G.parts.push({type:'ring',x:b.pose.x,y:topY+g.W*0.06,r:g.W*0.16,maxR:g.W*0.82,vr:g.W*1.5,w:2.5,life:0.45,max:0.45,col:'#FFD043'});
 for(var s=0;s<12;s++){
  var ang=-Math.PI*0.86+(s/11)*Math.PI*0.72+(Math.random()-0.5)*0.2;
  var spd=g.W*(1.0+Math.random()*1.4);
  var col=s%3===0?'#FFFFFF':(s%3===1?'#FFD043':bCol);
  G.parts.push({type:'spark',x:b.pose.x+(Math.random()-0.5)*g.W*0.14,y:topY+(Math.random()-0.5)*g.W*0.08,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd,grav:140,life:0.65+Math.random()*0.25,max:0.8,size:g.W*(0.07+Math.random()*0.04),col:col,ph:Math.random()*6});
 }
}

/* ================= BOOSTERS ================= */
function busy(){return G.pours.length>0||G.won||G.modal;}
function useBooster(k){
 initAudio();if(G.screen!=='game'||G.won||G.modal)return;
 if(G.pours.length){toast('Wait for the move to finish');return;}
 if(k==='undo'&&!G.undo.length){toast('Nothing to undo');sError();return;}
 if(k==='bottle'&&G.extra>=2){toast('No more room for bottles');sError();return;}
 if((S.boost[k]||0)<=0){popupBuy(k);return;}
 var ok=k==='undo'?doUndo():k==='shuffle'?doShuffle():doBottle();
 if(ok){S.boost[k]--;save();updBoosters();}
}
function doUndo(){if(!G.undo||!G.undo.length)return false;var sn=G.undo.pop();G.sel=null;G.bottles.forEach(function(b,i){b.units=(sn[i]||[]).map(function(u){return {c:u.c,h:u.h};});b.complete=false;checkComplete(b);syncVis(b);b.wob=.6;});tone(600,.15,'sine',.12,0,350);G.over=false;setTimeout(checkEnd,90);return true;}
function doShuffle(){
 var idx=[],pool=[];G.bottles.forEach(function(b,i){if(!b.complete&&b.units.length){idx.push(i);b.units.forEach(function(u){pool.push(u.c);});}});
 if(idx.length<2){toast('Nothing to shuffle');return false;}
 var rng=Math.random,B=G.bottles;
 for(var att=0;att<60;att++){
  var pl=shuf(pool.slice(),rng),q=0,trial=B.map(function(b,i){if(idx.indexOf(i)<0)return b.units.map(function(u){return u.c;});var a=[];for(var j=0;j<b.units.length;j++)a.push(pl[q++]);return a;});
  if(solve(trial,B.map(function(b){return b.cap;}),B.map(function(b){return b.small;}),12000)){
   G.undo.push(snapshot());
   idx.forEach(function(i){var b=B[i];b.units=trial[i].map(function(c,j){return {c:c,h:b.units[j].h&&j<trial[i].length-1};});b.units[b.units.length-1].h=false;checkComplete(b);syncVis(b);b.fx=.7;b.wob=1;});
   G.sel=null;sWhoosh();G.over=false;
   G.bottles.forEach(function(b){if(b.complete&&b.fx>0)completeFX(b);});
   setTimeout(checkEnd,90);
   return true;}
 }
 toast("Can't shuffle right now");return false;
}
function doBottle(){var c=Math.max(2,Math.floor(G.p.cap/2)),b=newBottle(c,[],true);b.isNew=true;b.scale=0;b.sv=0;G.bottles.push(b);G.extra++;G.sel=null;computeLayout(false);tone(500,.25,'sine',.14,0,1200);G.over=false;setTimeout(function(){checkEnd();},420);return true;}

/* ================= END CHECKS ================= */
function checkEnd(){
 if(G.won)return;
 if(allDone()){G.won=true;G.winT=.6;G.sel=null;return;}
 if(!hasUseful()){G.over=true;G.endT=.7;}
}
function winCelebrate(){
 sWin();vib([30,60,30]);
 for(var i=0;i<90;i++){var left=i%2===0;G.parts.push({type:'conf',x:left?-10:VW+10,y:VH*.35+Math.random()*VH*.2,vx:(left?1:-1)*(260+Math.random()*420),vy:-300-Math.random()*500,life:3,max:3,size:6+Math.random()*7,col:PAL[i%PAL.length],rot:Math.random()*6,vr:(Math.random()-.5)*14});}
 setTimeout(popupWin,720);
}

/* ================= POPUPS ================= */
function popup(o){
 var p=$('panel');p.className='panel '+(o.cls||'');p.innerHTML='';
 var tt=document.createElement('div');tt.className='ptitle ol olb'+(o.cls==='bad'?' olr':'');if(o.cls==='bad')tt.style.setProperty('--navy','#7c0e0e');tt.textContent=o.title;p.appendChild(tt);
 if(o.close){var x=document.createElement('button');x.className='close-x';x.innerHTML=ICON.x;x.onclick=function(){sClick();closePopup();o.close();};p.appendChild(x);}
 var body=document.createElement('div');body.className='pbody';body.innerHTML=o.html;p.appendChild(body);
 var bw=document.createElement('div');bw.className='pbtns';
 (o.buttons||[]).forEach(function(b){var btn=document.createElement('button');btn.className='btn ol '+(b.cls||'');btn.innerHTML=b.t;if(b.dis)btn.disabled=true;btn.onclick=function(){if(btn.disabled)return;sClick();if(!b.keep)closePopup();if(b.fn)b.fn(btn);};bw.appendChild(btn);});
 p.appendChild(bw);var md=$('modal');md.setAttribute('role','dialog');md.setAttribute('aria-modal','true');md.setAttribute('aria-label',o.title);md.classList.remove('hidden');G.modal=true;if(o.after)o.after(p);
 var first=p.querySelector('.pbtns .btn:not(:disabled)')||p.querySelector('.close-x');if(first&&first.focus)try{first.focus({preventScroll:true});}catch(e){try{first.focus();}catch(e2){}}
}
function closePopup(){$('modal').classList.add('hidden');G.modal=false;$('modal').removeAttribute('aria-label');}
function popupWin(){
 var cur=G.curLvl||S.lvl;
 var isFirst=!S.maxLvl||cur>=S.maxLvl;
 var fullReward=(G.p.hard?50:20)+5*Math.floor(cur/10);
 var reward=isFirst?fullReward:5;
 var subTxt=isFirst?('Level '+cur+' cleanly sorted!'):('Level '+cur+' replayed! <span style="opacity:.82;font-size:.88em">(Replay bonus)</span>');
 popup({title:'Level '+cur+' Complete',html:'<img class="portrait" src="'+IMG.brand+'"><div class="big">'+CHEERS[cur%CHEERS.length]+'</div><div class="sub">'+subTxt+'</div><div class="reward"><i class="coin"></i>+'+reward+'</div>',
  buttons:[{t:'Next level',keep:true,fn:function(btn){claim(reward,btn,false);}},{t:ICON.home.replace('<svg','<svg style="width:1.1em;height:1.1em"')+' Home',cls:'blue small',keep:true,fn:function(btn){claim(reward,btn,true);}},{t:ICON.grid.replace('<svg','<svg style="width:1.1em;height:1.1em"')+' All levels',cls:'blue small',keep:true,fn:function(btn){claim(reward,btn,false,true);}}]});
}
function claim(reward,btn,home,levels){
 if(G.claiming)return;G.claiming=true;
 var r=btn.getBoundingClientRect(),dst=$('gCoins').getBoundingClientRect();
 flyCoins(r.left+r.width/2,r.top,dst.left+dst.width/2,dst.top+dst.height/2,Math.min(10,Math.ceil(reward/5)),reward,function(){
  var done=G.curLvl||S.lvl;
  var isFirst=!S.maxLvl||done>=S.maxLvl;
  if(!S.maxLvl||done>=S.maxLvl)S.maxLvl=done+1;
  if(done>=S.lvl)S.lvl=done+1;
  G.curLvl=done+1;
  save();G.claiming=false;closePopup();
  setTimeout(function(){
   if(done%10===0&&isFirst&&!levels&&!home)popupArea(done);
   else if(levels)openAreas();
   else if(home)goHome();
   else fadeTo(function(){startLevel(done+1);});
  },250);
 });
}
function flyCoins(x0,y0,x1,y1,n,total,cb){
 var fx=$('fx'),got=0,per=Math.floor(total/n),rem=total-per*n,start=S.coins;
 for(var i=0;i<n;i++)(function(i){
  var c=document.createElement('i');c.className='coin flycoin';fx.appendChild(c);
  var cx=x0+(Math.random()-.5)*120,cy=y0-40-Math.random()*60,t0=performance.now()+i*70,dur=650;
  (function step(now){var k=(now-t0)/dur;if(k<0){c.style.transform='translate('+x0+'px,'+y0+'px) scale(0)';requestAnimationFrame(step);return;}
   if(k>=1){c.remove();got++;S.coins+=per+(got===n?rem:0);var v=$('gCoins');v.textContent=S.coins;$('hCoins').textContent=S.coins;v.classList.remove('bump');void v.offsetWidth;v.classList.add('bump');sCoin();if(got===n){save();cb&&cb();}return;}
   var e=k*k,x=(1-k)*(1-k)*x0+2*(1-k)*k*cx+k*k*x1,y=(1-k)*(1-k)*y0+2*(1-k)*k*cy+k*k*y1;c.style.transform='translate('+(x-16)+'px,'+(y-16)+'px) scale('+(1-e*.35)+')';requestAnimationFrame(step);})(performance.now());
 })(i);
}
function popupNoMoves(){
 sLose();var bn=S.boost.bottle||0,canB=G.extra<2,btns=[];
 if(canB){if(bn>0)btns.push({t:ICON.bottle.replace('<svg','<svg style="width:1.2em;height:1.2em"')+' Add Bottle (x'+bn+')',fn:function(){useBooster('bottle');}});
  else btns.push({t:'+1 Bottle &nbsp;<i class="coin"></i>'+PRICE.bottle,dis:S.coins<PRICE.bottle,fn:function(){S.coins-=PRICE.bottle;save();updateHUD();doBottle();updBoosters();}});}
 if(G.undo.length&&(S.boost.undo||0)>0)btns.push({t:'Undo (x'+S.boost.undo+')',cls:'blue',fn:function(){useBooster('undo');}});
 btns.push({t:'Restart level',cls:'blue',fn:function(){retry();}});
 popup({title:'No More Moves',cls:'bad',html:bottlePic('n')+'Every bottle is blocked.<div class="sub">'+(canB?'Add a small bottle or undo a move to keep going.':'Undo a move or restart. There is no timer and no penalty.')+'</div>',buttons:btns});
}
function retry(){G.over=false;if(G.modal)closePopup();fadeTo(startLevel);}
function updGift(){var dot=$('hGiftDot'),t=$('hGiftTxt');if(!dot&&!t)return;var r=giftReady();if(dot)dot.classList.toggle('hidden',!r);if(t)t.textContent=r?'Daily gift':'Gift claimed';}
function popupGift(){
 var ready=giftReady();
 popup({title:'Daily Gift',html:'<div class="gift-box">'+ICON.gift.replace('<svg','<svg style="width:64%;height:64%"')+'</div>'+(ready?'A daily gift is waiting on the shelf.<div class="reward"><i class="coin"></i>+'+GIFT_COINS+'</div><div class="sub">One free gift each day. No ads, no purchases, ever.</div>':'You already collected today\'s gift.<div class="sub">Visit again tomorrow for another '+GIFT_COINS+' coins.</div>'),
  buttons:ready?[{t:'Collect <i class="coin"></i> '+GIFT_COINS,fn:function(){S.coins+=GIFT_COINS;S.giftDay=todayKey();save();updHome();updGift();sCoin();toast('+'+GIFT_COINS+' coins added');}}]:[{t:'Back to the shelf',cls:'blue'}],close:function(){}});
}
function popupBuy(k){
 var names={undo:'Undo',shuffle:'Shuffle',bottle:'Extra Bottle'};
 var desc={undo:'Take back your last move. Store in inventory or use immediately.',shuffle:'Mix up all unsorted colors on the shelves.',bottle:'Add a small empty bottle to give you breathing room.'};
 var price=PRICE[k], canAfford=S.coins>=price;
 var canUseNow=false;
 if(k==='undo') canUseNow=G.undo&&G.undo.length>0;
 else if(k==='bottle') canUseNow=G.extra<2;
 else if(k==='shuffle'){var cnt=0;G.bottles.forEach(function(b){if(!b.complete&&b.units.length)cnt++;});canUseNow=cnt>=2;}
 
 var btns=[];
 btns.push({
  t:'Add to Inventory (+1) &nbsp;<i class="coin"></i>'+price,
  dis:!canAfford,
  fn:function(){
   S.coins-=price;
   S.boost[k]=(S.boost[k]||0)+1;
   save();updateHUD();updBoosters();sCoin();
   toast('+1 '+names[k]+' added to inventory!');
  }
 });
 if(canUseNow){
  btns.push({
   t:'Buy & Use Now &nbsp;<i class="coin"></i>'+price,
   cls:'blue',
   dis:!canAfford,
   fn:function(){
    S.coins-=price;
    save();updateHUD();sCoin();
    if(k==='undo')doUndo();
    else if(k==='shuffle')doShuffle();
    else if(k==='bottle')doBottle();
    updBoosters();
    toast(names[k]+' used!');
   }
  });
 }
 popup({
  title:names[k],
  html:'<div class="booster-art">'+ICON[k].replace('<svg','<svg style="width:56%;height:56%"')+'</div>'+desc[k]+'<div class="sub">Coins available: <i class="coin"></i> '+S.coins+'</div>',
  buttons:btns,
  close:function(){}
 });
}
function popupSettings(inGame){
 var row=function(id,lbl,sub,on){return '<div class="set-row"><span>'+lbl+'<small>'+sub+'</small></span><button class="tgl'+(on?' on':'')+'" id="'+id+'" aria-label="'+lbl+'"></button></div>';};
 var btns=[];
 if(inGame){btns.push({t:ICON.home.replace('<svg','<svg style="width:1.1em;height:1.1em"')+' Back home',cls:'blue',fn:function(){leaveLevel(goHome);}});
  btns.push({t:ICON.grid.replace('<svg','<svg style="width:1.1em;height:1.1em"')+' Select level',cls:'blue',fn:function(){leaveLevel(openAreas);}});
  btns.push({t:'Restart this level',cls:'red',fn:function(){restartLevelConfirm(function(){fadeTo(function(){startLevel(G.curLvl||S.lvl);});});}});}
 var canVib = typeof navigator !== 'undefined' && 'vibrate' in navigator && ('ontouchstart' in window || (navigator.maxTouchPoints > 0));
 var html=row('tSnd','Sound','Sort, sparkle and button effects',S.snd)+row('tMus','Music','Gentle, generated ambience',S.mus)+(canVib?row('tVib','Haptics','A soft tap on supported devices',S.vib):'')
 +'<div class="set-row"><span>How to play<small>Rules, boosters and hidden layers</small></span><button class="btn blue small mini" id="sHow">Open</button></div>'
 +'<div class="set-row"><span>Saved progress<small>Stored on this device only</small></span><button class="btn blue small mini" id="sReset">Reset</button></div>';
 popup({title:'Settings',html:html,buttons:btns,close:function(){},
  after:function(p){
   var tgls=[['tSnd','snd'],['tMus','mus']];
   if(canVib)tgls.push(['tVib','vib']);
   tgls.forEach(function(a){var el=p.querySelector('#'+a[0]);if(el)el.onclick=function(){S[a[1]]=S[a[1]]?0:1;el.classList.toggle('on',!!S[a[1]]);save();setAudioPrefs();sClick();if(a[1]==='vib')vib(30);};});
   var bind=function(id,fn){var el=p.querySelector('#'+id);if(el)el.onclick=function(ev){ev.preventDefault();sClick();closePopup();setTimeout(fn,110);};};
   bind('sHow',popupHow);bind('sReset',popupReset);
  }});
}
function restartLevelConfirm(fn){
 if(G.moves>0&&!G.won){popup({title:'Restart this level?',cls:'bad',html:'Your bottles will reset back to the start.<div class="sub">Reset all moves and try a fresh approach. There is no penalty.</div>',buttons:[{t:'Keep sorting',cls:'blue'},{t:'Restart',cls:'red',fn:fn||retry}]});}
 else if(fn)fn();else retry();
}
function leaveLevel(fn){
 if(G.moves>0&&!G.won){popup({title:'Leave this level?',cls:'bad',html:'Your bottles will start fresh next time.<div class="sub">Your unlocked levels and coins are kept. There is no penalty.</div>',buttons:[{t:'Keep sorting',cls:'blue'},{t:'Leave level',cls:'red',fn:fn||goHome}]});}
 else if(fn)fn();else goHome();
}
function popupArea(doneLvl){
 var m = Math.floor(doneLvl / 10);
 S.coins += 100; save(); updHome();
 popup({
   title: 'Milestone ' + m + ' Complete!',
   html: '<img class="portrait" src="' + IMG.brand + '"><div class="big">Milestone ' + m + ' Complete!</div><div class="sub">You cleanly sorted Levels ' + (doneLvl - 9) + '&ndash;' + doneLvl + '!</div><div class="reward"><i class="coin"></i>+100 Coins</div><div class="sub" style="margin-top:10px">Next: <b>Milestone ' + (m + 1) + '</b> (Level ' + (doneLvl + 1) + ')</div>',
   buttons: [
     { t: 'Play Level ' + (doneLvl + 1), fn: function(){ fadeTo(function(){ startLevel(doneLvl + 1); }); } },
     { t: ICON.grid.replace('<svg','<svg style="width:1.1em;height:1.1em"') + ' Level Select', cls: 'blue small', fn: function(){ openAreas(); } }
   ]
 });
}
var LEGAL_META='<div class="meta">Color Sort v1.0 &middot; last updated 2026</div>';
function popupPrivacy(){
 popup({title:'Privacy',html:'<div class="legal">'
 +'<div class="note"><b>The short version:</b> your progress stays on your device. Color Sort collects no personal data.</div>'
 +'<h3>What is stored</h3><p>Your current level, coins, boosters and sound settings are saved in your browser&rsquo;s local storage under a single key. This is used only to continue your game.</p>'
 +'<h3>What we collect</h3><p>Nothing. There are no accounts, sign-ins, names, email addresses, analytics, advertising identifiers, tracking pixels or cookies. The game makes no network requests after it has loaded.</p>'
 +'<h3>Third parties</h3><p>No third-party services are used inside the game. The display font is embedded in the game file. If you play through a platform or store, that platform&rsquo;s own privacy policy may also apply to your use of its service.</p>'
 +'<h3>Children</h3><p>Color Sort is suitable for all ages and contains no chat, user content, advertising or purchases. Because no personal information is collected, there is nothing for a parent or guardian to request or delete from us.</p>'
 +'<h3>Your choices</h3><p>Clearing site data in your browser removes your saved progress. Because we hold no personal data, no deletion request is necessary.</p>'
 +'<h3>Changes</h3><p>If this policy changes, the updated version will appear here.</p>'
 +LEGAL_META+'</div>',buttons:[{t:'Close',cls:'blue'}],close:function(){}});
}
function popupTerms(){
 popup({title:'Terms of Use',html:'<div class="legal">'
 +'<h3>Playing Color Sort</h3><p>Color Sort is provided free for personal entertainment. You may play it in your browser for as long as you like. You may not sell, redistribute, re-upload, bundle or sublicense the game file or its artwork, audio or code without prior written permission.</p>'
 +'<h3>Original content</h3><p>All illustrations, writing, sound and level generation in Color Sort are original works created for this game and are protected by copyright. Color Sort is an independent game and is not affiliated with, endorsed by or sponsored by any other game, publisher or platform. Any third-party names remain the property of their owners.</p>'
 +'<h3>Game items</h3><p>Coins and boosters are fictional in-game items with no cash value. They cannot be bought, sold, exchanged or transferred. The game contains no real-money purchases and no advertising.</p>'
 +'<h3>Saved progress</h3><p>Progress is stored in your browser. It can be lost if you clear site data, use private browsing, or change browser or device. Level generation is deterministic, but no guarantee of progress retention is made.</p>'
 +'<h3>No warranty</h3><p>The game is provided as is and without warranties of any kind. To the extent permitted by law, the publisher is not liable for any loss arising from use of, or inability to use, the game.</p>'
 +'<h3>Changes</h3><p>These terms may be updated with future versions of the game.</p>'
 +LEGAL_META+'</div>',buttons:[{t:'Close',cls:'blue'}],close:function(){}});
}
function popupAbout(){
 var yr=new Date().getFullYear();
 popup({title:'About',html:'<div class="legal">'
 +'<h3>Color Sort</h3><p>A calm bottle sorting puzzle about sorting colors into matching bottles and taking your time.</p>'
 +'<p>Every level is generated by an original algorithm in your browser and checked so that it can be completed. There are no timers, no ads and no purchases.</p>'
 +'<h3>Credits</h3><p>Design, illustration, level generation and audio were created for Color Sort. Display type: <b>Fredoka</b> &mdash; Copyright 2021 The Fredoka Project Authors, used under the SIL Open Font License 1.1. The full licence text is available at openfontlicense.org.</p>'
 +'<h3>Original work</h3><p>All artwork, writing and audio are original creations. Color Sort is not affiliated with, endorsed by or sponsored by any other game, publisher or platform. All trademarks belong to their respective owners.</p>'
 +'<p>&copy; '+yr+' Color Sort. All rights reserved.</p>'
 +LEGAL_META+'</div>',buttons:[{t:'Close',cls:'blue'}],close:function(){}});
}
function popupHow(){
 popup({title:'How to Play',html:'<div class="how">'
 +'<div class="how-step"><b>1</b><div>Tap a bottle to lift it, then tap a second bottle to sort.</div></div>'
 +'<div class="how-step"><b>2</b><div>Colors only land on the same color, or into an empty bottle. Matching layers transfer together.</div></div>'
 +'<div class="how-step"><b>3</b><div>Fill every bottle with one color to finish the level. No timer, so plan calmly.</div></div>'
 +'<div class="how-tips"><span><b>Undo</b>take back a move</span><span><b>Shuffle</b>remix the colors</span><span><b>+ Bottle</b>extra breathing room</span></div>'
 +'<p class="sub" style="text-align:left;margin-top:10px">Layers marked <b>?</b> are face-down until they reach the top. Coins are earned by completing levels, and the daily gift is always free.</p>'
 +'</div>',buttons:[{t:'Start sorting',fn:function(){}}],close:function(){}});
}
function popupReset(){
 popup({title:'Reset Progress?',cls:'bad',html:'This erases your level, coins, boosters and hidden-layer tips from this browser.<div class="sub">It cannot be undone. No account data is affected because there is none.</div>',buttons:[{t:'Keep my progress',cls:'blue'},{t:'Erase everything',cls:'red',fn:function(){try{localStorage.removeItem(SKEY);localStorage.removeItem('color-sort-data');localStorage.removeItem('cozypour_save_v1');}catch(e){}S.lvl=1;S.coins=300;S.boost={undo:3,shuffle:1,bottle:1};S.seen={};S.giftDay='';save();goHome();setTimeout(function(){popupHow();},500);toast('Progress reset');}}]});
}

/* ================= HOME / AREAS ================= */
function goHome(cb){fadeTo(function(){show('home');updHome(true);G.bottles=[];G.pours=[];if(cb)setTimeout(cb,350);});}

function updHomeBg(){
  var isWide = window.innerWidth > window.innerHeight;
  var bg = (isWide && IMG.heroWide) ? IMG.heroWide : IMG.hero;
  var el = $('homeBg');
  if (el && bg) el.style.backgroundImage = 'url(' + bg + ')';
}

function updHome(newLine){
 updHomeBg();
 var curLvl=G.curLvl||S.lvl||1;
 $('hCoins').textContent=S.coins;updGift();
 var p=levelParams(curLvl);$('playLbl').textContent='Level '+curLvl;$('hPlay').classList.toggle('hard',p.hard);$('hardTag').classList.toggle('hidden',!p.hard);
}
function openAreas(){
 var list = $('areasList'); list.innerHTML = '';
 var maxUnlocked = S.maxLvl || S.lvl || 1;
 var curLvl = G.curLvl || S.lvl || 1;
 $('lvlSubTitle').textContent = 'Unlocked up to Level ' + maxUnlocked;

 var totalToShow = Math.max(50, Math.ceil((maxUnlocked + 5) / 10) * 10);
 var targetTile = null;

 var grid = document.createElement('div');
 grid.className = 'lvl-grid';

 for (var lvl = 1; lvl <= totalToShow; lvl++) {
  var activeLvl = G.curLvl || S.lvl || 1;
  var isCur = (lvl === activeLvl);
  var isDone = (lvl < maxUnlocked);
  var isLocked = (lvl > maxUnlocked);
  var isHard = levelParams(lvl).hard;

  var btn = document.createElement('button');
  btn.className = 'lvl-tile ' + (isCur ? 'cur' : isDone ? 'done' : isLocked ? 'locked' : 'open') + (isHard ? ' tricky' : '');
  btn.setAttribute('aria-label', 'Level ' + lvl + (isCur ? ' Current' : isDone ? ' Complete' : isLocked ? ' Locked' : ' Unlocked') + (isHard ? ' Tricky' : ''));

  if (isCur) {
   btn.innerHTML = '<span class="num">' + lvl + '</span><span class="cur-badge">Play</span>';
   targetTile = btn;
  } else if (isDone) {
   btn.innerHTML = '<span class="num">' + lvl + '</span><span class="lvl-chk">✓</span>';
  } else if (isLocked) {
   btn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 5a3 3 0 0 1 6 0v3H9V7z" fill="currentColor"/></svg><span class="num" style="opacity:.55;font-size:.82em">' + lvl + '</span>';
  } else {
   btn.innerHTML = '<span class="num">' + lvl + '</span><span class="cur-badge">Open</span>';
  }

  (function(L, locked){
   btn.onclick = function(){
    if (locked) { sError(); toast('Complete Level ' + maxUnlocked + ' first'); return; }
    sClick();
    fadeTo(function(){ startLevel(L); });
   };
  })(lvl, isLocked);

  grid.appendChild(btn);
 }

 list.appendChild(grid);
 show('areas');
 if (targetTile) {
  setTimeout(function(){
   targetTile.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, 100);
 }
}

/* ================= PARTICLES ================= */
function spawnDrop(x,y,col,W){for(var i=0;i<2;i++)G.parts.push({type:'drop',x:x+(Math.random()-.5)*W*.16,y:y,vx:(Math.random()-.5)*W*2.2,vy:-W*(1.2+Math.random()*2),life:.26,max:.26,size:W*(.014+Math.random()*.018),col:col});}
function updParts(dt){
 var P=G.parts;for(var i=P.length-1;i>=0;i--){var p=P[i];p.life-=dt;if(p.life<=0){P.splice(i,1);continue;}
  if(p.type==='drop'){p.vy+=1400*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}
  else if(p.type==='conf'){p.vy+=700*dt;p.vx*=1-1.6*dt;p.vy*=1-1.2*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;}
  else if(p.type==='bubble'){p.y+=p.vy*dt;p.x+=Math.sin(T*8+p.ph)*8*dt;if(p.y<p.minY)p.life=0;}
  else if(p.type==='ring'){p.r+=(p.vr||80)*dt;if(p.w)p.w=Math.max(0.5,p.w-dt*2.5);}
  else{if(p.grav)p.vy+=p.grav*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-2.2*dt;p.vy*=1-1.6*dt;}}
}
function star4(x,y,r){ctx.beginPath();ctx.moveTo(x,y-r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.quadraticCurveTo(x,y,x,y+r);ctx.quadraticCurveTo(x,y,x-r,y);ctx.quadraticCurveTo(x,y,x,y-r);ctx.fill();}
function drawParts(){
 var isDark=document.body.classList.contains('dark');
 G.parts.forEach(function(p){var a=clamp(p.life/p.max,0,1);
  if(p.type==='drop'){ctx.globalAlpha=a*.85;ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,7);ctx.fill();ctx.fillStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.arc(p.x-p.size*.28,p.y-p.size*.28,p.size*.36,0,7);ctx.fill();}
  else if(p.type==='conf'){ctx.globalAlpha=Math.min(1,a*2);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.scale(1,Math.abs(Math.cos(p.rot*1.7))+.2);ctx.fillStyle=p.col;ctx.fillRect(-p.size/2,-p.size/3,p.size,p.size*.66);ctx.restore();}
  else if(p.type==='bubble'){ctx.globalAlpha=a*.8;ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,7);ctx.stroke();ctx.fillStyle='rgba(255,255,255,.5)';ctx.beginPath();ctx.arc(p.x-p.size*.35,p.y-p.size*.35,p.size*.25,0,7);ctx.fill();}
  else if(p.type==='ring'){
   ctx.save();ctx.globalAlpha=a*0.65;ctx.strokeStyle=p.col||'#FFD043';ctx.lineWidth=Math.max(1,(p.w||2)*a);
   ctx.beginPath();ctx.ellipse(p.x,p.y,p.r,p.r*0.32,0,0,Math.PI*2);ctx.stroke();ctx.restore();
  }
  else{
    ctx.save();
    var tw=0.72+0.28*Math.sin(p.life*28+(p.ph||0)),r=p.size*tw;
    ctx.globalAlpha=a*(isDark?0.32:0.22);ctx.fillStyle=p.col||'#FFD043';
    ctx.beginPath();ctx.arc(p.x,p.y,r*2.0,0,Math.PI*2);ctx.fill();
    if(!isDark){ctx.globalAlpha=a*0.22;ctx.fillStyle='rgba(90,55,20,1)';star4(p.x,p.y+Math.max(1,r*0.18),r);}
    ctx.globalAlpha=Math.min(1,a*1.3);ctx.fillStyle=p.col;star4(p.x,p.y,r);
    ctx.globalAlpha=a;ctx.fillStyle='#FFFFFF';star4(p.x,p.y,r*0.5);
    if(r>3.0){
     ctx.strokeStyle='rgba(255,255,255,'+(a*0.75)+')';ctx.lineWidth=Math.max(0.8,r*0.14);
     ctx.beginPath();ctx.moveTo(p.x-r*1.3,p.y);ctx.lineTo(p.x+r*1.3,p.y);ctx.moveTo(p.x,p.y-r*1.3);ctx.lineTo(p.x,p.y+r*1.3);ctx.stroke();
    }
    ctx.restore();
   }
 });ctx.globalAlpha=1;
}

/* ================= BACKGROUND ================= */
var BG=document.createElement('canvas'),bctx=BG.getContext('2d'),STARS=[],FLIES=[];
function buildBG(){
 BG.width=Math.ceil(VW*DPR);BG.height=Math.ceil(VH*DPR);var c=bctx;c.setTransform(DPR,0,0,DPR,0,0);
 var g=c.createLinearGradient(0,0,0,VH);g.addColorStop(0,'#FFFBF2');g.addColorStop(.45,'#FBF3E4');g.addColorStop(1,'#F1E2C9');c.fillStyle=g;c.fillRect(0,0,VW,VH);
 var rng=mulberry(31),S=Math.min(VW,VH);
 var sun=c.createRadialGradient(VW*.82,VH*.1,0,VW*.82,VH*.1,S*.9);sun.addColorStop(0,'rgba(253,232,178,.85)');sun.addColorStop(.45,'rgba(253,232,178,.28)');sun.addColorStop(1,'rgba(253,232,178,0)');c.fillStyle=sun;c.fillRect(0,0,VW,VH);
 var mid=c.createRadialGradient(VW/2,VH*.5,S*.15,VW/2,VH*.5,S*.95);mid.addColorStop(0,'rgba(255,255,255,.55)');mid.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=mid;c.fillRect(0,0,VW,VH);
 function leaf(x,y,len,ang,w,col){c.save();c.translate(x,y);c.rotate(ang);c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(len*.42,-w,len,0);c.quadraticCurveTo(len*.42,w,0,0);c.fill();c.restore();}
 c.save();c.globalAlpha=.30;
 leaf(-VW*.02,VH*.16,S*.34,.5,S*.11,'#8EC3A0');leaf(-VW*.03,VH*.24,S*.24,.9,S*.08,'#7FB48E');leaf(VW*.03,VH*.06,S*.22,2.5,S*.07,'#A9D3B0');
 leaf(VW*1.02,VH*.68,S*.32,-2.6,S*.1,'#8EC3A0');leaf(VW*1.01,VH*.76,S*.24,-2.9,S*.08,'#7FB48E');leaf(VW*.94,VH*.9,S*.2,-1.75,S*.06,'#A9D3B0');
 c.globalAlpha=.22;c.strokeStyle='#6E9B62';c.lineWidth=Math.max(1.4,S*.004);c.beginPath();c.moveTo(-10,VH*.12);c.bezierCurveTo(VW*.08,VH*.22,VW*.02,VH*.36,VW*.1,VH*.42);c.moveTo(VW+10,VH*.7);c.bezierCurveTo(VW*.9,VH*.78,VW*.98,VH*.86,VW*.9,VH*.94);c.stroke();
 for(var i=0;i<26;i++){var x=rng()*VW,y=rng()*VH,r=.8+rng()*1.6;c.globalAlpha=.05+rng()*.05;c.fillStyle='#8B7A5A';c.beginPath();c.arc(x,y,r,0,7);c.fill();}
 c.restore();
 var vg=c.createRadialGradient(VW/2,VH*.5,S*.35,VW/2,VH*.5,Math.max(VW,VH)*.8);vg.addColorStop(0,'rgba(120,92,54,0)');vg.addColorStop(1,'rgba(120,92,54,.14)');c.fillStyle=vg;c.fillRect(0,0,VW,VH);
 FLIES=[];for(var f=0;f<10;f++)FLIES.push({x:rng()*VW,y:VH*(.22+rng()*.6),ph:rng()*6,sp:.18+rng()*.28,r:.8+rng()*1.4});
}
function drawBG(){
 ctx.drawImage(BG,0,0,VW,VH);
 FLIES.forEach(function(f){var x=f.x+Math.sin(T*f.sp+f.ph)*46,y=f.y+Math.cos(T*f.sp*1.25+f.ph)*22,a=.1+.22*(.5+.5*Math.sin(T*1.1+f.ph*2));var g=ctx.createRadialGradient(x,y,0,x,y,f.r*9);g.addColorStop(0,'rgba(214,168,80,'+a+')');g.addColorStop(1,'rgba(214,168,80,0)');ctx.globalAlpha=1;ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,f.r*9,0,7);ctx.fill();});ctx.globalAlpha=1;
}

/* ================= BOTTLE RENDER ================= */
function mergeSegs(vis){var out=[];for(var i=0;i<vis.length;i++){var u=vis[i];if(u.v<=.0005)continue;var l=out[out.length-1];if(l&&!l.h&&!u.h&&l.c===u.c)l.v+=u.v;else out.push({c:u.c,v:u.v,h:u.h});}return out;}
function pathPts(pts){ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(var i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.closePath();}
function bottleXY(b){var sh=b.shake>0?Math.sin(b.shake*60)*b.geom.W*.08*(b.shake/.4):0;return {x:b.pose.x+sh,y:b.pose.y-b.lift*liftH(b),a:b.pose.a,sc:b.scale};}
function drawShadow(b){var g=b.geom,lf=b.pouring?1:clamp(b.lift,0,1.2),a=.3*(1-lf*.5)*clamp(b.scale,0,1);if(a<=.01)return;var w=g.W*.62*(1-lf*.2);var gr=ctx.createRadialGradient(b.rest.x,b.rest.y+g.W*.04,0,b.rest.x,b.rest.y+g.W*.04,w);gr.addColorStop(0,'rgba(104,74,40,'+a+')');gr.addColorStop(1,'rgba(104,74,40,0)');ctx.fillStyle=gr;ctx.save();ctx.translate(b.rest.x,b.rest.y+g.W*.04);ctx.scale(1,.2);ctx.translate(-b.rest.x,-(b.rest.y+g.W*.04));ctx.beginPath();ctx.arc(b.rest.x,b.rest.y+g.W*.04,w,0,7);ctx.fill();ctx.restore();}
function drawBottle(b){
 var g=b.geom,q=bottleXY(b);if(q.sc<=.01)return;
 ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.a);ctx.scale(q.sc,q.sc);
 var bg=ctx.createLinearGradient(-g.W/2,0,g.W/2,0);bg.addColorStop(0,'rgba(150,190,174,.5)');bg.addColorStop(.18,'rgba(205,232,220,.36)');bg.addColorStop(.42,'rgba(240,250,244,.3)');bg.addColorStop(.7,'rgba(205,232,220,.32)');bg.addColorStop(1,'rgba(150,190,174,.46)');
 pathPts(g.outer);ctx.fillStyle=bg;ctx.fill();
 ctx.restore();
 drawLiquid(b,q.x,q.y,q.a,q.sc);
 ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.a);ctx.scale(q.sc,q.sc);
 ctx.beginPath();var o=g.outer,n=g.inner,i;ctx.moveTo(o[0][0],o[0][1]);for(i=1;i<o.length;i++)ctx.lineTo(o[i][0],o[i][1]);ctx.closePath();ctx.moveTo(n[0][0],n[0][1]);for(i=1;i<n.length;i++)ctx.lineTo(n[i][0],n[i][1]);ctx.closePath();
 ctx.fillStyle='rgba(202,232,221,.26)';ctx.fill('evenodd');
 pathPts(g.outer);ctx.lineWidth=Math.max(1.4,g.W*.032);ctx.strokeStyle='rgba(88,124,108,.82)';ctx.stroke();
 pathPts(g.inner);ctx.lineWidth=1;ctx.strokeStyle='rgba(255,255,255,.4)';ctx.stroke();
 var tilt=Math.abs(q.a),tiltFade=Math.max(0,1-tilt*1.6);
 var leftAlpha=(q.a>0.15)?1.0:((q.a<-0.15)?tiltFade:1.0);
 var rightAlpha=(q.a>0.15)?tiltFade:((q.a<-0.15)?1.0:1.0);
 var hy0=g.bodyTop-g.shH*0.2,hy1=-g.t-g.r*0.65,bodyLen=hy1-hy0;
 if(b.fx>0){
  var gleamProg=(0.9-b.fx)/0.9,gleamAlpha=Math.sin(gleamProg*Math.PI)*0.45;
  if(gleamAlpha>0.01){
   ctx.save();pathPts(g.inner);ctx.clip();
   var gy=g.yTop+gleamProg*(g.totalH*1.25)-g.W*0.3;
   var gg=ctx.createLinearGradient(0,gy-g.W*0.3,0,gy+g.W*0.3);
   gg.addColorStop(0,'rgba(255,255,255,0)');gg.addColorStop(0.5,'rgba(255,255,255,'+gleamAlpha+')');gg.addColorStop(1,'rgba(255,255,255,0)');
   ctx.fillStyle=gg;ctx.fillRect(-g.W,gy-g.W*0.4,g.W*2,g.W*0.8);ctx.restore();
  }
 }

 // --- ELEGANT LUMINOUS GLASS SPECULAR HIGHLIGHTS ---
 if(leftAlpha>.02){
  ctx.save();ctx.globalAlpha=leftAlpha;
  // A. Neck glass sheen (cylindrical reflection)
  var neckW=g.nw*0.16,neckX=-g.nw*0.34,neckY0=g.yTop+g.W*0.05,neckY1=g.yNeck;
  var ng=ctx.createLinearGradient(0,neckY0,0,neckY1);
  ng.addColorStop(0,'rgba(255,255,255,.55)');ng.addColorStop(0.7,'rgba(255,255,255,.3)');ng.addColorStop(1,'rgba(255,255,255,.08)');
  ctx.fillStyle=ng;rr(neckX,neckY0,neckW,neckY1-neckY0,neckW*0.5);ctx.fill();
  // B. Shoulder curve highlight
  ctx.beginPath();ctx.moveTo(-g.nw*0.32,g.yNeck+g.shH*0.1);
  ctx.quadraticCurveTo(-g.iw*0.28,g.yNeck+g.shH*0.55,-g.iw*0.38,g.bodyTop+g.shH*0.15);
  ctx.strokeStyle='rgba(255,255,255,.42)';ctx.lineWidth=Math.max(1.2,g.W*0.022);ctx.lineCap='round';ctx.stroke();
  // C. Main body reflection (soft outer glow)
  var hx=-g.iw*0.39,hwOuter=g.iw*0.10;
  var hgOuter=ctx.createLinearGradient(0,hy0,0,hy1);
  hgOuter.addColorStop(0,'rgba(255,255,255,.25)');hgOuter.addColorStop(0.3,'rgba(255,255,255,.18)');hgOuter.addColorStop(0.8,'rgba(255,255,255,.08)');hgOuter.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=hgOuter;rr(hx-hwOuter*0.2,hy0,hwOuter,bodyLen,hwOuter*0.5);ctx.fill();
  // D. Crisp specular inner core
  var hwCore=g.iw*0.048;
  var hgCore=ctx.createLinearGradient(0,hy0,0,hy1);
  hgCore.addColorStop(0,'rgba(255,255,255,.85)');hgCore.addColorStop(0.25,'rgba(255,255,255,.70)');hgCore.addColorStop(0.65,'rgba(255,255,255,.38)');hgCore.addColorStop(0.95,'rgba(255,255,255,.12)');hgCore.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=hgCore;rr(hx,hy0+bodyLen*0.02,hwCore,bodyLen*0.94,hwCore*0.5);ctx.fill();
  // E. Curved base hemisphere glow (3D depth)
  ctx.beginPath();ctx.arc(0,-g.t-g.r,g.r*0.78,Math.PI*0.58,Math.PI*0.88);
  ctx.strokeStyle='rgba(255,255,255,.32)';ctx.lineWidth=Math.max(1.2,g.W*0.024);ctx.lineCap='round';ctx.stroke();
  ctx.restore();
 }

 if(rightAlpha>.02){
  ctx.save();ctx.globalAlpha=rightAlpha;
  var rx=g.iw*0.37,rw=g.iw*0.038,ry0=g.bodyTop+g.shH*0.15,rLen=bodyLen*0.76;
  var rg=ctx.createLinearGradient(0,ry0,0,ry0+rLen);
  rg.addColorStop(0,'rgba(255,255,255,.12)');rg.addColorStop(0.35,'rgba(255,255,255,.38)');rg.addColorStop(0.7,'rgba(255,255,255,.24)');rg.addColorStop(1,'rgba(255,255,255,.05)');
  ctx.fillStyle=rg;rr(rx,ry0,rw,rLen,rw*0.5);ctx.fill();
  ctx.restore();
 }
 // --- BEAUTIFUL POLISHED GLASS RIM & CORK SYSTEM ---
 var topW = g.nw + g.t*2 + g.W*.07;
 var lipW = topW + g.W*.035, lipH = g.W * 0.082, lipY = g.yTop - lipH*0.48;

 if (!b.complete) {
   ctx.save();
   // 1. Base glass gradient fill of the rounded rim
   var rimGrad = ctx.createLinearGradient(-lipW/2, 0, lipW/2, 0);
   rimGrad.addColorStop(0, 'rgba(120,165,148,.78)');
   rimGrad.addColorStop(0.2, 'rgba(208,238,228,.7)');
   rimGrad.addColorStop(0.5, 'rgba(245,255,252,.85)');
   rimGrad.addColorStop(0.8, 'rgba(208,238,228,.7)');
   rimGrad.addColorStop(1, 'rgba(120,165,148,.78)');
   ctx.fillStyle = rimGrad;
   rr(-lipW/2, lipY, lipW, lipH, lipH*0.5);
   ctx.fill();

   // 2. Luminous inner mouth (soft translucent glass depth, NO harsh dark outlines)
   ctx.beginPath();
   ctx.ellipse(0, lipY + lipH*0.48, (topW - g.t*1.4)*0.44, lipH*0.22, 0, 0, Math.PI*2);
   ctx.fillStyle = 'rgba(195,232,220,.75)';
   ctx.fill();
   ctx.strokeStyle = 'rgba(105,148,132,.5)';
   ctx.lineWidth = 1;
   ctx.stroke();

   // 3. Delicate glossy reflection - strictly INSET inside the rim, NEVER touching or crossing the outer border
   ctx.fillStyle = 'rgba(255,255,255,.65)';
   rr(-lipW*0.32, lipY + lipH*0.2, lipW*0.26, lipH*0.25, lipH*0.12);
   ctx.fill();

   // 4. SOLID, CONTINUOUS, UNBROKEN OUTER CONTOUR (STROKED LAST with crisp contrast against cream background)
   ctx.lineWidth = Math.max(1.4, g.W * 0.03);
   ctx.strokeStyle = 'rgba(72,110,95,.92)';
   rr(-lipW/2, lipY, lipW, lipH, lipH*0.5);
   ctx.stroke();
   ctx.restore();
 } else {
   // 5. When bottle is COMPLETED, draw the clean wooden cork stopper
   ctx.save();
   var cw = lipW * 1.08, ch = g.W * 0.16;
   var cy = lipY - ch * 0.78;
   if (b.corkY) cy += b.corkY;

   if (!b.corkY || b.corkY === 0) {
     ctx.beginPath();
     ctx.ellipse(0, lipY + lipH*0.1, cw*0.46, lipH*0.25, 0, 0, Math.PI*2);
     ctx.fillStyle = 'rgba(60,35,15,.28)';
     ctx.fill();
   }

   var mg = ctx.createLinearGradient(-cw/2, 0, cw/2, 0);
   mg.addColorStop(0, '#916339');
   mg.addColorStop(0.16, '#d8b081');
   mg.addColorStop(0.38, '#eed2a9');
   mg.addColorStop(0.62, '#c69d6b');
   mg.addColorStop(0.86, '#ae8654');
   mg.addColorStop(1, '#81562e');
   ctx.fillStyle = mg;
   rr(-cw/2, cy, cw, ch * 0.84, ch * 0.26);
   ctx.fill();

   ctx.beginPath();
   ctx.ellipse(0, cy + ch * 0.16, cw * 0.44, ch * 0.16, 0, 0, Math.PI * 2);
   ctx.fillStyle = '#EAC99C';
   ctx.fill();

   ctx.beginPath();
   ctx.ellipse(0, cy + ch * 0.16, cw * 0.32, ch * 0.1, 0, 0, Math.PI * 2);
   ctx.fillStyle = '#DDB989';
   ctx.fill();

   ctx.strokeStyle = 'rgba(95,62,32,.65)';
   ctx.lineWidth = Math.max(1.2, g.W * 0.022);
   rr(-cw/2, cy, cw, ch * 0.84, ch * 0.26);
   ctx.stroke();

   ctx.fillStyle = 'rgba(115,75,40,.32)';
   ctx.fillRect(-cw * 0.28, cy + ch * 0.44, cw * 0.56, g.W * 0.016);
   ctx.fillRect(-cw * 0.32, cy + ch * 0.62, cw * 0.64, g.W * 0.013);

   ctx.fillStyle = 'rgba(255,255,255,.38)';
   rr(-cw * 0.38, cy + ch * 0.26, cw * 0.12, ch * 0.42, cw * 0.06);
   ctx.fill();
   ctx.restore();
 }
 ctx.restore();
}
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();}
function drawLiquid(b,x,y,a,sc){
 var segs=mergeSegs(b.vis),g=b.geom;
 var poly=rotPoly(g.inner,x,y,a,sc),minY=1e9,maxY=-1e9,minX=1e9,maxX=-1e9;
 poly.forEach(function(p){if(p[1]<minY)minY=p[1];if(p[1]>maxY)maxY=p[1];if(p[0]<minX)minX=p[0];if(p[0]>maxX)maxX=p[0];});
 if(!segs.length){b.surf=maxY;return;}
 var ua=g.unitArea*sc*sc,cum=0,lv=[],i,k;
 for(i=0;i<segs.length;i++){cum+=segs[i].v;lv.push(levelFor(poly,cum*ua,minY,maxY));}
 b.surf=lv[lv.length-1];
 ctx.save();pathPts(poly);ctx.clip();
 var up=Math.max(0,1-Math.abs(a)*2.4),ry=g.iw*sc*.11*up,c=Math.cos(a),s=Math.sin(a),half=g.iw*sc/2;
 var isTilted=Math.abs(a)>0.35;
 var gx0=x-c*half,gy0=y-s*half,gx1=x+c*half,gy1=y+s*half,N=36;
 var wob=b.wob*g.W*sc*.05;
 var bob=(ry>.6&&wob>.01)?Math.sin(T*12)*wob*.28:0;
 function edge(L,cx,hw,isTop){var pts=[],effL=L+(isTop?bob:0);for(var k=0;k<=N;k++){var xx=minX-2+(maxX-minX+4)*k/N,yy=effL,dx=(xx-cx)/(hw||1);if(Math.abs(dx)<=1)yy+=ry*Math.sqrt(Math.max(0,1-dx*dx));pts.push([xx,yy]);}return pts;}
 for(i=segs.length-1;i>=0;i--){
  var L=lv[i],xr=xRange(poly,L),cx=(xr[0]+xr[1])/2,hw=(xr[1]-xr[0])/2,isTop=i===segs.length-1,col=segs[i].h?HIDDEN_COL:PAL[segs[i].c];
  var pts=edge(L,cx,hw,isTop);
  ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(k=1;k<pts.length;k++)ctx.lineTo(pts[k][0],pts[k][1]);ctx.lineTo(maxX+2,maxY+2);ctx.lineTo(minX-2,maxY+2);ctx.closePath();
  var gr;
  if(isTilted){
   gr=ctx.createLinearGradient(0,L,0,maxY);
   gr.addColorStop(0,shade(col,.12));
   gr.addColorStop(.25,col);
   gr.addColorStop(.8,shade(col,-.18));
   gr.addColorStop(1,shade(col,-.32));
  }else{
   gr=ctx.createLinearGradient(gx0,gy0,gx1,gy1);
   gr.addColorStop(0,shade(col,-.32));gr.addColorStop(.16,col);gr.addColorStop(.4,shade(col,.14));gr.addColorStop(.62,col);gr.addColorStop(.88,shade(col,-.12));gr.addColorStop(1,shade(col,-.38));
  }
  ctx.fillStyle=gr;ctx.fill();
  if(!isTop){ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(k=1;k<pts.length;k++)ctx.lineTo(pts[k][0],pts[k][1]);ctx.strokeStyle='rgba(0,0,0,.14)';ctx.lineWidth=1.2*sc;ctx.stroke();}
 }
 var Lt=lv[lv.length-1]+bob,xt=xRange(poly,Lt),cxt=(xt[0]+xt[1])/2,hwt=(xt[1]-xt[0])/2,tc=segs[segs.length-1].h?HIDDEN_COL:PAL[segs[segs.length-1].c];
 if(ry>.6){
  ctx.beginPath();ctx.ellipse(cxt,Lt,hwt,Math.max(.6,ry),0,0,7);
  var sg=ctx.createLinearGradient(cxt-hwt,0,cxt+hwt,0);
  sg.addColorStop(0,shade(tc,-.06));sg.addColorStop(.32,shade(tc,.2));sg.addColorStop(.7,shade(tc,.1));sg.addColorStop(1,shade(tc,-.1));
  ctx.fillStyle=sg;ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.26)';ctx.lineWidth=Math.max(.8,sc);ctx.stroke();
  ctx.beginPath();ctx.ellipse(cxt,Lt,hwt,Math.max(.6,ry),0,Math.PI,Math.PI*2);
  ctx.strokeStyle=shade(tc,-.25);ctx.lineWidth=Math.max(.7,sc*.8);ctx.stroke();
 }
 else{var tp=edge(Lt,cxt,hwt,false);ctx.beginPath();ctx.moveTo(tp[0][0],tp[0][1]);for(k=1;k<tp.length;k++)ctx.lineTo(tp[k][0],tp[k][1]);ctx.strokeStyle='rgba(255,255,255,.32)';ctx.lineWidth=Math.max(1.2,g.W*sc*.025);ctx.stroke();}
 var cum2=0;
 for(i=0;i<segs.length;i++){if(segs[i].h){var mid=levelFor(poly,(cum2+segs[i].v/2)*ua,minY,maxY),xm=xRange(poly,mid);ctx.save();ctx.translate((xm[0]+xm[1])/2,mid);ctx.rotate(a*.0);ctx.font='600 '+Math.round(g.uh*sc*.6)+'px Fredoka,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillText('?',0,g.uh*sc*.05);ctx.fillStyle='rgba(255,255,255,.88)';ctx.fillText('?',0,0);ctx.restore();}cum2+=segs[i].v;}
 ctx.restore();
}
function drawStream(p){
 var tm=p.tm;if(tm<p.m||tm>p.m+p.pd+.1)return;
 var tg=p.t,P=pourPoint(p),W=p.s.geom.W,endY=tg.surf!=null?tg.surf:tg.pose.y-tg.geom.t;
 var k1=clamp((tm-p.m)/.06,0,1),det=clamp((tm-p.m-p.pd)/.1,0,1);
 var y0=P.y+(endY-P.y)*det,w=W*.115*k1*(1-det*.4);if(w<.5||endY-y0<1)return;
 var x0=P.x+p.dir*W*.01,col=PAL[p.col],wob=Math.sin(T*28)*W*.012;
 ctx.save();ctx.beginPath();ctx.arc(P.x,P.y-1,w*.52,0,Math.PI*2);ctx.fillStyle=col;ctx.fill();ctx.restore();
 if(k1>.2&&det<.85&&tg.surf!=null){
  ctx.save();
  var ripAmp=Math.sin(T*18)*W*.018;
  ctx.beginPath();
  ctx.ellipse(P.x+wob*.5,endY,W*.18+ripAmp,W*.055+ripAmp*.25,0,0,7);
  ctx.fillStyle=shade(col,.25);
  ctx.globalAlpha=(1-det)*.42;
  ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,.45)';
  ctx.lineWidth=1;
  ctx.stroke();
  ctx.restore();
 }
 ctx.save();ctx.lineCap='round';
 ctx.strokeStyle=shade(col,-.16);ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(x0+p.dir*W*.04+wob,y0+(endY-y0)*.2,P.x+wob*.5,endY+1);ctx.stroke();
 ctx.strokeStyle=col;ctx.lineWidth=w*.72;ctx.stroke();
 ctx.strokeStyle='rgba(255,255,255,.42)';ctx.lineWidth=w*.2;ctx.beginPath();ctx.moveTo(x0-w*.14,y0);ctx.quadraticCurveTo(x0+p.dir*W*.04-w*.14+wob,y0+(endY-y0)*.2,P.x-w*.12+wob*.5,endY);ctx.stroke();
 ctx.restore();
}

/* ================= MAIN LOOP ================= */
var last=performance.now();
function frame(now){
 var dt=Math.min(.05,(now-last)/1000);last=now;T+=dt;
 ctx.setTransform(DPR,0,0,DPR,0,0);
 if(G.screen==='game'){update(dt);render();}
 else if(G.screen==='loading'){drawBG();}
 requestAnimationFrame(frame);
}
function update(dt){
 var B=G.bottles;
 for(var i=G.pours.length-1;i>=0;i--){if(updPour(G.pours[i],dt)){G.pours.splice(i,1);if(!G.pours.length)checkEnd();}}
 B.forEach(function(b){
  if(b.popDelay>0){b.popDelay-=dt;}else{b.sv+=((1-b.scale)*320-b.sv*16)*dt;b.scale+=b.sv*dt;}
  if(!b.pouring){var tl=G.sel===b?1:0;b.lv+=((tl-b.lift)*300-b.lv*24)*dt;b.lift+=b.lv*dt;var kk=1-Math.exp(-dt*12);b.pose.x+=(b.rest.x-b.pose.x)*kk;b.pose.y+=(b.rest.y-b.pose.y)*kk;b.pose.a+=(0-b.pose.a)*kk;}
  if(b.shake>0)b.shake=Math.max(0,b.shake-dt);
  if(b.corkY<0){b.corkY+=(0-b.corkY)*(1-Math.exp(-dt*18));if(b.corkY>-0.3)b.corkY=0;}
  b.wob=Math.max(0,b.wob-dt*(b.locked?0.4:1.6));
  if(b.fx>0){b.fx-=dt;var g=b.geom,bCol=(b.units&&b.units[0])?PAL[b.units[0].c]:'#FFB800';
   b.fxTick=(b.fxTick||0)+1;
   if(b.fxTick%3===0){
    var prog=(0.9-b.fx)/0.9,yy=(b.rest.y-g.W*0.25)-prog*(g.totalH*0.85);
    var an=prog*16,rad=g.W*(0.48+0.08*Math.sin(prog*Math.PI));
    var sc=Math.random()<0.45?'#FFD043':(Math.random()<0.5?'#FFFFFF':bCol);
    G.parts.push({type:'spark',x:b.pose.x+Math.cos(an)*rad,y:yy+Math.sin(an)*(g.W*0.08),vx:(Math.random()-0.5)*12,vy:-14-Math.random()*18,grav:40,life:0.55,max:0.55,size:g.W*(0.06+Math.random()*0.04),col:sc,ph:Math.random()*6});
   }
   if(Math.random()<0.35&&b.surf!=null)G.parts.push({type:'bubble',x:b.pose.x+(Math.random()-0.5)*g.iw*0.65,y:b.rest.y-g.t-g.W*0.1,vy:-g.W*(1.1+Math.random()*0.6),size:g.W*(0.03+Math.random()*0.04),minY:b.surf+g.W*0.05,life:1.4,max:1.4,ph:Math.random()*6});
  }
 });
 updParts(dt);
 if(G.endT>0){G.endT-=dt;if(G.endT<=0&&G.over&&!G.won&&!G.pours.length&&!G.modal)popupNoMoves();}
 if(G.winT>0){G.winT-=dt;if(G.winT<=0)winCelebrate();}
 updTutorial();
}
function drawShelves(){
 var rows={};G.bottles.forEach(function(b){if(!b.geom)return;var r=rows[b.row]||(rows[b.row]={min:1e9,max:-1e9,y:0,W:0});r.min=Math.min(r.min,b.rest.x-b.geom.W*.5);r.max=Math.max(r.max,b.rest.x+b.geom.W*.5);r.y=Math.max(r.y,b.rest.y);r.W=Math.max(r.W,b.geom.W);});
 Object.keys(rows).forEach(function(k){var r=rows[k],pad=r.W*.4,x=r.min-pad,w=(r.max-r.min)+pad*2,y=r.y+r.W*.05,h=Math.max(3,r.W*.11);
  ctx.save();ctx.shadowColor='rgba(96,68,38,.16)';ctx.shadowBlur=Math.max(4,h*.7);ctx.shadowOffsetY=Math.max(2,h*.35);
  var gg=ctx.createLinearGradient(0,y,0,y+h);gg.addColorStop(0,'#EBD5B3');gg.addColorStop(.35,'#DDC09A');gg.addColorStop(1,'#C7A273');ctx.fillStyle=gg;rr(x,y,w,h,h*.45);ctx.fill();ctx.restore();
  ctx.strokeStyle='rgba(150,112,68,.45)';ctx.lineWidth=1;rr(x,y,w,h,h*.45);ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.5)';rr(x+w*.02,y+h*.1,w*.96,h*.18,h*.09);ctx.fill();
  ctx.fillStyle='rgba(150,112,68,.22)';for(var i=1;i<7;i++)ctx.fillRect(x+w*.08+w*.84*(i/7),y+h*.55,Math.max(4,w*.02),h*.12);
 });
}
function render(){
 drawBG();
 drawShelves();
 var B=G.bottles,top=[];
 B.forEach(function(b){if(b.geom)drawShadow(b);});
 B.forEach(function(b){if(!b.geom)return;if(b.pouring||G.sel===b||b.lift>.02)top.push(b);else drawBottle(b);});
 G.pours.forEach(drawStream);
 top.forEach(drawBottle);
 drawParts();
}
function updTutorial(){
 var h=$('hand'),tt=$('tutText');
 if(G.tut<0||G.tut>=6||G.modal||G.pours.length){h.classList.add('hidden');tt.classList.add('hidden');return;}
 var step=TUT[Math.floor(G.tut/2)],b=G.bottles[step[G.tut%2]];if(!b||!b.geom)return;
 var g=b.geom,x=b.pose.x,y=b.pose.y-g.totalH*.5-b.lift*liftH(b);
 h.classList.remove('hidden');h.style.transform='translate('+(x-14*K)+'px,'+(y)+'px)';
 tt.classList.remove('hidden');tt.textContent=G.tut%2===0?'Tap a bottle to pick it up':'Tap another bottle to sort';
 var lowest=0;G.bottles.forEach(function(bb){lowest=Math.max(lowest,bb.rest.y);});tt.style.top=(lowest+24*K)+'px';
}

/* ================= RESIZE / BOOT ================= */
function resize(){
 updHomeBg();
 VW=window.innerWidth;VH=window.innerHeight;DPR=Math.min(window.devicePixelRatio||1,2);
 cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR);
 var isWide=VW>VH;var baseK=isWide?Math.min(VW/960,VH/600):Math.min(VW/390,VH/780);K=clamp(baseK,.72,1.25);document.documentElement.style.setProperty('--k',K.toFixed(3));
 GC={};buildBG();
 if(G.screen==='game'){G.bottles.forEach(function(b){b.geom=null;});computeLayout(true);}
}
window.addEventListener('resize',resize);
window.addEventListener('orientationchange',function(){setTimeout(resize,200);});

function bindUI(){
 $('hSettings').innerHTML=ICON.gear;$('bSettings').innerHTML=ICON.gear;$('aBack').innerHTML=ICON.back;
 if($('giftIco'))$('giftIco').innerHTML=ICON.gift;$('brandMark').src=IMG.brand;
 $('hMap').innerHTML=ICON.grid+'<span>Levels</span>';
 $('hHelp').innerHTML=ICON.help+'<span>How to</span>';
 $('bUndo').insertAdjacentHTML('afterbegin',ICON.undo);$('bShuffle').insertAdjacentHTML('afterbegin',ICON.shuffle);$('bBottle').insertAdjacentHTML('afterbegin',ICON.bottle);
 $('hPlay').onclick=function(){initAudio();sClick();fadeTo(function(){startLevel(G.curLvl||S.lvl);});};
 $('hSettings').onclick=function(){initAudio();sClick();popupSettings(false);};
 $('bSettings').onclick=function(){initAudio();sClick();if(G.won)return;popupSettings(true);};
 $('hMap').onclick=function(){initAudio();sClick();openAreas();};
 $('hHelp').onclick=function(){initAudio();sClick();popupHow();};
 if($('areaCard'))$('areaCard').onclick=function(){initAudio();sClick();openAreas();};
 if($('areaCard'))$('areaCard').onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();initAudio();sClick();openAreas();}};
 $('aBack').onclick=function(){sClick();show('home');updHome(false);};
 if($('hGift'))$('hGift').onclick=function(){initAudio();sClick();popupGift();};
 $('bUndo').onclick=function(){useBooster('undo');};$('bShuffle').onclick=function(){useBooster('shuffle');};$('bBottle').onclick=function(){useBooster('bottle');};
 if($('hGift'))$('hGift').onkeydown=function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();popupGift();}};
 document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){if(G.won)return;if(G.modal){closePopup();return;}if(G.screen==='game'){popupSettings(true);return;}if(G.screen==='areas'){show('home');updHome(false);}return;}
  if(G.screen!=='game'||G.modal)return;
  if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();useBooster('undo');}
 });
 setInterval(function(){updGift();},30000);
 var logo='Color',cols=['#4E8B6B','#DE7C57','#EFC35B','#35A79C','#7562A2'],h='';
 for(var i=0;i<logo.length;i++)h+='<span style="color:'+cols[i]+';animation-delay:'+(i*.08)+'s">'+logo[i]+'</span>';
 h+='<span class="row2">';var s2='Sort',c2=['#DE7C57','#4E8B6B','#EFC35B','#35A79C'];for(var j=0;j<4;j++)h+='<span style="color:'+c2[j]+';animation-delay:'+((j+6)*.08)+'s">'+s2[j]+'</span>';h+='</span>';
 $('logo').innerHTML=h;
}
function boot(){
 resize();bindUI();requestAnimationFrame(frame);
 var keys=Object.keys(IMG),loaded=0,fill=$('lfill');
 var finish=function(){fill.style.width='100%';setTimeout(function(){var l=$('loading');l.style.opacity='0';setTimeout(function(){show('home');l.style.opacity='';updHome(true);if(!S.seen.how){S.seen.how=1;save();setTimeout(popupHow,650);}},400);},350);};
 var bump=function(){loaded++;fill.style.width=(15+loaded/keys.length*75)+'%';if(loaded===keys.length){(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(function(){setTimeout(finish,250);});}};
 keys.forEach(function(k){var im=new Image();im.onload=im.onerror=bump;im.src=IMG[k];});
 save();
}
boot();
})();
