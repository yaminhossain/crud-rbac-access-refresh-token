import { Router } from "express";
import { userController } from "./user.controller";
import auth from "../../middlewares/auth";
import { Roles } from "../../types/type";

const router: Router = Router();

router.post("/", userController.createUser);
router.get("/:id", userController.getUser);
router.get("/", userController.getAllUser);
router.put("/:id", auth(Roles.ADMIN, Roles.USER, Roles.GUEST), userController.updateUser);
router.delete("/:id", userController.deleteUser);

export const userRouter = router;
