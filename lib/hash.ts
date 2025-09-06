import bcrypt from "bcrypt";
export const hash = (pwd: string) => bcrypt.hash(pwd, 10);
export const compare = (pwd: string, hashStr: string) => bcrypt.compare(pwd, hashStr);