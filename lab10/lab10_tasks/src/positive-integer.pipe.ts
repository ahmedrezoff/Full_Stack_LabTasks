import { ArgumentMetadata, BadRequestException, Injectable, PipeTransform } from "@nestjs/common";

@Injectable()
export class PositiveIntegerPipe implements PipeTransform
{
    transform(value: unknown, metadata: ArgumentMetadata)
    {
        console.log("Pipe: checking " + metadata.data);
        // URL ka ID string hota hai, isay number mein badalte hain.
        if (metadata.type === "param" && typeof value === "string" && /^\d+$/.test(value))
        {
            value = Number(value);
        }

        if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1)
        {
            throw new BadRequestException(metadata.data + " must be a positive whole number");
        }

        return value;
    }
}
