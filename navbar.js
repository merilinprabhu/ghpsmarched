// GHPS Marched School Portal Shared Navigation Component
// Upgraded to ULTRA-MODERN GLASSMORPHIC STYLE with PREMIUM RADIUM ACCENTS
// Supports three layouts: default_top, modern_top, and side (left sidebar)

// Page-specific version registry to track individual page releases
window.PAGE_VERSION_REGISTRY = {
  'snf.html': '2.6.0',
  'MdmManagement.html': '2.6.0',
  'TeacherAssessmentRegister.html': '2.6.5',
  'CceAssessmet.html': '2.6.2',
  'LbaAssessment.html': '2.6.2',
  'FlnAssessment.html': '2.6.0',
  'CcePartB.html': '2.6.0',
  'BridgeCourse.html': '2.5.3',
  'CceConsolidatedReport.html': '2.5.2',
  'dashboard.html': '2.5.1',
  'index.html': '2.5.0',
  'certificates.html': '2.5.0',
  'Letters.html': '1.0.0',
  'StsCompare.html': '2.5.0',
  'Settings.html': '2.5.1',
  'default': '2.6.0'
};

window.getCurrentPageName = function() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  return path.split('?')[0].split('#')[0] || 'index.html';
};

window.getCurrentPageVersion = function() {
  if (window.PAGE_VERSION) return window.PAGE_VERSION;
  const meta = document.querySelector('meta[name="version"], meta[name="page-version"]');
  if (meta && meta.getAttribute('content')) return meta.getAttribute('content');
  const pName = window.getCurrentPageName();
  return (window.PAGE_VERSION_REGISTRY && window.PAGE_VERSION_REGISTRY[pName]) || window.PAGE_VERSION_REGISTRY['default'] || "2.6.0";
};

window.PORTAL_VERSION = window.getCurrentPageVersion();

