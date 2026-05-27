import jwt from 'jsonwebtoken';


export interface Decode {
  id: string;
}

export const generateAccessToken = (user) => {
    const payload = {
        id: user._id,
        username: user.username,
        role: user.role
    };
    return jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET as string, { expiresIn: '1h' });
}

export const generateRefreshToken = (user) => {
    const payload = {
        id: user._id,
    }

    return jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET as string, { expiresIn: '7d' });
}

export const verifyRefreshToken = (token: string): Decode => {
    return jwt.verify(token, process.env.REFRESH_TOKEN_SECRET as string) as Decode;
}

export const verifyAccessToken = (token: string): Decode => {
    return jwt.verify(token, process.env.ACCESS_TOKEN_SECRET as string) as Decode;
}