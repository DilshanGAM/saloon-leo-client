import { Permission, Role } from "@/app/generated/prisma/enums"
import z from "zod"

const UserJWTInfoSchema = z.object(
    {
        id : z.string({
            error : "Invalid user id"
        }),
        email : z.email({
            error : "Invalid email address"
        }),
        firstName : z.string(
            {
                error : "Invalid first name"
            }
        ),
        lastName : z.string(
            {
                error : "Invalid last name"
            }
        ),
        role : z.enum(Role),
        image : z.string().optional(),
        permissions : z.array(z.enum(Permission)),
        exp : z.number({
            error : "Invalid expiration time"
        }).optional(),
    }
)

export default UserJWTInfoSchema

export type UserJWTInfo = z.infer<typeof UserJWTInfoSchema>

