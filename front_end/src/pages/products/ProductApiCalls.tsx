import fetchWithValidation from '../../utils/Api/fetchWithValidation'

export const fetchProductsCategories = async():Promise<any> => {
    try {
        const responce = await fetchWithValidation(`${import.meta.env.VITE_API_URL}/getProductsCategories`,
        {
            method: "GET",
            credentials: "include"
        })
        if (responce.ok) {
            const data = await responce.json()
            return data
        }
        else    return null

    }catch(error){
        console.error(error)
        return error
    }
}

export const fetchProducts = async( page:number ):Promise<any> => {
    try {
        const responce = await fetchWithValidation(`${import.meta.env.VITE_API_URL}/getProducts/page/${page}`,
        {
            method: "GET",
            credentials: "include"
        })

        if (responce.ok) {
            const data = await responce.json()
            return data
        }
        else    return null

    } catch(error) {
        console.error("network error", error)
        return null
    }
}