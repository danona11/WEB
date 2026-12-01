import fetchWithValidation from "../../../../utils/Api/fetchWithValidation"

export const FetchGetProductFilters = async():Promise<any> => {
    try {
        const responce = await fetchWithValidation(`${import.meta.env.VITE_API_URL}/getProductFilters`,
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