import fetchWithValidation from "../../../utils/Api/fetchWithValidation"

export const fetchProducts = async (paginationModel: { page: number , pageSize: number } ):Promise<any> => {
    try {
        const responce = await fetchWithValidation(`${import.meta.env.VITE_API_URL}/getProducts/page/${paginationModel.page+1}`,
        {
            method: "GET",
            credentials: "include"
        })

        if (responce.ok) {
            const data = await responce.json()
            return data
        
        } else {
            return null
        }

    }catch{
        return null
    }
}