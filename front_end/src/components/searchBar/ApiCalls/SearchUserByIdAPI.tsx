import fetchWithValidation from "../../../utils/Api/fetchWithValidation";
import User from "../../../interfaces/UserInterface";

export const CallGetUserByIdAPI = async( userID:number ): Promise<User[]> =>{
    try {
        const responce = await fetchWithValidation(`${import.meta.env.VITE_API_URL}/searchUserById/${userID}`,
        {
            method: "GET",
            credentials: "include"
        })

        if (responce.ok) {
            const data = await responce.json()
            return data.User ? [data.User] : []
        }

        return []

    } catch (error) {
        console.error("network error", error)
        return []
    }
}