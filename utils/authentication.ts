import { NextRequest } from "next/server";
import * as jose from "jose"
import { Permission, Role } from "@/app/generated/prisma/enums";
import UserJWTInfoSchema, { UserJWTInfo } from "@/dto/userJWTInfo";

//user not found exception
export class UserNotFoundException extends Error {
    constructor(message: string) {
        super(message);
        this.name = "UserNotFoundException";
    }
}

export class InvalidUserInformationException extends Error {
    constructor(message: string) {
        super(message);
        this.name = "InvalidUserInformationException";
    }
}

export async function isAuthenticated(request : NextRequest):Promise<boolean>{

    const authToken = request.cookies.get("auth-token")

    if(authToken){
        
        try {

            

            await jose.jwtVerify(
                authToken?.value || "",
                new TextEncoder().encode(process.env.JOSE_JWT_SECRET)
            )
            return true

        }catch (error) {
            console.log(error)
            return false
        }


    }else{
        return false
    }
}

export async function getUserInformation(request : NextRequest) : Promise<UserJWTInfo> {

    if(await isAuthenticated(request)){

        const authToken = request.cookies.get("auth-token")

        const userInformation = await jose.jwtVerify(
            authToken?.value || "",
            new TextEncoder().encode(process.env.JOSE_JWT_SECRET)
        )

        //safe parse the payload using zod
        const user = UserJWTInfoSchema.safeParse(userInformation.payload)

        if(!user.success){
            throw new InvalidUserInformationException("Invalid user information")
        }else{
            return user.data
        }


    }else{

        // throw new Error()

        throw new UserNotFoundException("User not found")

    }

}

export async function isHavePermission(request : NextRequest , permission : Permission){

    const user = await getUserInformation(request)

    if(user.permissions.includes(Permission.ALL)){
        return true
    }

    if(user.permissions.includes(permission)){
        return true
    }else{
        return false
    }

}

export async function  isAdminUser(request : NextRequest){
    
    const user = await getUserInformation(request)

    if(user.role === Role.ADMIN){
        return true
    }else{
        return false
    }

}

export async function isStaffUser(request : NextRequest){

    const user = await getUserInformation(request)

    if(user.role === Role.STAFF){
        return true
    }else{
        return false
    }

}

export async function isCustomerUser(request : NextRequest){

    const user = await getUserInformation(request)

    if(user.role === Role.CUSTOMER){
        return true
    }else{
        return false
    }

}