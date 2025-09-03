import jwt from 'jsonwebtoken';
export async function generateJWT<T>(data:T){
    const secret = process.env.JWT_SECRET || "your secret here"
    return await jwt.sign(data as object,secret,{
        expiresIn:"1d"
    })
}
export async function generateRefreshJWT<T>(data:T){
    const secret = process.env.JWT_SECRET || "your secret here"
    return await jwt.sign(data as object,secret,{
        expiresIn:"1d"
    })
}
export async function verifyJWT<T>(token:string){
    const secret = process.env.JWT_SECRET || "your secret here"
    return await jwt.verify(token,secret) as T;
}