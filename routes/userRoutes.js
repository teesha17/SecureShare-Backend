import express from "express";
import { GetAllUsers, Login,Signup } from "../controller/user.Controller/index.js";

const UserRouter = express.Router();

UserRouter.post('/login', Login);
UserRouter.post('/signup', Signup);
UserRouter.get('/users', GetAllUsers);

export default UserRouter;