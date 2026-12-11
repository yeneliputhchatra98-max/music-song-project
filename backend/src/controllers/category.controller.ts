import { Request, Response } from "express";
import { CategoryService } from "../services/category.service";
import { asyncHandler } from "../utils/asyncHandler";
import { parseIdParam } from "../utils/parseId";

export const CategoryController = {
  list: asyncHandler(async (_req: Request, res: Response) => {
    const categories = await CategoryService.listCategories();
    res.json({ success: true, data: categories });
  }),

  getById: asyncHandler(async (req: Request, res: Response) => {
    const id = parseIdParam(req.params.id, "category id");
    const category = await CategoryService.getCategoryById(id);
    res.json({ success: true, data: category });
  }),
};
