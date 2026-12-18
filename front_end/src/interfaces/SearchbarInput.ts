import Product from "./ProductInterface"
import UserInterface from "./UserInterface"

export type SearchBarInput = (

    | {
        searchType: "products"

        onSubmitSearch: ( result: { prodsList: Product[] , maxPage: number } | null ) => void
        page: number
        setPage: ( page: number ) => void
    
    } | {
        searchType: "users"

        onSubmitSearch: ( result: { usersList: UserInterface[] , maxPage: number } | null ) => void
        page: number
        setPage: ( page: number ) => void
    
    }
)