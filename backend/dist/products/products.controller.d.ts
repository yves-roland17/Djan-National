import { CreateProductDto } from './dto/create-product.dto.js';
import { QueryProductDto } from './dto/query-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { ProductsService } from './products.service.js';
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
    create(dto: CreateProductDto): Promise<import("./product.entity.js").Product>;
    findAll(query: QueryProductDto): Promise<import("./product.entity.js").Product[]>;
    findAllForAdmin(query: QueryProductDto): Promise<import("./product.entity.js").Product[]>;
    findOne(id: string): Promise<import("./product.entity.js").Product>;
    update(id: string, dto: UpdateProductDto): Promise<import("./product.entity.js").Product>;
    removeImage(imageId: string): Promise<import("./product-image.entity.js").ProductImage>;
    remove(id: string): Promise<import("./product.entity.js").Product>;
    uploadImage(id: string, file: Express.Multer.File | undefined): Promise<import("./product-image.entity.js").ProductImage>;
}
