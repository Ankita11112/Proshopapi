const notFound = (req, res, next) => {
  next(Object.assign(new Error(`Not found - ${req.path}`), { status: 404 }));
};

export default notFound;
