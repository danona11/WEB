import Product from "./ProductInterface";

export interface ProductFilterRequest {
    ProductTeams: string[];
    ProductDesigns: string[];
    ProductMinYear: number;
    ProductMaxYear: number;
}

export interface ProductFilterResponse {
    Products: Product[]
    MaxPage: number;
    ProductsPerPage: number;
}