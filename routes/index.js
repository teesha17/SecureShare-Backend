import FileRouter from "./fileRoutes.js";
import UserRouter from "./userRoutes.js";

function routes(app) {
    app.use('/api/v1/user', UserRouter);
    app.use('/api/v1/file', FileRouter);
}

export default routes;