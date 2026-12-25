// MODULE A1 · Owner: Suhayib
if (requireAdmin())
  start(async () => {
    await refreshAlerts();
    main.replaceChildren(notices());
    actions.append(btn("Refresh", () => location.reload()));
  });
