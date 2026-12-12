export function notFound(req, res) {
  res.status(404).render("errors/error", {
    title: "Página não encontrada",
    message: "A página solicitada não existe."
  });
}
