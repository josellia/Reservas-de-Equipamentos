export function errorHandler(error, req, res, next) {
  console.error(error);

  if (res.headersSent) return next(error);

  const status = error.statusCode ?? 500;
  const message = status >= 500
    ? "Ocorreu um erro interno. Verifique o terminal para mais detalhes."
    : error.message;

  res.status(status).render("errors/error", {
    title: "Não foi possível concluir",
    message
  });
}
