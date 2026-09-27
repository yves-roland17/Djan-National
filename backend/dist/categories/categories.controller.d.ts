import { CategoriesService } from './categories.service.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';
export declare class CategoriesController {
    private readonly categoriesService;
    constructor(categoriesService: CategoriesService);
    create(dto: CreateCategoryDto): Promise<import("./category.entity.js").Category>;
    findAll(active?: string): Promise<import("./category.entity.js").Category[]>;
    findOne(id: string): Promise<import("./category.entity.js").Category>;
    update(id: string, dto: UpdateCategoryDto): Promise<import("./category.entity.js").Category>;
    remove(id: string): Promise<import("./category.entity.js").Category>;
}
