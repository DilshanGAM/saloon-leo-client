import { createMedia, FileUploadError, supabase } from "@/lib/media";
import prisma from "@/lib/prisma";
import { getUserInformation, isAuthenticated } from "@/utils/authentication";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req : NextRequest){

    try{

        const formData = await req.formData()

        const file = formData.get("mediaFile") as File

        console.log(file)

        let userId

        if(await isAuthenticated(req)){

            const userInformation = await getUserInformation(req)

            userId = userInformation.id

        }

        // Create media record
        const media = await createMedia(file , userId)

        return NextResponse.json(
            {
                message : "Media uploaded successfully",
                media : media
            },
            {
                status : 200
            }
        )

    }catch (error) {

        if(error instanceof FileUploadError){
            return NextResponse.json(
                {
                    message : error.message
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

export async function GET(req : NextRequest){

    try{

        const id = req.nextUrl.searchParams.get("id") || ""

        const media = await prisma.media.findUnique({
            where : {
                id : id
            }
        })

        if(!media){
            return NextResponse.json(
                {
                    message : "Media not found"
                },
                {
                    status : 404
                }
            )
        }

        if(media.storageService === "AWS_S3"){
            return NextResponse.json(
                {
                    message : "Please contact developer to get the media url",
                    media : media
                },
                {
                    status : 500
                }
            )
        }else if(media.storageService === "SUPABASE"){

            console.log("Media name : " , media.name)

            const {data,error} = await supabase.storage.from("media").createSignedUrl(media.name , 3600)

            // return NextResponse.json(
            //     {
            //         link : data.signedUrl,
            //     }
            // )

            if(error){
                return NextResponse.json(
                    {
                        message : "Error creating signed URL"
                    },
                    {
                        status : 500
                    }
                )
            }

            return NextResponse.redirect(data.signedUrl)

        }

    }catch (error) {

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
