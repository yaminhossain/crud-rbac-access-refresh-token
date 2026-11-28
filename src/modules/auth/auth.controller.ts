import { Request, Response } from "express";
import { authServices } from "./auth.service";

const loginUser = async (req: Request, res: Response) => {
  try {
    const { email, password, role_id } = req.body;
    const result = await authServices.logInUserIntoDB({
      email,
      password,
      role_id,
    });

    res.cookie("access_token", result.accessToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
    });
    res.cookie("refresh_token", result.refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      path: "/",
      domain: "localhost",
    });

    res.status(200).send({
      success: true,
      message: "Access and Refresh Token added",
    });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Something Went Wrong";
    res.status(401).send({
      success: false,
      message,
      error: e,
    });
  }
};

const generateAccessToken = async (req: Request, res: Response) => {
  try {
    const result =await authServices.generateAccessToken(req.cookies.refresh_token);
    res
      .status(200)
      .cookie("access_token", result, {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
      })
      .send({
        success: true,
        message: "new access token created successfully",
      });
  } catch (error: unknown) {
    res.status(500).send({
      success: false,
      message: error instanceof Error ? error.message : "Something Went Wrong",
      error,
    });
  }
};

export const authController = { loginUser, generateAccessToken };
