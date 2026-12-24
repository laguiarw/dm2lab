(() => {
  const mobileMenu = window.matchMedia("(max-width: 860px), (hover: none) and (pointer: coarse)");

  document.querySelectorAll(".nav-wrap").forEach((wrapper) => {
    const toggle = wrapper.querySelector(".nav-toggle");
    const navigation = wrapper.querySelector(".nav");

    if (!toggle || !navigation) {
      return;
    }

    const dropdowns = [...navigation.querySelectorAll(".nav-dropdown")];

    const closeDropdowns = () => {
      dropdowns.forEach((dropdown) => {
        dropdown.classList.remove("nav-dropdown-open");
      });
    };

    const setOpen = (open, returnFocus = false) => {
      toggle.setAttribute("aria-expanded", String(open));
      wrapper.classList.toggle("nav-open", open);

      if (!open) {
        closeDropdowns();
      }

      if (returnFocus) {
        toggle.focus();
      }
    };

    wrapper.classList.add("nav-enabled");

    dropdowns.forEach((dropdown) => {
      const openDropdown = () => {
        if (!mobileMenu.matches) {
          dropdown.classList.add("nav-dropdown-open");
        }
      };

      dropdown.addEventListener("pointerenter", (event) => {
        if (event.pointerType !== "touch") {
          openDropdown();
        }
      });

      dropdown.addEventListener("focusin", openDropdown);

      dropdown.addEventListener("pointerleave", (event) => {
        if (event.pointerType !== "touch" && !dropdown.contains(document.activeElement)) {
          dropdown.classList.remove("nav-dropdown-open");
        }
      });

      dropdown.addEventListener("focusout", (event) => {
        if (!dropdown.contains(event.relatedTarget)) {
          dropdown.classList.remove("nav-dropdown-open");
        }
      });
    });

    toggle.addEventListener("click", () => {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    navigation.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") {
        return;
      }

      const openDropdown = dropdowns.find((dropdown) => dropdown.classList.contains("nav-dropdown-open"));
      if (openDropdown) {
        openDropdown.querySelector("a").focus();
        openDropdown.classList.remove("nav-dropdown-open");
      } else if (wrapper.classList.contains("nav-open")) {
        setOpen(false, true);
      }
    });

    document.addEventListener("click", (event) => {
      dropdowns.forEach((dropdown) => {
        if (!dropdown.contains(event.target)) {
          dropdown.classList.remove("nav-dropdown-open");
        }
      });

      if (
        mobileMenu.matches &&
        wrapper.classList.contains("nav-open") &&
        !wrapper.contains(event.target)
      ) {
        setOpen(false);
      }
    });

    const closeOnLayoutChange = () => setOpen(false);

    if (mobileMenu.addEventListener) {
      mobileMenu.addEventListener("change", closeOnLayoutChange);
    } else {
      mobileMenu.addListener(closeOnLayoutChange);
    }
  });
})();
