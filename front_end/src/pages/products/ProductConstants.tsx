export const CardContent = {
	
	currency: "ILS",
    amountInCart: "amount in cart: ",
    colorMaxedOutInCart: "error",
    colorNotMaxedOutInCart: "text.secondary",
    stockLeft: "stock left: "
}

export const AddToCartButton = {
	
	colorOutOfStock: "inherit",
    colorInStock: "primary",
	outOfStockText: "OUT OF STOCK",
	maxedOutInCartText: "STOCK MAXED OUT IN CART",
	addToCartText: "error checking-out",
}

export const OutOfStockColor = "#ffcccc"
export const OutOfStockOpacity = 0.7
export const InStockOpacity = 1
export const defaultKitImage = "https://i.pinimg.com/736x/74/49/9f/74499f7623bbe946867f791f863a4f87.jpg"
export const GetCartKey = (userName: string) => `${userName}'s_cart`