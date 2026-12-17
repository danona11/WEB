export const fetchProductDetails= async(productId: string | undefined):Promise<any | null> => {
    try{
        const response = await fetch(`${import.meta.env.VITE_API_URL}/getProductDetails/${productId}`, {
            method: "GET",
            credentials: "include"
        })
        if (response.ok) {
            const data = await response.json()
            return data
        }
    }catch(error) {
        console.error("error fetching product details:", error)
        return null
    }
}