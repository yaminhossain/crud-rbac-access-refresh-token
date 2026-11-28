import bcrypt from "bcryptjs";
import config from "../../config";
import { pool } from "../../db/initDB";
import jwt from "jsonwebtoken";

const logInUserIntoDB = async (payload: {
  email: string;
  password: string;
  role_id: string;
}) => {
  const { email, password, role_id } = payload;
  const user = await pool.query(
    `
        SELECT * FROM users
        WHERE email = $1
      `,
    [email],
  );

  console.log("User data: ", user.rows[0])
  const isMatched: boolean =
    user.rows[0] && (await bcrypt.compare(password.toString(), user.rows[0].password));

  if (!user.rows[0] || user.rows[0].role_id !== role_id || !isMatched) {
    throw new Error("Invalid Credentials");
  }

  const jwtPayload = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    role_id: user.rows[0].role_id,
  };

  const accessToken = jwt.sign(jwtPayload, config.accessTokenSecret as string, {
    expiresIn: "10min",
  });
  const refreshToken = jwt.sign(
    jwtPayload,
    config.refreshTokenSecret as string,
    {
      expiresIn: "10d",
    },
  );

  return { accessToken, refreshToken };
};

export const authServices = {
  logInUserIntoDB,
};
