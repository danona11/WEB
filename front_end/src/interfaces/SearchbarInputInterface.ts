import CartItem from "./CartItemInterface"

export default interface SearchBarInput{
    onSubmitSearch: ( result: { prodsList: CartItem[] , maxPage: number } | null ) => void
    page:number
    setPage: ( page:number ) => void
}