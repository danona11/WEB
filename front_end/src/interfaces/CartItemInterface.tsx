import Product from "./ProductInterface";

export default interface CartItem extends Product {
    AmountInCart: number
}