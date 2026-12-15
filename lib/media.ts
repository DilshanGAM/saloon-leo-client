import { randomUUID } from "crypto"
import prisma from "./prisma"
import { MediaType, StorageService } from "@/app/generated/prisma/enums"
import { createClient } from "@supabase/supabase-js"

export const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.SUPABASE_SECRET_KEY || "",
    {
        auth : {
            autoRefreshToken: false,
            persistSession: false,
        }
    }
)


export async function createMedia(file : File , userId? : string){

    const preferredStorageService = process.env.PREFERRED_STORAGE_SERVICE as StorageService
    try{
    //find MediaType

    let mediaType: MediaType = MediaType.IMAGE

    if(file.type.startsWith("image/")){

        mediaType = MediaType.IMAGE

    }else if(file.type.startsWith("video/")){

        mediaType = MediaType.VIDEO

    }else if(file.type === "application/pdf"){

        mediaType = MediaType.DOCUMENT

    }else{

        throw new FileUploadError("Unsupported file type")

    }
    
    //generate a name for a file
    
    const randomId = randomUUID()

    const fileExtension = file.name.split(".").pop()

    const fileName = `${randomId}.${fileExtension}`



    //database record
    
    const media = await prisma.media.create({
        data : {
            type : mediaType,
            name : fileName,
            storageService : preferredStorageService,
            ...(userId ? { createdByUser: {
                connect : { id : userId }
            } } : {})
        }
    })

    if(preferredStorageService === StorageService.SUPABASE){

        try{
            await supabase.storage.from("media").upload(fileName, file , {
                contentType : file.type,
                upsert : false
            })
        }catch (error) {
            console.log(error)
            throw new FileUploadError("Supabase upload error occured")
        }      


    }else if(preferredStorageService === StorageService.AWS_S3){
        throw new FileUploadError("AWS S3 storage service is not implemented yet")
    }

    return media
    
    //save file to the supabase
    }catch (error) {
        console.log(error)
        throw error
    }


}

export class FileUploadError extends Error{
    constructor(message : string){
        super(message)
        this.name = "FileUploadError"
    }
}