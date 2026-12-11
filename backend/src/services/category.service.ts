import { CategoryModel } from "../models";
import { CategoryInfo } from "../types/music.types";
import { ApiError } from "../utils/apiError";

export const CategoryService = {
  async listCategories(): Promise<CategoryInfo[]> {
    return CategoryModel.findAll();
  },

  async getCategoryById(id: number): Promise<CategoryInfo> {
    const category = await CategoryModel.findById(id);
    if (!category) {
      throw new ApiError(404, `Category not found: ${id}`);
    }
    return category;
  },
};
