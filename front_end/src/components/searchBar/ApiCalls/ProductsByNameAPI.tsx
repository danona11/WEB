import fetchWithValidation from "../../../utils/Api/fetchWithValidation";
import CartItem from "../../../interfaces/CartItemInterface";

export const CallGetProductsByNameAPI = async( prodName:string , page:number ): Promise<{ prodsList:CartItem[] , maxPage:number}> => {
        
    try {
        const responce = await fetchWithValidation(`${import.meta.env.VITE_API_URL}/searchProductsByName/${prodName}/page/${page}`, {
            method: "GET",
            credentials: "include"
        })

        if (responce.ok) {
            const data = await responce.json()
            return { prodsList: ( data.Products ) , maxPage:( data.MaxPage ) }
        
        }else{
            return { prodsList: [] , maxPage: 1 }
        }
    } catch (error) {
        console.error("network error", error)
        return { prodsList: [] , maxPage: 1 }
    }
}