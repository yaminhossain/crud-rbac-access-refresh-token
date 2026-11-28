import bcrypt from "bcryptjs";
import config from "../../config";
import { pool } from "../../db/initDB";
import jwt, { JwtPayload } from "jsonwebtoken";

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

  const isMatched: boolean =
    user.rows[0] &&
    (await bcrypt.compare(password.toString(), user.rows[0].password));

  if (!user.rows[0] || user.rows[0].role_id !== role_id || !isMatched) {
    throw new Error("Invalid Credentials");
  }

  const jwtPayload = {
    id: user.rows[0].id,
    name: user.rows[0].name,
    email: user.rows[0].email,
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

const generateAccessToken = async (token: string) => {
  if (!token) {
    throw new Error("Unauthorized Access");
  }

  const decoded = jwt.verify(
    token,
    config.refreshTokenSecret as string,
  ) as JwtPayload;

  const result = await pool.query(`SELECT * FROM users WHERE id = $1`, [
    decoded.id,
  ]);
  const user = result.rows[0];

  if (!user) {
    throw new Error("User does not exist");
  }

  if (user.role_id !== decoded.role_id) {
    throw new Error("Unauthorized Access");
  }

  const payload = {
    id: user.id,
    name: user.name,
    role_id: user.role_id,
  };

  return jwt.sign(payload, config.accessTokenSecret as string, {
    expiresIn: "10min",
  });
};

export const authServices = {
  logInUserIntoDB,
  generateAccessToken,
};
