(function () {
  var STORAGE_KEY = "trustitec-theme";
  var root = document.documentElement;

  function getInitialTheme() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch (e) {}
    return "dark";
  }

  function applyTheme(theme) {
    if (theme === "light") {
      root.classList.add("tt-light");
      root.setAttribute("data-theme", "light");
    } else {
      root.classList.remove("tt-light");
      root.setAttribute("data-theme", "dark");
    }
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {}
    updateButtons(theme);
  }

  function updateButtons(theme) {
    var isLight = theme === "light";
    var btns = document.querySelectorAll(".tt-theme-toggle");
    btns.forEach(function (btn) {
      btn.setAttribute("aria-label", isLight ? "Switch to Dark Mode" : "Switch to Light Mode");
      btn.setAttribute("title", isLight ? "Switch to Dark Mode" : "Switch to Light Mode");
      btn.setAttribute("aria-pressed", String(isLight));
      var icon = btn.querySelector("i");
      if (icon) {
        icon.className = isLight ? "fa-regular fa-moon" : "fa-regular fa-sun-bright";
      }
      var label = btn.querySelector(".tt-theme-label");
      if (label) {
        label.textContent = isLight ? "Dark" : "Light";
      }
    });
  }

  function createButton(extraClass, withLabel) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tt-theme-toggle" + (extraClass ? " " + extraClass : "");
    btn.innerHTML = '<i class="fa-regular fa-sun-bright"></i>' + (withLabel ? '<span class="tt-theme-label">Light</span>' : "");
    btn.addEventListener("click", function () {
      var next = root.classList.contains("tt-light") ? "dark" : "light";
      applyTheme(next);
    });
    return btn;
  }

  // Apply immediately before first paint to prevent flash
  var initial = getInitialTheme();
  if (initial === "light") {
    root.classList.add("tt-light");
    root.setAttribute("data-theme", "light");
  } else {
    root.setAttribute("data-theme", "dark");
  }

  document.addEventListener("DOMContentLoaded", function () {
    // 1. Main header right toolbar
    var headerSearchWrap = document.querySelector(".main-header .header-lower .ui-btn-search");
    if (headerSearchWrap && !headerSearchWrap.querySelector(".tt-theme-toggle")) {
      var btnMain = createButton("", false);
      headerSearchWrap.insertBefore(btnMain, headerSearchWrap.firstChild);
    }

    // 2. Sticky header
    var stickyInner = document.querySelector(".sticky-header .inner-container");
    if (stickyInner && !stickyInner.querySelector(".tt-theme-toggle")) {
      var stickyNav = stickyInner.querySelector(".mobile-nav-toggler");
      var btnSticky = createButton("tt-theme-toggle--sticky", false);
      if (stickyNav) {
        stickyInner.insertBefore(btnSticky, stickyNav);
      } else {
        stickyInner.appendChild(btnSticky);
      }
    }

    // 3. Mobile menu upper box
    var mobileUpper = document.querySelector(".mobile-menu .upper-box");
    if (mobileUpper && !mobileUpper.querySelector(".tt-theme-toggle")) {
      var closeBtn = mobileUpper.querySelector(".close-btn");
      var btnMobile = createButton("tt-theme-toggle--mobile", true);
      if (closeBtn) {
        mobileUpper.insertBefore(btnMobile, closeBtn);
      } else {
        mobileUpper.appendChild(btnMobile);
      }
    }

    updateButtons(root.classList.contains("tt-light") ? "light" : "dark");
  });
})();
