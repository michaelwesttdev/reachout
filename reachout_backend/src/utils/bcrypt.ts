import {hash,compare,genSalt} from "bcrypt";
export async function hashPassword(password:string){
    const salt = await genSalt(10);
    return await hash(password,salt);
}
export async function verify(hashedPassword:string,inputPassword:string){
    return await compare(inputPassword,hashedPassword);
}