window.getFormattedPageLastModified = function() {
  try {
    const raw = document.lastModified;
    if (!raw) return new Date().toLocaleDateString('en-GB');
    const d = new Date(raw);
    if (isNaN(d.getTime())) return raw;
    const day = String(d.getDate()).padStart(2, '0');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const mon = months[d.getMonth()];
    const year = d.getFullYear();
    let hours = d.getHours();
    const mins = String(d.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${day}-${mon}-${year} ${String(hours).padStart(2, '0')}:${mins} ${ampm}`;
  } catch (e) {
    return document.lastModified || '2026';
  }
};

window.PORTAL_BUILD_DATE = window.getFormattedPageLastModified();

// =========================================================================
// UNIVERSAL SMART ANDROID & DESKTOP PRINT DISPATCHER
// Seamlessly routes window.print() and window.open() to Android PrintManager
// =========================================================================
if (typeof window._nativeBrowserPrint === 'undefined') {
  window._nativeBrowserPrint = window.print ? window.print.bind(window) : function() {};

  window.print = function() {
    console.log("Universal Print Triggered...");

    // 1. Android Studio Javascript Interface: Android.printDocument() or AndroidPrint.printDocument()
    if (window.Android && typeof window.Android.printDocument === 'function') {
      try {
        window.Android.printDocument('GHPS_School_Document');
        return;
      } catch (e) {
        console.warn("Android.printDocument() failed:", e);
      }
    }
    if (window.AndroidPrint && typeof window.AndroidPrint.printDocument === 'function') {
      try {
        window.AndroidPrint.printDocument('GHPS_School_Document');
        return;
      } catch (e) {
        console.warn("AndroidPrint.printDocument() failed:", e);
      }
    }

    // 2. Android Studio Javascript Interface: AndroidPrint.printPage() / print()
    if (window.AndroidPrint && typeof window.AndroidPrint.printPage === 'function') {
      try {
        window.AndroidPrint.printPage();
        return;
      } catch (e) {
        console.warn("AndroidPrint.printPage() failed, falling back:", e);
      }
    }
    if (window.Android && typeof window.Android.print === 'function') {
      try {
        window.Android.print();
        return;
      } catch (e) {
        console.warn("Android.print() failed:", e);
      }
    }
    if (window.android && typeof window.android.print === 'function') {
      try {
        window.android.print();
        return;
      } catch (e) {
        console.warn("android.print() failed:", e);
      }
    }

    // 3. Native browser print
    try {
      window._nativeBrowserPrint();
    } catch (err) {
      console.error("Native print call error:", err);
    }
  };

  // Safe window.open Polyfill for Android WebView (Prevents null pointer crashes on print reports)
  const _sysWindowOpen = window.open ? window.open.bind(window) : null;
  window.open = function(url, target, features) {
    let win = null;
    if (_sysWindowOpen) {
      try {
        win = _sysWindowOpen(url, target, features);
      } catch (e) {
        console.warn("Standard window.open error:", e);
      }
    }

    // If WebView returns null for window.open('', '_blank'), provide a virtual document interface
    if (!win && (!url || url === '' || url === 'about:blank')) {
      let printFrame = document.getElementById('_virtualPrintFrame');
      if (!printFrame) {
        printFrame = document.createElement('iframe');
        printFrame.id = '_virtualPrintFrame';
        printFrame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:none;visibility:hidden;z-index:-1;';
        document.body.appendChild(printFrame);
      }
      const frameDoc = printFrame.contentWindow.document;
      frameDoc.open();
      return {
        document: frameDoc,
        focus: function() {},
        close: function() {
          try { frameDoc.close(); } catch(e) {}
          setTimeout(() => {
            try {
              printFrame.contentWindow.focus();
              printFrame.contentWindow.print();
            } catch (err) {
              window.print();
            }
          }, 350);
        },
        print: function() {
          try {
            printFrame.contentWindow.focus();
            printFrame.contentWindow.print();
          } catch (err) {
            window.print();
          }
        }
      };
    }
    return win;
  };
}

// Shared Supabase Client Singleton Helper
window.getPortalSupabase = function() {
  if (window.portalSupabaseClient) return window.portalSupabaseClient;
  const url = localStorage.getItem('supabase_url') || "https://gsayvnnnfrrkwdfwocbu.supabase.co";
  const key = localStorage.getItem('supabase_key') || "sb_publishable_Q92Byh3WyIwhrsJ0YNKO4w_sqx3tHMS";
  if (window.supabase && typeof window.supabase.createClient === 'function') {
    window.portalSupabaseClient = window.supabase.createClient(url, key);
    window.supabaseClient = window.portalSupabaseClient;
    return window.portalSupabaseClient;
  }
  return null;
};

// Global Glassmorphic Toast Notification Utility
window.showPortalToast = function(message, type = 'info', duration = 3000) {
  let container = document.getElementById('portal-toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'portal-toast-container';
    container.className = 'fixed bottom-5 right-5 z-[99999] flex flex-col gap-2 pointer-events-none';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  const bgColors = {
    success: 'bg-emerald-600/90 text-white border-emerald-400/30',
    error: 'bg-rose-600/90 text-white border-rose-400/30',
    warning: 'bg-amber-600/90 text-white border-amber-400/30',
    info: 'bg-indigo-600/90 text-white border-indigo-400/30'
  };
  const icons = {
    success: 'fa-circle-check',
    error: 'fa-circle-exclamation',
    warning: 'fa-triangle-exclamation',
    info: 'fa-circle-info'
  };
  const colorClass = bgColors[type] || bgColors.info;
  const iconClass = icons[type] || icons.info;

  toast.className = `pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl backdrop-blur-md border text-sm font-medium transition-all duration-300 transform translate-y-4 opacity-0 ${colorClass}`;
  toast.innerHTML = `<i class="fa-solid ${iconClass} text-lg"></i><span>${message}</span>`;
  container.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-4', 'opacity-0');
  });

  setTimeout(() => {
    toast.classList.add('translate-y-4', 'opacity-0');
    setTimeout(() => toast.remove(), 300);
  }, duration);
};

// Smart Global Alert Override: seamlessly modernizes legacy window.alert calls
if (typeof window !== 'undefined') {
  window.rawAlert = window.rawAlert || window.alert;
  window.alert = function(message) {
    if (message === undefined || message === null) return;
    const str = String(message).toLowerCase();
    let type = 'info';
    if (str.includes('error') || str.includes('ವಿಫಲ') || str.includes('ತಪ್ಪು') || str.includes('failed') || str.includes('not found') || str.includes('ಸಾಧ್ಯವಾಗಲಿಲ್ಲ')) {
      type = 'error';
    } else if (str.includes('success') || str.includes('ಯಶಸ್ವಿ') || str.includes('ಉಳಿದಿದೆ') || str.includes('saved') || str.includes('updated') || str.includes('ದಾಖಲಾಗಿದೆ') || str.includes('ಸೇವ್ ಆಗಿದೆ')) {
      type = 'success';
    } else if (str.includes('warning') || str.includes('ಎಚ್ಚರಿಕೆ') || str.includes('ದಯವಿಟ್ಟು') || str.includes('please') || str.includes('required') || str.includes('ಬಾಕಿ')) {
      type = 'warning';
    }
    window.showPortalToast(String(message), type, 4000);
  };
}

(function() {
  // Global Auth & Route Protection Guard
  function checkAuthGuard() {
    try {
      const page = window.getCurrentPageName().toLowerCase();
      // Whitelisted non-login pages
      if (page === 'index.html' || page === '' || page === 'developer.html') {
        return;
      }

      const userRole = localStorage.getItem('user_role');
      const teacherName = localStorage.getItem('teacher_name');
      const userEmail = localStorage.getItem('user_email');
      const hasSbToken = Object.keys(localStorage).some(k => k.startsWith('sb-') && k.endsWith('-auth-token'));

      // Redirect unauthenticated requests to login page
      if (!userRole && !teacherName && !userEmail && !hasSbToken) {
        console.warn('Unauthorized access detected for:', page, '- Redirecting to login...');
        window.location.replace(`index.html?redirect=${encodeURIComponent(window.getCurrentPageName())}`);
        return;
      }

      // Restrict admin.html to Admin or developer roles only
      if (page === 'admin.html' && userRole !== 'Admin' && userRole !== 'developer') {
        console.warn('Access denied to admin panel for role:', userRole);
        window.location.replace('dashboard.html?access_denied=admin');
      }
    } catch(e) {
      console.warn('Auth check exception:', e);
    }
  }
  
  checkAuthGuard();
  const initialLayout = localStorage.getItem('school_nav_layout') || 'default_top';

  function getShortSchoolName(fullName) {
    if (!fullName) return "GHPS MARCHED";
    let name = fullName;
    name = name.replace(/Government Higher Primary School/gi, "GHPS");
    name = name.replace(/Government High School/gi, "GHS");
    name = name.replace(/Government Lower Primary School/gi, "GLPS");
    name = name.replace(/Govt\s+Higher\s+Primary\s+School/gi, "GHPS");
    name = name.replace(/Govt\./gi, "Govt");
    return name.trim();
  }
  
  // Inject layout-adaptive styles immediately to avoid layout flashing
  let layoutStyleEl = document.getElementById('layout-adaptive-styles');
  if (!layoutStyleEl) {
    layoutStyleEl = document.createElement('style');
    layoutStyleEl.id = 'layout-adaptive-styles';
    document.head.appendChild(layoutStyleEl);
  }
  
  function applyBodyPadding(layout) {
    if (layout === 'side') {
      layoutStyleEl.textContent = `
        @media screen and (min-width: 1024px) {
          body {
            padding-left: 270px !important;
            transition: padding-left 0.3s ease;
          }
          body > div:not(#navbar-container):not(#navbar-placeholder),
          body > main,
          #main-content,
          .main-container {
            width: 100% !important;
            max-width: 100% !important;
            box-sizing: border-box !important;
          }
          .sticky.top-0:not(#navbar-placeholder):not(#navbar-container) {
            left: 270px !important;
            width: calc(100% - 270px) !important;
          }
        }
        @media screen and (max-width: 1023px) {
          body {
            padding-left: 0 !important;
          }
        }
      `;
    } else {
      layoutStyleEl.textContent = `
        body {
          padding-left: 0 !important;
          transition: padding-left 0.3s ease;
        }
      `;
    }
  }
  
  applyBodyPadding(initialLayout);

  // Inject generic custom CSS styles for all layouts
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    #navbar-placeholder {
      position: sticky;
      top: 0;
      z-index: 1000;
      width: 100%;
    }
    /* Dropdown Animation and Layout */
    .nav-dropdown-item {
      position: relative;
    }
    .nav-dropdown-list {
      opacity: 0;
      visibility: hidden;
      transform: translateY(10px) scale(0.95);
      transition: opacity 0.25s cubic-bezier(0.16, 1, 0.3, 1), 
                  transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), 
                  visibility 0.25s;
    }
    .nav-dropdown-item:hover .nav-dropdown-list {
      opacity: 1;
      visibility: visible;
      transform: translateY(0) scale(1);
    }
    
    /* Neon Glow & Text Shadow Effects */
    .glow-text-emerald {
      text-shadow: 0 0 10px rgba(52, 211, 153, 0.5), 0 0 20px rgba(52, 211, 153, 0.2);
    }
    .glow-shadow-indigo {
      box-shadow: 0 0 15px rgba(99, 102, 241, 0.25);
    }
    .glow-shadow-indigo-hover:hover {
      box-shadow: 0 0 20px rgba(99, 102, 241, 0.45);
      border-color: rgba(99, 102, 241, 0.6) !important;
    }
    .glow-shadow-purple-hover:hover {
      box-shadow: 0 0 20px rgba(168, 85, 247, 0.45);
      border-color: rgba(168, 85, 247, 0.6) !important;
    }
    .glow-shadow-red-hover:hover {
      box-shadow: 0 0 20px rgba(239, 68, 68, 0.45);
      border-color: rgba(239, 68, 68, 0.6) !important;
    }

    /* Protect Left Sidebar from theme override */
    #navbar-container aside {
      background-color: #020617 !important;
      color: #f8fafc !important;
      border-color: #1e293b !important;
    }

    /* Active Tab Glow Indicator */
    .active-nav-tab {
      background: linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(168, 85, 247, 0.1));
      border-color: rgba(99, 102, 241, 0.3) !important;
      box-shadow: 0 0 10px rgba(99, 102, 241, 0.05);
      color: #4f46e5 !important;
    }

    /* Ultra-Clean Collapsed Logo-Only Icon Button */
    #navbar-placeholder {
      transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
    }
    #navbar-placeholder.portal-nav-collapsed {
      position: fixed;
      top: 0.85rem;
      left: 0.85rem;
      z-index: 1000;
      width: auto !important;
      max-width: none !important;
      pointer-events: auto;
    }
    #navbar-placeholder.portal-nav-collapsed #navbar-container {
      max-width: fit-content !important;
      margin: 0 !important;
      padding: 0 !important;
      border-radius: 1.25rem !important;
      background: transparent !important;
      backdrop-filter: none !important;
      box-shadow: none !important;
      border: none !important;
    }
    #navbar-placeholder.portal-nav-collapsed #navbar-container .nav-expanded-content {
      display: none !important;
    }
    #navbar-placeholder.portal-nav-collapsed #navbar-container .nav-collapsed-content {
      display: block !important;
    }
    .nav-collapsed-content {
      display: none;
      cursor: pointer;
    }
    .nav-collapsed-icon-btn {
      width: 52px;
      height: 52px;
      border-radius: 1.15rem;
      background: rgba(255, 255, 255, 0.92);
      backdrop-filter: blur(20px);
      border: 2px solid rgba(99, 102, 241, 0.4);
      box-shadow: 0 12px 28px -4px rgba(0, 0, 0, 0.22), 0 0 18px rgba(99, 102, 241, 0.35);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 5px;
      transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      cursor: pointer;
      position: relative;
    }
    body[data-theme="dark"] .nav-collapsed-icon-btn,
    .dark .nav-collapsed-icon-btn {
      background: rgba(15, 23, 42, 0.92);
      border-color: rgba(129, 140, 248, 0.4);
      box-shadow: 0 12px 28px -4px rgba(0, 0, 0, 0.55), 0 0 18px rgba(129, 140, 248, 0.35);
    }
    .nav-collapsed-icon-btn:hover {
      transform: scale(1.12);
      box-shadow: 0 16px 36px -4px rgba(0, 0, 0, 0.3), 0 0 25px rgba(99, 102, 241, 0.65);
      border-color: rgba(99, 102, 241, 0.85);
    }
    .nav-collapsed-icon-btn img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      border-radius: 0.85rem;
    }
    .nav-expanded-content {
      display: flex;
      flex-direction: column;
      width: 100%;
      transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1);
    }

    /* ========================================================================= */
    /* 0. NORMAL / WHATSAPP-STYLE MINIMAL CLEAN THEME (NO SHADOWS, FLAT BORDERS) */
    /* ========================================================================= */
    body[data-theme="normal"], body[data-theme="classic"] {
      background-color: #f0f2f5 !important;
      color: #111b21 !important;
    }

    /* Flat cards with hairline subtle border & NO heavy shadows */
    body[data-theme="normal"] .glass-card,
    body[data-theme="classic"] .glass-card,
    body[data-theme="normal"] .section-block,
    body[data-theme="classic"] .section-block,
    body[data-theme="normal"] .modal-content,
    body[data-theme="classic"] .modal-content,
    body[data-theme="normal"] .form-container,
    body[data-theme="classic"] .form-container,
    body[data-theme="normal"] main,
    body[data-theme="classic"] main,
    body[data-theme="normal"] aside,
    body[data-theme="classic"] aside {
      background: #ffffff !important;
      border: 1px solid #e9edef !important;
      box-shadow: none !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      border-radius: 8px !important;
    }

    /* Flat Clean Navigation Bar without glows or rainbow lines */
    body[data-theme="normal"] #navbar-container,
    body[data-theme="classic"] #navbar-container {
      background: #ffffff !important;
      border: 1px solid #e9edef !important;
      box-shadow: 0 1px 2px rgba(11, 20, 26, 0.05) !important;
      border-radius: 8px !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
    }
    body[data-theme="normal"] .h-\[3px\].w-full.bg-gradient-to-r,
    body[data-theme="classic"] .h-\[3px\].w-full.bg-gradient-to-r,
    body[data-theme="normal"] .h-\[2px\].w-full.bg-gradient-to-r,
    body[data-theme="classic"] .h-\[2px\].w-full.bg-gradient-to-r,
    body[data-theme="normal"] .blur-3xl,
    body[data-theme="classic"] .blur-3xl,
    body[data-theme="normal"] .blur-2xl,
    body[data-theme="classic"] .blur-2xl {
      display: none !important;
    }

    /* Flat Header Banner like clean WhatsApp chat top bar */
    body[data-theme="normal"] .header-banner,
    body[data-theme="classic"] .header-banner {
      background: #ffffff !important;
      border: 1px solid #e9edef !important;
      box-shadow: none !important;
      border-radius: 8px !important;
    }
    body[data-theme="normal"] .header-banner h1,
    body[data-theme="classic"] .header-banner h1,
    body[data-theme="normal"] h1, body[data-theme="classic"] h1,
    body[data-theme="normal"] h2, body[data-theme="classic"] h2,
    body[data-theme="normal"] h3, body[data-theme="classic"] h3,
    body[data-theme="normal"] h4, body[data-theme="classic"] h4 {
      color: #111b21 !important;
      font-weight: 700 !important;
      text-shadow: none !important;
    }
    body[data-theme="normal"] .header-banner p,
    body[data-theme="classic"] .header-banner p,
    body[data-theme="normal"] p, body[data-theme="classic"] p,
    body[data-theme="normal"] span, body[data-theme="classic"] span,
    body[data-theme="normal"] label, body[data-theme="classic"] label {
      color: #3b4a54 !important;
      text-shadow: none !important;
    }

    /* Clean, Flat, Crisp Tables */
    body[data-theme="normal"] table,
    body[data-theme="classic"] table,
    body[data-theme="normal"] .mdm-table,
    body[data-theme="classic"] .mdm-table,
    body[data-theme="normal"] #table-container table,
    body[data-theme="classic"] #table-container table {
      border: 1px solid #e9edef !important;
      background: #ffffff !important;
      border-collapse: collapse !important;
      border-radius: 6px !important;
    }
    body[data-theme="normal"] thead th,
    body[data-theme="classic"] thead th,
    body[data-theme="normal"] th,
    body[data-theme="classic"] th {
      background-color: #f0f2f5 !important;
      color: #111b21 !important;
      border: 1px solid #e9edef !important;
      font-weight: 600 !important;
      text-shadow: none !important;
    }
    body[data-theme="normal"] tbody td,
    body[data-theme="classic"] tbody td,
    body[data-theme="normal"] td,
    body[data-theme="classic"] td {
      background-color: #ffffff !important;
      color: #111b21 !important;
      border: 1px solid #e9edef !important;
    }
    body[data-theme="normal"] tbody tr:hover,
    body[data-theme="classic"] tbody tr:hover {
      background-color: #f5f6f6 !important;
    }

    /* WhatsApp Style Flat Inputs */
    body[data-theme="normal"] input,
    body[data-theme="classic"] input,
    body[data-theme="normal"] select,
    body[data-theme="classic"] select,
    body[data-theme="normal"] textarea,
    body[data-theme="classic"] textarea {
      background-color: #f0f2f5 !important;
      border: 1px solid #e9edef !important;
      color: #111b21 !important;
      border-radius: 6px !important;
      box-shadow: none !important;
    }
    body[data-theme="normal"] input:focus,
    body[data-theme="classic"] input:focus,
    body[data-theme="normal"] select:focus,
    body[data-theme="classic"] select:focus,
    body[data-theme="normal"] textarea:focus,
    body[data-theme="classic"] textarea:focus {
      background-color: #ffffff !important;
      border-color: #00a884 !important;
      outline: none !important;
    }

    /* Flat Buttons without heavy neon glows or 3D effects */
    body[data-theme="normal"] button,
    body[data-theme="classic"] button,
    body[data-theme="normal"] .tab-btn,
    body[data-theme="classic"] .tab-btn {
      box-shadow: none !important;
      text-shadow: none !important;
      border-radius: 6px !important;
    }

    /* Complete suppression of all glowing and neon artifacts */
    body[data-theme="normal"] .neon-glow-indigo,
    body[data-theme="classic"] .neon-glow-indigo,
    body[data-theme="normal"] .neon-glow-amber,
    body[data-theme="classic"] .neon-glow-amber,
    body[data-theme="normal"] .glow-shadow-indigo,
    body[data-theme="classic"] .glow-shadow-indigo,
    body[data-theme="normal"] .glow-shadow-indigo-hover:hover,
    body[data-theme="classic"] .glow-shadow-indigo-hover:hover,
    body[data-theme="normal"] .glow-shadow-purple-hover:hover,
    body[data-theme="classic"] .glow-shadow-purple-hover:hover,
    body[data-theme="normal"] .glow-shadow-red-hover:hover,
    body[data-theme="classic"] .glow-shadow-red-hover:hover,
    body[data-theme="normal"] .glow-text-emerald,
    body[data-theme="classic"] .glow-text-emerald {
      box-shadow: none !important;
      text-shadow: none !important;
      border-color: #e9edef !important;
    }

    /* Native Android Mobile App Bar & Touch UX */
    @media (max-width: 1023px) {
      body {
        padding-bottom: 74px !important;
        -webkit-tap-highlight-color: transparent;
        touch-action: manipulation;
      }
      .android-bottom-nav-btn {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 5px 8px;
        border-radius: 12px;
        font-size: 10px;
        font-weight: 700;
        color: #64748b;
        transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
        text-decoration: none;
        user-select: none;
        min-width: 60px;
      }
      .android-bottom-nav-btn i {
        font-size: 16px;
        margin-bottom: 2px;
        transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .android-bottom-nav-btn.active {
        color: #4f46e5 !important;
      }
      .android-bottom-nav-btn.active i {
        transform: scale(1.18);
        color: #4f46e5 !important;
      }
      .android-bottom-nav-btn:active {
        transform: scale(0.92);
      }
      .overflow-x-auto {
        -webkit-overflow-scrolling: touch;
      }
    }
  `;
  document.head.appendChild(styleEl);

  // Define menu structure
  const menuData = [
    { name: "Dashboard", href: "dashboard.html", icon: "fa-chart-pie", color: "text-indigo-400" },
    { name: "Admin Panel", href: "admin.html", icon: "fa-shield-halved", color: "text-rose-400" },
    {
      name: "Teacher & School",
      icon: "fa-chalkboard-user",
      color: "text-emerald-400",
      items: [
        { name: "Teacher", href: "teachers.html" },
        { name: "Guest Teacher", href: "GuestTeachers.html" },
        { name: "SDMC Management", href: "SdmcManagement.html" },
        { name: "About School", href: "AboutSchool.html" }
      ]
    },
    {
      name: "Students",
      icon: "fa-graduation-cap",
      color: "text-sky-400",
      items: [
        { name: "New Admission Form", href: "NewAdmission.html" },
        { name: "New Admission List", href: "NewAdmissionList.html" },
        { name: "View Students", href: "StudentList.html" },
        { name: "Update Details", href: "StudentUpdate.html" },
        { name: "Aadhar Update", href: "ApaarModule.html" },
        { name: "Certificates / ಪ್ರಮಾಣ ಪತ್ರಗಳು (10 Types)", href: "certificates.html" },
        { name: "Bin & TC Out Register / ಮರುಬಳಕೆ ಬುಟ್ಟಿ", href: "RecycleBin.html" }
      ]
    },
    {
      name: "UDISE+ & STS",
      icon: "fa-database",
      color: "text-amber-500",
      items: [
        { name: "UDISE+ Dashboard", href: "UdiseDashboard.html" },
        { name: "UDISE+ Verification Report", href: "UdiseVerification.html" },
        { name: "UDISE+ Data Compare", href: "UdiseCompare.html" },
        { name: "STS Master List / SATS ಪಟ್ಟಿ", href: "StsMasterList.html" },
        { name: "STS & Site Compare / SATS ಹೋಲಿಕೆ", href: "StsCompare.html" },
        { name: "Line-by-Line Compare / ಲೈನ್-ಬೈ-ಲೈನ್ ಹೋಲಿಕೆ", href: "StsUnifiedCompare.html" },
        { name: "Missing STS Check / ಅಲಭ್ಯ STS ತಪಾಸಣೆ", href: "StudentList.html?sts_check=missing" },
        { name: "STS Verified List / ಪರಿಶೀಲಿಸಿದ STS ಪಟ್ಟಿ", href: "StudentList.html?sts_check=has_sts" },
        { name: "SATS / STS Portal (Official)", href: "https://sts.karnataka.gov.in", external: true }
      ]
    },
    {
      name: "Academic",
      icon: "fa-book-open",
      color: "text-pink-400",
      items: [
        { name: "Bridge Course", href: "BridgeCourse.html" },
        { name: "Teacher's Assessment Register / ಶಿಕ್ಷಕರ ವೈಯಕ್ತಿಕ ವಹಿ", href: "TeacherAssessmentRegister.html" },
        { name: "CCE Assessment", href: "CceAssessmet.html" },
        { name: "CCE Consolidated Report / ಸಿಸಿಇ ಸಂಯೋಜಿತ ವರದಿ", href: "CceConsolidatedReport.html" },
        { name: "CCE Part-B Entry / ಭಾಗ-ಬಿ ದಾಖಲಿಸುವ ಪೇಜ್", href: "CcePartB.html" },
        { name: "LBA Assessment", href: "LbaAssessment.html" },
        { name: "FLN Assessment", href: "FlnAssessment.html" },
        { name: "Attendance Management / ಹಾಜರಾತಿ ನಿರ್ವಹಣೆ", href: "Attendance.html" }
      ]
    },
    {
      name: "MDM & SNF",
      icon: "fa-bowl-rice",
      color: "text-amber-400",
      items: [
        { name: "MDM (ಮಧ್ಯಾಹ್ನದ ಬಿಸಿಯೂಟ)", href: "MdmManagement.html" },
        { name: "Egg, Banana & Chikki (ಮೊಟ್ಟೆ / ಬಾಳೆಹಣ್ಣು / ಚಿಕ್ಕಿ)", href: "EggBananaDistribution.html" },
        { name: "SNF (ಪೌಷ್ಟಿಕ ಆಹಾರ / Sai Sure)", href: "snf.html" },
        { name: "Custom Reports / ಕಸ್ಟಮ್ ವರದಿಗಳು", href: "custom_reports.html" }
      ]
    },
    {
      name: "Incentives",
      icon: "fa-gift",
      color: "text-amber-400",
      items: [
        { name: "Incentives Dashboard", href: "incentives.html" },
        { name: "Shoe & Socks Tracker (ಶೂ & ಸಾಕ್ಸ್ ವಿತರಣೆ)", href: "ShoeTracker.html" },
        { name: "Textbook Distribution", href: "TextbookDistribution.html" },
        { name: "Uniform Distribution", href: "UniformDistribution.html" },
        { name: "Height & Weight Tracker", href: "HeightWeightTracker.html" }
      ]
    },
    {
      name: "Finance",
      icon: "fa-wallet",
      color: "text-emerald-400",
      items: [
        { name: "Finance Dashboard / ಡ್ಯಾಶ್‌ಬೋರ್ಡ್", href: "Finance.html?tab=dashboard" },
        { name: "Fee Collection / ಶುಲ್ಕ ಸಂಗ್ರಹಣೆ", href: "Finance.html?tab=collection" },
        { name: "Fee Settings / ಶುಲ್ಕ ಸೆಟ್ಟಿಂಗ್ಸ್", href: "Finance.html?tab=settings" }
      ]
    },
    {
      name: "Letters / ???????",
      icon: "fa-envelope-open-text",
      color: "text-indigo-400",
      items: [
        { name: "Write Letter / ??? ????", href: "Letters.html?tab=write" },
        { name: "Saved Letters / ????? ???", href: "Letters.html?tab=archive" },
        { name: "Address Book / ????? ??????", href: "Letters.html?tab=contacts" },
        { name: "Templates / ????? ???????", href: "Letters.html?tab=templates" }
      ]
    },
    {
      name: "Govt Portals",
      icon: "fa-globe",
      color: "text-teal-400",
      items: [
        { name: "SATS / STS Portal", href: "https://sts.karnataka.gov.in", external: true },
        { name: "Mid-Day Meals (PM POSHAN)", href: "https://pmposhan.karnataka.gov.in", external: true },
        { name: "Shikshana Kirana", href: "https://choas.karnataka.gov.in", external: true }
      ]
    }
  ];

  const currentPath = window.location.pathname.split('/').pop() || 'dashboard.html';

  function isLinkActive(item) {
    const cleanHref = href => href ? href.split('?')[0] : '';
    if (item.href && cleanHref(item.href) === currentPath) return true;
    if (item.items) {
      return item.items.some(sub => cleanHref(sub.href) === currentPath);
    }
    return false;
  }

  function renderNavbar() {
    const layout = localStorage.getItem('school_nav_layout') || 'default_top';
    const placeholder = document.getElementById('navbar-placeholder');
    if (!placeholder) return;

    applyBodyPadding(layout);

    const defaultLogoUrl = "https://gsayvnnnfrrkwdfwocbu.supabase.co/storage/v1/object/public/school-logo/Gemini_Generated_Image_pjk3eppjk3eppjk3.png";
    const logoUrl = localStorage.getItem('school_logo_url') || defaultLogoUrl;

    let headerHtml = '';

    if (layout === 'compact_top') {
      headerHtml = `
        <div id="navbar-container" class="mx-auto mt-2 mb-2 max-w-[98%] rounded-2xl border border-slate-900/10 backdrop-blur-2xl bg-white/50 shadow-[0_8px_30px_rgba(0,0,0,0.08)] text-slate-900 no-print flex flex-col flex-shrink-0">
          <div class="w-full flex items-center justify-between px-4 py-2 border-b border-slate-900/5 gap-4">
            <!-- Left Brand -->
            <div class="flex items-center gap-2 shrink-0">
              <img src="${logoUrl}" alt="School Logo" class="h-8 w-8 object-contain rounded-lg border border-slate-200 bg-white p-0.5">
              <div class="min-w-0">
                <h1 class="text-xs font-black uppercase tracking-wider text-slate-800 school-title-short truncate">GHPS Marched</h1>
                <p class="text-[7px] text-indigo-900/80 font-bold school-title-kn truncate">ಸ.ಹಿ.ಪ್ರಾ.ಶಾಲೆ</p>
              </div>
            </div>

            <!-- Center Sticky Desktop Navigation -->
            <nav class="hidden lg:flex flex-1 justify-center items-center gap-1 z-40 flex-wrap" id="desktopNav">
              <!-- Desktop menu items will be injected here with compact styling -->
            </nav>

            <!-- Right Controls -->
            <!-- Right Controls -->
            <div class="flex items-center gap-2 text-xs shrink-0">
              <!-- Theme Selector -->
              <div class="hidden sm:flex items-center gap-1.5 bg-slate-900/5 border border-slate-900/10 rounded-xl px-2 py-1 shadow-sm">
                <span class="text-slate-400 font-bold text-[9px] uppercase tracking-wider"><i class="fa-solid fa-palette text-indigo-500"></i> Theme:</span>
                <select id="themeSelector" onchange="changeTheme(this.value)" class="bg-transparent text-slate-800 border-0 text-xs font-bold focus:outline-none cursor-pointer">
                  <option class="bg-slate-900 text-white" value="normal">Normal (ಸರಳ ವಿನ್ಯಾಸ)</option>
                  <option class="bg-slate-900 text-white" value="light">Modern Light</option>
                  <option class="bg-slate-900 text-white" value="dark">Dark</option>
                  <option class="bg-slate-900 text-white" value="gray">Gray</option>
                  <option class="bg-slate-900 text-white" value="blue">Blue</option>
                  <option class="bg-slate-900 text-white" value="green">Green</option>
                </select>
              </div>

              <!-- Version Badge Button with Auto Updated Timestamp -->
              <button onclick="window.openWhatsNewModal()" class="flex items-center gap-1.5 bg-gradient-to-r from-amber-500/10 via-emerald-500/10 to-indigo-500/10 hover:from-amber-500/20 hover:to-indigo-500/20 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-extrabold px-2.5 py-0.5 rounded-full text-[10px] transition cursor-pointer shadow-sm" title="Page: ${window.getCurrentPageName()} • Version: v${window.getCurrentPageVersion()} • Updated: ${window.getFormattedPageLastModified()} - Click for Details & Force Reload">
                <i class="fa-solid fa-wand-magic-sparkles text-amber-500 text-[10px]"></i>
                <span>v${window.getCurrentPageVersion()}</span>
                <span class="text-[9px] font-mono opacity-85 hidden sm:inline border-l border-emerald-500/30 pl-1.5 text-slate-600 dark:text-slate-300"><i class="fa-regular fa-clock text-[8px] mr-0.5"></i>${window.getFormattedPageLastModified()}</span>
              </button>

              <!-- User Badge Capsule -->
              <div class="flex items-center gap-1 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 rounded-full px-2.5 py-1 shadow-inner">
                <i class="fa-solid fa-user-circle text-indigo-500 text-xs"></i>
                <span id="headerUser" class="font-bold text-slate-850 text-[11px] truncate max-w-[80px]">User</span>
              </div>

              <!-- Logout Button -->
              <button onclick="handleLogout()" class="bg-red-500/10 hover:bg-red-650 border border-red-500/30 hover:border-red-600 text-red-600 hover:text-white px-2.5 py-1 rounded-full text-[10px] font-bold transition duration-300 cursor-pointer flex items-center gap-1 shadow-sm">
                <i class="fa-solid fa-arrow-right-from-bracket text-[10px]"></i> <span class="hidden sm:inline">Logout</span>
              </button>

              <!-- Hamburger menu button -->
              <button id="mobileMenuBtn" class="flex lg:hidden items-center justify-center p-1.5 text-slate-600 hover:text-black hover:bg-slate-900/5 rounded-lg focus:outline-none cursor-pointer">
                <i class="fa-solid fa-bars text-xs"></i>
              </button>
            </div>
          </div>

          <!-- Mobile Menu Drawer (screens < 1024px) -->
          <div id="mobileMenuPanel" class="hidden lg:hidden w-full bg-white border-t border-slate-250 max-h-[75vh] overflow-y-auto mobile-menu-drawer transition-all duration-300 z-35 rounded-b-2xl shadow-lg">
            <div class="px-4 py-3 space-y-1.5 text-sm font-semibold" id="mobileNav">
              <!-- Mobile menu items will be injected here -->
            </div>
          </div>
        </div>
      `;
    } else if (layout === 'side') {
      headerHtml = `
        <div id="navbar-container" class="no-print">
          <!-- Desktop Left Sidebar (screens >= 1024px) -->
          <aside class="hidden lg:flex fixed top-0 left-0 bottom-0 w-[270px] h-screen bg-slate-950 border-r border-slate-800/80 flex flex-col justify-between text-white z-50 shadow-[4px_0_30px_rgba(0,0,0,0.5)]">
            <!-- Top Radium Gradient Line -->
            <div class="h-1 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>

            <!-- Brand & User Profile -->
            <div class="p-4 flex flex-col gap-3 border-b border-slate-800/80 bg-slate-900/60">
              <div class="flex items-center gap-3">
                <img src="${logoUrl}" alt="School Logo" class="h-14 w-14 object-contain rounded-xl border border-indigo-500/40 bg-white/10 p-1 shadow-lg shadow-indigo-500/20">
                <div class="min-w-0 flex-1">
                  <h1 class="text-xs font-black uppercase tracking-wider text-white school-title-short truncate drop-shadow-sm">GHPS Marched</h1>
                  <p class="text-[9px] text-sky-300 font-extrabold tracking-wide school-title-kn truncate mt-0.5">ಸ.ಹಿ.ಪ್ರಾ.ಶಾಲೆ, ಮರ್ಚೆಡ್</p>
                </div>
              </div>
              
              <!-- User Badge Capsule -->
              <div class="flex items-center justify-between bg-slate-900 border border-slate-800 rounded-xl p-2 shadow-inner">
                <div class="flex items-center gap-2 min-w-0">
                  <div class="w-7 h-7 rounded-lg bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 flex items-center justify-center font-bold text-xs shrink-0">
                    <i class="fa-solid fa-user-shield"></i>
                  </div>
                  <div class="flex flex-col min-w-0">
                    <span id="headerUser" class="font-bold text-slate-100 text-xs truncate max-w-[120px]">User</span>
                    <span class="text-[8px] font-extrabold uppercase text-indigo-400 font-mono tracking-wider">${userRole}</span>
                  </div>
                </div>
                <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" title="System Online"></span>
              </div>

              <!-- Version Badge Button -->
              <button type="button" onclick="window.openWhatsNewModal()" class="flex items-center justify-between w-full bg-gradient-to-r from-amber-500/10 via-emerald-500/10 to-indigo-500/10 hover:from-amber-500/20 hover:to-indigo-500/20 border border-emerald-500/40 text-emerald-300 font-extrabold px-3 py-1.5 rounded-xl text-xs transition cursor-pointer shadow-xs" title="Page: ${window.getCurrentPageName()} • Version: v${window.getCurrentPageVersion()} • Updated: ${window.getFormattedPageLastModified()}">
                <span class="flex items-center gap-1.5"><i class="fa-solid fa-wand-magic-sparkles text-amber-400 text-xs"></i> ನೂತನ ಅಪ್‌ಡೇಟ್</span>
                <span class="px-1.5 py-0.5 bg-emerald-500/30 text-emerald-300 rounded-full text-[9px] font-mono font-bold">v${window.getCurrentPageVersion()}</span>
              </button>
            </div>

            <!-- Sidebar Nav Links -->
            <nav class="flex-1 px-3 py-3 space-y-1.5 overflow-y-auto mobile-menu-drawer" id="desktopNav">
              <!-- Vertical menu items will be injected here -->
            </nav>

            <!-- Bottom Controls -->
            <div class="p-3.5 border-t border-slate-800 bg-slate-900/90 space-y-2.5">
              <div class="flex items-center justify-between bg-black/60 border border-slate-800 rounded-xl px-3 py-1.5">
                <span id="liveDate" class="text-[9px] text-slate-300 font-extrabold uppercase tracking-wider"></span>
                <span id="liveClock" class="font-mono font-black text-emerald-400 text-xs glow-text-emerald"></span>
              </div>
              
              <!-- Theme Selector -->
              <div class="flex items-center justify-between bg-slate-800/80 border border-slate-700/80 rounded-xl px-2.5 py-1">
                <span class="text-slate-300 font-extrabold text-[9px] uppercase tracking-wider"><i class="fa-solid fa-palette text-indigo-400 mr-1"></i> Theme:</span>
                <select id="themeSelector" onchange="changeTheme(this.value)" class="bg-slate-900 text-white border border-slate-700 rounded-lg text-xs font-bold focus:outline-none cursor-pointer py-0.5 px-1">
                  <option value="normal">Normal (ಸರಳ ವಿನ್ಯಾಸ)</option>
                  <option value="light">Modern Light</option>
                  <option value="dark">Dark</option>
                  <option value="gray">Gray</option>
                  <option value="blue">Blue</option>
                  <option value="green">Green</option>
                </select>
              </div>
              
              <button type="button" onclick="handleLogout()" class="w-full bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-700 hover:to-rose-800 text-white py-2 rounded-xl text-xs font-extrabold transition-all duration-300 flex items-center justify-center gap-2 shadow-md cursor-pointer border-0">
                <i class="fa-solid fa-right-from-bracket"></i> Logout
              </button>
            </div>
          </aside>

          <!-- Mobile Top Header (screens < 1024px) -->
          <div class="lg:hidden w-full sticky top-0 z-50 flex flex-col flex-shrink-0 shadow-[0_12px_40px_rgba(0,0,0,0.3)] border-b border-white/10 backdrop-blur-2xl bg-slate-950/50 text-white">
            <!-- Top Neon Gradient line -->
            <div class="h-[2px] w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
            <div class="w-full px-4 py-2.5 flex justify-between items-center z-50">
              <div class="flex items-center gap-2">
                <img src="${logoUrl}" alt="School Logo" class="h-12 w-12 object-contain rounded-lg border border-white/10 bg-white/5 p-0.5">
                <div>
                  <h1 class="text-xs font-extrabold uppercase tracking-wider text-indigo-100 school-title-short truncate max-w-[150px]">GHPS Marched</h1>
                  <p class="text-[8px] text-indigo-300/70 font-semibold tracking-wider school-title-kn truncate max-w-[150px]">ಸ.ಹಿ.ಪ್ರಾ.ಶಾಲೆ, ಮರ್ಚೆಡ್</p>
                </div>
              </div>
              
              <div class="flex items-center gap-2 text-xs">
                <!-- Mobile Logout -->
                <button onclick="handleLogout()" class="bg-red-500/10 hover:bg-red-600 border border-red-500/30 hover:border-red-600 text-red-400 hover:text-white px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-300 flex items-center gap-1 shadow-sm glow-shadow-red-hover">
                  <i class="fa-solid fa-right-from-bracket text-[10px]"></i>
                </button>
                <!-- Hamburger menu button -->
                <button id="mobileMenuBtn" class="flex items-center justify-center p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg focus:outline-none cursor-pointer">
                  <i class="fa-solid fa-bars text-base"></i>
                </button>
              </div>
            </div>
            
            <!-- Mobile Accordion Menu Drawer -->
            <div id="mobileMenuPanel" class="hidden w-full bg-slate-950 border-t border-slate-900 max-h-[75vh] overflow-y-auto mobile-menu-drawer transition-all duration-300 z-35">
              <div class="px-4 py-3 space-y-1.5 text-sm font-semibold" id="mobileNav">
                <!-- Mobile menu items will be injected here -->
                <div class="flex items-center justify-between pt-4 border-t border-slate-850 mt-3 flex-wrap gap-2">
                  <div class="flex items-center gap-1 bg-white/5 px-2 py-0.5 rounded-xl border border-white/10">
                    <span class="text-slate-400 text-[9px] font-bold uppercase"><i class="fa-solid fa-palette text-indigo-400 mr-1"></i>Theme:</span>
                    <select id="themeSelectorMobile" onchange="changeTheme(this.value)" class="bg-transparent text-white border-0 text-xs focus:outline-none">
                      <option class="bg-slate-900 text-white" value="normal">Normal (ಸರಳ ವಿನ್ಯಾಸ)</option>
                      <option class="bg-slate-900 text-white" value="light">Modern Light</option>
                      <option class="bg-slate-900 text-white" value="dark">Dark</option>
                      <option class="bg-slate-900 text-white" value="gray">Gray</option>
                      <option class="bg-slate-900 text-white" value="blue">Blue</option>
                      <option class="bg-slate-900 text-white" value="green">Green</option>
                    </select>
                  </div>
                  <div class="flex flex-col text-right font-medium">
                    <span id="liveDateMobile" class="text-[9px] text-slate-400"></span>
                    <span id="liveClockMobile" class="font-bold text-emerald-400 text-xs"></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (layout === 'modern_top' || layout === 'default_top') {
      headerHtml = `
        <div id="navbar-container" class="mx-auto mt-2 mb-2 max-w-[98%] rounded-3xl border border-slate-900/10 dark:border-slate-800 backdrop-blur-2xl bg-white/60 dark:bg-slate-900/60 shadow-[0_12px_40px_rgba(0,0,0,0.12)] text-slate-900 dark:text-slate-100 no-print flex flex-col flex-shrink-0 transition-all duration-300">
          <!-- Top Neon Radium Gradient line -->
          <div class="h-[3px] w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500 rounded-t-3xl"></div>
          
          <!-- COLLAPSED STATE (SHOW ONLY THE LOGO ICON) -->
          <div class="nav-collapsed-content" onclick="window.togglePortalNav(false)" title="ಕ್ಲಿಕ್ ಮಾಡಿ ನ್ಯಾವಿಗೇಷನ್ ತೆರೆಯಿರಿ (Click to Open Menu)">
            <div class="nav-collapsed-icon-btn group">
              <img src="${logoUrl}" alt="School Logo" class="group-hover:scale-105 transition-transform">
              <div class="absolute -bottom-1 -right-1 bg-indigo-600 text-white rounded-full w-4 h-4 flex items-center justify-center text-[9px] shadow-sm border border-white dark:border-slate-800">
                <i class="fa-solid fa-bars"></i>
              </div>
            </div>
          </div>

          <!-- EXPANDED FULL HEADER -->
          <div class="nav-expanded-content flex flex-col w-full">
            <!-- Top Row (Logo, School Name, Controls) -->
            <div class="w-full px-3.5 sm:px-6 py-2.5 sm:py-3.5 flex items-center justify-between gap-2 sm:gap-4">
              <!-- Left Logo & Brand -->
              <div class="flex items-center gap-2 sm:gap-3 shrink min-w-0 cursor-pointer group" onclick="window.togglePortalNav(true)" title="ಕ್ಲಿಕ್ ಮಾಡಿ ಕುಗ್ಗಿಸಿ (Click to Collapse Navigation)">
                <img src="${logoUrl}" alt="School Logo" class="h-10 w-10 sm:h-14 sm:w-14 md:h-16 md:w-16 object-contain rounded-xl sm:rounded-2xl shadow-sm border border-slate-900/5 dark:border-white/10 bg-white/40 dark:bg-slate-800 p-1 shrink-0 transition-all duration-300 group-hover:scale-105">
                <div class="flex flex-col min-w-0">
                  <h1 class="text-xs sm:text-sm md:text-lg font-black uppercase tracking-wider bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 dark:from-white dark:via-indigo-200 dark:to-white bg-clip-text text-transparent truncate school-title-full">GHPS Marched</h1>
                  <p class="text-[9px] sm:text-[10px] md:text-xs text-indigo-800 dark:text-indigo-300 font-extrabold tracking-wider uppercase truncate school-title-kn mt-0.5">ಸ.ಹಿ.ಪ್ರಾ.ಶಾಲೆ, ಮರ್ಚೆಡ್</p>
                </div>
              </div>

              <!-- Right Status & Controls for Desktop (Hidden on Mobile) -->
              <div class="hidden md:flex items-center gap-1.5 text-[10px] shrink-0 justify-end">
                <div class="flex items-center gap-2 bg-slate-950/95 border border-slate-800/60 rounded-lg px-2 py-1 shadow-inner">
                  <span id="liveDate" class="text-[8px] text-slate-400 font-bold tracking-wider uppercase"></span>
                  <div class="w-px h-2.5 bg-slate-800"></div>
                  <span id="liveClock" class="font-mono font-black text-emerald-400 text-[10px] tracking-wider glow-text-emerald"></span>
                </div>

                <!-- Theme Selector -->
                <div class="flex items-center gap-1.5 bg-slate-900/5 dark:bg-white/10 border border-slate-900/10 dark:border-white/10 rounded-lg px-2 py-1 shadow-sm transition-all duration-300">
                  <span class="text-slate-400 font-bold text-[8px] uppercase tracking-wider"><i class="fa-solid fa-palette text-indigo-500 text-[8px]"></i> Theme:</span>
                  <select id="themeSelector" onchange="changeTheme(this.value)" class="bg-transparent text-slate-800 dark:text-white border-0 rounded text-[10px] font-bold focus:outline-none cursor-pointer py-0">
                    <option class="bg-slate-900 text-white" value="normal">Normal (ಸರಳ ವಿನ್ಯಾಸ)</option>
                    <option class="bg-slate-900 text-white" value="light">Modern Light</option>
                    <option class="bg-slate-900 text-white" value="dark">Dark</option>
                    <option class="bg-slate-900 text-white" value="gray">Gray</option>
                    <option class="bg-slate-900 text-white" value="blue">Blue</option>
                    <option class="bg-slate-900 text-white" value="green">Green</option>
                  </select>
                </div>
                
                <!-- Version Badge Button with Auto Updated Timestamp -->
                <button onclick="window.openWhatsNewModal()" class="flex items-center gap-1.5 bg-gradient-to-r from-amber-500/10 via-emerald-500/10 to-indigo-500/10 hover:from-amber-500/20 hover:to-indigo-500/20 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-extrabold px-2.5 py-0.5 rounded-full text-[10px] transition cursor-pointer shadow-sm" title="Version ${window.PORTAL_VERSION} • Updated: ${window.getFormattedPageLastModified()} - Click for Details & Force Reload">
                  <i class="fa-solid fa-wand-magic-sparkles text-amber-500 text-[10px]"></i>
                  <span>v${window.PORTAL_VERSION}</span>
                  <span class="text-[9px] font-mono opacity-85 hidden md:inline border-l border-emerald-500/30 pl-1.5 text-slate-600 dark:text-slate-300"><i class="fa-regular fa-clock text-[8px] mr-0.5"></i>${window.getFormattedPageLastModified()}</span>
                </button>

                <!-- User Badge Capsule -->
                <div class="flex items-center gap-1 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 rounded-full px-2.5 py-0.5 shadow-inner">
                  <i class="fa-solid fa-user-circle text-[10px] text-indigo-500"></i>
                  <span id="headerUser" class="font-bold text-slate-850 dark:text-slate-200 text-[10px] truncate max-w-[100px]">User</span>
                </div>

                <!-- Collapse Toggle Button -->
                <button type="button" onclick="window.togglePortalNav(true)" class="flex items-center gap-1 bg-slate-900/5 hover:bg-indigo-600 hover:text-white dark:bg-white/10 dark:hover:bg-indigo-600 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 px-2.5 py-1 rounded-full text-[10px] font-bold transition-all duration-200 cursor-pointer shadow-xs" title="ಕುಗ್ಗಿಸಿ">
                  <i class="fa-solid fa-compress text-indigo-500"></i>
                  <span>ಕುಗ್ಗಿಸಿ</span>
                </button>

                <!-- Logout Button -->
                <button onclick="handleLogout()" class="bg-red-500/10 hover:bg-red-650 border border-red-500/30 hover:border-red-650 text-red-600 hover:text-white px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all duration-300 cursor-pointer flex items-center gap-1.5 shadow-sm">
                  <i class="fa-solid fa-right-from-bracket text-[10px]"></i> <span>Logout</span>
                </button>
              </div>

              <!-- Mobile Top Right (Hamburger & User Capsule) -->
              <div class="flex md:hidden items-center gap-2 shrink-0">
                <!-- User Capsule Mobile -->
                <div class="flex items-center gap-1 bg-indigo-50 dark:bg-slate-800 border border-indigo-200/60 dark:border-slate-700 rounded-full px-2 py-0.5 text-[10px]">
                  <i class="fa-solid fa-user text-indigo-600 dark:text-indigo-400 text-[9px]"></i>
                  <span id="headerUserMobile" class="font-black text-indigo-950 dark:text-slate-100 max-w-[65px] truncate">User</span>
                </div>

                <!-- Mobile Hamburger Button -->
                <button id="mobileMenuBtn" class="flex items-center justify-center p-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm border-0 cursor-pointer transition active:scale-95">
                  <i class="fa-solid fa-bars text-sm"></i>
                </button>
              </div>
            </div>

            <!-- Bottom Row: Navigation menu -->
            <nav class="hidden md:flex w-full bg-slate-900/[0.01] text-slate-900 px-6 pb-3.5 justify-start items-center gap-2 gap-y-2.5 z-40 flex-wrap rounded-b-3xl" id="desktopNav">
              <!-- Navigation menu items will be injected here -->
            </nav>

            <!-- Mobile Menu Panel -->
            <div id="mobileMenuPanel" class="hidden md:hidden w-full bg-white dark:bg-slate-900 border-t border-slate-250 dark:border-slate-800 max-h-[75vh] overflow-y-auto mobile-menu-drawer transition-all duration-300 z-30 rounded-b-3xl shadow-lg">
              <div class="px-4 py-3 space-y-1.5 text-sm font-semibold" id="mobileNav">
                <!-- Mobile navigation menu items will be injected here -->
                <div class="flex items-center gap-2 pt-4 border-t border-slate-200 dark:border-slate-800 mt-3 sm:hidden justify-between">
                  <div class="flex items-center gap-1 bg-slate-900/5 px-2.5 py-1 rounded-xl border border-slate-900/10">
                    <span class="text-slate-500 text-[10px] font-bold uppercase"><i class="fa-solid fa-palette text-indigo-500 mr-1"></i>Theme:</span>
                    <select id="themeSelectorMobile" onchange="changeTheme(this.value)" class="bg-transparent text-slate-800 dark:text-white border-0 text-xs focus:outline-none">
                      <option class="bg-slate-900 text-white" value="light">Light</option>
                      <option class="bg-slate-900 text-white" value="dark">Dark</option>
                      <option class="bg-slate-900 text-white" value="gray">Gray</option>
                      <option class="bg-slate-900 text-white" value="blue">Blue</option>
                      <option class="bg-slate-900 text-white" value="green">Green</option>
                    </select>
                  </div>
                  <div class="flex flex-col text-right font-medium">
                    <span id="liveDateMobile" class="text-[10px] text-slate-500"></span>
                    <span id="liveClockMobile" class="font-bold text-emerald-600 text-xs"></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    placeholder.innerHTML = headerHtml;

    const desktopNav = document.getElementById('desktopNav');
    const mobileNav = document.getElementById('mobileNav');

    let menuHtmlDesktop = '';
    let menuHtmlMobile = '';

    // Filter menuData based on feature permissions for regular teachers
    const cachedPerms = localStorage.getItem('school_permissions');
    let permissions = {};
    if (cachedPerms) {
      try {
        permissions = JSON.parse(cachedPerms);
      } catch (e) {
        // ignore
      }
    }
    const userRole = localStorage.getItem('user_role') || 'Teacher';

    const pagePermissionMap = {
      // Students
      'NewAdmission.html': 'new_admission',
      'NewAdmissionList.html': 'admission_list',
      'StudentList.html': 'student_list',
      'StudentUpdate.html': 'student_update',
      'ApaarModule.html': 'aadhar_update',
      'certificates.html': 'certificates',
      'RecycleBin.html': 'recycle_bin',
      'tc.html': 'certificates',
      'marks_card.html': 'cce_assessment',

      // Academic & Assessment
      'BridgeCourse.html': 'bridge_course',
      'TeacherAssessmentRegister.html': 'teacher_assessment_register',
      'CceAssessmet.html': 'cce_assessment',
      'CceConsolidatedReport.html': 'cce_consolidated_report',
      'CcePartB.html': 'cce_part_b',
      'LbaAssessment.html': 'lba_assessment',
      'FlnAssessment.html': 'fln_assessment',
      'Attendance.html': 'attendance',

      // UDISE+ & STS
      'UdiseDashboard.html': 'udise_dashboard',
      'UdiseVerification.html': 'udise_verification',
      'UdiseCompare.html': 'udise_compare',
      'StsMasterList.html': 'sts_master',
      'StsCompare.html': 'sts_compare',
      'StsUnifiedCompare.html': 'sts_unified_compare',

      // Incentives
      'incentives.html': 'incentives',
      'ShoeTracker.html': 'shoe_socks',
      'EggBananaDistribution.html': 'egg_banana',
      'TextbookDistribution.html': 'textbook_distribution',
      'UniformDistribution.html': 'uniform_distribution',
      'HeightWeightTracker.html': 'height_weight',

      // MDM & SNF & Reports
      'MdmManagement.html': 'mdm_management',
      'snf.html': 'snf_management',
      'custom_reports.html': 'custom_reports',

      // Teachers & Staff
      'teachers.html': 'teachers_directory',
      'GuestTeachers.html': 'guest_teachers',
      'SdmcManagement.html': 'sdmc_management',
      'AboutSchool.html': 'about_school',

      // Finance
      'Finance.html': 'finance'
    };

    const activeMenuData = menuData.map(item => {
      // Hide Admin Panel for non-admin/non-developer users
      if (item.href === "admin.html" && userRole !== 'Admin' && userRole !== 'developer') {
        return null;
      }

      // check direct item permission
      const itemKey = pagePermissionMap[item.href];
      if (itemKey && userRole !== 'Admin' && userRole !== 'developer') {
        const isAllowed = permissions[itemKey] === true;
        if (!isAllowed) return null;
      }

      if (item.items) {
        let filteredItems = item.items.filter(sub => {
          const subKey = pagePermissionMap[sub.href];
          if (subKey && userRole !== 'Admin' && userRole !== 'developer') {
            return permissions[subKey] === true; // strictly true, defaults to false!
          }
          return true;
        });
        if (filteredItems.length === 0) return null;
        
        // Inject UDISE+ dynamic submenus
        if (item.name.includes("UDISE")) {
          let dynamicSubmenus = [];
          try {
            const stored = localStorage.getItem('udise_reports_config');
            if (stored) {
              const list = JSON.parse(stored);
              if (Array.isArray(list)) {
                dynamicSubmenus = list.map(r => ({
                  name: r.name,
                  href: `UdiseReportView.html?reportId=${r.id}`
                }));
              }
            }
          } catch (e) {
            console.error("Failed to parse UDISE+ config:", e);
          }
          
          const dashboardItem = filteredItems.find(sub => sub.href === "UdiseDashboard.html") || { name: "UDISE+ Dashboard", href: "UdiseDashboard.html" };
          const verificationItem = filteredItems.find(sub => sub.href === "UdiseVerification.html") || { name: "UDISE+ Verification Report", href: "UdiseVerification.html" };
          const compareItem = filteredItems.find(sub => sub.href === "UdiseCompare.html") || { name: "UDISE+ Data Compare", href: "UdiseCompare.html" };
          
          const remainingItems = filteredItems.filter(sub => 
            sub.href !== "UdiseDashboard.html" && 
            sub.href !== "UdiseVerification.html" && 
            sub.href !== "UdiseCompare.html"
          );

          filteredItems = [dashboardItem, ...dynamicSubmenus, verificationItem, compareItem, ...remainingItems];
        }
        
        return { ...item, items: filteredItems };
      }
      return item;
    }).filter(Boolean);

    activeMenuData.forEach(item => {
      const active = isLinkActive(item);
      let activeClassDesktop = '';
      if (layout === 'side') {
        activeClassDesktop = active 
          ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white font-extrabold shadow-lg shadow-indigo-500/25 border-l-4 border-indigo-400 scale-[1.02]' 
          : 'text-slate-100 hover:bg-slate-800/80 hover:text-white border-l-4 border-transparent font-bold';
      } else if (layout === 'compact_top') {
        activeClassDesktop = active 
          ? 'bg-indigo-650 text-white font-extrabold px-2.5 py-1 text-[10px] rounded-lg shadow-sm border border-indigo-700' 
          : 'text-slate-700 hover:bg-slate-100 hover:text-black px-2.5 py-1 text-[10px] font-bold border border-transparent';
      } else {
        activeClassDesktop = active 
          ? 'active-nav-tab border border-indigo-500/30' 
          : 'text-slate-800 hover:bg-black/5 hover:text-black border border-transparent';
      }
      
      const activeClassMobile = active 
        ? (layout === 'side' 
            ? 'bg-indigo-950/40 text-indigo-400 border-l-4 border-indigo-500 font-bold shadow-inner' 
            : 'bg-indigo-50 text-indigo-600 border-l-4 border-indigo-500 font-bold') 
        : (layout === 'side' 
            ? 'text-slate-300 hover:bg-slate-850 hover:text-white border-l-4 border-transparent' 
            : 'text-slate-800 hover:bg-slate-50 hover:text-black border-l-4 border-transparent');

      if (item.items) {
        if (layout === 'side') {
          // Accordion for sidebar
          const sidebarCollapseId = `sidebar-collapse-${item.name.replace(/\s+/g, '')}`;
          const isCollapsed = !active;
          
          menuHtmlDesktop += `
            <div class="w-full">
              <button onclick="toggleSidebarAccordion('${sidebarCollapseId}')" class="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all duration-200 focus:outline-none ${activeClassDesktop}">
                <span class="flex items-center gap-2">
                  <i class="fa-solid ${item.icon} ${item.color} text-xs"></i>
                  <span>${item.name}</span>
                </span>
                <i id="${sidebarCollapseId}-arrow" class="fa-solid fa-chevron-right text-[9px] opacity-70 transition-transform duration-200 ${!isCollapsed ? 'rotate-90' : ''}"></i>
              </button>
              <div id="${sidebarCollapseId}" class="${isCollapsed ? 'hidden' : ''} pl-5 pr-1 py-1 space-y-1 mt-1 border-l border-slate-800 ml-4">
                ${item.items.map(sub => {
                  const subActive = sub.href === currentPath || sub.href.split('?')[0] === currentPath;
                  return `
                    <a href="${sub.href}" ${sub.external ? 'target="_blank"' : ''} class="block py-1.5 px-3 text-xs font-bold rounded-lg transition-all duration-200 ${
                      subActive 
                        ? 'text-sky-300 bg-indigo-950/70 font-extrabold border-l-2 border-sky-400 pl-3.5 shadow-inner' 
                        : 'text-slate-200 hover:text-white hover:bg-slate-800/70'
                    }">
                      ${sub.name}
                      ${sub.external ? '<i class="fa-solid fa-arrow-up-right-from-square text-[8px] opacity-50 ml-1"></i>' : ''}
                    </a>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        } else if (layout === 'compact_top') {
          // Compact dropdown for horizontal nav
          menuHtmlDesktop += `
            <div class="nav-dropdown-item group relative">
              <button class="flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold ${activeClassDesktop} transition focus:outline-none cursor-pointer">
                <i class="fa-solid ${item.icon} ${item.color} text-[10px]"></i>
                <span>${item.name}</span>
                <i class="fa-solid fa-chevron-down text-[8px] opacity-70 ml-0.5 group-hover:rotate-180 transition-transform duration-200"></i>
              </button>
              <div class="nav-dropdown-list absolute left-0 mt-1 w-48 rounded-xl bg-white border border-slate-200 text-slate-900 shadow-xl backdrop-blur-2xl py-1.5 z-50">
                ${item.items.map(sub => `
                  <a href="${sub.href}" ${sub.external ? 'target="_blank"' : ''} class="flex items-center justify-between px-3 py-1.5 text-[10px] font-bold text-slate-800 hover:bg-indigo-650 hover:text-white transition-all duration-200 rounded-lg mx-1">
                    <span>${sub.name}</span>
                    ${sub.external ? '<i class="fa-solid fa-arrow-up-right-from-square text-[8px] opacity-50"></i>' : ''}
                  </a>
                `).join('')}
              </div>
            </div>
          `;
        } else {
          // Dropdown for horizontal nav
          menuHtmlDesktop += `
            <div class="nav-dropdown-item group relative">
              <button class="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold ${activeClassDesktop} transition focus:outline-none cursor-pointer">
                <i class="fa-solid ${item.icon} ${item.color} text-[10px]"></i>
                <span>${item.name}</span>
                <i class="fa-solid fa-chevron-down text-[8px] opacity-70 ml-0.5 group-hover:rotate-180 transition-transform duration-200"></i>
              </button>
              <div class="nav-dropdown-list absolute left-0 mt-1 w-48 rounded-xl bg-white border border-slate-200 text-slate-900 shadow-xl backdrop-blur-2xl py-1.5 z-50">
                ${item.items.map(sub => `
                  <a href="${sub.href}" ${sub.external ? 'target="_blank"' : ''} class="flex items-center justify-between px-3 py-1.5 text-[10px] font-bold text-slate-800 hover:bg-gradient-to-r hover:from-indigo-600 hover:to-purple-600 hover:text-white hover:shadow-[0_0_15px_rgba(99,102,241,0.2)] transition-all duration-200 rounded-lg mx-1">
                    <span>${sub.name}</span>
                    ${sub.external ? '<i class="fa-solid fa-arrow-up-right-from-square text-[8px] opacity-50"></i>' : ''}
                  </a>
                `).join('')}
              </div>
            </div>
          `;
        }

        // Mobile accordion
        const mobileCollapseId = `mobile-collapse-${item.name.replace(/\s+/g, '')}`;
        menuHtmlMobile += `
          <div class="border-b border-slate-900/50">
            <button onclick="toggleMobileAccordion('${mobileCollapseId}')" class="w-full flex items-center justify-between px-3 py-2.5 rounded-lg ${activeClassMobile} transition text-left focus:outline-none">
              <span class="flex items-center gap-2">
                <i class="fa-solid ${item.icon} ${item.color} text-xs"></i>
                <span>${item.name}</span>
              </span>
              <i id="${mobileCollapseId}-arrow" class="fa-solid fa-chevron-right text-[10px] opacity-50 transition-transform duration-200"></i>
            </button>
            <div id="${mobileCollapseId}" class="hidden pl-8 pr-3 py-1 bg-slate-950/20 border-l border-slate-850 space-y-1 mt-1 rounded-lg">
              ${item.items.map(sub => `
                <a href="${sub.href}" ${sub.external ? 'target="_blank"' : ''} class="block py-2.5 text-xs font-bold text-slate-400 hover:text-white transition">
                  ${sub.name}
                  ${sub.external ? '<i class="fa-solid fa-arrow-up-right-from-square text-[8px] opacity-50 ml-1"></i>' : ''}
                </a>
              `).join('')}
            </div>
          </div>
        `;
      } else {
        // Direct link (Desktop)
        if (layout === 'compact_top') {
          menuHtmlDesktop += `
            <a href="${item.href}" class="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold ${activeClassDesktop} transition">
              <i class="fa-solid ${item.icon} ${item.color} text-[10px]"></i>
              <span>${item.name}</span>
            </a>
          `;
        } else {
          menuHtmlDesktop += `
            <a href="${item.href}" class="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold ${activeClassDesktop} transition">
              <i class="fa-solid ${item.icon} ${item.color} text-[10px]"></i>
              <span>${item.name}</span>
            </a>
          `;
        }

        // Direct link (Mobile)
        menuHtmlMobile += `
          <a href="${item.href}" class="flex items-center gap-2 px-3 py-2.5 rounded-lg ${activeClassMobile} transition">
            <i class="fa-solid ${item.icon} ${item.color} text-xs"></i>
            <span>${item.name}</span>
          </a>
        `;
      }
    });

    if (desktopNav) desktopNav.innerHTML = menuHtmlDesktop;
    if (mobileNav) mobileNav.innerHTML = menuHtmlMobile;

    // Mobile Hamburger
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenuPanel = document.getElementById('mobileMenuPanel');
    if (mobileMenuBtn && mobileMenuPanel) {
      mobileMenuBtn.addEventListener('click', () => {
        mobileMenuPanel.classList.toggle('hidden');
        const icon = mobileMenuBtn.querySelector('i');
        if (mobileMenuPanel.classList.contains('hidden')) {
          icon.className = 'fa-solid fa-bars text-lg';
        } else {
          icon.className = 'fa-solid fa-xmark text-lg';
        }
      });
    }

    // Restore Collapsed State (Default to collapsed if not explicitly set)
    const storedState = localStorage.getItem('portal_nav_collapsed');
    const isCollapsed = storedState === null ? true : storedState === 'true';
    if (isCollapsed) {
      placeholder.classList.add('portal-nav-collapsed');
    } else {
      placeholder.classList.remove('portal-nav-collapsed');
    }

    // Attach Hover Auto-Expand & Auto-Collapse Listeners
    initHoverAutoExpandCollapse();

    // Sync theme
    const savedTheme = localStorage.getItem('portal_theme') || 'light';
    const sel = document.getElementById('themeSelector');
    const selMobile = document.getElementById('themeSelectorMobile');
    if (sel) sel.value = savedTheme;
    if (selMobile) selMobile.value = savedTheme;
    document.body.setAttribute('data-theme', savedTheme);

    // Sync layout selector
    const savedLayout = localStorage.getItem('school_nav_layout') || 'default_top';
    const laySel = document.getElementById('layoutSelector');
    if (laySel) laySel.value = savedLayout;

    initSessionAndUser();
    injectLanguageToggle();
    applyLanguagePreference();
    renderAndroidBottomNav();
  }

  function renderAndroidBottomNav() {
    if (document.getElementById('androidBottomNav')) return;
    const page = window.getCurrentPageName();

    const isHome = page === 'dashboard.html' || page === 'index.html';
    const isStudents = page === 'StudentList.html' || page === 'NewAdmission.html' || page === 'NewAdmissionList.html' || page === 'StudentUpdate.html' || page === 'ApaarModule.html';
    const isAttendance = page === 'Attendance.html';
    const isIncentives = page === 'ShoeTracker.html' || page === 'incentives.html' || page === 'EggBananaDistribution.html' || page === 'TextbookDistribution.html' || page === 'UniformDistribution.html';

    const nav = document.createElement('nav');
    nav.id = 'androidBottomNav';
    nav.className = 'no-print fixed bottom-0 left-0 right-0 z-[1100] bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800 shadow-[0_-4px_25px_rgba(0,0,0,0.08)] flex items-center justify-around px-2 py-1.5 md:hidden transition-transform duration-300';
    nav.style.paddingBottom = 'max(8px, env(safe-area-inset-bottom))';

    nav.innerHTML = `
      <a href="dashboard.html" class="android-bottom-nav-btn ${isHome ? 'active' : ''}">
        <i class="fa-solid fa-house"></i>
        <span>ಮುಖಪುಟ</span>
      </a>
      <a href="StudentList.html" class="android-bottom-nav-btn ${isStudents ? 'active' : ''}">
        <i class="fa-solid fa-user-graduate"></i>
        <span>ವಿದ್ಯಾರ್ಥಿ</span>
      </a>
      <a href="Attendance.html" class="android-bottom-nav-btn ${isAttendance ? 'active' : ''}">
        <i class="fa-solid fa-clipboard-user"></i>
        <span>ಹಾಜರಾತಿ</span>
      </a>
      <a href="ShoeTracker.html" class="android-bottom-nav-btn ${isIncentives ? 'active' : ''}">
        <i class="fa-solid fa-shoe-prints"></i>
        <span>ಶೂ & ಸಾಕ್ಸ್</span>
      </a>
      <button type="button" onclick="window.toggleMobileMenuDrawer()" class="android-bottom-nav-btn border-0 bg-transparent">
        <i class="fa-solid fa-grid-2"></i>
        <span>ಮೆನು (All)</span>
      </button>
    `;

    document.body.appendChild(nav);
  }

  window.toggleMobileMenuDrawer = function() {
    const mobileMenuPanel = document.getElementById('mobileMenuPanel');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    if (mobileMenuPanel) {
      mobileMenuPanel.classList.toggle('hidden');
      if (!mobileMenuPanel.classList.contains('hidden')) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      if (mobileMenuBtn) {
        const icon = mobileMenuBtn.querySelector('i');
        if (icon) {
          icon.className = mobileMenuPanel.classList.contains('hidden') ? 'fa-solid fa-bars text-lg' : 'fa-solid fa-xmark text-lg';
        }
      }
    }
  };

  let navHoverCollapseTimer = null;

  function initHoverAutoExpandCollapse() {
    const placeholder = document.getElementById('navbar-placeholder');
    if (!placeholder) return;

    // Hover over collapsed Icon / Nav Area -> Auto-Expand immediately
    placeholder.addEventListener('mouseenter', () => {
      if (navHoverCollapseTimer) {
        clearTimeout(navHoverCollapseTimer);
        navHoverCollapseTimer = null;
      }
      if (placeholder.classList.contains('portal-nav-collapsed')) {
        placeholder.classList.remove('portal-nav-collapsed');
      }
    });

    // Mouse leaves Nav Area -> Auto-Collapse smoothly after 350ms
    placeholder.addEventListener('mouseleave', () => {
      if (navHoverCollapseTimer) clearTimeout(navHoverCollapseTimer);
      navHoverCollapseTimer = setTimeout(() => {
        const ph = document.getElementById('navbar-placeholder');
        if (ph && !ph.classList.contains('portal-nav-collapsed')) {
          ph.classList.add('portal-nav-collapsed');
          localStorage.setItem('portal_nav_collapsed', 'true');
        }
      }, 350);
    });
  }

  // Global Toggle Function for Collapsing / Expanding Top Navbar
  window.togglePortalNav = function(forceState) {
    if (navHoverCollapseTimer) {
      clearTimeout(navHoverCollapseTimer);
      navHoverCollapseTimer = null;
    }
    const placeholder = document.getElementById('navbar-placeholder') || document.body;
    const isCurrentlyCollapsed = placeholder.classList.contains('portal-nav-collapsed');
    const newState = (forceState !== undefined) ? !!forceState : !isCurrentlyCollapsed;

    if (newState) {
      placeholder.classList.add('portal-nav-collapsed');
      localStorage.setItem('portal_nav_collapsed', 'true');
    } else {
      placeholder.classList.remove('portal-nav-collapsed');
      localStorage.setItem('portal_nav_collapsed', 'false');
    }
  };

  async function initSessionAndUser() {
    let client = window.getPortalSupabase();
    if (!client) return;

    try {
      const { data: { session } } = await client.auth.getSession();
      if (session) {
        const user = session.user;
        const name = user.user_metadata?.name || user.email || 'User';
        
        const headerUser = document.getElementById('headerUser');
        const headerUserMobile = document.getElementById('headerUserMobile');
        if (headerUser) headerUser.innerText = name;
        if (headerUserMobile) headerUserMobile.innerText = name;

        const { data: profile } = await client
          .from('profiles')
          .select('name, role, school_id')
          .eq('id', user.id)
          .maybeSingle();

        if (profile && profile.school_id) {
          localStorage.setItem('school_id', profile.school_id);
        }
        const cachedRole = localStorage.getItem('user_role');

        const isDevRole = Boolean(profile && profile.role && profile.role.toLowerCase() === 'developer');

        const effectiveRole = isDevRole ? 'developer' : (profile?.role || cachedRole || 'Teacher');

        if (effectiveRole !== cachedRole) {
          localStorage.setItem('user_role', effectiveRole);
          renderNavbar();
          return;
        }

        const displayName = profile?.name || name;
        if (headerUser) {
          if (isDevRole) {
            headerUser.innerHTML = `<span class="bg-indigo-600/30 text-indigo-400 border border-indigo-500/30 px-1.5 py-0.5 rounded text-[9px] font-bold mr-1.5 uppercase">Dev</span>${displayName}`;
            injectDeveloperLink();
          } else if (profile && (profile.role === 'Admin' || profile.role === 'admin')) {
            headerUser.innerHTML = `<span class="bg-rose-600/30 text-rose-400 border border-rose-500/30 px-1.5 py-0.5 rounded text-[9px] font-bold mr-1.5 uppercase">HM</span>${displayName}`;
          } else {
            headerUser.innerText = displayName;
          }
        }

        let schoolNameEn = localStorage.getItem('school_name_en');
        let schoolNameKn = localStorage.getItem('school_name_kn');

        if (profile && profile.school_id && (!schoolNameEn || !schoolNameKn)) {
          try {
            const { data: school } = await client
              .from('schools')
              .select('school_name_en, school_name_kn')
              .eq('id', profile.school_id)
              .maybeSingle();
            if (school) {
              if (school.school_name_en) {
                schoolNameEn = school.school_name_en;
                localStorage.setItem('school_name_en', schoolNameEn);
              }
              if (school.school_name_kn) {
                schoolNameKn = school.school_name_kn;
                localStorage.setItem('school_name_kn', schoolNameKn);
              }
            }
          } catch (err) {
            console.error("Error fetching school details in navbar:", err);
          }
        }

        if (schoolNameEn) {
          const shortName = getShortSchoolName(schoolNameEn);
          
          const shortTitles = document.querySelectorAll('.school-title-short');
          shortTitles.forEach(el => { 
            el.innerText = shortName; 
          });
          
          const fullTitles = document.querySelectorAll('.school-title-full');
          fullTitles.forEach(el => { 
            el.innerText = schoolNameEn; 
          });
        }

        if (schoolNameKn) {
          const titlesKn = document.querySelectorAll('.school-title-kn');
          titlesKn.forEach(el => { 
            el.innerText = schoolNameKn; 
          });
        }

        // Fetch db config to check layout consistency on first load
        if (profile && profile.school_id) {
          const { data: configData } = await client
            .from('school_settings')
            .select('settings_value')
            .eq('school_id', profile.school_id)
            .eq('settings_key', 'web_design')
            .maybeSingle();

          if (configData && configData.settings_value) {
            const dbLayout = configData.settings_value.nav_layout;
            const cachedLayout = localStorage.getItem('school_nav_layout');
            const dbLogo = configData.settings_value.logo_url || configData.settings_value.logoUrl || '';
            const cachedLogo = localStorage.getItem('school_logo_url');
            
            if (dbLayout && dbLayout !== cachedLayout) {
              localStorage.setItem('school_nav_layout', dbLayout);
              if (dbLogo) localStorage.setItem('school_logo_url', dbLogo);
              renderNavbar();
              return;
            }
          }

          // Fetch feature permissions to check consistency
          const { data: permData } = await client
            .from('school_settings')
            .select('settings_value')
            .eq('settings_key', 'feature_permissions')
            .order('id', { ascending: false })
            .limit(1)
            .maybeSingle();

          if (permData && permData.settings_value) {
            const dbPerms = typeof permData.settings_value === 'string' ? permData.settings_value : JSON.stringify(permData.settings_value);
            const cachedPerms = localStorage.getItem('school_permissions');
            if (dbPerms !== cachedPerms) {
              localStorage.setItem('school_permissions', dbPerms);
              renderNavbar();
              return;
            }
          }

          // Centralized Route Guard
          if (profile.role !== 'Admin' && profile.role !== 'developer') {
            const cachedPerms = localStorage.getItem('school_permissions');
            let permissions = {};
            if (cachedPerms) {
              try {
                permissions = JSON.parse(cachedPerms);
              } catch (e) {
                // ignore
              }
            }
            const pagePermissionMap = {
              // Students
              'NewAdmission.html': 'new_admission',
              'NewAdmissionList.html': 'admission_list',
              'StudentList.html': 'student_list',
              'StudentUpdate.html': 'student_update',
              'ApaarModule.html': 'aadhar_update',
              'certificates.html': 'certificates',
              'RecycleBin.html': 'recycle_bin',
              'tc.html': 'certificates',
              'marks_card.html': 'cce_assessment',

              // Academic & Assessment
              'BridgeCourse.html': 'bridge_course',
              'TeacherAssessmentRegister.html': 'teacher_assessment_register',
              'CceAssessmet.html': 'cce_assessment',
              'CceConsolidatedReport.html': 'cce_consolidated_report',
              'CcePartB.html': 'cce_part_b',
              'LbaAssessment.html': 'lba_assessment',
              'FlnAssessment.html': 'fln_assessment',
              'Attendance.html': 'attendance',

              // UDISE+ & STS
              'UdiseDashboard.html': 'udise_dashboard',
              'UdiseVerification.html': 'udise_verification',
              'UdiseCompare.html': 'udise_compare',
              'StsMasterList.html': 'sts_master',
              'StsCompare.html': 'sts_compare',
              'StsUnifiedCompare.html': 'sts_unified_compare',

              // Incentives
              'incentives.html': 'incentives',
              'ShoeTracker.html': 'shoe_socks',
              'EggBananaDistribution.html': 'egg_banana',
              'TextbookDistribution.html': 'textbook_distribution',
              'UniformDistribution.html': 'uniform_distribution',
              'HeightWeightTracker.html': 'height_weight',

              // MDM & SNF & Reports
              'MdmManagement.html': 'mdm_management',
              'snf.html': 'snf_management',
              'custom_reports.html': 'custom_reports',

              // Teachers & Staff
              'teachers.html': 'teachers_directory',
              'GuestTeachers.html': 'guest_teachers',
              'SdmcManagement.html': 'sdmc_management',
              'AboutSchool.html': 'about_school',

              // Finance
              'Finance.html': 'finance'
            };
            const permKey = pagePermissionMap[currentPath];
            if (permKey) {
              const isAllowed = permissions[permKey] === true; // strictly true, defaults to false!
              if (!isAllowed) {
                alert("ಅನಧಿಕೃತ ಪ್ರವೇಶ! ಮುಖ್ಯೋಪಾಧ್ಯಾಯರು ಈ ಪುಟದ ಪ್ರವೇಶವನ್ನು ನಿಷ್ಕ್ರಿಯಗೊಳಿಸಿದ್ದಾರೆ.\nUnauthorized! Access to this page is disabled by the Headmaster.");
                window.location.href = "dashboard.html";
                return;
              }
            }
          }
        }
      }
    } catch (err) {
      console.error("Navbar failed to fetch user profile:", err);
    }
  }

  function injectDeveloperLink() {
    const desktopNav = document.getElementById('desktopNav');
    const mobileNav = document.getElementById('mobileNav');
    const isActive = (currentPath === 'developer.html');
    const isSide = (localStorage.getItem('school_nav_layout') === 'side');

    if (desktopNav && !document.getElementById('nav-DeveloperConsole')) {
      const devLink = document.createElement('a');
      devLink.href = "developer.html";
      devLink.id = "nav-DeveloperConsole";
      
      devLink.className = `flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition ${
        isSide 
          ? (isActive ? 'bg-gradient-to-r from-purple-500/15 to-indigo-500/15 border-l-4 border-purple-500 text-purple-400 font-bold shadow-inner' : 'text-purple-400 hover:bg-white/5 hover:text-purple-300 border-l-4 border-transparent')
          : (isActive ? 'active-nav-tab border border-purple-500/30 text-purple-600 font-extrabold shadow-[0_0_10px_rgba(168,85,247,0.15)]' : 'text-purple-600 hover:bg-purple-50 hover:text-purple-800 border border-transparent')
      }`;
      devLink.innerHTML = `<i class="fa-solid fa-screwdriver-wrench text-purple-600 text-sm"></i> <span>Developer Console</span>`;
      desktopNav.insertBefore(devLink, desktopNav.firstChild);
    }

    if (mobileNav && !document.getElementById('nav-DeveloperConsoleMobile')) {
      const devLinkMobile = document.createElement('a');
      devLinkMobile.href = "developer.html";
      devLinkMobile.id = "nav-DeveloperConsoleMobile";
      devLinkMobile.className = `flex items-center gap-2 px-3 py-2.5 rounded-lg border-l-4 transition ${
        isActive 
          ? (isSide ? 'bg-purple-950/40 text-purple-400 border-purple-500 font-bold' : 'bg-purple-50 text-purple-600 border-purple-500 font-bold') 
          : (isSide ? 'text-purple-400 hover:bg-slate-850 hover:text-purple-300 border-transparent' : 'text-purple-600 hover:bg-purple-50 hover:text-purple-800 border-transparent')
      }`;
      devLinkMobile.innerHTML = `<i class="fa-solid fa-screwdriver-wrench ${isSide ? 'text-purple-400' : 'text-purple-600'} text-sm"></i> <span>Developer Console</span>`;
      mobileNav.insertBefore(devLinkMobile, mobileNav.firstChild);
    }
  }

  // injectAdminLink removed since Admin Panel is now a first-class member of menuData

  function startNavbarClock() {
    function update() {
      const now = new Date();
      let h = now.getHours(), m = now.getMinutes(), s = now.getSeconds();
      const ampm = h >= 12 ? 'PM' : 'AM';
      h = h % 12; h = h ? h : 12;
      m = m < 10 ? '0'+m : m; s = s < 10 ? '0'+s : s;

      const clockStr = h + ':' + m + ':' + s + ' ' + ampm;
      const dateStr = now.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', weekday: 'short' });

      const desktopClock = document.getElementById('liveClock');
      const desktopDate = document.getElementById('liveDate');
      if (desktopClock) desktopClock.innerText = clockStr;
      if (desktopDate) desktopDate.innerText = dateStr;

      const mobileClock = document.getElementById('liveClockMobile');
      const mobileDate = document.getElementById('liveDateMobile');
      if (mobileClock) mobileClock.innerText = clockStr;
      if (mobileDate) mobileDate.innerText = dateStr;
    }
    setInterval(update, 1000);
    update();
  }

  window.changeTheme = function(themeName) {
    document.body.setAttribute('data-theme', themeName);
    localStorage.setItem('portal_theme', themeName);
    
    const sel = document.getElementById('themeSelector');
    const selMobile = document.getElementById('themeSelectorMobile');
    if (sel) sel.value = themeName;
    if (selMobile) selMobile.value = themeName;
  };

  window.handleLogout = async function() {
    let client = window.getPortalSupabase();
    if (client) {
      try { await client.auth.signOut(); } catch(e) {}
    }
    
    // Purge all school-specific and cached data to prevent cross-school leaks
    const keysToRemove = [
      'school_id', 'user_role', 'school_name_en', 'school_name_kn', 'school_udise',
      'school_logo_url', 'school_gov_logo', 'teacher_name', 'user_email', 'teacher_phone',
      'teacher_designation', 'user_assigned_classes', 'teacher_pin', 'user_pin',
      'all_students_cache', 'cached_student_list_admissions', 'students_data', 'students',
      'admissions_data', 'sts_master_list', 'sts_master_students_list', 'sats_cached_sheet_rows_v8',
      'sats_spreadsheet_url', 'sts_master_last_synced', 'shoe_tracker_sheet_students',
      'shoe_tracker_measurements', 'plaeto_scale_chart', 'teachers_list', 'teacher_allotments',
      'teachers_column_visibility', 'feature_permissions', 'school_web_design'
    ];
    
    keysToRemove.forEach(k => localStorage.removeItem(k));
    
    // Clean dynamic school-scoped keys
    try {
      const allKeys = Object.keys(localStorage);
      allKeys.forEach(k => {
        if (k.startsWith('students_cache_') || 
            k.startsWith('teacher_allotments_') || 
            k.startsWith('teachers_list_') ||
            k.startsWith('cce_cache_') ||
            k.startsWith('lba_cache_') ||
            k.startsWith('fln_cache_')) {
          localStorage.removeItem(k);
        }
      });
      sessionStorage.clear();
    } catch(e) {}

    window.location.href = "index.html";
  };

  window.toggleMobileAccordion = function(collapseId) {
    const el = document.getElementById(collapseId);
    const arrow = document.getElementById(collapseId + '-arrow');
    if (el) {
      const isHidden = el.classList.contains('hidden');
      if (isHidden) {
        el.classList.remove('hidden');
        if (arrow) arrow.classList.add('rotate-90');
      } else {
        el.classList.add('hidden');
        if (arrow) arrow.classList.remove('rotate-90');
      }
    }
  };

  window.toggleSidebarAccordion = function(collapseId) {
    const el = document.getElementById(collapseId);
    const arrow = document.getElementById(collapseId + '-arrow');
    if (el) {
      const isHidden = el.classList.contains('hidden');
      if (isHidden) {
        el.classList.remove('hidden');
        if (arrow) arrow.classList.add('rotate-90');
      } else {
        el.classList.add('hidden');
        if (arrow) arrow.classList.remove('rotate-90');
      }
    }
  };

  window.applyNavLayout = async function(layout, logoUrl) {
    if (layout) localStorage.setItem('school_nav_layout', layout);
    if (logoUrl !== undefined) localStorage.setItem('school_logo_url', logoUrl);
    renderNavbar();

    // Persist layout to Supabase DB if logged in
    try {
      let client = window.supabaseClient;
      if (!client && window.supabase) {
        client = window.supabase.createClient("https://gsayvnnnfrrkwdfwocbu.supabase.co", "sb_publishable_Q92Byh3WyIwhrsJ0YNKO4w_sqx3tHMS");
      }
      if (client) {
        const schoolId = localStorage.getItem('school_id');
        if (schoolId) {
          await client
            .from('school_settings')
            .upsert({
              school_id: schoolId,
              settings_key: 'web_design',
              settings_value: {
                nav_layout: layout,
                logo_url: localStorage.getItem('school_logo_url') || ''
              },
              updated_at: new Date().toISOString()
            }, { onConflict: 'school_id,settings_key' });
        }
      }
    } catch (err) {
      console.warn("Failed to persist layout to DB:", err);
    }
  };

  // Global Barcode Scan Event Listeners & Handler
  let scanBuffer = '';
  let lastKeyTime = 0;

  window.addEventListener('keypress', function(e) {
    const currentTime = Date.now();
    const diff = currentTime - lastKeyTime;
    lastKeyTime = currentTime;
    
    if (diff > 50) {
      if (e.target.id === 'barcodeScanInput') {
        // Keep buffer for targeted input
      } else {
        scanBuffer = '';
      }
    }
    
    if (e.key !== 'Enter' && e.key.length === 1) {
      scanBuffer += e.key;
    }
    
    if (e.key === 'Enter') {
      const scannedText = scanBuffer.trim();
      scanBuffer = '';
      if (scannedText && scannedText.includes('|')) {
        handleGlobalBarcodeScan(scannedText);
        e.preventDefault();
      }
    }
  });

  window.handleGlobalBarcodeScan = function(scannedText) {
    if (!scannedText || !scannedText.includes('|')) return;
    const parts = scannedText.split('|');
    const firstPart = parts[0];
    
    if (firstPart.endsWith('.html') || firstPart.includes('.html')) {
      const page = firstPart;
      const cls = parts[1] || '';
      const exam = parts[2] || '';
      const subject = parts[3] || '';
      window.location.href = `${page}?class=${encodeURIComponent(cls)}&exam=${encodeURIComponent(exam)}&subject=${encodeURIComponent(subject)}`;
    } else {
      window.location.href = `incentives.html?template_id=${encodeURIComponent(firstPart)}&class=${encodeURIComponent(parts[1] || '')}`;
    }
  };

  // Auto-inject barcode image in printed reports
  window.addEventListener('beforeprint', function() {
    if (window.customPrintGenerated) {
      return;
    }
    const printArea = document.getElementById('printArea');
    if (!printArea) return;

    // Auto-detect the table ID and build default print area if empty
    const tableId = document.getElementById('competency-table') ? 'competency-table' :
                    (document.getElementById('student-table') ? 'student-table' :
                    (document.getElementById('admission-table') ? 'admission-table' : null));
    if (tableId) {
      window.activePrintConfig = {
        tableId: tableId,
        title: document.title || 'School Report / ಶಾಲಾ ವರದಿ',
        class: document.getElementById('class-filter')?.value || document.getElementById('classFilter')?.value || '',
        exam: document.getElementById('exam-type-filter')?.value || document.getElementById('examFilter')?.value || '',
        subject: document.getElementById('subject-filter')?.value || document.getElementById('subjectFilter')?.value || '',
        students: []
      };
      window.generateCustomPrint(false, true);
      window.customPrintGenerated = true;
    }
    
    const filename = window.location.pathname.split('/').pop() || '';
    if (filename === 'incentives.html') {
      // incentives.html has custom template-specific logic already
      return;
    }
    
    let classVal = '';
    const classSelector = document.getElementById('class-filter') || 
                         document.getElementById('classFilter') || 
                         document.getElementById('entry-class-select') ||
                         document.getElementById('report-class-filter');
    if (classSelector) classVal = classSelector.value;
    
    let subjectVal = '';
    const subjectSelector = document.getElementById('subject-filter') || 
                           document.getElementById('subjectFilter');
    if (subjectSelector) subjectVal = subjectSelector.value;
    
    let examVal = '';
    const examSelector = document.getElementById('exam-type-filter') || 
                         document.getElementById('examFilter') ||
                         document.getElementById('exam-filter');
    if (examSelector) examVal = examSelector.value;
    
    const barcodeText = `${filename}|${classVal}|${examVal}|${subjectVal}`;
    const barcodeUrl = `https://bwipjs-api.metafloor.com/?bcid=code128&text=${encodeURIComponent(barcodeText)}&scale=2&rotate=N&includeText=false`;
    
    // Inject into the header area of printArea
    // Check if we already injected it
    let barcodeBox = document.getElementById('printAreaGlobalBarcodeBox');
    if (barcodeBox) {
      const img = document.getElementById('printAreaGlobalBarcodeImg');
      if (img) img.src = barcodeUrl;
      return;
    }
    
    // Find the header title element or container to transform to flex row
    const headerNode = printArea.querySelector('.text-center.mb-6') || 
                       printArea.querySelector('div');
                       
    if (headerNode) {
      headerNode.style.display = 'flex';
      headerNode.style.justifyContent = 'space-between';
      headerNode.style.alignItems = 'flex-start';
      headerNode.style.gap = '15px';
      
      barcodeBox = document.createElement('div');
      barcodeBox.id = 'printAreaGlobalBarcodeBox';
      barcodeBox.style.cssText = 'display: flex; flex-direction: column; align-items: center; gap: 4px; border: 1.5px solid #000000; padding: 6px; background-color: #ffffff; flex-shrink: 0; margin-top: -5px;';
      barcodeBox.innerHTML = `
        <img id="printAreaGlobalBarcodeImg" src="${barcodeUrl}" style="height: 40px; width: 176px; object-fit: contain;" alt="Barcode">
        <span style="font-size: 7px; font-weight: 900; color: #000000; letter-spacing: 0.5px; text-transform: uppercase;">SCAN IN PORTAL TO OPEN</span>
      `;
      headerNode.appendChild(barcodeBox);
    }
  });

  window.addEventListener('afterprint', function() {
    window.customPrintGenerated = false;
  });

  // Global Print Settings Drawer State
  let activePrintConfig = null;

  function getTableHeadersGrid(table) {
    const rows = Array.from(table.querySelectorAll('thead tr'));
    if (rows.length === 0) return [];
    
    const grid = [];
    rows.forEach((row, rIdx) => {
      const cells = Array.from(row.children);
      let cIdx = 0;
      cells.forEach(cell => {
        const rowspan = parseInt(cell.getAttribute('rowspan')) || 1;
        const colspan = parseInt(cell.getAttribute('colspan')) || 1;
        
        if (!grid[rIdx]) grid[rIdx] = [];
        while (grid[rIdx][cIdx] !== undefined) {
          cIdx++;
        }
        
        for (let r = 0; r < rowspan; r++) {
          const targetR = rIdx + r;
          if (!grid[targetR]) grid[targetR] = [];
          for (let c = 0; c < colspan; c++) {
            grid[targetR][cIdx + c] = cell;
          }
        }
        cIdx += colspan;
      });
    });
    return grid;
  }

  function getTableLeafHeaders(table) {
    const grid = getTableHeadersGrid(table);
    if (grid.length === 0) return [];
    const lastRow = grid[grid.length - 1] || [];
    const leaves = [];
    lastRow.forEach(cell => {
      if (cell && !leaves.includes(cell)) {
        leaves.push(cell);
      }
    });
    return leaves;
  }

  window.toggleAllReportCols = function(checked) {
    const checkboxes = document.querySelectorAll('.print-col-checkbox');
    checkboxes.forEach(cb => cb.checked = checked);
  };

  window.openPrintDrawer = function(config) {
    activePrintConfig = config;
    window.activePrintConfig = config;
    
    // Pre-populate custom title & developer name
    const customTitleInput = document.getElementById('pdCustomTitle');
    if (customTitleInput) customTitleInput.value = config.title || '';
    
    const developerInput = document.getElementById('pdSigDeveloperName');
    if (developerInput) {
      developerInput.value = localStorage.getItem('developer_name') || 'Merilin Prabhu';
    }
    
    // Toggle student-specific UI sections
    const isTeachers = config.type === 'teachers';
    
    const studentNameModeCont = document.getElementById('pdStudentNameModeContainer');
    const parentsNameModeCont = document.getElementById('pdParentsNameModeContainer');
    const genderCheckboxCont = document.getElementById('pdGenderCheckboxContainer');
    const otherCheckboxesCont = document.getElementById('pdOtherCheckboxesContainer');
    const columnsTitle = document.getElementById('pdColumnsTitle');
    const sigTeacherLabel = document.getElementById('pdSigTeacherLabel');
    
    if (studentNameModeCont) studentNameModeCont.style.display = isTeachers ? 'none' : 'flex';
    if (parentsNameModeCont) parentsNameModeCont.style.display = isTeachers ? 'none' : 'grid';
    if (genderCheckboxCont) genderCheckboxCont.style.display = isTeachers ? 'none' : 'flex';
    if (otherCheckboxesCont) otherCheckboxesCont.style.display = isTeachers ? 'none' : 'grid';
    if (columnsTitle) {
      columnsTitle.innerText = isTeachers ? '\u0CB5\u0CB0\u0CA6\u0CBF\u0020\u0CAC\u0CA3\u0CCD\u0CA3 / Report Theme' : '\u0CB5\u0CB0\u0CA6\u0CBF\u0020\u0CAC\u0CA3\u0CCD\u0CA3\u0020\u0CAE\u0CA4\u0CCD\u0CA4\u0CC1\u0020\u0C95\u0CBE\u0CB2\u0CAE\u0CCD\u0C97\u0CB3\u0CC1 / Theme & Student Columns';
    }
    if (sigTeacherLabel) {
      sigTeacherLabel.innerText = isTeachers ? 'Teacher Signature' : 'Class Teacher';
    }

    // Generate Report Checkboxes
    const table = document.getElementById(config.tableId);
    if (table) {
      const leaves = getTableLeafHeaders(table);
      const skipKeywords = isTeachers 
        ? ['sl.no', 'sl no', 'teacher id', 'teacher name', 'actions', '\u0C95\u0CCD\u0CB0\u0CBF\u0CAF\u0CC6\u0C97\u0CB3\u0CC1', '\u0C95\u0CCD\u0CB0\u0CAE\u0020\u0CB8\u0C82\u0C96\u0CCD\u0CAF\u0CC6', '\u0CB5\u0CBF\u0CB5\u0CB0', '\u0CB9\u0CC6\u0CB8\u0CB0\u0CC1', 't. id', 'teacher']
        : ['sl.no', 'sl no', 'sts', 'student name', 'father name', 'mother name', 'actions', '\u0C95\u0CCD\u0CB0\u0CBF\u0CAF\u0CC6\u0C97\u0CB3\u0CC1', '\u0C95\u0CCD\u0CB0\u0CAE\u0020\u0CB8\u0C82\u0C96\u0CCD\u0CAF\u0CC6', '\u0CB5\u0CBF\u0CA6\u0CCD\u0CAF\u0CBE\u0CB0\u0CCD\u0CA5\u0CBF\u0020\u0CB9\u0CC6\u0CB8\u0CB0\u0CC1', '\u0CA4\u0C82\u0CA6\u0CC6\u0CAF\u0020\u0CB9\u0CC6\u0CB8\u0CB0\u0CC1', '\u0CA4\u0CBE\u0CAF\u0CBF\u0CAF\u0020\u0CB9\u0CC6\u0CB8\u0CB0\u0CC1', '\u0CB5\u0CBF\u0CB5\u0CB0', '\u0CB9\u0CC6\u0CB8\u0CB0\u0CC1', 'name', 'sex', 'gender', 'caste', '\u0CB2\u0CBF\u0C82\u0C97', '\u0C9C\u0CBE\u0CA4\u0CBF'];
      
      const grid = getTableHeadersGrid(table);
      const reportColsHtml = [];
      
      leaves.forEach((th, cIdx) => {
        if (isTeachers && cIdx === 0) return;
        // Find label path
        const path = [];
        for (let r = 0; r < grid.length; r++) {
          const cell = grid[r][cIdx];
          if (cell) {
            const text = cell.innerText.trim();
            if (text && !path.includes(text)) {
              path.push(text);
            }
          }
        }
        const fullLabel = path.join(' - ');
        const cleanText = fullLabel.toLowerCase();
        
        // Skip standard columns
        const shouldSkip = skipKeywords.some(k => cleanText.includes(k));
        
        if (!shouldSkip) {
          const displayName = path[path.length - 1]; // Just show the leaf name
          const categoryName = path.slice(0, -1).join(' - ');
          const displayLabel = categoryName ? `${categoryName} (${displayName})` : displayName;
          
          reportColsHtml.push(`
            <label class="flex items-center gap-1.5 text-xs font-semibold text-slate-600 cursor-pointer hover:text-slate-900">
              <input type="checkbox" class="print-col-checkbox rounded border-slate-350 text-indigo-600 focus:ring-indigo-500" value="${cIdx}" checked>
              <span class="truncate" title="${displayLabel}">${displayLabel}</span>
            </label>
          `);
        }
      });
      
      document.getElementById('printDrawerReportColsContainer').innerHTML = reportColsHtml.join('') || '<p class="text-[10px] text-slate-500 col-span-full text-center">No other columns</p>';
    }
    
    const drawer = document.getElementById('globalPrintSettingsDrawer');
    if (drawer) {
      drawer.classList.remove('hidden');
      drawer.classList.add('flex');
      setTimeout(() => {
        const content = document.getElementById('printSettingsModalContent');
        if (content) {
          content.classList.remove('scale-95', 'opacity-0');
          content.classList.add('scale-100', 'opacity-100');
        }
      }, 50);
    }
  };

  window.closePrintDrawer = function() {
    const content = document.getElementById('printSettingsModalContent');
    if (content) {
      content.classList.remove('scale-100', 'opacity-100');
      content.classList.add('scale-95', 'opacity-0');
    }
    setTimeout(() => {
      const drawer = document.getElementById('globalPrintSettingsDrawer');
      if (drawer) {
        drawer.classList.add('hidden');
        drawer.classList.remove('flex');
      }
    }, 200);
  };

  window.generateCustomPrint = function(isPdf = false, justBuild = false) {
    try {
      const config = window.activePrintConfig;
      if (!config) return;
      
      const originalTable = document.getElementById(config.tableId);
      if (!originalTable) {
        if (!justBuild) alert("Table not found in DOM: " + config.tableId);
        return;
      }
      
      // 1. Gather all checkbox values safely with optional chaining
      const printNameModeEl = document.querySelector('input[name="pdNameMode"]:checked');
      const printNameMode = printNameModeEl ? printNameModeEl.value : 'both';
      const printFatherMode = document.getElementById('pdFatherMode')?.value || 'both';
      const printMotherMode = document.getElementById('pdMotherMode')?.value || 'both';
      const printGender = document.getElementById('pdGenderCheck')?.checked || false;
      const printCaste = document.getElementById('pdCasteCheck')?.checked || false;
      const printAadhaar = document.getElementById('pdAadhaarCheck')?.checked || false;
      const printRemarks = document.getElementById('pdRemarksCheck')?.checked || false;
      const printColorMode = document.getElementById('pdColorMode')?.value || 'color';
      const isBW = printColorMode === 'bw';
      const printBarcode = document.getElementById('pdBarcodeCheck')?.checked ?? true;
      const printEmblem = document.getElementById('pdEmblemCheck')?.checked ?? true;
      const printFooter = document.getElementById('pdFooterCheck')?.checked ?? true;
      const gridStyle = document.getElementById('pdGridStyle')?.value || 'classic';
      const watermarkText = document.getElementById('pdWatermark')?.value || 'none';
      
      const developerName = (document.getElementById('pdSigDeveloperName')?.value || '').trim() || 'Merilin Prabhu';
      localStorage.setItem('developer_name', developerName);
      
      // Signature custom names
      const teacherName = (document.getElementById('pdSigTeacherName')?.value || '').trim();
      const crpName = (document.getElementById('pdSigCrpName')?.value || '').trim();
      const hmName = (document.getElementById('pdSigHmName')?.value || '').trim();
      const schoolLogoUrl = localStorage.getItem('school_logo_url') || "https://gsayvnnnfrrkwdfwocbu.supabase.co/storage/v1/object/public/school-logo/Gemini_Generated_Image_pjk3eppjk3eppjk3.png";
      
      // Selected report columns indices
      const checkedReportColCheckboxes = Array.from(document.querySelectorAll('.print-col-checkbox:checked'));
      const checkedReportColIndices = checkedReportColCheckboxes.map(cb => parseInt(cb.value));
      
      // Layout and titles
      const fontSizeVal = document.getElementById('pdFontSize')?.value || '9pt';
      const rotateHeaders = document.getElementById('pdRotateCheck')?.checked || false;
      const customTitle = (document.getElementById('pdCustomTitle')?.value || '').trim() || config.title;
      const pageBreakFreq = document.getElementById('pdPageBreakFreq')?.value || 'auto';
      
      let preventSplitCss = '';
      const preventSplitCheck = document.getElementById('pdPreventSplitCheck');
      if (preventSplitCheck && preventSplitCheck.checked) {
        preventSplitCss = `
          #printArea tr {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
        `;
      }
      
      // 2. Setup dynamic print stylesheets
      let styleSheet = document.getElementById('dynamic-print-settings');
      if (!styleSheet) {
        styleSheet = document.createElement('style');
        styleSheet.id = 'dynamic-print-settings';
        document.head.appendChild(styleSheet);
      }
      
      let verticalHeadersCss = '';
      if (rotateHeaders) {
        verticalHeadersCss = `
          #printArea thead tr:last-child th {
            writing-mode: vertical-rl !important;
            transform: rotate(180deg) !important;
            white-space: nowrap !important;
            padding: 8px 4px !important;
            height: 100px !important;
            vertical-align: middle !important;
          }
        `;
      }
      
      let colorFilterCss = '';
      if (isBW) {
        colorFilterCss = `
          #printArea {
            filter: grayscale(100%) !important;
            -webkit-filter: grayscale(100%) !important;
          }
          #printArea th {
            background-color: #e2e8f0 !important;
            color: #000000 !important;
          }
        `;
      }
      
      styleSheet.textContent = `
        #printArea {
          display: none !important;
        }
        @media print {
          @page {
            margin: 10mm 12mm !important;
          }
          body {
            padding-bottom: 35px !important;
          }
          body > *:not(#printArea) {
            display: none !important;
          }
          #printArea {
            display: block !important;
            font-size: ${fontSizeVal} !important;
            background: #ffffff !important;
            color: #000000 !important;
            width: 100% !important;
            max-width: 100% !important;
            counter-reset: page !important;
          }
          #printArea table {
            font-size: ${fontSizeVal} !important;
          }
          .page-number-placeholder::after {
            content: counter(page) !important;
          }
          ${verticalHeadersCss}
          ${colorFilterCss}
          ${preventSplitCss}
        }
      `;
      
      // Grid cells styling helper
      const getGridCellStyle = (isHeader = false) => {
        if (gridStyle === 'minimal') {
          return isHeader 
            ? 'border: none; border-top: 1.5px solid #000000; border-bottom: 1.8px solid #000000; padding: 6px 4px; text-align: center; font-weight: bold; background-color: #f1f5f9; color: #000000; vertical-align: middle;'
            : 'border: none; border-bottom: 1px solid #e2e8f0; padding: 5px 4px; text-align: center;';
        } else if (gridStyle === 'zebra') {
          return isHeader
            ? 'border: none; border-top: 1.5px solid #1e293b; border-bottom: 1.5px solid #1e293b; padding: 6px 4px; text-align: center; font-weight: bold; background-color: #f8fafc; color: #000000; vertical-align: middle;'
            : 'border: none; padding: 5px 4px; text-align: center;';
        } else {
          // Classic Grid
          return isHeader
            ? 'border: 1px solid #000000; padding: 6px 4px; text-align: center; font-weight: bold; background-color: #f1f5f9; color: #000000; vertical-align: middle;'
            : 'border: 1px solid #000000; padding: 5px 4px; text-align: center;';
        }
      };

      // 3. Build the new printable table dynamically
      const printTable = document.createElement('table');
      if (gridStyle === 'classic') {
        printTable.style.cssText = 'width: 100%; border-collapse: collapse; margin-top: 15px; border: 1.5px solid #000000;';
      } else {
        printTable.style.cssText = 'width: 100%; border-collapse: collapse; margin-top: 15px; border: none;';
      }
      
      // Build Header using dynamic original columns mapping
      const originalTheadRows = Array.from(originalTable.querySelectorAll('thead tr'));
      if (originalTheadRows.length === 0) {
        alert("The table headers are not ready for printing.");
        return;
      }
      
      const printThead = document.createElement('thead');
      
      // Columns configuration map
      const printColIndices = [];
      printColIndices.push({ type: 'sl' });
      printColIndices.push({ type: 'sts' });
      printColIndices.push({ type: 'name' });
      
      const isTeachers = config.type === 'teachers';
      if (!isTeachers) {
        if (printFatherMode !== 'none') printColIndices.push({ type: 'father' });
        if (printMotherMode !== 'none') printColIndices.push({ type: 'mother' });
        if (printGender) printColIndices.push({ type: 'gender' });
        if (printCaste) printColIndices.push({ type: 'caste' });
        if (printAadhaar) printColIndices.push({ type: 'aadhaar' });
      }
      
      checkedReportColIndices.forEach(idx => {
        printColIndices.push({ type: 'report', idx: idx });
      });
      if (printRemarks) printColIndices.push({ type: 'remarks' });
      
      const numHeaderRows = originalTheadRows.length;
      const originalHeaderGrid = getTableHeadersGrid(originalTable);
      
      const printHeadRows = [];
      for (let r = 0; r < numHeaderRows; r++) {
        const tr = document.createElement('tr');
        tr.style.cssText = gridStyle === 'classic' 
          ? 'background-color: #f1f5f9; font-weight: bold; border-bottom: 1.5px solid #000000;'
          : 'background-color: #f8fafc; font-weight: bold;';
        printHeadRows.push(tr);
      }
      
      const addedOriginalThs = new Set();
      
      printColIndices.forEach(col => {
        if (col.type !== 'report') {
          // Standard metadata column
          const th = document.createElement('th');
          th.style.cssText = getGridCellStyle(true);
          th.setAttribute('rowspan', numHeaderRows);
          
          if (col.type === 'sl') {
            th.innerText = 'Sl.No';
          } else if (col.type === 'sts') {
            th.innerText = isTeachers ? 'T. ID / Teacher ID' : 'SATS / STS No';
            th.style.width = '80px';
            th.style.minWidth = '80px';
            th.style.maxWidth = '80px';
          } else if (col.type === 'name') {
            th.innerText = isTeachers ? '\u0CB6\u0CBF\u0C95\u0CCD\u0CB7\u0C95\u0CB0\u0020\u0CB9\u0CB5\u0CB8\u0CB0\u0CC1 / Teacher Name' : '\u0CB5\u0CBF\u0CA6\u0CCD\u0CAF\u0CBE\u0CB0\u0CCD\u0CA5\u0CBF\u0020\u0CB9\u0CC6\u0CB8\u0CB0\u0CC1 / Student Name';
            th.style.width = '125px';
            th.style.minWidth = '125px';
            th.style.maxWidth = '125px';
          } else if (col.type === 'father') {
            th.innerText = '\u0CA4\u0C82\u0CA6\u0CC6\u0CAF\u0020\u0CB9\u0CC6\u0CB8\u0CB0\u0CC1 / Father Name';
            th.style.width = '100px';
            th.style.minWidth = '100px';
            th.style.maxWidth = '100px';
          } else if (col.type === 'mother') {
            th.innerText = '\u0CA4\u0CBE\u0CAF\u0020\u0CB9\u0CC6\u0CB8\u0CB0\u0CC1 / Mother Name';
            th.style.width = '100px';
            th.style.minWidth = '100px';
            th.style.maxWidth = '100px';
          } else if (col.type === 'gender') {
            th.innerText = '\u0CB2\u0CBF\u0C82\u0C97 / Gender';
          } else if (col.type === 'caste') {
            th.innerText = '\u0C9C\u0CBE\u0CA4\u0CBF / Caste';
          } else if (col.type === 'aadhaar') {
            th.innerText = '\u0C86\u0CA0\u0CBE\u0CB0\u0CCD / Aadhaar';
          } else if (col.type === 'remarks') {
            th.innerText = '\u0CB0\u0CBF\u0CAE\u0CBE\u0CE5\u0C9F\u0CCD\u0CB8\u0020/ Remarks';
            th.style.width = '80px';
          }
          
          printHeadRows[0].appendChild(th);
        } else {
          // Report column mapping from grid
          for (let r = 0; r < numHeaderRows; r++) {
            const originalTh = originalHeaderGrid[r] ? originalHeaderGrid[r][col.idx] : null;
            if (!originalTh) continue;
            if (addedOriginalThs.has(originalTh)) continue;
            
            addedOriginalThs.add(originalTh);
            
            const thClone = originalTh.cloneNode(true);
            thClone.classList.remove('hidden');
            thClone.style.cssText = getGridCellStyle(true);
            
            const originalColspan = parseInt(originalTh.getAttribute('colspan')) || 1;
            
            // Find start column offset of this TH
            let startC = col.idx;
            while (startC > 0 && originalHeaderGrid[r][startC - 1] === originalTh) {
              startC--;
            }
            
            // Count how many checked column indices are within range of this header cell
            let spanCount = 0;
            checkedReportColIndices.forEach(idx => {
              if (idx >= startC && idx < startC + originalColspan) {
                spanCount++;
              }
            });
            
            if (spanCount > 0) {
              thClone.setAttribute('colspan', spanCount);
              printHeadRows[r].appendChild(thClone);
            }
          }
        }
      });
      
      printHeadRows.forEach(row => printThead.appendChild(row));
      printTable.appendChild(printThead);
      
      // Build Body
      const printTbody = document.createElement('tbody');
      const originalRows = Array.from(originalTable.querySelectorAll('tbody tr'));
      
      originalRows.forEach((origRow, rIdx) => {
        const sId = origRow.getAttribute('data-student-id');
        const student = config.students ? config.students.find(s => s.id === sId) : null;
        const origCells = Array.from(origRow.children);
        
        const tr = document.createElement('tr');
        if (gridStyle === 'zebra') {
          if (rIdx % 2 === 1) {
            tr.style.backgroundColor = '#f8fafc';
          } else {
            tr.style.backgroundColor = '#ffffff';
          }
        }
        if (gridStyle === 'classic') {
          tr.style.cssText = 'border-bottom: 1px solid #000000;';
        } else {
          tr.style.cssText = 'border-bottom: 1px solid #e2e8f0;';
        }
        
        // Sl No
        const tdSl = document.createElement('td');
        tdSl.innerText = rIdx + 1;
        tdSl.style.cssText = getGridCellStyle(false);
        tr.appendChild(tdSl);
        
        // STS No (Mandatory)
        const tdSts = document.createElement('td');
        const stsVal = isTeachers ? (origCells[2] ? origCells[2].innerText.trim() : '-') : (student ? (student.adminNo || student.app_no || student.id || '-') : (origCells[1] ? origCells[1].innerText.trim() : '-'));
        tdSts.innerText = stsVal;
        tdSts.style.cssText = getGridCellStyle(false) + ' font-family: monospace; font-weight: bold; width: 80px; min-width: 80px; max-width: 80px; word-wrap: break-word; white-space: normal; overflow-wrap: break-word;';
        tr.appendChild(tdSts);
        
        // Student Name
        const tdName = document.createElement('td');
        tdName.style.cssText = getGridCellStyle(false) + ' text-align: left; padding: 5px 6px; width: 125px; min-width: 125px; max-width: 125px; word-wrap: break-word; white-space: normal; overflow-wrap: break-word;';
        if (isTeachers) {
          tdName.innerHTML = origCells[3] ? origCells[3].innerHTML : '-';
        } else {
          if (student) {
            const nameEn = (student.name_english || '').trim().toUpperCase();
            const nameKn = (student.student_name || student.student_name_kn || '').trim();
            if (printNameMode === 'both' && nameEn && nameKn) {
              tdName.innerHTML = `<div style="font-weight: bold;">${nameEn}</div><div style="font-size: 85%; color: #334155; margin-top: 1px;">${nameKn}</div>`;
            } else if (printNameMode === 'kn') {
              tdName.innerText = nameKn || nameEn || '-';
            } else {
              tdName.innerText = nameEn || nameKn || '-';
            }
          } else {
            tdName.innerHTML = origCells[2] ? origCells[2].innerHTML : '-';
          }
        }
        tr.appendChild(tdName);
        
        // Father Name
        if (!isTeachers && printFatherMode !== 'none') {
          const tdFather = document.createElement('td');
          tdFather.style.cssText = getGridCellStyle(false) + ' text-align: left; padding: 5px 6px; width: 100px; min-width: 100px; max-width: 100px; word-wrap: break-word; white-space: normal; overflow-wrap: break-word;';
          if (student) {
            const fatherEn = (student.father_name_az || student.father_name || '').trim().toUpperCase();
            const fatherKn = (student.father_name_kn || student.fatherName || '').trim();
            if (printFatherMode === 'both' && fatherEn && fatherKn) {
              tdFather.innerHTML = `<div style="font-weight: bold;">${fatherEn}</div><div style="font-size: 85%; color: #334155; margin-top: 1px;">${fatherKn}</div>`;
            } else if (printFatherMode === 'kn') {
              tdFather.innerText = fatherKn || fatherEn || '-';
            } else {
              tdFather.innerText = fatherEn || fatherKn || '-';
            }
          } else {
            tdFather.innerHTML = origCells[3] ? origCells[3].innerHTML : '-';
          }
          tr.appendChild(tdFather);
        }
        
        // Mother Name
        if (!isTeachers && printMotherMode !== 'none') {
          const tdMother = document.createElement('td');
          tdMother.style.cssText = getGridCellStyle(false) + ' text-align: left; padding: 5px 6px; width: 100px; min-width: 100px; max-width: 100px; word-wrap: break-word; white-space: normal; overflow-wrap: break-word;';
          if (student) {
            const motherEn = (student.mother_name_az || student.mother_name || '').trim().toUpperCase();
            const motherKn = (student.mother_name_kn || student.motherName || '').trim();
            if (printMotherMode === 'both' && motherEn && motherKn) {
              tdMother.innerHTML = `<div style="font-weight: bold;">${motherEn}</div><div style="font-size: 85%; color: #334155; margin-top: 1px;">${motherKn}</div>`;
            } else if (printMotherMode === 'kn') {
              tdMother.innerText = motherKn || motherEn || '-';
            } else {
              tdMother.innerText = motherEn || motherKn || '-';
            }
          } else {
            tdMother.innerText = '-';
          }
          tr.appendChild(tdMother);
        }
        
        // Gender
        if (!isTeachers && printGender) {
          const tdGen = document.createElement('td');
          tdGen.innerText = student ? (student.gender || '-') : '-';
          tdGen.style.cssText = getGridCellStyle(false);
          tr.appendChild(tdGen);
        }
        
        // Caste
        if (!isTeachers && printCaste) {
          const tdCaste = document.createElement('td');
          tdCaste.innerText = student ? (student.caste || '-') : '-';
          tdCaste.style.cssText = getGridCellStyle(false);
          tr.appendChild(tdCaste);
        }
        
        // Aadhaar
        if (!isTeachers && printAadhaar) {
          const tdAadhaar = document.createElement('td');
          tdAadhaar.innerText = student ? (student.aadhaar || student.student_aadhaar || '-') : '-';
          tdAadhaar.style.cssText = getGridCellStyle(false) + ' font-family: monospace;';
          tr.appendChild(tdAadhaar);
        }
        
        // Report Columns Cells
        checkedReportColIndices.forEach(idx => {
          if (origCells[idx]) {
            const cellClone = origCells[idx].cloneNode(true);
            cellClone.classList.remove('hidden');
            cellClone.style.cssText = getGridCellStyle(false);
            
            // Replace inputs/selects in cloned cells
            cellClone.querySelectorAll('input, select, button').forEach(el => {
              const span = document.createElement('span');
              span.style.fontWeight = 'bold';
              if (el.tagName === 'SELECT') {
                span.innerText = el.value || '-';
              } else if (el.type === 'checkbox') {
                span.innerText = el.checked ? '✓' : '✗';
              } else {
                span.innerText = el.value !== undefined ? el.value : el.innerText;
              }
              el.parentNode.replaceChild(span, el);
            });
            
            tr.appendChild(cellClone);
          }
        });
        
        // Remarks
        if (printRemarks) {
          const tdRem = document.createElement('td');
          tdRem.style.cssText = getGridCellStyle(false);
          tr.appendChild(tdRem);
        }
        
        if (pageBreakFreq !== 'auto') {
          const limit = parseInt(pageBreakFreq);
          if (rIdx > 0 && rIdx % limit === 0) {
            tr.style.pageBreakBefore = 'always';
            tr.style.breakBefore = 'always';
          }
        }
        
        printTbody.appendChild(tr);
      });
      printTable.appendChild(printTbody);
      
      // Update printable Area
      let printArea = document.getElementById('printArea');
      if (!printArea) {
        printArea = document.createElement('div');
        printArea.id = 'printArea';
        printArea.className = 'hidden print:block';
        document.body.appendChild(printArea);
      }
      
      // Set flag to prevent beforeprint duplicate barcode injection
      window.customPrintGenerated = true;

      // Clear previous printArea table/signatures except header layout
      printArea.innerHTML = '';
      
      // Build premium centered header container
      const schoolNameStr = localStorage.getItem('school_name_en') || "Government Higher Primary School, Marched";
      const barcodeText = `${window.location.pathname.split('/').pop() || ''}|${config.class || ''}|${config.exam || ''}|${config.subject || ''}`;
      
      const headerContainer = document.createElement('div');
      headerContainer.style.cssText = 'color: #000000; font-family: "Inter", sans-serif; margin-bottom: 15px;';
      
      headerContainer.innerHTML = `
        <!-- Row 1: Left Top Logo, Center Top School & Report Name -->
        <div style="display: grid; grid-template-columns: 80px 1fr 80px; align-items: center; margin-bottom: 12px; min-height: 50px;">
          <!-- Left: Logo -->
          <div style="text-align: left;">
            ${printEmblem ? `
              <img src="${schoolLogoUrl}" style="height: 50px; width: 50px; object-fit: contain;" alt="School Logo">
            ` : ''}
          </div>
          <!-- Center: Title & Report name -->
          <div style="text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;">
            <div style="font-size: 15px; font-weight: 900; letter-spacing: 0.3px; text-transform: uppercase; color: #1e1b4b; line-height: 1.2;">
              ${schoolNameStr}
            </div>
            <div style="font-size: 11px; font-weight: 800; color: #4f46e5; text-transform: uppercase; letter-spacing: 0.5px;">
              ${customTitle}
            </div>
          </div>
          <!-- Right: Spacer for balancing grid -->
          <div style="width: 80px;"></div>
        </div>
        
        <!-- Row 2: Down of report name, split Left (details) and Right (barcode) -->
        <div style="display: flex; align-items: flex-end; justify-content: space-between; border-bottom: 2.5px solid #000000; padding-bottom: 8px;">
          <!-- Left Side: Date, Class, Subject -->
          <div style="text-align: left; font-size: 10px; font-weight: bold; line-height: 1.4; color: #1e293b;">
            <div style="border-left: 3px solid #4f46e5; padding-left: 6px;">
              ${!isTeachers && config.class ? `<div><strong>\u0CA4\u0CB0\u0C97\u0CA4\u0CBF / Class:</strong> ${config.class}</div>` : ''}
              ${config.subject ? `<div><strong>ವಿಷಯ / Subject:</strong> ${config.subject}</div>` : ''}
              ${config.exam ? `<div><strong>ಪರೀಕ್ಷೆ / Exam:</strong> ${config.exam}</div>` : ''}
              <div><strong>ದಿನಾಂಕ / Date:</strong> ${new Date().toLocaleDateString('kn-IN')}</div>
            </div>
          </div>
          
          <!-- Right Side: Barcode -->
          <div style="text-align: right; display: flex; flex-direction: column; align-items: flex-end; gap: 2px;">
            ${printBarcode ? `
              <img src="https://bwipjs-api.metafloor.com/?bcid=code128&text=${encodeURIComponent(barcodeText)}&scale=2&rotate=N&includeText=false" style="height: 32px; width: 130px; object-fit: contain;" alt="Barcode">
              <span style="font-size: 6.5px; font-weight: 800; letter-spacing: 0.3px; color: #475569; text-transform: uppercase;">SCAN IN PORTAL TO OPEN</span>
            ` : ''}
          </div>
        </div>
      `;
      
      printArea.appendChild(headerContainer);
      printArea.appendChild(printTable);
      
      // Inject Watermark Overlay
      if (watermarkText !== 'none') {
        const watermarkDiv = document.createElement('div');
        watermarkDiv.className = 'print-watermark';
        watermarkDiv.innerText = watermarkText;
        watermarkDiv.style.cssText = `
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%) rotate(-30deg);
          font-size: 60pt;
          color: rgba(203, 213, 225, 0.2);
          font-weight: 900;
          letter-spacing: 6px;
          pointer-events: none;
          z-index: -1000;
          text-transform: uppercase;
          font-family: 'Inter', sans-serif;
          white-space: nowrap;
        `;
        printArea.appendChild(watermarkDiv);
      }
      
      // Inject Fixed Footer
      if (printFooter) {
        const footerDiv = document.createElement('div');
        footerDiv.className = 'print-footer-fixed';
        footerDiv.style.cssText = `
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 8px;
          color: #000000;
          border-top: 1.2px solid #000000;
          padding-top: 4px;
          font-family: 'Inter', sans-serif;
          background: white;
        `;
        footerDiv.innerHTML = `
          <span>${schoolNameStr} - ${isTeachers ? 'Teaching Staff Directory' : 'Student Report Sheet'}</span>
          <span style="flex-grow: 1; text-align: center; font-weight: bold; color: #334155;">Developed by: ${developerName}</span>
          <span>Generated on ${new Date().toLocaleDateString('kn-IN')} | Page: <span class="page-number-placeholder"></span></span>
        `;
        printArea.appendChild(footerDiv);
      }

      // Add custom signature blocks
      const sigRow = document.createElement('div');
      sigRow.className = 'print-signatures-row';
      sigRow.style.cssText = 'margin-top: 55px; display: flex; justify-content: space-between; align-items: center; font-size: 11px; font-weight: bold; color: #000000;';
      
      let sigsHtml = '';
      if (document.getElementById('pdSigTeacherCheck')?.checked) {
        sigsHtml += `
          <div style="text-align: center; display: flex; flex-direction: column; align-items: center; min-width: 140px;">
            <span>${isTeachers ? '\u0CB6\u0CBF\u0C95\u0CCD\u0CB7\u0C95\u0CB0\u0020\u0CB8\u0CB9\u0CBF / Teacher Signature' : '\u0CA4\u0CB0\u0C97\u0CA4\u0CBF\u0020\u0CB6\u0CBF\u0C95\u0CCD\u0CB7\u0C95\u0CB0\u0020\u0CB8\u0CB9\u0CBF / Class Teacher Signature'}</span>
            ${teacherName ? `<span style="font-size: 9px; font-weight: normal; margin-top: 3px; color: #334155;">(${teacherName})</span>` : ''}
          </div>
        `;
      }
      if (document.getElementById('pdSigCrpCheck')?.checked) {
        sigsHtml += `
          <div style="text-align: center; display: flex; flex-direction: column; align-items: center; min-width: 140px;">
            <span>CRP ಸಹಿ / CRP Signature</span>
            ${crpName ? `<span style="font-size: 9px; font-weight: normal; margin-top: 3px; color: #334155;">(${crpName})</span>` : ''}
          </div>
        `;
      }
      if (document.getElementById('pdSigHmCheck')?.checked) {
        sigsHtml += `
          <div style="text-align: center; display: flex; flex-direction: column; align-items: center; min-width: 140px;">
            <span>ಮುಖ್ಯೋಪಾಧ್ಯಾಯರ ಸಹಿ / Head Master Signature</span>
            ${hmName ? `<span style="font-size: 9px; font-weight: normal; margin-top: 3px; color: #334155;">(${hmName})</span>` : ''}
          </div>
        `;
      }
      sigRow.innerHTML = sigsHtml;
      printArea.appendChild(sigRow);
      
      if (justBuild) {
        return;
      }
      
      closePrintDrawer();
      
      // Trigger print/PDF
      if (isPdf) {
        const originalTitle = document.title;
        const cleanTitle = (customTitle || "Report").trim().replace(/[^a-zA-Z0-9\u0C80-\u0CFF\s_-]/g, '').replace(/\s+/g, '_');
        document.title = cleanTitle + "_" + new Date().toLocaleDateString('kn-IN').replace(/\//g, '-');
        alert("To download as a high-quality PDF:\n1. In the print dialog, set 'Destination' to 'Save as PDF'.\n2. Click 'Save'.\n\nಪಿಡಿಎಫ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಲು:\n1. ಪ್ರಿಂಟ್ ಸೆಟ್ಟಿಂಗ್ಸ್‌ನಲ್ಲಿ 'Destination' ಅನ್ನು 'Save as PDF' ಎಂದು ಆಯ್ಕೆ ಮಾಡಿ.\n2. 'Save' ಕ್ಲಿಕ್ ಮಾಡಿ.");
        window.print();
        document.title = originalTitle;
      } else {
        window.print();
      }
    } catch (e) {
      console.error("Print generation failed:", e);
      alert("ಮುದ್ರಣ ದೋಷ / Print Error: " + e.message);
    }
  };

  function injectPrintDrawerHTML() {
    let drawer = document.getElementById('globalPrintSettingsDrawer');
    if (!drawer) {
      drawer = document.createElement('div');
      drawer.id = 'globalPrintSettingsDrawer';
      drawer.className = 'fixed inset-0 bg-slate-950/60 backdrop-blur-md hidden flex items-center justify-center z-[2500] p-4 no-print';
      
      drawer.innerHTML = `
        <div class="bg-[#fefcf8] border border-[#e8e2d5] w-full max-w-2xl rounded-3xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden text-slate-800 transition-all transform scale-95 opacity-0 duration-300" id="printSettingsModalContent">
          <!-- Header -->
          <div class="px-6 py-4 bg-gradient-to-r from-[#f5efe6] via-[#eae3d5] to-[#f5efe6] border-b border-[#e8e2d5] flex justify-between items-center">
            <h3 class="text-sm font-black flex items-center gap-2 text-slate-800">
              <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <i class="fa-solid fa-print text-indigo-650"></i> ವರದಿ ಮುದ್ರಣ ಸಂರಚನೆ / Print & PDF Settings Dashboard
            </h3>
            <button onclick="closePrintDrawer()" class="text-slate-500 hover:text-slate-800 bg-transparent border-0 cursor-pointer text-lg transition">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
          
          <!-- Body -->
          <div class="flex-grow overflow-y-auto p-6 space-y-6 custom-scrollbar">
            <!-- Grid Layout for options -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <!-- Left Column -->
              <div class="space-y-4">
                <!-- Custom Title -->
                <div class="flex flex-col gap-1.5 bg-[#fbf9f3] p-4 rounded-2xl border border-[#e8e2d5]">
                  <label class="text-[10px] font-bold text-indigo-750 uppercase tracking-wider">ವರದಿ ಶೀರ್ಷಿಕೆ / Custom Report Title</label>
                  <input type="text" id="pdCustomTitle" class="w-full bg-white border border-slate-350 rounded-xl px-3 py-2 text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs shadow-inner">
                </div>
 
                <!-- Font Size selection -->
                <div class="flex flex-col gap-1.5 bg-[#fbf9f3] p-4 rounded-2xl border border-[#e8e2d5]">
                  <label class="text-[10px] font-bold text-indigo-750 uppercase tracking-wider">ವರದಿ ಅಕ್ಷರಗಳ ಗಾತ್ರ / Print Font Size</label>
                  <select id="pdFontSize" class="w-full bg-white border border-slate-350 rounded-xl px-3 py-2 text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer text-xs">
                    <option value="6pt">6pt (ಅತ್ಯಂತ ಸಣ್ಣದು)</option>
                    <option value="7pt">7pt</option>
                    <option value="8pt">8pt</option>
                    <option value="9pt" selected>9pt (ಸಾಧಾರಣ)</option>
                    <option value="10pt">10pt</option>
                    <option value="11pt">11pt</option>
                    <option value="12pt">12pt</option>
                    <option value="13pt">13pt</option>
                    <option value="14pt">14pt (ದೊಡ್ಡದು)</option>
                  </select>
                </div>

                <!-- Page-Break Settings -->
                <div class="grid grid-cols-2 gap-3 bg-[#fbf9f3] p-4 rounded-2xl border border-[#e8e2d5]">
                  <div class="flex flex-col gap-1.5 justify-center">
                    <label class="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-indigo-750 uppercase"><input type="checkbox" id="pdPreventSplitCheck" checked class="rounded text-indigo-600 focus:ring-indigo-500 bg-white border-slate-350"> <span>Prevent Split</span></label>
                  </div>
                  <div class="flex flex-col gap-1.5">
                    <label class="text-[10px] font-bold text-indigo-750 uppercase tracking-wider">Rows Per Page</label>
                    <select id="pdPageBreakFreq" class="w-full bg-white border border-slate-350 rounded-xl px-2 py-1.5 text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer text-xs">
                      <option value="auto" selected>Auto</option>
                      <option value="15">15 rows</option>
                      <option value="20">20 rows</option>
                      <option value="25">25 rows</option>
                      <option value="30">30 rows</option>
                      <option value="35">35 rows</option>
                    </select>
                  </div>
                </div>
 
                <!-- Watermark & Border Theme -->
                <div class="grid grid-cols-2 gap-3 bg-[#fbf9f3] p-4 rounded-2xl border border-[#e8e2d5]">
                  <div class="flex flex-col gap-1.5">
                    <label class="text-[10px] font-bold text-indigo-750 uppercase tracking-wider">Watermark</label>
                    <select id="pdWatermark" class="w-full bg-white border border-slate-350 rounded-xl px-2 py-1.5 text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer text-xs">
                      <option value="none" selected>None</option>
                      <option value="OFFICIAL COPY">Official Copy</option>
                      <option value="CONFIDENTIAL">Confidential</option>
                      <option value="DRAFT COPY">Draft</option>
                    </select>
                  </div>
                  <div class="flex flex-col gap-1.5">
                    <label class="text-[10px] font-bold text-indigo-750 uppercase tracking-wider">Grid Border Style</label>
                    <select id="pdGridStyle" class="w-full bg-white border border-slate-350 rounded-xl px-2 py-1.5 text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer text-xs">
                      <option value="classic" selected>Classic Grid</option>
                      <option value="minimal">Minimal Horizontal</option>
                      <option value="zebra">Border-Free Zebra</option>
                    </select>
                  </div>
                </div>
 
                <!-- Student Name Mode -->
                <div id="pdStudentNameModeContainer" class="flex flex-col gap-1.5 bg-[#fbf9f3] p-4 rounded-2xl border border-[#e8e2d5]">
                  <label class="text-[10px] font-bold text-indigo-750 uppercase tracking-wider">ವಿದ್ಯಾರ್ಥಿ ಹೆಸರು / Student Name Mode</label>
                  <div class="flex gap-4 font-semibold text-slate-700 text-xs mt-1">
                    <label class="flex items-center gap-1.5 cursor-pointer hover:text-slate-900"><input type="radio" name="pdNameMode" value="both" checked class="text-indigo-600 focus:ring-indigo-500 bg-white border-slate-350"> <span>Both</span></label>
                    <label class="flex items-center gap-1.5 cursor-pointer hover:text-slate-900"><input type="radio" name="pdNameMode" value="en" class="text-indigo-600 focus:ring-indigo-500 bg-white border-slate-350"> <span>English</span></label>
                    <label class="flex items-center gap-1.5 cursor-pointer hover:text-slate-900"><input type="radio" name="pdNameMode" value="kn" class="text-indigo-600 focus:ring-indigo-500 bg-white border-slate-350"> <span>ಕನ್ನಡ</span></label>
                  </div>
                </div>
 
                <!-- Parents Name Mode -->
                <div id="pdParentsNameModeContainer" class="grid grid-cols-2 gap-3 bg-[#fbf9f3] p-4 rounded-2xl border border-[#e8e2d5]">
                  <div class="flex flex-col gap-1.5">
                    <label class="text-[10px] font-bold text-indigo-750 uppercase tracking-wider">ತಂದೆಯ ಹೆಸರು / Father Name</label>
                    <select id="pdFatherMode" class="w-full bg-white border border-slate-350 rounded-xl px-2 py-1.5 text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer text-xs">
                      <option value="both" selected>Both</option>
                      <option value="en">English</option>
                      <option value="kn">ಕನ್ನಡ</option>
                      <option value="none">Hide</option>
                    </select>
                  </div>
                  <div class="flex flex-col gap-1.5">
                    <label class="text-[10px] font-bold text-indigo-750 uppercase tracking-wider">ತಾಯಿಯ ಹೆಸರು / Mother Name</label>
                    <select id="pdMotherMode" class="w-full bg-white border border-slate-350 rounded-xl px-2 py-1.5 text-slate-800 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer text-xs">
                      <option value="both" selected>Both</option>
                      <option value="en">English</option>
                      <option value="kn">ಕನ್ನಡ</option>
                      <option value="none">Hide</option>
                    </select>
                  </div>
                </div>
              </div>
 
              <!-- Right Column -->
              <div class="space-y-4">
                <!-- Student Columns Toggle & Color Mode -->
                <div class="flex flex-col gap-1.5 bg-[#fbf9f3] p-4 rounded-2xl border border-[#e8e2d5]">
                  <label id="pdColumnsTitle" class="text-[10px] font-bold text-indigo-750 uppercase tracking-wider">Theme & Student Columns</label>
                  <div class="grid grid-cols-2 gap-3 mt-1.5">
                    <div class="flex flex-col gap-1">
                      <span class="text-[9px] font-bold text-slate-450 uppercase">Print Theme</span>
                      <select id="pdColorMode" class="w-full bg-white border border-slate-350 rounded-lg px-2 py-1 text-slate-800 font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer text-[11px]">
                        <option value="color" selected>Color (ರಂಗು)</option>
                        <option value="bw">Black & White (ಕಪ್ಪು-ಬಿಳುಪು)</option>
                      </select>
                    </div>
                    <div id="pdGenderCheckboxContainer" class="flex flex-col gap-1.5 font-semibold text-slate-700 text-xs justify-center">
                      <label class="flex items-center gap-1.5 cursor-pointer hover:text-slate-900"><input type="checkbox" id="pdGenderCheck" class="rounded text-indigo-600 focus:ring-indigo-500 bg-white border-slate-350"> <span>ಲಿಂಗ / Gender</span></label>
                    </div>
                  </div>
                  <div id="pdOtherCheckboxesContainer" class="grid grid-cols-2 gap-1.5 font-semibold text-slate-700 text-xs mt-1">
                    <label class="flex items-center gap-1.5 cursor-pointer hover:text-slate-900"><input type="checkbox" id="pdCasteCheck" class="rounded text-indigo-600 focus:ring-indigo-500 bg-white border-slate-350"> <span>ಜಾತಿ / Caste</span></label>
                    <label class="flex items-center gap-1.5 cursor-pointer hover:text-slate-900"><input type="checkbox" id="pdAadhaarCheck" class="rounded text-indigo-600 focus:ring-indigo-500 bg-white border-slate-350"> <span>ಆಧಾರ್ / Aadhaar</span></label>
                  </div>
                </div>
 
                <!-- Signature Rows & Custom Names -->
                <div class="flex flex-col gap-2.5 bg-[#fbf9f3] p-4 rounded-2xl border border-[#e8e2d5]">
                  <label class="text-[10px] font-bold text-indigo-750 uppercase tracking-wider">ಸಹಿ ಸಾಲುಗಳು / Signature Blocks</label>
                  <div class="grid grid-cols-2 gap-2.5 font-semibold text-slate-700 text-xs mt-0.5">
                    <label class="flex items-center gap-1.5 cursor-pointer hover:text-slate-900"><input type="checkbox" id="pdSigTeacherCheck" checked class="rounded text-indigo-600 focus:ring-indigo-500 bg-white border-slate-350"> <span id="pdSigTeacherLabel">Class Teacher</span></label>
                    <label class="flex items-center gap-1.5 cursor-pointer hover:text-slate-900"><input type="checkbox" id="pdSigHmCheck" checked class="rounded text-indigo-600 focus:ring-indigo-500 bg-white border-slate-350"> <span>Head Master</span></label>
                    <label class="flex items-center gap-1.5 cursor-pointer hover:text-slate-900"><input type="checkbox" id="pdSigCrpCheck" class="rounded text-indigo-600 focus:ring-indigo-500 bg-white border-slate-350"> <span>CRP Signature</span></label>
                    <label class="flex items-center gap-1.5 cursor-pointer hover:text-slate-900"><input type="checkbox" id="pdRotateCheck" checked class="rounded text-indigo-600 focus:ring-indigo-500 bg-white border-slate-350"> <span>Vertical Headers</span></label>
                  </div>
                  <div class="grid grid-cols-3 gap-2 mt-1 border-t border-[#e8e2d5]/65 pt-2">
                    <div class="flex flex-col gap-1">
                      <span class="text-[8px] font-bold text-slate-450 uppercase">Teacher Name</span>
                      <input type="text" id="pdSigTeacherName" placeholder="e.g. Ramesh K." class="w-full bg-white border border-slate-350 rounded-lg px-2 py-1 text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-[10px]">
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-[8px] font-bold text-slate-450 uppercase">CRP Name</span>
                      <input type="text" id="pdSigCrpName" placeholder="e.g. M. Patel" class="w-full bg-white border border-slate-350 rounded-lg px-2 py-1 text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-[10px]">
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-[8px] font-bold text-slate-450 uppercase">HM Name</span>
                      <input type="text" id="pdSigHmName" placeholder="e.g. S. G. Patil" class="w-full bg-white border border-slate-350 rounded-lg px-2 py-1 text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-[10px]">
                    </div>
                  </div>
                </div>
 
                <!-- Extra settings -->
                <div class="flex flex-col gap-1.5 bg-[#fbf9f3] p-4 rounded-2xl border border-[#e8e2d5]">
                  <label class="text-[10px] font-bold text-indigo-750 uppercase tracking-wider">ಇತರೆ ಆಯ್ಕೆಗಳು / Extra Settings</label>
                  <div class="grid grid-cols-2 gap-2.5 font-semibold text-slate-700 text-xs mt-1">
                    <label class="flex items-center gap-1.5 cursor-pointer hover:text-slate-900"><input type="checkbox" id="pdRemarksCheck" class="rounded text-indigo-600 focus:ring-indigo-500 bg-white border-slate-350"> <span>Remarks Col</span></label>
                    <label class="flex items-center gap-1.5 cursor-pointer hover:text-slate-900"><input type="checkbox" id="pdBarcodeCheck" checked class="rounded text-indigo-600 focus:ring-indigo-500 bg-white border-slate-350"> <span>Barcode</span></label>
                    <label class="flex items-center gap-1.5 cursor-pointer hover:text-slate-900"><input type="checkbox" id="pdEmblemCheck" checked class="rounded text-indigo-600 focus:ring-indigo-500 bg-white border-slate-350"> <span>School Emblem</span></label>
                    <label class="flex items-center gap-1.5 cursor-pointer hover:text-slate-900"><input type="checkbox" id="pdFooterCheck" checked class="rounded text-indigo-600 focus:ring-indigo-500 bg-white border-slate-350"> <span>Page Numbers</span></label>
                  </div>
                  <div class="flex flex-col gap-1 mt-2 border-t border-[#e8e2d5]/60 pt-2">
                    <span class="text-[8px] font-bold text-slate-450 uppercase">Developer Name</span>
                    <input type="text" id="pdSigDeveloperName" placeholder="e.g. Merilin Prabhu" class="w-full bg-white border border-slate-350 rounded-lg px-2 py-1 text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-[10px]">
                  </div>
                </div>
              </div>
            </div>
 
            <!-- Custom Report Columns Section -->
            <div class="bg-[#fbf9f3] border border-[#e8e2d5] p-4 rounded-2xl space-y-3">
              <div class="flex justify-between items-center">
                <label class="text-[10px] font-bold text-indigo-750 uppercase tracking-wider">ವರದಿಯ ಕಾಲಮ್‌ಗಳು / Report Subject Columns</label>
                <div class="flex gap-2">
                  <button onclick="toggleAllReportCols(true)" class="text-[9px] bg-white hover:bg-slate-50 text-slate-700 px-2 py-0.5 rounded border border-slate-300 cursor-pointer font-bold transition shadow-sm">Select All</button>
                  <button onclick="toggleAllReportCols(false)" class="text-[9px] bg-white hover:bg-slate-50 text-slate-700 px-2 py-0.5 rounded border border-slate-300 cursor-pointer font-bold transition shadow-sm">Select None</button>
                </div>
              </div>
              <div id="printDrawerReportColsContainer" class="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-[140px] overflow-y-auto custom-scrollbar p-2 bg-white rounded-xl border border-slate-200 shadow-inner text-slate-750">
                <!-- Populated dynamically -->
              </div>
            </div>
          </div>
          
          <!-- Footer -->
          <div class="px-6 py-4 bg-[#f5efe6] border-t border-[#e8e2d5] flex justify-end gap-3 text-xs font-bold">
            <button onclick="closePrintDrawer()" class="bg-white hover:bg-slate-100 text-slate-700 py-2 px-5 rounded-xl transition border border-slate-300 cursor-pointer shadow-sm">Close</button>
            <button onclick="generateCustomPrint(true)" class="bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white py-2 px-5 rounded-xl transition cursor-pointer shadow-md shadow-indigo-900/20"><i class="fa-solid fa-file-pdf"></i> Download PDF</button>
            <button onclick="generateCustomPrint(false)" class="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white py-2 px-5 rounded-xl transition cursor-pointer shadow-md shadow-emerald-900/20"><i class="fa-solid fa-print"></i> Print</button>
          </div>
        </div>
      `;
      document.body.appendChild(drawer);
    }
  }

  // Dynamic Language visibility controllers
  function applyLanguagePreference() {
    const lang = localStorage.getItem("portal_lang") || "bilingual";
    
    // Select all elements containing text or placeholders that might be bilingual
    const elements = document.querySelectorAll("label, th, h1, h2, h3, h4, h5, h6, span, button, a, option, p, .section-title");
    
    elements.forEach(el => {
      if (el.closest('.no-translate') || el.id === 'toast-message') return;
      
      if (!el.hasAttribute('data-orig-text')) {
        const textVal = el.innerText || '';
        if (textVal.includes(' / ')) {
          el.setAttribute('data-orig-text', textVal);
        }
      }
      
      const origText = el.getAttribute('data-orig-text');
      if (origText) {
        const parts = origText.split(' / ');
        if (lang === 'kannada') {
          el.innerText = parts[0].trim();
        } else if (lang === 'english') {
          el.innerText = parts[1].trim();
        } else {
          el.innerText = origText;
        }
      }
    });

    // Also handle input placeholders
    const inputs = document.querySelectorAll("input[placeholder], textarea[placeholder]");
    inputs.forEach(input => {
      if (!input.hasAttribute('data-orig-placeholder')) {
        const phVal = input.placeholder || '';
        if (phVal.includes(' / ')) {
          input.setAttribute('data-orig-placeholder', phVal);
        }
      }
      
      const origPlaceholder = input.getAttribute('data-orig-placeholder');
      if (origPlaceholder) {
        const parts = origPlaceholder.split(' / ');
        if (lang === 'kannada') {
          input.placeholder = parts[0].trim();
        } else if (lang === 'english') {
          input.placeholder = parts[1].trim();
        } else {
          input.placeholder = origPlaceholder;
        }
      }
    });
  }

  function injectLanguageToggle() {
    const themeSel = document.getElementById('themeSelector');
    if (!themeSel) return;
    
    const themeCapsule = themeSel.parentElement;
    if (!themeCapsule) return;
    
    if (document.getElementById('languageSelector')) return;
    
    const langCapsule = document.createElement('div');
    langCapsule.className = "hidden sm:flex items-center gap-1.5 bg-slate-900/5 border border-slate-900/10 rounded-xl px-2 py-1 shadow-sm no-print";
    langCapsule.innerHTML = `
      <span class="text-slate-400 font-bold text-[9px] uppercase tracking-wider"><i class="fa-solid fa-language text-indigo-500 mr-0.5"></i> Lang:</span>
      <select id="languageSelector" onchange="window.setLanguagePreference(this.value)" class="bg-transparent text-slate-800 border-0 text-xs font-bold focus:outline-none cursor-pointer">
        <option class="bg-slate-900 text-white" value="bilingual">ಕನ್ನಡ / Eng</option>
        <option class="bg-slate-900 text-white" value="kannada">ಕನ್ನಡ ಮಾತ್ರ</option>
        <option class="bg-slate-900 text-white" value="english">English Only</option>
      </select>
    `;
    themeCapsule.parentNode.insertBefore(langCapsule, themeCapsule.nextSibling);
    
    // Mobile
    const themeSelMobile = document.getElementById('themeSelectorMobile');
    if (themeSelMobile) {
      const themeCapsuleMobile = themeSelMobile.parentElement;
      if (themeCapsuleMobile && !document.getElementById('languageSelectorMobile')) {
        const langCapsuleMobile = document.createElement('div');
        langCapsuleMobile.className = "flex items-center gap-1.5 py-1.5 border-b border-white/5 no-print";
        langCapsuleMobile.innerHTML = `
          <span class="text-slate-400 font-bold text-[10px] uppercase tracking-wider"><i class="fa-solid fa-language text-indigo-500 mr-0.5"></i> Lang:</span>
          <select id="languageSelectorMobile" onchange="window.setLanguagePreference(this.value)" class="bg-transparent text-white border-0 text-xs focus:outline-none cursor-pointer">
            <option class="bg-slate-900 text-white" value="bilingual">ಕನ್ನಡ / Eng</option>
            <option class="bg-slate-900 text-white" value="kannada">ಕನ್ನಡ ಮಾತ್ರ</option>
            <option class="bg-slate-900 text-white" value="english">English Only</option>
          </select>
        `;
        themeCapsuleMobile.parentNode.insertBefore(langCapsuleMobile, themeCapsuleMobile.nextSibling);
      }
    }
    
    // Set values
    const savedLang = localStorage.getItem("portal_lang") || "bilingual";
    const selector = document.getElementById('languageSelector');
    if (selector) selector.value = savedLang;
    
    const selectorMobile = document.getElementById('languageSelectorMobile');
    if (selectorMobile) selectorMobile.value = savedLang;
  }

  window.setLanguagePreference = function(lang) {
    localStorage.setItem("portal_lang", lang);
    applyLanguagePreference();
    const selector = document.getElementById('languageSelector');
    if (selector) selector.value = lang;
    const selectorMobile = document.getElementById('languageSelectorMobile');
    if (selectorMobile) selectorMobile.value = lang;
  };
  
  window.applyLanguagePreference = applyLanguagePreference;

  window.openWhatsNewModal = function() {
    let modal = document.getElementById('whats-new-modal');
    const curPage = window.getCurrentPageName();
    const curVer = window.getCurrentPageVersion();
    const curDate = window.getFormattedPageLastModified();

    const pageRowsHtml = Object.entries(window.PAGE_VERSION_REGISTRY || {})
      .filter(([k]) => k !== 'default')
      .map(([page, ver]) => {
        const isCurrent = page === curPage;
        return `
          <tr class="${isCurrent ? 'bg-indigo-50/80 dark:bg-indigo-950/40 font-bold border-l-4 border-l-indigo-600' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'} border-b border-slate-100 dark:border-slate-800">
            <td class="p-2 text-slate-900 dark:text-white flex items-center gap-1.5">
              ${isCurrent ? '<i class="fa-solid fa-arrow-right text-indigo-600 text-[10px]"></i>' : '<i class="fa-regular fa-file text-slate-400 text-[10px]"></i>'}
              <span class="font-mono text-xs">${page}</span>
              ${isCurrent ? '<span class="px-1.5 py-0.2 rounded bg-indigo-600 text-white text-[9px] font-black">ಪ್ರಸ್ತುತ ಪುಟ</span>' : ''}
            </td>
            <td class="p-2 text-center">
              <span class="px-2 py-0.5 rounded-full font-mono text-[10px] font-black ${isCurrent ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}">v${ver}</span>
            </td>
          </tr>
        `;
      }).join('');

    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'whats-new-modal';
      modal.className = 'fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md transition-all duration-300';
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div class="bg-white dark:bg-slate-900 border border-indigo-500/30 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 text-left">
        <!-- Header -->
        <div class="bg-gradient-to-r from-indigo-900 via-slate-900 to-indigo-950 p-5 text-white flex justify-between items-center border-b border-indigo-500/30">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-2xl bg-indigo-600/30 border border-indigo-400/40 flex items-center justify-center text-amber-400 text-lg shadow-inner">
              <i class="fa-solid fa-wand-magic-sparkles"></i>
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h2 class="text-base font-black uppercase tracking-wider flex items-center gap-2 m-0 text-white">
                  <span>${curPage} — v${curVer}</span>
                  <span class="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[9px] rounded-full font-bold">LATEST PAGE BUILD</span>
                </h2>
              </div>
              <p class="text-xs text-indigo-200/80 font-medium m-0 mt-0.5">ಕೊನೆಯ ಪರಿಷ್ಕರಣೆ (Last Updated): <strong class="text-emerald-300 font-mono">${curDate}</strong></p>
            </div>
          </div>
          <button onclick="window.closeWhatsNewModal()" class="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center border-0 cursor-pointer transition">
            <i class="fa-solid fa-xmark text-sm"></i>
          </button>
        </div>

        <!-- Content Body -->
        <div class="p-6 max-h-[70vh] overflow-y-auto space-y-4 text-xs font-semibold text-slate-700 dark:text-slate-200">

          <!-- Live Page & Reload Banner -->
          <div class="bg-gradient-to-r from-emerald-500/10 via-indigo-500/10 to-purple-500/10 border border-emerald-500/30 p-3.5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <div class="font-extrabold text-slate-900 dark:text-white text-xs flex items-center gap-1.5">
                <i class="fa-solid fa-file-code text-indigo-500 text-sm"></i>
                <span>ಪ್ರಸ್ತುತ ಪುಟ / Current Page: <strong class="text-indigo-600 dark:text-indigo-400 font-mono">${curPage}</strong> (ಆವೃತ್ತಿ: v${curVer})</span>
              </div>
              <div class="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
                ಕಡತ ನವೀಕರಣ (Updated Date & Time): <strong class="font-mono text-emerald-700 dark:text-emerald-300">${curDate}</strong>
              </div>
            </div>
            <button type="button" onclick="window.location.href = window.location.pathname + '?v=' + Date.now()" class="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold border-0 cursor-pointer shadow-sm flex items-center gap-1.5 shrink-0 transition active:scale-95">
              <i class="fa-solid fa-arrows-rotate"></i> <span>ಕ್ಯಾಶ್ ಕ್ಲಿಯರ್ & ರೀಲೋಡ್</span>
            </button>
          </div>

          <!-- Page-wise Version Registry Table -->
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <h3 class="text-xs font-black uppercase text-slate-800 dark:text-slate-100 tracking-wider flex items-center gap-1.5">
                <i class="fa-solid fa-list-check text-indigo-500"></i>
                <span>ಪುಟವಾರು ನೂತನ ಆವೃತ್ತಿಗಳ ಪಟ್ಟಿ (Page-wise Version Tracker):</span>
              </h3>
              <span class="text-[10px] text-slate-400 font-mono">Total ${Object.keys(window.PAGE_VERSION_REGISTRY || {}).length - 1} Modules</span>
            </div>
            <div class="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
              <table class="w-full text-left text-xs border-collapse">
                <thead class="bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th class="p-2">ಪುಟದ ಹೆಸರು / Page Filename</th>
                    <th class="p-2 text-center w-28">ಆವೃತ್ತಿ / Version</th>
                  </tr>
                </thead>
                <tbody>
                  ${pageRowsHtml}
                </tbody>
              </table>
            </div>
          </div>

          <!-- Feature Cards Grid -->
          <div class="space-y-2.5 pt-1">
            <h3 class="text-xs font-black uppercase text-slate-800 dark:text-slate-100 tracking-wider flex items-center gap-1.5">
              <i class="fa-solid fa-rocket text-indigo-500"></i>
              <span>ಇತ್ತೀಚಿನ ನವೀಕರಣಗಳು (Recent Highlights):</span>
            </h3>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <!-- Card 1 -->
              <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1">
                <div class="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
                  <i class="fa-solid fa-table-cells text-indigo-500"></i>
                  <span>5-ಕಾರ್ಡ್ ಕಾಂಪ್ಯಾಕ್ಟ್ ಗ್ರಿಡ್ (Compact 5-Column Cards)</span>
                </div>
                <p class="text-[11px] text-slate-500 dark:text-slate-400 font-normal m-0">CCE, LBA, FLN & Part-B ಮೌಲ್ಯಮಾಪನಗಳಲ್ಲಿ ಪ್ರತಿ ಸಾಲಿಗೆ 5 ಕಾರ್ಡ್‌ಗಳ ಕಾಂಪ್ಯಾಕ್ಟ್ ಲೇಔಟ್.</p>
              </div>

              <!-- Card 2 -->
              <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-1">
                <div class="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 text-xs">
                  <i class="fa-solid fa-chart-column text-emerald-500"></i>
                  <span>ದಾಖಲಾದ / ಬಾಕಿ ಅಂಕಿಅಂಶ ಬಾರ್ (Filled & Unfilled Stats)</span>
                </div>
                <p class="text-[11px] text-slate-500 dark:text-slate-400 font-normal m-0">ಒಟ್ಟು ಮಕ್ಕಳು, ಅಂಕ ದಾಖಲಾದವರು & ಬಾಕಿ ಇರುವವರ ನಿಖರ ಸಂಖ್ಯೆ ಮೇಲ್ಭಾಗದಲ್ಲಿ ಪ್ರದರ್ಶನ.</p>
              </div>
            </div>
          </div>

        </div>

        <!-- Footer -->
        <div class="p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
          <span class="text-[10px] text-slate-400 font-bold uppercase">${curPage}: v${curVer} • ${curDate}</span>
          <button onclick="window.closeWhatsNewModal()" class="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-4 py-2 rounded-xl text-xs transition border-0 cursor-pointer shadow-sm">
            Got It! / ಅರ್ಥವಾಯಿತು
          </button>
        </div>
      </div>
    `;
    modal.classList.remove('hidden');
  };

  window.closeWhatsNewModal = function() {
    const modal = document.getElementById('whats-new-modal');
    if (modal) modal.classList.add('hidden');
  };

  // Auto Version Sync & Live Change Detection Engine
  let lastServerModified = null;
  let lastServerEtag = null;
  let isCheckingUpdate = false;

  async function checkServerForPageUpdates() {
    if (isCheckingUpdate || window.location.protocol === 'file:') return;
    isCheckingUpdate = true;
    try {
      const res = await fetch(window.location.href, {
        method: 'HEAD',
        cache: 'no-store',
        headers: { 'Pragma': 'no-cache', 'Cache-Control': 'no-cache' }
      });
      if (res.ok) {
        const curModified = res.headers.get('last-modified');
        const curEtag = res.headers.get('etag');

        if (lastServerModified && curModified && curModified !== lastServerModified) {
          console.log("New page build detected on server:", curModified);
          notifyPageAutoUpdate(curModified);
        } else if (lastServerEtag && curEtag && curEtag !== lastServerEtag) {
          console.log("New page etag detected on server:", curEtag);
          notifyPageAutoUpdate(curEtag);
        }

        if (curModified) lastServerModified = curModified;
        if (curEtag) lastServerEtag = curEtag;
      }
    } catch(e) {
      // Offline or network error
    } finally {
      isCheckingUpdate = false;
    }
  }

  function notifyPageAutoUpdate(updateIdentifier) {
    if (document.getElementById('portal-auto-update-toast')) return;
    const toast = document.createElement('div');
    toast.id = 'portal-auto-update-toast';
    toast.className = 'fixed top-4 right-4 z-[999999] bg-slate-900/95 text-white border-2 border-emerald-400 p-3.5 rounded-2xl shadow-2xl backdrop-blur-md flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-300 max-w-sm';
    toast.innerHTML = `
      <div class="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 text-base">
        <i class="fa-solid fa-cloud-arrow-down animate-bounce"></i>
      </div>
      <div class="min-w-0 flex-1">
        <div class="font-extrabold text-xs text-white">ನೂತನ ಅಪ್‌ಡೇಟ್ ಲಭ್ಯವಿದೆ!</div>
        <div class="text-[10px] text-slate-300">ಕೋಡ್ ಬದಲಾವಣೆಯಾಗಿದೆ. 3 ಸೆಕೆಂಡುಗಳಲ್ಲಿ ಸ್ವಯಂ ನವೀಕರಣಗೊಳ್ಳಲಿದೆ...</div>
      </div>
      <button type="button" onclick="window.location.href = window.location.pathname + '?v=' + Date.now()" class="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs rounded-lg border-0 cursor-pointer shrink-0">
        ರೀಲೋಡ್
      </button>
    `;
    document.body.appendChild(toast);

    // Informational only, no forced auto-reload loop
    /* Auto reload disabled to prevent infinite reload loops */
  }

  function checkVersionAutoUpdate() {
    const curPage = window.getCurrentPageName();
    const curVer = window.getCurrentPageVersion();
    const curStamp = `${curPage}_v${curVer}`;
    const installedStamp = localStorage.getItem('portal_installed_page_stamp_' + curPage);

    if (installedStamp !== curStamp) {
      localStorage.setItem('portal_installed_page_stamp_' + curPage, curStamp);
      console.log(`Page updated: ${curPage} -> v${curVer}`);
    }

    // Start background polling for real-time live server updates
    checkServerForPageUpdates();
    setInterval(checkServerForPageUpdates, 30000); // Check every 30s

    // Check on tab focus
    window.addEventListener('focus', checkServerForPageUpdates);

    // Cross-tab broadcast sync
    try {
      if ('BroadcastChannel' in window) {
        const syncChannel = new BroadcastChannel('ghps_portal_sync');
        syncChannel.onmessage = (event) => {
          if (event.data && event.data.type === 'PAGE_UPDATED') {
            console.log("Broadcast received: page updated elsewhere");
            notifyPageAutoUpdate(event.data.version);
          }
        };
      }
    } catch(e) {}
  }

  window.loadAndApplySchoolConfig = async function() {
    const defaultGov = 'https://upload.wikimedia.org/wikipedia/commons/a/aa/Seal_of_Karnataka.svg';
    const defaultSch = 'https://gsayvnnnfrrkwdfwocbu.supabase.co/storage/v1/object/public/school-logo/Gemini_Generated_Image_pjk3eppjk3eppjk3.png';
    const defaultMdm = "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20200%20200%22%20width%3D%22200%22%20height%3D%22200%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22bowlGrad%22%20x1%3D%220%25%22%20y1%3D%220%25%22%20x2%3D%220%25%22%20y2%3D%22100%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23FF6B00%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23D9381E%22%2F%3E%3C%2FlinearGradient%3E%3CradialGradient%20id%3D%22sunGrad%22%20cx%3D%2250%25%22%20cy%3D%2250%25%22%20r%3D%2250%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23FFE600%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23FF9900%22%2F%3E%3C%2FradialGradient%3E%3C%2Fdefs%3E%3Ccircle%20cx%3D%22100%22%20cy%3D%22100%22%20r%3D%2296%22%20fill%3D%22%23FFFFFF%22%20stroke%3D%22%23003366%22%20stroke-width%3D%224%22%2F%3E%3Ccircle%20cx%3D%22100%22%20cy%3D%22100%22%20r%3D%2290%22%20fill%3D%22%23FFFDF8%22%20stroke%3D%22%23FF9933%22%20stroke-width%3D%223%22%2F%3E%3Ccircle%20cx%3D%22100%22%20cy%3D%2285%22%20r%3D%2232%22%20fill%3D%22url(%23sunGrad)%22%2F%3E%3Cpath%20d%3D%22M100%2045%20L100%2035%20M70%2055%20L62%2048%20M130%2055%20L138%2048%20M55%2080%20L45%2078%20M145%2080%20L155%2078%22%20stroke%3D%22%23FFA500%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M85%2075%20Q90%2065%2085%2058%20Q80%2050%2085%2045%22%20fill%3D%22none%22%20stroke%3D%22%23FF9933%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%20opacity%3D%220.85%22%2F%3E%3Cpath%20d%3D%22M100%2070%20Q105%2060%20100%2053%20Q95%2045%20100%2040%22%20fill%3D%22none%22%20stroke%3D%22%23FF9933%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%20opacity%3D%220.85%22%2F%3E%3Cpath%20d%3D%22M115%2075%20Q120%2065%20115%2058%20Q110%2050%20115%2045%22%20fill%3D%22none%22%20stroke%3D%22%23FF9933%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%20opacity%3D%220.85%22%2F%3E%3Cpath%20d%3D%22M45%2095%20C45%20145%20155%20145%20155%2095%20Z%22%20fill%3D%22url(%23bowlGrad)%22%20stroke%3D%22%23B32400%22%20stroke-width%3D%222%22%2F%3E%3Cellipse%20cx%3D%22100%22%20cy%3D%2295%22%20rx%3D%2255%22%20ry%3D%2212%22%20fill%3D%22%23FFE082%22%20stroke%3D%22%23FFA000%22%20stroke-width%3D%221.5%22%2F%3E%3Ccircle%20cx%3D%2285%22%20cy%3D%2293%22%20r%3D%225%22%20fill%3D%22%234CAF50%22%2F%3E%3Ccircle%20cx%3D%22100%22%20cy%3D%2291%22%20r%3D%224.5%22%20fill%3D%22%23E53935%22%2F%3E%3Ccircle%20cx%3D%22115%22%20cy%3D%2294%22%20r%3D%225%22%20fill%3D%22%23FB8C00%22%2F%3E%3Ccircle%20cx%3D%2293%22%20cy%3D%2297%22%20r%3D%224%22%20fill%3D%22%2343A047%22%2F%3E%3Ccircle%20cx%3D%22107%22%20cy%3D%2296%22%20r%3D%224%22%20fill%3D%22%23E53935%22%2F%3E%3Cpath%20d%3D%22M100%20135%20C100%20135%2075%20145%2070%20160%20C85%20160%20100%20145%20100%20135%20Z%22%20fill%3D%22%23138808%22%2F%3E%3Cpath%20d%3D%22M100%20135%20C100%20135%20125%20145%20130%20160%20C115%20160%20100%20145%20100%20135%20Z%22%20fill%3D%22%23138808%22%2F%3E%3Cpath%20id%3D%22textArcTop%22%20d%3D%22M%2030%20100%20A%2070%2070%200%200%201%20170%20100%22%20fill%3D%22none%22%2F%3E%3Ctext%20font-size%3D%2211%22%20font-weight%3D%22900%22%20fill%3D%22%23003366%22%20font-family%3D%22sans-serif%22%20letter-spacing%3D%221%22%3E%3CtextPath%20href%3D%22%23textArcTop%22%20startOffset%3D%2250%25%22%20text-anchor%3D%22middle%22%3EPM%20POSHAN%20%E2%80%A2%20MID%20DAY%20MEAL%3C%2FtextPath%3E%3C%2Ftext%3E%3Cpath%20id%3D%22textArcBottom%22%20d%3D%22M%20170%20108%20A%2072%2072%200%200%201%2030%20108%22%20fill%3D%22none%22%2F%3E%3Ctext%20font-size%3D%229.5%22%20font-weight%3D%22bold%22%20fill%3D%22%23003366%22%20font-family%3D%22sans-serif%22%3E%3CtextPath%20href%3D%22%23textArcBottom%22%20startOffset%3D%2250%25%22%20text-anchor%3D%22middle%22%3E%E0%B2%AE%E0%B2%A7%E0%B3%8D%E0%B2%AF%E0%B2%BE%E0%B2%B9%E0%B3%8D%E0%B2%A8%E0%B2%A6%20%E0%B2%89%E0%B2%AA%E0%B3%8 accidents%E0%B2%B0%20%E0%B2%AF%E0%B3%8B%E0%B2%9C%E0%B2%A8%E0%B3%86%3C%2FtextPath%3E%3C%2Ftext%3E%3C%2Fsvg%3E";

    let udiseCode = localStorage.getItem('school_udise') || '2909709801';
    let schoolNameEn = localStorage.getItem('school_name_en') || 'GHPS MARCHED';
    let schoolNameKn = localStorage.getItem('school_name_kn') || 'ಸರ್ಕಾರಿ ಹಿರಿಯ ಪ್ರಾಥಮಿಕ ಶಾಲೆ, ಮಾರ್ಚೆಡ್';
    let govLogo = localStorage.getItem('school_gov_logo') || defaultGov;
    if (govLogo.includes('e/e7/Emblem_of_Karnataka.svg')) govLogo = defaultGov;
    let schoolLogo = localStorage.getItem('school_logo_url') || defaultSch;
    let mdmLogo = localStorage.getItem('school_mdm_logo') || defaultMdm;
    if (mdmLogo.includes('mdm_scheme_logo.png') || mdmLogo.trim() === '') {
      mdmLogo = defaultMdm;
    }
    localStorage.setItem('developer_name', 'Merilin Prabhu (7848036744)');

    const supabaseClient = window.getPortalSupabase();
    if (supabaseClient) {
      try {
        const schoolId = localStorage.getItem('school_id');
        let sch = null;
        if (schoolId) {
          const { data } = await supabaseClient.from('schools').select('*').eq('id', schoolId).maybeSingle();
          sch = data;
        }
        if (!sch) {
          const { data: schs } = await supabaseClient.from('schools').select('*').limit(1);
          if (schs && schs.length > 0) sch = schs[0];
        }
        if (sch) {
          if (sch.udise_code) udiseCode = sch.udise_code;
          if (sch.school_name_en) schoolNameEn = sch.school_name_en;
          if (sch.school_name_kn) schoolNameKn = sch.school_name_kn;
        }

        const { data: settings } = await supabaseClient
          .from('school_settings')
          .select('settings_value')
          .eq('settings_key', 'web_design');
        if (settings && settings.length > 0) {
          const val = settings[settings.length - 1].settings_value || {};
          if (val.gov_logo_url) govLogo = val.gov_logo_url;
          if (val.logo_url) schoolLogo = val.logo_url;
          if (val.mdm_logo_url) mdmLogo = val.mdm_logo_url;
          if (govLogo.includes('e/e7/Emblem_of_Karnataka.svg')) govLogo = defaultGov;
        }
      } catch (e) {
        console.warn("Dynamic school config load error:", e);
      }
    }

    localStorage.setItem('school_name_en', schoolNameEn);
    localStorage.setItem('school_name_kn', schoolNameKn);
    localStorage.setItem('school_udise', udiseCode);
    localStorage.setItem('school_gov_logo', govLogo);
    localStorage.setItem('school_logo_url', schoolLogo);
    localStorage.setItem('school_mdm_logo', mdmLogo);

    // Apply dynamically to DOM elements on all certificate pages & headers
    document.querySelectorAll('.school-name-primary, .canvasVal-school_name_en, .school-name-en').forEach(el => {
      el.innerText = schoolNameEn;
    });

    document.querySelectorAll('.school-name-secondary, .canvasVal-school_name_kn, .school-name-kn').forEach(el => {
      el.innerText = schoolNameKn;
    });

    document.querySelectorAll('.canvasVal-school_code, .canvasVal-udise_code, #tc_school_code_display, .school-udise-display').forEach(el => {
      if (el.tagName === 'INPUT') el.value = udiseCode;
      else el.innerText = udiseCode;
    });

    document.querySelectorAll('.cert-gov-logo-img').forEach(img => {
      img.src = govLogo;
    });

    document.querySelectorAll('.cert-school-logo-img').forEach(img => {
      img.src = schoolLogo;
    });

    document.querySelectorAll('.cert-mdm-logo-img, #board-mdm-logo, .mdm-scheme-logo-img').forEach(img => {
      img.src = mdmLogo;
    });

    return { schoolNameEn, schoolNameKn, udiseCode, govLogo, schoolLogo, mdmLogo };
  };

  // Auto-inject page build info into existing footers across all pages
  function attachFooterBuildStamp() {
    try {
      const footers = document.querySelectorAll('footer');
      footers.forEach(footer => {
        if (!footer.querySelector('.portal-build-stamp')) {
          const stamp = document.createElement('div');
          stamp.className = 'portal-build-stamp text-[10px] text-slate-400 dark:text-slate-500 mt-1.5 font-mono tracking-tight flex items-center justify-center gap-2 flex-wrap';
          stamp.innerHTML = `<span>ಪುಟ / Page: <strong class="text-indigo-600 dark:text-indigo-400 font-bold">${window.getCurrentPageName()}</strong> (v${window.getCurrentPageVersion()})</span><span>•</span><span>ಪರಿಷ್ಕೃತ ಸಮಯ (Updated): <strong class="text-slate-600 dark:text-slate-300 font-bold">${window.getFormattedPageLastModified()}</strong></span>`;
          footer.appendChild(stamp);
        }
      });
    } catch(e) {}
  }

  // Progressive Web App (PWA) Service Worker Auto-Registration & Offline Network Detector
  function registerServiceWorker() {
    if ('serviceWorker' in navigator && (window.location.protocol.startsWith('http') || window.location.protocol === 'file:')) {
      if (window.location.protocol.startsWith('http')) {
        window.addEventListener('load', () => {
          navigator.serviceWorker.register('sw.js', { scope: './' }).then(reg => {
            console.log('[PWA] Service Worker active with scope:', reg.scope);
          }).catch(err => {
            console.warn('[PWA] Service Worker registration notice:', err);
          });
        });
      }
    }

    // Live Online / Offline State Badge & Toast
    function updateNetworkStatusUI(isOnline) {
      let badge = document.getElementById('global-pwa-network-badge');
      if (!badge) {
        badge = document.createElement('div');
        badge.id = 'global-pwa-network-badge';
        badge.className = 'fixed bottom-4 left-4 z-[9990] transition-all duration-300 transform pointer-events-auto';
        document.body.appendChild(badge);
      }

      if (isOnline) {
        badge.innerHTML = `
          <div class="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/90 border border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-[10px] font-bold rounded-full shadow-md backdrop-blur-md">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>ಆನ್‌ಲೈನ್ / Online</span>
          </div>
        `;
        // Hide badge after 4 seconds when online
        setTimeout(() => {
          if (badge && navigator.onLine) {
            badge.style.opacity = '0';
            setTimeout(() => { if (badge && navigator.onLine) badge.remove(); }, 300);
          }
        }, 4000);
      } else {
        badge.style.opacity = '1';
        badge.innerHTML = `
          <div class="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 text-white text-[10.5px] font-bold rounded-full shadow-lg border border-amber-300 animate-bounce">
            <i class="fa-solid fa-wifi-slash text-xs"></i>
            <span>ಆಫ್‌ಲೈನ್ ಮೋಡ್ (ಸ್ಥಳೀಯವಾಗಿ ಸೇವ್ ಆಗುತ್ತಿದೆ) / Offline</span>
          </div>
        `;
      }
    }

    window.addEventListener('online', () => {
      updateNetworkStatusUI(true);
      window.showPortalToast("ಇಂಟರ್ನೆಟ್ ಮರು-ಸಂಪರ್ಕಗೊಂಡಿದೆ / Online! ಕ್ಲೌಡ್ ಸಿಂಕ್ ಸಕ್ರಿಯವಾಗಿದೆ.", "success", 4000);
    });

    window.addEventListener('offline', () => {
      updateNetworkStatusUI(false);
      window.showPortalToast("ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕವಿಲ್ಲ / Offline Mode! ನೀವು ನಮೂದಿಸುವ ವಿವರಗಳು ಸ್ಥಳೀಯವಾಗಿ ಸುರಕ್ಷಿತವಾಗಿ ಸೇವ್ ಆಗುತ್ತವೆ.", "warning", 5000);
    });

    // Check initial status
    if (!navigator.onLine) {
      updateNetworkStatusUI(false);
    }
  }

  // Run on Document Load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      renderNavbar();
      startNavbarClock();
      injectPrintDrawerHTML();
      checkVersionAutoUpdate();
      window.loadAndApplySchoolConfig();
      registerServiceWorker();
      setTimeout(attachFooterBuildStamp, 300);
    });
  } else {
    renderNavbar();
    startNavbarClock();
    injectPrintDrawerHTML();
    checkVersionAutoUpdate();
    window.loadAndApplySchoolConfig();
    registerServiceWorker();
    setTimeout(attachFooterBuildStamp, 300);
  }
})();
