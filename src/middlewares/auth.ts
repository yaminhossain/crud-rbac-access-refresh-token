import jwt, { JwtPayload } from "jsonwebtoken";
import { NextFunction, Response, Request } from "express";
import { Roles } from "../types/type";
import config from "../config";
import { pool } from "../db/initDB";

const auth = (...roles: Roles[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      // const token = req.cookies.access_token;
      const authHeader = req.headers.authorization;
      // ensure: startsWith Bearer space
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        res.status(401).send({
          success: false,
          message: "Unauthorized Access",
        });
        return;
      }

      const token = authHeader?.split(" ")[1] as string;
      const decoded = jwt.verify(
        token,
        config.accessTokenSecret as string,
      ) as JwtPayload;

      const result = await pool.query(
        `
          SELECT u.name, u.email, r.name AS role FROM users AS u
          JOIN roles AS r 
          ON r.id = u.role_id
          WHERE email = $1
        `,
        [decoded.email],
      );

      const user = result.rows[0];
      if (!user) {
        res.status(404).send({
          success: false,
          message: "User Not Found",
        });
        return;
      }

      console.log(user);
      // Forbidden
      if (roles.length && !roles.includes(user.role)) {
        res.status(403).send({
          success: false,
          message: "Access Denied",
        });

        return;
      }
      req.user = decoded;
      next();
    } catch (err: unknown) {
      next(err);
    }
  };
};

export default auth;
