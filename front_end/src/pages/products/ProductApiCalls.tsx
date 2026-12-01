import ProductFilters from '../../interfaces/ProductFiltersInterface'
import fetchWithValidation from '../../utils/Api/fetchWithValidation'

export const fetchGetProductsByFilters = async( page:number , filters:ProductFilters ) => {
    try {
        const responce = await fetchWithValidation(`${import.meta.env.VITE_API_URL}/getProductsByFilters/page/${page}`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(filters),
            credentials: "include",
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

export const getProductValidFields = async() => {
    try {
        const responce = await fetchWithValidation(`${import.meta.env.VITE_API_URL}/getProductValidFields`,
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