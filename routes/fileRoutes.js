import express from "express";
import { SendFile, ListReceived, Preview} from "../controller/file.controller/index.js";
import {AuthMiddleware} from '../middleware/AuthMiddleware.js'

const FileRouter = express.Router();

FileRouter.post("/send", SendFile);
FileRouter.get("/received",AuthMiddleware, ListReceived);
FileRouter.get("/received",AuthMiddleware, Preview);

export default FileRouter;
