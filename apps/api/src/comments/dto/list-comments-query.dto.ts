import { createZodDto } from "nestjs-zod";
import { paginationQuerySchema } from "../../common/dto/pagination-query.dto";

export const ListCommentsQuerySchema = paginationQuerySchema;

export class ListCommentsQueryDto extends createZodDto(ListCommentsQuerySchema) {}
