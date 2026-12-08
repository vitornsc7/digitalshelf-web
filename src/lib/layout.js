const wide = window.matchMedia("(min-width: 768px)");

function apply() {
  document.documentElement.classList.toggle("desktop", wide.matches);
}

wide.addEventListener("change", apply);
apply();
