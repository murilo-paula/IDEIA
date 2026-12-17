import { z } from "zod";
import { paginationQuerySchema } from "../../common/dto/pagination-query.dto";

export const ListCommentsQuerySchema = paginationQuerySchema;

export type ListCommentsQueryDto = z.infer<typeof ListCommentsQuerySchema>;
