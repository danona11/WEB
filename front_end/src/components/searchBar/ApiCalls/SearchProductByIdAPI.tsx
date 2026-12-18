import fetchWithValidation from "../../../utils/Api/fetchWithValidation";
import Product from "../../../interfaces/ProductInterface";

export const CallGetProductByIdAPI = async( prodID:number ): Promise<Product[]> =>{
    try {
        const responce = await fetchWithValidation(`${import.meta.env.VITE_API_URL}/searchProductById/${prodID}`,
        {
            method: "GET",
            credentials: "include"
        })

        if (responce.ok) {
            const data = await responce.json()
            return data.Product ? [data.Product] : []
        }

        return []

    } catch (error) {
        console.error("network error", error)
        return []
    }
}