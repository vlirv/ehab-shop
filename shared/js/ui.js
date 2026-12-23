function formatDate(date) {
  return date ? new Date(date).toLocaleDateString("en-GB", {day:"numeric", month:"short", year:"numeric"}) : "—";
}
function formatPrice(value) {
  return Number(value).toLocaleString("en-GB", {minimumFractionDigits:2, maximumFractionDigits:2});
}
