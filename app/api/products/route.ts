import { NextRequest, NextResponse } from "next/server";
import * as jose from "jose"
import { InvalidUserInformationException, isHavePermission, UserNotFoundException } from "@/utils/authentication";
import { Permission } from "@/app/generated/prisma/enums";

export async function GET(req : NextRequest){

    //read the auth-token cookie from the request
    const authToken = req.cookies.get("auth-token");


    const user = await jose.jwtVerify(
        authToken?.value || "",
        new TextEncoder().encode(process.env.JOSE_JWT_SECRET)
    )

    console.log(user);

    //retrieve products from the postgres database
    //SELECT * FROM products
    //return the response as json
    
}

export async function POST(req : NextRequest){

    try{

        const isAllowed = await isHavePermission(req, Permission.CREATE_PRODUCT)

        if(!isAllowed){
            return NextResponse.json(
                {
                    message : "You are not allowed to perform this action"
                },
                {
                    status : 403
                }
            )
        }

        return NextResponse.json(
            {
                message : "You are allowed to perform this action"
            },
            {
                status : 200
            }
        )

    }catch (error) {

        if(error instanceof UserNotFoundException){
            return NextResponse.json(
                {
                    message : "User not found"
                },
                {
                    status : 404
                }
            )
        }

        if(error instanceof InvalidUserInformationException){
            return NextResponse.json(
                {
                    message : "Invalid user information"
                },
                {
                    status : 400
                }
            )
        }

        return NextResponse.json(
            {
                message : "Internal server error"
            },
            {
                status : 500
            }
        )

    }
    

}