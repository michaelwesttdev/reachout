export interface JWTUserPayload{
    userId:string,
    userEmail?:string,
    userName:string,
    userRole:string
}
export interface JWTSessionPayload{
    sessionId:string,
}