import crypto from "crypto";
import bcrypt from "bcrypt";

export function generateRandomPassword(length = 12) {
  return crypto
    .randomBytes(length)
    .toString("base64")
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(0, length);
}
export const passwordHash = async(inputPassword:string , saltRounds:number = 10) => {
return  await bcrypt.hash(inputPassword, saltRounds);
};
