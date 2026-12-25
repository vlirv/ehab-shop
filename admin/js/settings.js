// MODULE A1 · Owner: Suhayib
if (requireAdmin())
  start(async () => {
    const prefs = panel(
      "Browser preferences",
      note("Saved on this browser. Theme is shared with the storefront."),
    );
    for (const [key, name, options, initial] of [
      [
        "theme",
        "Theme",
        ["system", "light", "dark"],
        localStorage.getItem("theme") || "system",
      ],
      ["sidebar", "Sidebar", ["wide", "small"], pref("sidebar", "wide")],
      ["size", "Rows per page", [5, 10, 20, 50, 100], pref("size", "10")],
      ["alerts", "Notifications", ["on", "off"], pref("alerts", "on")],
      ["motion", "Motion", ["system", "reduce"], pref("motion", "system")],
    ]) {
      const control = select(name, options, initial);
      control.onchange = () => {
        if (key === "theme") {
          if (control.value === "system") localStorage.removeItem("theme");
          else localStorage.setItem("theme", control.value);
        } else savePref(key, control.value);
        location.reload();
      };
      prefs.append(labeled(name, control));
    }
    main.replaceChildren(
      div(
        "split",
        panel(
          "Administrator",
          el("h3", "", profile.name),
          note(profile.email),
          note(profile.role + " · Group 4"),
          btn("Sign out", () => one("#sidebar button").click()),
        ),
        prefs,
      ),
    );
  });
