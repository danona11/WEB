import fetchWithValidation from "../../../utils/Api/fetchWithValidation";
import User from "../../../interfaces/UserInterface";

export const CallGetUsersByNameAPI = async( userName:string , page:number ): Promise<{ usersList:User[] , maxPage:number}> => {
        
    try {
        const responce = await fetchWithValidation(`${import.meta.env.VITE_API_URL}/searchUsersByName/${userName}/page/${page}`, {
            method: "GET",
            credentials: "include"
        })

        if (responce.ok) {
            const data = await responce.json()
            return { usersList: ( data.Users ) , maxPage:( data.MaxPage ) }
        
        }else{
            return { usersList: [] , maxPage: 1 }
        }
    } catch (error) {
        console.error("network error", error)
        return { usersList: [] , maxPage: 1 }
    }
}