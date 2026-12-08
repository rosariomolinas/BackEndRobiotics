import express from "express";
import * as resuController from "../controllers/resuController";
const resuRouter = express.Router();
resuRouter.route("/addnew").post(resuController.addnew  );
resuRouter.route("/getid").get(resuController.getid  );

export default resuRouter;