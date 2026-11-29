import CartItem from "./CartItemInterface"
import UserInterface from "./UserInterface"

export type SearchBarInput = (
    | {
        onSubmitSearch: ( result: { prodsList: CartItem[] , maxPage: number } | null ) => void
        searchType: "products"
        page: number
        setPage: ( page: number ) => void
    
    } | {

        onSubmitSearch: ( result: { usersList: UserInterface[] , maxPage: number } | null ) => void
        searchType: "users"
        page: number
        setPage: ( page: number ) => void
    
    }
)