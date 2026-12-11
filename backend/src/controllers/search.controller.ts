import { Request, Response } from "express";
import { SearchService } from "../services/search.service";
import { asyncHandler } from "../utils/asyncHandler";

export const SearchController = {
  search: asyncHandler(async (req: Request, res: Response) => {
    const q = typeof req.query.q === "string" ? req.query.q : "";
    const category =
      typeof req.query.category === "string" ? req.query.category : undefined;

    const results = await SearchService.searchAll(q, category);
    res.json({ success: true, data: results });
  }),
};
